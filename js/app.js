(function(){
const D=window.DL_DATA,M=window.Mastery,KEY='dendrite7-rti-v1';
const STD=Object.fromEntries(D.standards.map(s=>[s.id,s])),IDS=D.standards.map(s=>s.id),TOT=IDS.length;
const BY={};D.items.forEach(i=>(BY[i.standard]=BY[i.standard]||[]).push(i));
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fresh(){return{v:1,points:0,streak:0,lastPlayDate:null,settings:{sound:true,sprint:false},labsCleared:[],history:[],stats:Object.fromEntries(IDS.map(id=>[id,M.blank()])),qLast:{},placementDone:null};}
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1){const f=fresh();IDS.forEach(id=>{if(!s.stats[id])s.stats[id]=M.blank();});return Object.assign(f,s,{settings:Object.assign(f.settings,s.settings||{})});}}catch(e){}return fresh();}
let S=load();const hadName='name' in S;delete S.name;const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}};if(hadName)save();
let AC=null;function tone(f,d,type,g=.05){try{if(!S.settings.sound)return;AC=AC||new (window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createOscillator(),k=AC.createGain();o.type=type;o.frequency.value=f;k.gain.setValueAtTime(g,AC.currentTime);k.gain.exponentialRampToValueAtTime(1e-4,AC.currentTime+d);o.connect(k);k.connect(AC.destination);o.start();o.stop(AC.currentTime+d);}catch(e){}}
const sound=k=>{if(k==='ok'){tone(523,.08,'triangle',.04);setTimeout(()=>tone(784,.14,'triangle',.05),70);}else if(k==='bad')tone(196,.18,'sine',.05);else if(k==='win')[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.16,'triangle',.045),i*90));};
const today=()=>new Date().toLocaleDateString('en-CA');
function finishSession(entry){const d=today();if(S.lastPlayDate!==d){if(S.lastPlayDate){const gap=Math.round((Date.parse(d+'T12:00')-Date.parse(S.lastPlayDate+'T12:00'))/864e5);S.streak=gap<=1?S.streak+1:1;}else S.streak=1;S.lastPlayDate=d;}
 S.points+=entry.points;S.history=[Object.assign({at:Date.now()},entry)].concat(S.history).slice(0,40);save();}
