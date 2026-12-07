// Picture cards for lesson key words. Images are local files listed in vocab-images.js.
(function(){
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function slug(term){return String(term||'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');}
let lastFocus=null;
function close(){
  const back=document.getElementById('vocab-back');
  if(!back)return;
  back.remove();
  document.body.style.overflow='';
  const backTo=lastFocus;
  lastFocus=null;
  if(backTo&&backTo.isConnected){try{backTo.focus();}catch(e){}}
}
function focusables(root){
  return [...root.querySelectorAll('button, [href], input, textarea, select, [tabindex]:not([tabindex="-1"])')].filter(el=>!el.disabled);
}
function onKey(e){
  const back=document.getElementById('vocab-back');
  if(!back)return;
  if(e.key==='Escape'){
    e.preventDefault();
    e.stopPropagation();
    if(window.ReadAloud)ReadAloud.stop();
    close();
    return;
  }
  if(e.key!=='Tab')return;
  const items=focusables(back);
  if(!items.length)return;
  const first=items[0],last=items[items.length-1];
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
  else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
}
function openCard(term,def,opener){
  close();
  if(window.ReadAloud)ReadAloud.stop();
  lastFocus=opener||null;
  const meta=(window.VOCAB_IMAGES||{})[slug(term)];
  const back=document.createElement('div');
  back.id='vocab-back';
  back.className='vocab-back';
  const credit = meta ? (esc(meta.credit || '') + (meta.source ? '<br><a href="' + esc(meta.source) + '">' + esc(meta.source) + '</a>' : '')) : '';
  const fig=meta?'<figure class="vocab-fig"><img src="'+esc(meta.src)+'" alt="'+esc(meta.alt)+'" width="400" height="280"><figcaption class="vocab-credit" data-no-read>'+credit+'</figcaption></figure>':'';
  const bar=window.ReadAloud?ReadAloud.barHTML('#vocab-read','Read the word and its definition aloud',{before:term,beforeEl:'vocab-title'}):'';
  const defHtml=window.ReadAloud?ReadAloud.sentencesHTML(def):esc(def);
  back.innerHTML='<div class="vocab-card" role="dialog" aria-modal="true" aria-labelledby="vocab-title" aria-describedby="vocab-def">'+
    '<button type="button" class="vocab-x btn alt" aria-label="Close">Close</button>'+
    '<h2 id="vocab-title">'+esc(term)+'</h2>'+
    fig+bar+
    '<div id="vocab-read"><p id="vocab-def" class="vocab-def">'+defHtml+'</p></div>'+
    '<p class="muted vocab-hint" data-no-read>Press Esc, or tap outside this card, to close.</p>'+
    '</div>';
  document.body.appendChild(back);
  document.body.style.overflow='hidden';
  const img=back.querySelector('img');
  if(img)img.addEventListener('error',()=>{const f=img.closest('figure');if(f)f.remove();});
  back.addEventListener('click',e=>{if(e.target===back){if(window.ReadAloud)ReadAloud.stop();close();}});
  back.querySelector('.vocab-x').addEventListener('click',()=>{if(window.ReadAloud)ReadAloud.stop();close();});
  back.addEventListener('keydown',onKey);
  back.querySelector('.vocab-x').focus();
}
document.addEventListener('click',e=>{
  const btn=e.target.closest&&e.target.closest('.keyword');
  if(!btn)return;
  e.preventDefault();
  openCard(btn.getAttribute('data-vocab')||'',btn.getAttribute('data-def')||'',btn);
});
window.Vocab={close,slug,openCard};
})();
