// Read-aloud for Dendrite Lab. Uses the browser speechSynthesis API only.
// No network, no account. Hidden if the browser cannot speak.
(function(){
const supported = typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
const RATE_KEY = 'dendrite7-speech-rate';
const ua = (typeof navigator !== 'undefined' && navigator.userAgent) || '';
const isSafari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|Edg|Android/i.test(ua);
const isChrome = /Chrome|Chromium|CriOS/i.test(ua) && !/Edg\//i.test(ua);
const SPEAKER = '<svg class="ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path fill="currentColor" d="M4 9v6h4l5 4V5L8 9H4zm11.5 3c0-1.5-.8-2.8-2-3.5v7c1.2-.7 2-2 2-3.5zM13 4.2v2.1a6.8 6.8 0 0 1 0 11.4v2.1a8.8 8.8 0 0 0 0-15.6z"/></svg>';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

let rate = 1;
try {
  const saved = localStorage.getItem(RATE_KEY);
  if (saved === '0.75' || saved === '1') rate = Number(saved);
} catch (e) {}

let token = 0;
let held = [];
let keepAlive = 0;
let currentBtn = null;
let currentEl = null;
let voice = null;

function wordBefore(t, i) {
  let j = i - 1;
  while (j >= 0 && /[A-Za-z]/.test(t[j])) j--;
  return t.slice(j + 1, i);
}
function chunkLong(s, max) {
  if (s.length <= max) return [s];
  const mid = Math.floor(s.length / 2);
  let best = -1;
  for (let i = 0; i < s.length; i++) {
    if (s[i] === ';' || s[i] === ':' || s[i] === ',') {
      if (i > 24 && i < s.length - 24 && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    }
  }
  if (best > 0) {
    const left = s.slice(0, best + 1).trim();
    const right = s.slice(best + 1).trim();
    return (left ? chunkLong(left, max) : []).concat(right ? chunkLong(right, max) : []);
  }
  let cut = s.lastIndexOf(' ', max);
  if (cut < 40) cut = s.indexOf(' ', Math.min(max, s.length - 1));
  if (cut <= 0) return [s];
  const left = s.slice(0, cut).trim();
  const right = s.slice(cut).trim();
  return (left ? chunkLong(left, max) : []).concat(right ? chunkLong(right, max) : []);
}
// Split on sentence endings. Keep decimals (1.5), codes (7.PS1.1), and Mr./e.g./i.e. intact.
// Long pieces are split again so Chrome does not cut off a long utterance.
function splitSentences(text) {
  const t = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();
  if (!t) return [];
  const parts = [];
  let start = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c !== '.' && c !== '!' && c !== '?') continue;
    if (c === '.' && /\d/.test(t[i - 1] || '') && /\d/.test(t[i + 1] || '')) continue;
    if (c === '.' && /[A-Za-z0-9]/.test(t[i + 1] || '')) continue;
    if (c === '.' && /^(Mr|Mrs|Ms|Dr|St|vs|etc)$/i.test(wordBefore(t, i))) continue;
    let j = i + 1;
    while (j < t.length && /["”'’]/.test(t[j])) j++;
    let k = j;
    while (k < t.length && t[k] === ' ') k++;
    if (k === j && k < t.length) continue;
    if (k < t.length && !/[A-Z0-9"“(]/.test(t[k])) continue;
    const piece = t.slice(start, j).trim();
    if (piece) parts.push(piece);
    start = k;
    i = Math.max(i, k - 1);
  }
  if (start < t.length) {
    const tail = t.slice(start).trim();
    if (tail) parts.push(tail);
  }
  const out = [];
  parts.forEach(p => chunkLong(p, 150).forEach(x => { if (x) out.push(x); }));
  return out.length ? out : [t];
}
function sentencesHTML(text) {
  return splitSentences(text).map(s => '<span class="rsent">' + esc(s) + '</span>').join(' ');
}

function pickVoice() {
  if (!supported) return null;
  let voices = [];
  try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { return null; }
  if (!voices.length) return null;
  const en = voices.filter(v => /^en([-_]|$)/i.test(v.lang || ''));
  const pool = en.length ? en : voices;
  const score = v => {
    const n = (v.name || '') + ' ' + (v.lang || '');
    let s = 0;
    if (/en-US/i.test(v.lang || '')) s += 50;
    else if (/en-GB/i.test(v.lang || '')) s += 36;
    else if (/^en/i.test(v.lang || '')) s += 24;
    if (/Google US English\b/i.test(n) && !/Extended/i.test(n)) s += 40;
    if (/Samantha|Aria|Jenny|Natural/i.test(n)) s += 30;
    if (/Daniel|Alex|Karen|Moira|Tessa|Serena|Google UK English Female/i.test(n)) s += 26;
    if (/Female|woman/i.test(n)) s += 6;
    if (v.localService) s += 4;
    if (/whisper|bells|bad news|zarvox|trinoids|boing|cellos|albert|bahh|jester|organ|superstar/i.test(n)) s -= 80;
    if (/compact|espeak/i.test(n)) s -= 10;
    return s;
  };
  return pool.slice().sort((a, b) => score(b) - score(a))[0] || null;
}
function refreshVoice() { voice = pickVoice(); }
if (supported) {
  refreshVoice();
  try { window.speechSynthesis.addEventListener('voiceschanged', refreshVoice); } catch (e) {}
}

function clearHighlight() {
  if (currentEl) {
    currentEl.classList.remove('rsent-on');
    currentEl = null;
  }
  document.querySelectorAll('.rsent-on').forEach(el => el.classList.remove('rsent-on'));
}
function highlight(el) {
  if (currentEl && currentEl !== el) currentEl.classList.remove('rsent-on');
  currentEl = el && el.isConnected ? el : null;
  if (!currentEl) return;
  currentEl.classList.add('rsent-on');
  try {
    const r = currentEl.getBoundingClientRect();
    const margin = 72;
    if (r.top < margin || r.bottom > window.innerHeight - 16) currentEl.scrollIntoView({block: 'nearest', behavior: 'smooth'});
  } catch (e) {}
}
function note(btn, msg) {
  const bar = btn && btn.closest ? btn.closest('.readbar') : null;
  if (!bar) return;
  let n = bar.querySelector('.read-note');
  if (!n) {
    n = document.createElement('p');
    n.className = 'read-note';
    n.setAttribute('role', 'status');
    bar.appendChild(n);
  }
  n.textContent = msg;
}
function refreshRateUI() {
  const slow = rate < 0.9;
  document.querySelectorAll('[data-speech="rate"]').forEach(b => {
    const on = (b.getAttribute('data-rate') === '0.75') === slow;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
}
function setSpeaking(on) {
  document.querySelectorAll('.read-stop').forEach(b => { b.disabled = !on; });
  document.querySelectorAll('.read-btn[aria-pressed], .icon-read[aria-pressed]').forEach(b => b.setAttribute('aria-pressed', 'false'));
  if (on && currentBtn && currentBtn.isConnected) currentBtn.setAttribute('aria-pressed', 'true');
  if (!on) currentBtn = null;
}
function stopKeepAlive() {
  if (keepAlive) { clearInterval(keepAlive); keepAlive = 0; }
}
function halt(doCancel) {
  token++;
  stopKeepAlive();
  clearHighlight();
  held = [];
  if (doCancel && supported) {
    try { window.speechSynthesis.cancel(); } catch (e) {}
  }
  setSpeaking(false);
}
function stop() { halt(true); }
function armKeepAlive(my) {
  // Chrome (including Chromebooks) stops speaking after about 15 seconds.
  // A pause/resume resets that timer. Safari's pause/resume is unreliable, so skip it there.
  if (!isChrome) return;
  stopKeepAlive();
  keepAlive = setInterval(() => {
    if (token !== my) { stopKeepAlive(); return; }
    try {
      if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
        window.speechSynthesis.pause();
        window.speechSynthesis.resume();
      }
    } catch (e) {}
  }, 10000);
}
function collect(root) {
  const items = [];
  if (!root) return items;
  root.querySelectorAll('.rsent').forEach(el => {
    if (el.closest('[data-no-read]')) return;
    if (el.closest('[hidden]')) return;
    const choice = el.closest('.choice');
    if (choice && choice.disabled) return;
    const t = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (t) items.push({el, text: t});
  });
  return items;
}
function speakItems(items, btn) {
  if (!supported) return;
  items = (items || []).filter(it => it && it.text);
  // cancel() is async. Calling it in the same turn as speak() can swallow the new
  // utterance on Chrome and Safari. Only cancel when something is already playing,
  // and start the new speech on the next turn in that case.
  let busy = false;
  try { busy = !!(window.speechSynthesis.speaking || window.speechSynthesis.pending); } catch (e) {}
  halt(busy);
  const my = token;
  if (!items.length) return;
  currentBtn = btn || null;
  const queue = () => {
    if (token !== my) return;
    setSpeaking(true);
    refreshVoice();
    try { if (window.speechSynthesis.paused) window.speechSynthesis.resume(); } catch (e) {}
    held = [];
    items.forEach((item, i) => {
      const u = new SpeechSynthesisUtterance(item.text);
      u.rate = rate;
      u.lang = 'en-US';
      u.pitch = 1;
      u.volume = 1;
      if (voice) u.voice = voice;
      u.onstart = () => { if (token === my) highlight(item.el); };
      u.onend = () => {
        if (item.el) item.el.classList.remove('rsent-on');
        if (currentEl === item.el) currentEl = null;
        if (i === items.length - 1 && token === my) {
          stopKeepAlive();
          setSpeaking(false);
        }
      };
      u.onerror = ev => {
        const err = ev && ev.error;
        if (err === 'interrupted' || err === 'canceled' || err === 'cancelled') return;
        if (token !== my) return;
        if (err === 'not-allowed') note(btn, 'Tap Read to me again so the voice can start.');
        if (i === items.length - 1) {
          stopKeepAlive();
          setSpeaking(false);
        }
      };
      held.push(u);
      window.speechSynthesis.speak(u);
    });
    armKeepAlive(my);
  };
  if (busy) setTimeout(queue, 60);
  else queue();
}
function readFromButton(btn) {
  const direct = btn.getAttribute('data-speech-text');
  if (direct) {
    const hi = btn.getAttribute('data-speech-hi');
    const el = hi ? document.getElementById(hi) : null;
    speakItems([{el, text: direct}], btn);
    return;
  }
  const sel = btn.getAttribute('data-speech-target');
  const root = sel ? document.querySelector(sel) : null;
  const items = collect(root);
  const before = btn.getAttribute('data-speech-before');
  if (before) {
    const id = btn.getAttribute('data-speech-before-el');
    const el = id ? document.getElementById(id) : null;
    items.unshift({el, text: before});
  }
  speakItems(items, btn);
}
function setRate(next) {
  rate = next === '0.75' ? 0.75 : 1;
  try { localStorage.setItem(RATE_KEY, String(rate)); } catch (e) {}
  refreshRateUI();
}
function barHTML(target, label, opt) {
  if (!supported) return '';
  opt = opt || {};
  const slow = rate < 0.9;
  const before = opt.before
    ? ' data-speech-before="' + esc(opt.before) + '" data-speech-before-el="' + esc(opt.beforeEl || '') + '"'
    : '';
  return '<div class="readbar">' +
    '<button type="button" class="btn read-btn" data-speech="read" data-speech-target="' + esc(target) + '"' + before +
      ' aria-label="' + esc(label) + '" aria-pressed="false">' + SPEAKER + '<span>Read to me</span></button>' +
    '<button type="button" class="btn alt read-stop" data-speech="stop" aria-label="Stop reading" disabled>Stop</button>' +
    '<span class="read-speed" role="group" aria-label="Reading speed">' +
      '<button type="button" class="btn alt speed-btn" data-speech="rate" data-rate="1" aria-pressed="' + (slow ? 'false' : 'true') + '" aria-label="Normal reading speed">Normal</button>' +
      '<button type="button" class="btn alt speed-btn" data-speech="rate" data-rate="0.75" aria-pressed="' + (slow ? 'true' : 'false') + '" aria-label="Slower reading speed">Slower</button>' +
    '</span></div>';
}
function iconHTML(text, highlightId, label) {
  if (!supported) return '';
  return '<button type="button" class="icon-read" data-speech="read" data-speech-text="' + esc(text) + '" data-speech-hi="' + esc(highlightId) + '" aria-label="' + esc(label) + '" aria-pressed="false">' + SPEAKER + '</button>';
}

if (supported) {
  document.addEventListener('click', e => {
    const btn = e.target.closest && e.target.closest('[data-speech]');
    if (!btn || btn.disabled) return;
    const kind = btn.getAttribute('data-speech');
    if (kind === 'stop') { e.preventDefault(); stop(); return; }
    if (kind === 'rate') { e.preventDefault(); setRate(btn.getAttribute('data-rate')); return; }
    if (kind === 'read') { e.preventDefault(); readFromButton(btn); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (document.getElementById('vocab-back') || document.querySelector('.dlg-back')) return;
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) stop();
  });
}

window.ReadAloud = {supported, stop, barHTML, iconHTML, sentencesHTML, splitSentences};
})();