function clearLab(id){if(!S.labsCleared.includes(id)){S.labsCleared.push(id);S.points+=25;}save();}
const mastered=()=>IDS.filter(id=>S.stats[id].status==='mastered').length;
function dendrite(n){// neuron that grows clearer with each mastered standard (0-24); deterministic static SVG
 n=Math.max(0,Math.min(TOT,n|0));const f=n/TOT,C=[100,96];let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
 const P=(v)=>v.toFixed(1),seg=[];// build fixed tree: 6 primaries -> 2 -> 2 -> 2 (depth 0..3)
 const prim=[200,150,105,250,290,330].map(d=>d*Math.PI/180);
 function grow(x,y,a,len,w,d,id){const ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len,mx=x+Math.cos(a+(rnd()-.5)*.5)*len*.55,my=y+Math.sin(a+(rnd()-.5)*.5)*len*.55;
  seg.push({d,id,x,y,mx,my,ex,ey,w});if(d<3){const sp=.42+rnd()*.2;grow(ex,ey,a-sp,len*.68,w*.68,d+1,id+'a');grow(ex,ey,a+sp,len*.68,w*.68,d+1,id+'b');}}
 prim.forEach((a,i)=>{const r=20;grow(C[0]+Math.cos(a)*r,C[1]+Math.sin(a)*r,a,26+rnd()*6,3.6,0,'p'+i)});
 // unlock order: all primaries (stubs at n=0), then depth1, depth2, depth3, spread over 24 steps
 const later=seg.filter(q=>q.d>0).sort((a,b)=>a.d-b.d||a.id.localeCompare(b.id));const show=Math.round(later.length*f);
 const vis=new Set(later.slice(0,show));const op=.32+.68*f,col=`rgba(110,184,176,${op.toFixed(2)})`;
 let out='';seg.forEach(q=>{if(q.d===0){const k=.45+.55*Math.min(1,f*3),ex=q.x+(q.ex-q.x)*k,ey=q.y+(q.ey-q.y)*k,mx=q.x+(q.mx-q.x)*k,my=q.y+(q.my-q.y)*k;
   out+=`<path d="M${P(q.x)} ${P(q.y)} Q${P(mx)} ${P(my)} ${P(ex)} ${P(ey)}" stroke="${col}" stroke-width="${P(q.w)}" fill="none" stroke-linecap="round"/>`;}
  else if(vis.has(q)){out+=`<path d="M${P(q.x)} ${P(q.y)} Q${P(q.mx)} ${P(q.my)} ${P(q.ex)} ${P(q.ey)}" stroke="${col}" stroke-width="${P(Math.max(.8,q.w))}" fill="none" stroke-linecap="round"/>`;
   if(q.d===3&&f>=.75)out+=`<circle cx="${P(q.ex)}" cy="${P(q.ey)}" r="1.4" fill="${col}"/>`;}});
 // axon to the right: hint at 0, extends; myelin from n>=8; terminals at n>=20
 const ax0=C[0]+22,axL=16+f*46,ax1=ax0+axL;let axon=`<path d="M${ax0} ${C[1]} C${ax0+axL*.4} ${C[1]+6} ${ax0+axL*.7} ${C[1]-6} ${P(ax1)} ${C[1]+4}" stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round" ${n?'':'stroke-dasharray="3 3"'}/>`;
 if(f>=1/3){const m=Math.min(4,Math.floor((f*24-4)/4));for(let i=0;i<m;i++){const x=ax0+6+i*12;axon+=`<rect x="${x}" y="${C[1]-3.5}" width="9" height="7" rx="3.5" fill="rgba(231,236,239,${(op*.55).toFixed(2)})"/>`;}}
 if(f>=5/6){[-.6,0,.6].forEach(a=>{const ex=ax1+Math.cos(a)*12,ey=C[1]+4+Math.sin(a)*12;axon+=`<path d="M${P(ax1)} ${C[1]+4} L${P(ex)} ${P(ey)}" stroke="${col}" stroke-width="1.4"/><circle cx="${P(ex)}" cy="${P(ey)}" r="2.6" fill="${col}"/>`;});}
 const soma=`<path d="M${C[0]-22} ${C[1]} C${C[0]-24} ${C[1]-18} ${C[0]-6} ${C[1]-26} ${C[0]+8} ${C[1]-20} C${C[0]+22} ${C[1]-14} ${C[0]+26} ${C[1]+2} ${C[0]+20} ${C[1]+14} C${C[0]+12} ${C[1]+26} ${C[0]-8} ${C[1]+24} ${C[0]-16} ${C[1]+14} C${C[0]-21} ${C[1]+9} ${C[0]-21} ${C[1]+4} ${C[0]-22} ${C[1]}Z" fill="rgba(110,184,176,${(.14+.36*f).toFixed(2)})" stroke="${col}" stroke-width="2"/>`;
 const nuc=`<circle cx="${C[0]-1}" cy="${C[1]-1}" r="8" fill="rgba(231,236,239,${(.35+.55*f).toFixed(2)})"/><circle cx="${C[0]+1}" cy="${C[1]-3}" r="2.6" fill="rgba(36,49,58,${(.5+.4*f).toFixed(2)})"/>`;
 return `<svg viewBox="0 0 200 200" class="dendrite" role="img" aria-label="Neuron: ${n} of ${TOT} standards mastered"><defs><radialGradient id="glow" cx="50%" cy="48%" r="50%"><stop offset="0%" stop-color="#6eb8b0" stop-opacity="${(.08+f*.3).toFixed(2)}"/><stop offset="75%" stop-color="#6eb8b0" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="96" r="92" fill="url(#glow)"/>${out}${axon}${soma}${nuc}</svg>`;}
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function weight(q,now){const l=S.qLast[q.id];let w=q.kind==='scenario'?1.4:1;if(!l)return w;if(!l.ok)w+=2.4;if(now-l.t<36e5)w*=.15;return w;}
function pick(pool,n,used){const out=[];let c=pool.filter(q=>!used.has(q.id));const now=Date.now();
  while(out.length<n&&c.length){const ws=c.map(q=>weight(q,now)),tot=ws.reduce((a,b)=>a+b,0);let r=Math.random()*tot,k=0;
   for(;k<c.length-1;k++){r-=ws[k];if(r<=0)break;}out.push(c[k]);used.add(c[k].id);c.splice(k,1);}return out;}
function buildSession(stds,n){const used=new Set(),now=Date.now();let qs=[];
  const due=stds.filter(id=>M.isDue(S.stats[id],now));due.forEach(id=>{qs=qs.concat(pick(BY[id],1,used));});
  let i=0;while(qs.length<n&&i<200){const id=stds[i%stds.length];
   const needSc=!S.stats[id].attempts.some(a=>a.sc&&a.ok);const pool=needSc&&i<stds.length?BY[id].filter(q=>q.kind==='scenario'):BY[id];
   qs=qs.concat(pick(pool.length?pool:BY[id],1,used));i++;}
  return shuffle(qs).slice(0,n);}
function parse(){const h=location.hash.replace(/^#/,'')||'/';const [p,q]=h.split('?');const params=new URLSearchParams(q||'');return{path:p,params};}
function tag(id){const[c,t]=M.label(S.stats[id],Date.now());return`<span class="tag t-${c}">${t}</span>`;}
function bar(id){const a=M.acc(S.stats[id]);return`<span class="bar" title="recent accuracy"><i style="width:${a===null?0:Math.round(a*100)}%"></i></span>`;}
function home(){const list=M.rtiList(S.stats,IDS,Date.now()),top=list.slice(0,6);
  const last=S.history[0];
  app.innerHTML=`<div class="hero"><div>${ReadAloud.barHTML('#home-intro','Read the introduction aloud')}<div id="home-intro"><h1><span class="rsent">Hi! Ten minutes, then you're done.</span></h1>
  <p class="muted">${ReadAloud.sentencesHTML('Practice your RTI list, or try a station you can actually mess with. Get to 80% on 2 different days and a standard grows a new branch.')}</p></div>
  <label class="muted"><input type="checkbox" id="sprint" ${S.settings.sprint?'checked':''}> Optional speed bonus on quizzes</label> · <label class="muted"><input type="checkbox" id="snd" ${S.settings.sound?'checked':''}> Sound</label></div>
  <div class="statbox">${dendrite(mastered())}<div class="stats3"><span><b>${S.points}</b>Points</span><span><b>${mastered()}<small>/${TOT}</small></b>Mastered</span><span><b>${S.streak}</b>Day streak</span><span><b>${last?last.correct+'/'+last.total:'—'}</b>Last run</span></div></div></div>
  <div class="card"><h2 style="margin-top:0">My RTI list</h2><p class="muted">Standards you haven't mastered yet, weakest first. ${S.placementDone?'':'Take the placement check first so this list knows where you are.'}</p>
  ${S.placementDone?'':'<a class="btn" href="#/placement">Start placement check</a>'}
  ${top.length?top.map(id=>`<div class="row"><span><b>${id}</b> ${esc(STD[id].title)}</span><span style="display:flex;gap:8px;align-items:center">${bar(id)}${tag(id)}<a class="btn alt" href="#/learn/${id}">Learn</a><a class="btn alt" href="#/practice?std=${id}">Practice</a></span></div>`).join(''):'<p>🎉 Everything is mastered. Keep up your review checks!</p>'}
  ${list.length?`<a class="btn" href="#/practice?std=${top.slice(0,3).join(',')}">Practice my top 3 (10 questions)</a>`:''}</div>
  <div class="card"><h2 style="margin-top:0">Hands-on stations</h2><p class="muted">${S.labsCleared.length}/${Labs.LABS.length} done</p><div class="labgrid">${Labs.LABS.map(l=>`<a class="labtile ${S.labsCleared.includes(l.id)?'done':''}" href="#/lab/${l.id}"><b>${esc(l.title)}</b><span class="muted">${l.standard}</span></a>`).join('')}</div></div>
  <div class="card"><h2 style="margin-top:0">Units</h2>${D.worlds.map(w=>`<div class="row"><span><b>${esc(w.title)}</b> <span class="muted">${esc(w.blurb)}</span></span><a class="btn alt" href="#/practice?std=${w.standards.join(',')}">Practice</a></div>`).join('')}</div>
  <div class="card"><p><button class="btn alt" id="reset">Reset all progress</button></p></div>`;
  $('#sprint').onchange=e=>{S.settings.sprint=e.target.checked;save();};$('#snd').onchange=e=>{S.settings.sound=e.target.checked;save();};
  $('#reset').onclick=()=>{const d=document.createElement('div');d.className='dlg-back';d.innerHTML='<div class="dlg" role="alertdialog" aria-modal="true" aria-labelledby="dlg-t"><p id="dlg-t"><b>Erase all progress on this device?</b></p><p class="muted">This can\'t be undone.</p><div class="dlg-row"><button class="btn alt" id="dlg-no">Cancel</button><button class="btn danger" id="dlg-yes">Erase</button></div></div>';document.body.appendChild(d);const close=()=>{d.remove();$('#reset')&&$('#reset').focus();};d.querySelector('#dlg-no').onclick=close;d.onclick=e=>{if(e.target===d)close();};d.onkeydown=e=>{if(e.key==='Escape')close();if(e.key==='Tab'){const b=[...d.querySelectorAll('button')],i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?b.length-1:1))%b.length].focus();}};d.querySelector('#dlg-yes').onclick=()=>{try{localStorage.removeItem(KEY);}catch(e){}S=fresh();d.remove();home();};d.querySelector('#dlg-no').focus();};}
function makeCode(){var v=localStorage.getItem(KEY);var o={};if(v){try{o=JSON.parse(v);delete o.name;}catch(e){o={};}}return 'DL7-'+btoa(unescape(encodeURIComponent(JSON.stringify(o))));}
function useCode(c){c=String(c||'').replace(/\s+/g,'');if(c.indexOf('DL7-')!==0)return false;var o;try{o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));}catch(e){return false;}
 if(!o||typeof o!=='object'||Array.isArray(o)||o.v!==1||!o.stats||typeof o.stats!=='object')return false;delete o.name;var j=JSON.stringify(o);if(j.length>200000)return false;
 try{localStorage.setItem(KEY,j);}catch(e){return false;}S=load();return true;}
function resumeCard(){var s=document.createElement('section');s.className='card';s.id='resume';
 s.innerHTML=ReadAloud.barHTML('#resume-read','Read the resume code directions aloud')+'<div id="resume-read"><h2><span class="rsent">Resume code</span></h2><p>'+ReadAloud.sentencesHTML('Copy this code and keep it somewhere safe, like a note or your Google Doc. Use it to move your progress to another device, or to get it back if this page forgets it. Next time, paste it below.')+'</p></div><textarea id="resume-out" readonly rows="3" aria-label="Your resume code"></textarea><p><button type="button" class="btn alt" id="resume-copy">Copy code</button></p><label for="resume-in"><b>Paste a code from last time</b></label><textarea id="resume-in" rows="3" autocomplete="off" spellcheck="false"></textarea><p><button type="button" class="btn" id="resume-load">Load my progress</button></p><p id="resume-msg" role="status" aria-live="polite"></p>';
 app.appendChild(s);var out=s.querySelector('#resume-out'),inp=s.querySelector('#resume-in'),msg=s.querySelector('#resume-msg');out.value=makeCode();
 s.querySelector('#resume-copy').onclick=function(){out.value=makeCode();out.focus();out.select();var done=function(){msg.textContent='Copied. Paste it somewhere safe.';},fb=function(){try{if(document.execCommand('copy')){done();return;}}catch(e){}msg.textContent='Code selected. Press Ctrl+C to copy it.';};
  try{if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(out.value).then(done,fb);return;}}catch(e){}fb();};
 s.querySelector('#resume-load').onclick=function(){if(useCode(inp.value)){route();var m=document.getElementById('resume-msg');if(m)m.textContent='Progress loaded.';}else msg.textContent='That code did not work. Check that you copied all of it.';};}
function progress(){const now=Date.now();app.innerHTML=`<h1>My progress</h1>${ReadAloud.barHTML('#prog-intro','Read how mastery works')}<div id="prog-intro"><p class="muted">${ReadAloud.sentencesHTML('Mastered = at least 80% on your recent questions, on 2 different days, including a scenario question. Then you get review checks after 1, 3, and 7 days. A miss on a mastered standard sends it back to practice.')}</p></div>
  <div class="card">${IDS.map(id=>{const s=S.stats[id],need=s.status==='mastered'?(s.nextReview?`Next review ${new Date(s.nextReview).toLocaleDateString()}`:'All review checks passed'):M.why(s).join(' · ');
   return`<div class="row"><span><b>${id}</b> ${esc(STD[id].title)}<br><span class="muted">${esc(need)}</span></span><span style="display:flex;gap:8px;align-items:center">${bar(id)}${tag(id)}<a class="btn alt" href="#/practice?std=${id}">Go</a></span></div>`;}).join('')}</div>`;}
function links(){const base=location.href.split('#')[0];
  app.innerHTML=`<h1>Teacher assign links</h1>${ReadAloud.barHTML('#teach-intro','Read these directions aloud')}<div id="teach-intro"><p class="muted">${ReadAloud.sentencesHTML('Post these in Schoology (or Google Classroom). Each opens practice on those standards. Students\' progress stays on their own Chromebook. Students can copy a resume code from My progress to move their work to another device.')}</p></div>
  <div class="card"><h2 style="margin-top:0">Make a group link</h2>${IDS.map(id=>`<label style="display:inline-block;margin:4px 12px 4px 0"><input type="checkbox" value="${id}"> ${id}</label>`).join('')}
  <p><code id="glink">Select standards above</code></p><button class="btn" id="gcopy">Copy link</button></div>
  <div class="card"><a class="btn alt" href="#/placement">Placement link</a> <code>${esc(base)}#/placement</code></div>
  <div class="card"><h2 style="margin-top:0">One standard</h2>${IDS.map(id=>`<div class="row"><span><b>${id}</b> ${esc(STD[id].title)} <span class="muted">(${BY[id].length} items)</span></span><code>${esc(base)}#/practice?std=${id}</code></div>`).join('')}</div>`;
  const upd=()=>{const s=[...app.querySelectorAll('input[type=checkbox]:checked')].map(c=>c.value);$('#glink').textContent=s.length?`${base}#/practice?std=${s.join(',')}`:'Select standards above';};
  app.querySelectorAll('input[type=checkbox]').forEach(c=>c.onchange=upd);
  $('#gcopy').onclick=()=>{const t=$('#glink').textContent;if(navigator.clipboard&&t.startsWith('http'))navigator.clipboard.writeText(t).then(()=>{$('#gcopy').textContent='Copied!';},()=>{});};}
let timer=0,keyH=null;
function quiz(qs,mode,onDone){let i=0,right=0,combo=0,pts=0;const res=[];const sprint=S.settings.sprint&&mode!=='Placement';
  function cleanup(){clearInterval(timer);if(keyH)document.removeEventListener('keydown',keyH);keyH=null;}
  function show(){cleanup();if(window.ReadAloud)ReadAloud.stop();if(i>=qs.length){finishSession({mode,correct:right,total:qs.length,points:pts});return onDone(res,right,pts);}const q=qs[i];const ch=shuffle([{t:q.correct,ok:true},...q.distractors.map(t=>({t,ok:false}))]);let left=40,answered=false,hinted=false;
   app.innerHTML=`<div id="qwrap"><p class="muted">${mode} · ${i+1} / ${qs.length}${combo>=2?` · combo ${combo}`:''}${sprint?` · <span id="clock">⏱ 40s</span>`:''}</p>
   <div class="pbar"><i style="width:${i/qs.length*100}%"></i></div>
   ${ReadAloud.barHTML('#q-read','Read this question and the answer choices aloud')}
   <div class="card"><p class="muted"><span class="tag t-new">${q.standard}</span> ${esc(STD[q.standard].title)}${q.kind==='scenario'?' · <span class="tag t-review">Scenario</span>':''}</p>
   <div id="q-read"><p class="qprompt" style="font-size:18px">${ReadAloud.sentencesHTML(q.prompt)}</p>${ch.map((c,k)=>{const letter='ABCD'[k];const say=letter+'. '+c.t;return `<div class="choice-row"><button class="choice" data-k="${k}"><span class="rsent" id="ch${k}">${esc(say)}</span></button>${ReadAloud.iconHTML(say,'ch'+k,'Read answer '+letter+' aloud')}</div>`;}).join('')}</div>
   <p class="muted" id="hintrow">${mode==='Placement'?'':'<button class="btn alt" id="hint">50/50 hint</button> '}<span class="keyhint">Keys 1–4 or A–D</span></p><div id="fb"></div></div></div>`;
   if(sprint)timer=setInterval(()=>{left=Math.max(0,left-1);const c=$('#clock');if(c)c.textContent=`⏱ ${left}s`;},1000);
   if($('#hint'))$('#hint').onclick=()=>{if(answered||hinted)return;hinted=true;const wrong=[...app.querySelectorAll('.choice')].filter((x,k)=>!ch[k].ok);shuffle(wrong).slice(0,2).forEach(x=>{x.disabled=true;x.style.opacity=.25;const icon=x.parentElement&&x.parentElement.querySelector('.icon-read');if(icon)icon.disabled=true;});$('#hint').disabled=true;};
   const pickK=k=>{if(answered)return;const b=app.querySelector(`.choice[data-k="${k}"]`);if(!b||b.disabled)return;answered=true;if(window.ReadAloud)ReadAloud.stop();clearInterval(timer);const c=ch[k];
    app.querySelectorAll('.choice').forEach((x,j)=>{x.disabled=true;if(ch[j].ok)x.classList.add('ok');});if(!c.ok)b.classList.add('bad');$('#hintrow').style.display='none';
    const now=Date.now();S.qLast[q.id]={t:now,ok:c.ok};let ev='ok';if(mode!=='Placement'){ev=M.record(S.stats[q.standard],c.ok,q.kind==='scenario',now,hinted);}
    let gain=0;if(c.ok&&hinted&&mode!=='Placement'){right++;combo=0;gain=5;pts+=gain;sound('ok');}else if(c.ok){right++;combo++;gain=hinted&&mode!=='Placement'?5:10+(sprint&&left>15?2:0)+(combo>=3?2:0);pts+=gain;sound('ok');}else{combo=0;sound('bad');const w=$('#qwrap');w.classList.add('shake');setTimeout(()=>w.classList.remove('shake'),300);}
    res.push({q,ok:c.ok,ev});save();
    const msg=ev==='mastered'?'<p>🌟 <b>'+ReadAloud.sentencesHTML('You mastered '+q.standard+'!')+'</b> '+ReadAloud.sentencesHTML('A new branch grows. Review check in 1 day.')+'</p>':ev==='reverted'?'<p>↩️ '+ReadAloud.sentencesHTML(q.standard+' goes back to practice. You\'ll get it back!')+'</p>':ev==='review-passed'?'<p>✅ '+ReadAloud.sentencesHTML('Review check passed.')+'</p>':'';
    if(ev==='mastered')sound('win');
    const head=c.ok?(hinted&&mode!=='Placement'?'Correct! Hinted answers count as half credit. +':'Yes. +')+gain:'Not that one.';
    $('#fb').innerHTML=`<div class="why">${ReadAloud.barHTML('#fb-read','Read the explanation aloud')}<div id="fb-read"><p><b>${ReadAloud.sentencesHTML(head)}</b> ${ReadAloud.sentencesHTML(q.why||'')}</p>${msg}</div></div><button class="btn" id="next">${i+1<qs.length?'Next':'Finish'}</button>`;
    $('#next').onclick=()=>{i++;show();};$('#next').focus();};
   app.querySelectorAll('.choice').forEach(b=>b.onclick=()=>pickK(+b.dataset.k));
   keyH=e=>{const tag=document.activeElement&&document.activeElement.tagName;if((e.key==='Enter'||e.key===' ')&&(tag==='BUTTON'||tag==='A'||tag==='INPUT'||tag==='TEXTAREA'))return;const m={'1':0,'2':1,'3':2,'4':3,a:0,b:1,c:2,d:3}[e.key.toLowerCase()];if(m!==undefined&&!answered)pickK(m);else if(e.key==='Enter'&&answered&&$('#next'))$('#next').click();};document.addEventListener('keydown',keyH);}
  quiz.cleanup=cleanup;show();}
function practice(params){let stds=(params.get('std')||'').split(',').map(s=>s.trim().toUpperCase().replace(/^7\./,'7.')).filter(s=>BY[s]);
  if(!stds.length)stds=M.rtiList(S.stats,IDS,Date.now()).slice(0,3);if(!stds.length)stds=IDS;
  const qs=buildSession(stds,+params.get('n')||10);
  quiz(qs,'Practice',(res,right,pts)=>{const weak=stds.slice().sort((a,b)=>(M.acc(S.stats[a])??0)-(M.acc(S.stats[b])??0)).find(id=>Labs.BY_STD[id]);const lab=weak&&Labs.BY_STD[weak];app.innerHTML=`${ReadAloud.barHTML('#done-read','Read the session summary aloud')}<div id="done-read"><h1><span class="rsent">Session done: ${right}/${res.length}</span></h1><p class="muted">${ReadAloud.sentencesHTML('+'+pts+' points. '+S.streak+'-day streak.')}</p></div>${lab?`<a class="card labtile" href="#/lab/${lab.id}" style="display:block"><span class="muted">Try it yourself</span><br><b>${esc(lab.title)}</b><br><span class="muted">${esc(lab.blurb)}</span></a>`:''}<div class="card">${stds.map(id=>`<div class="row"><span><b>${id}</b> ${esc(STD[id].title)}<br><span class="muted">${esc(S.stats[id].status==='mastered'?'Mastered':M.why(S.stats[id]).join(' · '))}</span></span><span style="display:flex;gap:8px;align-items:center">${bar(id)}${tag(id)}</span></div>`).join('')}</div>
   <a class="btn" href="#/practice?std=${stds.join(',')}&r=${Date.now()}">Practice again</a><a class="btn alt" href="#/">Home</a>`;});}
function placement(){app.innerHTML=`<h1>Placement check</h1>${ReadAloud.barHTML('#place-read','Read the placement instructions aloud')}<div class="card" id="place-read"><p>${ReadAloud.sentencesHTML(IDS.length*2+' questions, 2 per standard, about 15–20 minutes. No pressure: this only tells Dendrite Lab where to start you.')}</p><p class="muted">${ReadAloud.sentencesHTML('Each standard will be marked Strong (2/2), Shaky (1/2), or Not yet (0/2).')}</p><button class="btn" id="go">Start</button> <a class="btn alt" href="#/">Back</a></div>`;
  $('#go').onclick=()=>{const used=new Set();let qs=[];IDS.forEach(id=>{const sc=BY[id].filter(q=>q.kind==='scenario'),rc=BY[id].filter(q=>q.kind!=='scenario');qs=qs.concat(pick(sc.length?sc:rc,1,used),pick(rc,1,used));});
   quiz(qs,'Placement',res=>{const n={};res.forEach(r=>{n[r.q.standard]=(n[r.q.standard]||0)+(r.ok?1:0);});IDS.forEach(id=>{const s=S.stats[id];s.placement=M.placementLabel(n[id]||0);});S.placementDone=Date.now();save();
    app.innerHTML=`<h1>Placement results</h1><div class="card">${IDS.map(id=>`<div class="row"><span><b>${id}</b> ${esc(STD[id].title)}</span><span class="tag t-${S.stats[id].placement}">${{strong:'Strong',shaky:'Shaky',not:'Not yet'}[S.stats[id].placement]}</span></div>`).join('')}</div><a class="btn" href="#/">See my RTI list</a>`;});};}
function learnIndex(){app.innerHTML=`<h1>Learn</h1>${ReadAloud.barHTML('#learn-intro','Read the introduction aloud')}<div id="learn-intro"><p class="muted">${ReadAloud.sentencesHTML('Short lessons for every Grade 7 standard. Read one, try its station, then practice.')}</p></div>${D.worlds.map((w,wi)=>`<div class="card">${ReadAloud.barHTML('#unit-'+wi,'Read the '+w.title+' lessons aloud')}<div id="unit-${wi}"><h2 style="margin-top:0"><span class="rsent">${esc(w.title)}</span></h2><p class="muted">${ReadAloud.sentencesHTML(w.blurb)}</p>${w.standards.map(id=>`<div class="row"><span><span class="rsent">${esc(id+' '+STD[id].title)}</span><br><span class="muted">${ReadAloud.sentencesHTML(STD[id].idea)}</span></span><span style="display:flex;gap:8px;align-items:center">${tag(id)}<a class="btn alt" href="#/learn/${id}">Lesson</a></span></div>`).join('')}</div></div>`).join('')}`;}
function diag(id){const g=(window.DL_DIAG||{})[id];if(!g||!g.length)return '';return `<div class="card diagrams"><h2 style="margin-top:0"><span class="rsent">Models and diagrams</span></h2>${g.map(x=>`<figure class="diagram"><div class="dscroll" tabindex="0" aria-label="${esc(x.title)}" data-no-read>${x.svg}</div><span class="dhint" data-no-read>Swipe sideways to see the whole diagram.</span><figcaption>${ReadAloud.sentencesHTML(x.title+'. '+x.caption)}</figcaption></figure>`).join('')}</div>`;}
function learn(id){const s=STD[id];if(!s){learnIndex();return;}const lab=Labs.BY_STD[id];const i=IDS.indexOf(id),nx=IDS[i+1];const R=ReadAloud.sentencesHTML;
  app.innerHTML=`<p class="muted"><a href="#/learn">Learn</a> · ${esc(id)}</p>
  ${ReadAloud.barHTML('#lesson-read','Read this lesson aloud')}
  <div id="lesson-read">
  <h1><span class="rsent">${esc(s.title)}</span></h1>
  <div class="card std"><p class="muted" style="margin:0 0 4px"><span class="rsent">${esc('Tennessee standard '+id)}</span></p><p style="margin:0">${R(s.text)}</p></div>
  <div class="card"><h2 style="margin-top:0"><span class="rsent">Big idea</span></h2><p><b>${R(s.idea)}</b></p>${s.learn.map(p=>`<p>${R(p)}</p>`).join('')}${s.mnemonic?`<p class="muted"><span class="rsent">Memory hook:</span> <b>${R(s.mnemonic)}</b></p>`:''}</div>
  ${diag(id)}
  <div class="card"><h2 style="margin-top:0"><span class="rsent">Key words</span></h2><p class="muted">${R('Tap a word to see a picture.')}</p>${s.vocab.map(v=>`<div class="row"><button type="button" class="keyword" data-vocab="${esc(v[0])}" data-def="${esc(v[1])}" aria-haspopup="dialog" aria-label="${esc(v[0]+', show the picture and definition')}"><span class="rsent">${esc(v[0])}</span></button><span class="muted" style="flex:1;min-width:200px">${R(v[1])}</span></div>`).join('')}</div>
  <div class="card"><h2 style="margin-top:0"><span class="rsent">Watch out</span></h2><p>${R(s.mistake)}</p></div>
  </div>
  <div class="card">${lab?`<a class="btn" href="#/lab/${lab.id}">Try the station: ${esc(lab.title)}</a>`:''}<a class="btn ${lab?'alt':''}" href="#/practice?std=${id}">Practice 10 questions</a>${nx?`<a class="btn alt" href="#/learn/${nx}">Next lesson</a>`:''}</div>`;}
function labsPage(){app.innerHTML=`<h1>Hands-on stations</h1>${ReadAloud.barHTML('#labs-intro','Read the introduction aloud')}<div id="labs-intro"><p class="muted">${ReadAloud.sentencesHTML('Each station takes about 6–8 minutes. Finish one for +25 points.')}</p></div><div class="labgrid">${Labs.LABS.map(l=>`<a class="labtile card ${S.labsCleared.includes(l.id)?'done':''}" href="#/lab/${l.id}"><b>${esc(l.title)}</b> ${S.labsCleared.includes(l.id)?'✓':''}<br><span class="muted">${l.standard} · ${esc(l.blurb)}</span></a>`).join('')}</div>`;}
function route(){const{path,params}=parse();window.scrollTo(0,0);if(window.ReadAloud)ReadAloud.stop();if(window.Vocab)Vocab.close();if(quiz.cleanup)quiz.cleanup();Labs.stop();
  if(path.startsWith('/lab/')){Labs.render(app,path.slice(5),{sound,clear:clearLab});return;}if(path==='/labs'){labsPage();return;}
  if(path==='/learn')learnIndex();else if(path.startsWith('/learn/'))learn(decodeURIComponent(path.slice(7)));else if(path==='/practice')practice(params);else if(path==='/placement')placement();else if(path==='/progress'){progress();resumeCard();}else if(path==='/teacher-ftzhlufl')links();else home();}
window.addEventListener('hashchange',route);route();
})();
