// Dendrite Lab 7: hands-on stations for Tennessee Grade 7 science (static, no network).
(function(){
const C={bg:'#0b0f12',line:'#1c242b',panel:'#151b20',teal:'#6eb8b0',rose:'#c97a74',sand:'#c4b08a',gray:'#8a969e',dim:'#5c6870',fg:'#e7ecef',green:'#2bb673',blue:'#5a9bd4',yellow:'#e0c35a',purple:'#a58ad8'};
const LABS=[
 {id:'molecule',title:'Molecule Builder',blurb:'Snap atoms together. Same atoms, new arrangement, new substance.',standard:'7.PS1.1'},
 {id:'detective',title:'Property Detective',blurb:'Measure properties before and after. Did a new substance form?',standard:'7.PS1.2'},
 {id:'particles',title:'Particle Box',blurb:'Heat it, cool it, squeeze it. Watch particles move and rearrange.',standard:'7.PS1.3'},
 {id:'balance',title:'Atom Balance',blurb:'Change coefficients until every atom on the left shows up on the right.',standard:'7.PS1.4'},
 {id:'thermo',title:'Thermometer Lab',blurb:'Mix substances and measure. Does the reaction release or store energy?',standard:'7.PS3.1'},
 {id:'lunch',title:'Follow Your Lunch',blurb:'Digest food, deliver it to a cell, then build with it or burn it.',standard:'7.PS3.2'},
 {id:'cell',title:'Cell Explorer',blurb:'Tap organelles in plant and animal cells. Find who does each job.',standard:'7.LS1.1'},
 {id:'microbe',title:'Microbe Sorter',blurb:'Read the cell clues. Sort each organism into its domain or kingdom.',standard:'7.LS1.2'},
 {id:'systems',title:'Body Systems Switchboard',blurb:'Stack the levels, then switch on every system a task needs.',standard:'7.LS1.3'},
 {id:'growth',title:'Growth Lab',blurb:'Pick a breed, set food and space. Is it genes or environment?',standard:'7.LS1.4'},
 {id:'reflex',title:'Reaction Pathway',blurb:'Test your reaction time, then trace signals from receptor to muscle.',standard:'7.LS1.5'},
 {id:'clone',title:'Clone or Mix',blurb:'Make offspring two ways, then release a disease. Who survives?',standard:'7.LS1.6'},
 {id:'jar',title:'Sealed Jar Lab',blurb:'Plants, snails, yeast, light and dark. Track oxygen and carbon dioxide.',standard:'7.LS1.7'},
 {id:'carbon',title:'Carbon Atom Journey',blurb:'Move one carbon atom around an ecosystem. Watch energy leave as heat.',standard:'7.LS2.1'},
 {id:'genezoom',title:'Gene to Trait Zoom',blurb:'Zoom from chromosome to gene to protein to trait.',standard:'7.LS3.1'},
 {id:'mutation',title:'Mutation Lab',blurb:'Change one DNA letter. Is the effect neutral, harmful, or helpful?',standard:'7.LS3.2'},
 {id:'punnett',title:'Punnett Builder',blurb:'Choose parents, fill the square, then breed 100 offspring.',standard:'7.LS3.3'},
 {id:'prosthetic',title:'Prosthetic Design Studio',blurb:'Design a leg for three clients. Meet the criteria within the budget.',standard:'7.ETS1.1'}];
const BY_STD=Object.fromEntries(LABS.map(l=>[l.standard,l]));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let raf=0,tmo=0;function stopAnim(){cancelAnimationFrame(raf);raf=0;clearTimeout(tmo);tmo=0;}
function loop(fn){stopAnim();let last=performance.now();const t=now=>{const dt=Math.min(.05,(now-last)/1000);last=now;fn(dt,now);raf=requestAnimationFrame(t);};raf=requestAnimationFrame(t);}
// Station shell: state, steps [{prompt,why,hint,check(s)}], view(s)->svg/html, controls(s)->html, bind(root,s,set)
function station(root,cfg,api){
 const s=Object.assign({},JSON.parse(JSON.stringify(cfg.state)));let step=0,done=false;s._step=0;
 function set(patch){Object.assign(s,patch||{});render(false);}
 function render(full){
  const st=cfg.steps[step],ok=!done&&st.check(s);
  const R=ReadAloud.sentencesHTML;
  if(full||!root.querySelector('#lab-view')){
   if(full&&root.querySelector('#lab-view'))ReadAloud.stop();
   root.innerHTML=`<p class="muted">${cfg.standard} · ${esc(cfg.kicker)} · <a href="#/learn/${cfg.standard}">Read the lesson</a></p>
   ${ReadAloud.barHTML('#lab-intro','Read the station introduction aloud')}
   <div id="lab-intro"><h1><span class="rsent">${esc(cfg.title)}</span></h1><p class="muted">${R(cfg.blurb)}</p></div>
   <div class="card lab-stage" id="lab-view"></div><div id="lab-ctrl" class="card"></div>
   <div class="card" id="lab-stepcard">${ReadAloud.barHTML('#lab-read','Read this step aloud')}<div id="lab-step" aria-live="polite"></div></div>`;}
  root.querySelector('#lab-view').innerHTML=cfg.view(s);
  if(full||cfg.rebuildControls){root.querySelector('#lab-ctrl').innerHTML=cfg.controls(s);cfg.bind(root,s,set);}
  const box=root.querySelector('#lab-step');
  const readBtn=root.querySelector('#lab-stepcard .read-btn');
  if(readBtn)readBtn.setAttribute('aria-label',done?'Read the station summary aloud':'Read this step aloud');
  const stepHTML=done
    ?`<div id="lab-read"><p><b>${R('Station done. +25 points.')}</b></p><p>${R(cfg.summary)}</p></div><a class="btn" href="#/practice?std=${cfg.standard}">10 questions on ${cfg.standard}</a><a class="btn alt" href="#/labs">More stations</a>`
    :`<div id="lab-read"><p class="muted">${R('Can you… '+(step+1)+' of '+cfg.steps.length)}</p><p><b>${R(st.prompt)}</b></p>${!ok&&st.hint?`<p class="muted">${R(st.hint)}</p>`:''}${ok?`<div class="why">${R(st.why)}</div>`:''}</div>${ok?`<button class="btn" id="lab-next">${step+1>=cfg.steps.length?'Finish station':'Got it — next'}</button>`:''}`;
  const key=done?'done':step+'|'+(ok?1:0);
  if(box.dataset.key!==key){box.dataset.key=key;box.innerHTML=stepHTML;}
  const nb=box.querySelector('#lab-next');if(nb)nb.onclick=()=>{api.sound('ok');if(step+1>=cfg.steps.length){done=true;api.clear(cfg.id);api.sound('win');}else{step++;s._step=step;if(cfg.onStep)cfg.onStep(s,step);}render(true);};
 }
 render(true);
 if(cfg.animate)cfg.animate(s,()=>{const v=root.querySelector('#lab-view');if(!v)return;v.innerHTML=cfg.view(s);const st=cfg.steps[step];if(!done&&st.check(s)&&!root.querySelector('#lab-next'))render(false);},()=>render(false));
}
const slider=(k,label,min,max,v,step=1,unit='')=>`<label class="ctl"><span>${esc(label)} <b data-v="${k}">${v}</b>${unit}</span><input type="range" data-k="${k}" min="${min}" max="${max}" step="${step}" value="${v}" aria-label="${esc(label)}"></label>`;
const choice=(k,label,opts,v)=>`<div class="ctl"><span>${esc(label)}</span><div>${opts.map(o=>`<button class="btn ${o.id===v?'':'alt'}" data-c="${k}" data-id="${o.id}" aria-pressed="${o.id===v}">${esc(o.label)}</button>`).join('')}</div></div>`;
const act=(a,label,cls='',arg='')=>`<button class="btn ${cls}" data-act="${a}" data-arg="${esc(arg)}">${esc(label)}</button>`;
// bind sliders (data-k), choices (data-c), actions (data-act -> acts[a](s,arg) returns a patch), svg picks (data-pick on #lab-view)
function bindAll(root,s,set,acts,onPick){
 root.querySelectorAll('#lab-ctrl input[data-k]').forEach(i=>i.oninput=()=>{const p={};p[i.dataset.k]=+i.value;const b=root.querySelector(`[data-v="${i.dataset.k}"]`);if(b)b.textContent=i.value;if(acts&&acts._slide)Object.assign(p,acts._slide(s,i.dataset.k,+i.value)||{});set(p);});
 root.querySelectorAll('#lab-ctrl [data-c]').forEach(b=>b.onclick=()=>{const p={};p[b.dataset.c]=b.dataset.id;if(acts&&acts._choose)Object.assign(p,acts._choose(s,b.dataset.c,b.dataset.id)||{});set(p);root.querySelectorAll(`[data-c="${b.dataset.c}"]`).forEach(x=>{x.classList.toggle('alt',x.dataset.id!==b.dataset.id);x.setAttribute('aria-pressed',x.dataset.id===b.dataset.id);});});
 root.querySelectorAll('#lab-ctrl [data-act]').forEach(b=>b.onclick=()=>{const f=acts&&acts[b.dataset.act];if(f)set(f(s,b.dataset.arg)||{});});
 const v=root.querySelector('#lab-view');if(v)v.onclick=e=>{const t=e.target.closest&&e.target.closest('[data-pick]');if(t&&onPick)set(onPick(s,t.getAttribute('data-pick'))||{});};
}
const svg=(vb,inner,label='')=>`<svg viewBox="${vb}" class="lab-svg" role="img" aria-label="${esc(label)}">${inner}</svg>`;
const circ=(x,y,r,f,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${extra}/>`;
const rect=(x,y,w,h,f,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`;
const txt=(x,y,t,f=C.gray,sz=12,a='middle',extra='')=>`<text x="${x}" y="${y}" fill="${f}" font-size="${sz}" text-anchor="${a}" ${extra}>${esc(t)}</text>`;
const line=(x1,y1,x2,y2,c=C.dim,w=2,extra='')=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
const table=(head,rows)=>`<div style="overflow-x:auto"><table class="dtable"><thead><tr>${head.map(h=>`<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const rnd=(a,b)=>a+Math.random()*(b-a);
const DEF={};

// 7.PS1.1 Molecule Builder
DEF.molecule=()=>{const EL={C:{n:'carbon',c:'#3a3f44',t:'#e7ecef'},H:{n:'hydrogen',c:'#e7ecef',t:'#0b0f12'},O:{n:'oxygen',c:'#c95b55',t:'#fff'},N:{n:'nitrogen',c:'#5a7bd4',t:'#fff'}};
 const KNOWN={'H2O':'water','CO2':'carbon dioxide','O2':'oxygen gas','CH4':'methane','NH3':'ammonia','H2O2':'hydrogen peroxide','H2':'hydrogen gas','N2':'nitrogen gas','CO':'carbon monoxide','O3':'ozone'};
 const formula=s=>{let f='';const part=(e)=>s[e]?e+(s[e]>1?s[e]:''):'';if(s.C){f=part('C')+part('H')+part('N')+part('O');}else if(s.N&&s.H&&!s.O){f=part('N')+part('H');}else f=part('H')+part('N')+part('O');return f;};
 const kinds=s=>['C','H','O','N'].filter(e=>s[e]>0).length;
 return{state:{C:0,H:0,O:0,N:0},kicker:'Molecule Builder',title:'Same atoms, new substance',blurb:'Add or remove atoms. The formula and name update as you build. A handful of atom types can make millions of substances.',summary:'All substances are made of atoms. Change which atoms, or how many combine, and you get a different substance with different properties.',rebuildControls:true,
 steps:[{prompt:'Build one molecule of water.',hint:'Water is H2O: 2 hydrogen atoms and 1 oxygen atom.',why:'Water is 2 hydrogen atoms bonded to 1 oxygen atom. It is a compound because it has two kinds of atoms.',check:s=>formula(s)==='H2O'},
  {prompt:'Now add exactly one more oxygen atom. What substance did you make?',hint:'Start from H2O and add 1 O.',why:'H2O2 is hydrogen peroxide, a bleach and disinfectant. Same two elements as water, but a different combination makes a different substance.',check:s=>formula(s)==='H2O2'},
  {prompt:'Build carbon dioxide, the gas you breathe out.',hint:'1 carbon and 2 oxygen atoms. Clear the hydrogens.',why:'CO2 is 1 carbon bonded to 2 oxygen atoms. Remove one oxygen and you get CO, a poisonous gas.',check:s=>formula(s)==='CO2'},
  {prompt:'Build a molecule that is an element, not a compound.',hint:'Use only one kind of atom, at least 2 of them, like O2 or N2.',why:'O2 or N2 has only one kind of atom, so it is an element, even though the atoms are bonded into a molecule.',check:s=>kinds(s)===1&&(s.C+s.H+s.O+s.N)>=2&&KNOWN[formula(s)]}],
 view:s=>{const atoms=[];['C','N','O','H'].forEach(e=>{for(let i=0;i<s[e];i++)atoms.push(e);});let g=rect(0,0,320,200,C.bg);
  const n=atoms.length;if(n){const cx=160,cy=92,f=formula(s);
   let centre,angs;
   if(f==='H2O'){centre='O';angs=[-52,52];}
   else if(f==='CO2'||f==='H2'||f==='N2'||f==='O2'||f==='CO'){centre=f[0]==='H'?'H':f[0];angs=f.length===2?[-180]:[-180,0];}
   else if(f==='CH4'){centre='C';angs=[-40,40,-140,140];}
   else if(f==='NH3'){centre='N';angs=[-30,30,180];}
   else if(f==='H2O2'){centre='O';angs=[-50,50,180];}
   else if(f==='O3'){centre='O';angs=[-60,60];}
   else {centre=atoms[0];angs=atoms.slice(1).map((_,i)=>-90+i*360/Math.max(1,atoms.length-1));}
   const pool=atoms.slice();pool.splice(pool.indexOf(centre),1);
   const R=46;
   angs.forEach((deg,i)=>{const a=deg*Math.PI/180,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;g+=line(cx,cy,x,y,C.dim,4);});
   g+=circ(cx,cy,e2r(centre),EL[centre].c,`stroke="${C.gray}"`)+txt(cx,cy+5,centre,EL[centre].t,14);
   angs.forEach((deg,i)=>{const e=pool[i],a=deg*Math.PI/180,x=cx+Math.cos(a)*R,y=cy+Math.sin(a)*R;g+=circ(x.toFixed(1),y.toFixed(1),e2r(e),EL[e].c,`stroke="${C.gray}"`)+txt(x.toFixed(1),(y+5).toFixed(1),e,EL[e].t,13);});}
  else g+=txt(160,96,'Add atoms below',C.dim,14);
  const f=formula(s),name=KNOWN[f];g+=txt(160,172,f?f:'—',C.fg,18)+txt(160,192,f?(name?name+' · '+(kinds(s)===1?'element':'compound'):'not a common stable molecule in this kit'):'',name?C.teal:C.gray,12);
  return svg('0 0 320 200',g,'Molecule model '+f);},
 controls:s=>['C','H','O','N'].map(e=>`<div class="ctl atomrow"><span>${EL[e].n} (${e}): <b>${s[e]}</b></span>${act('dec','−','alt',e)}${act('inc','+','alt',e)}</div>`).join('')+act('clear','Clear','alt'),
 bind:(root,s,set)=>bindAll(root,s,set,{inc:(s,e)=>{const p={};p[e]=Math.min(6,s[e]+1);return p;},dec:(s,e)=>{const p={};p[e]=Math.max(0,s[e]-1);return p;},clear:()=>({C:0,H:0,O:0,N:0})})};
 function e2r(e){return e==='H'?14:20;}};

// 7.PS1.2 Property Detective
DEF.detective=()=>{const X={
 sandiron:{label:'Sand + iron filings',action:'Stirred together, then a magnet was swept through.',before:[['Sand','solid, tan','2.65','~1,700','no','no'],['Iron filings','solid, gray','7.87','1,538','yes','no']],after:[['Tan grains left behind','solid, tan','2.65','~1,700','no','no'],['Gray bits on the magnet','solid, gray','7.87','1,538','yes','no']],newsub:false,why:'Every property after matches a starting substance. The magnet separated them because iron kept its own properties. It was a mixture.'},
 saltwater:{label:'Salt + water',action:'Salt stirred into water until it vanished, then the water was evaporated.',before:[['Table salt','solid, white','2.17','801','no','yes'],['Water','liquid, clear','1.00','0','no','—']],after:[['White crystals left in the dish','solid, white','2.17','801','no','yes'],['Water vapor collected and cooled','liquid, clear','1.00','0','no','—']],newsub:false,why:'The salt "disappeared" but came back with the same melting point and density. Dissolving is a physical change; no new substance formed.'},
 soda:{label:'Baking soda + vinegar',action:'Mixed in a flask. It fizzed hard, then stopped.',before:[['Baking soda','solid, white','2.20','breaks down when heated','no','yes'],['Vinegar','liquid, clear','1.01','about -2','no','—']],after:[['Gas from the bubbles','gas, colorless','0.0018','does not melt; puts out a flame','no','a little'],['Liquid left in the flask','liquid, clear','1.03','below 0 (salty water)','no','—']],newsub:true,why:'A gas formed that was not there before, and it puts out a flame: carbon dioxide. Its density matches nothing you started with. A new substance formed, so it was a chemical reaction.'},
 ironsulfur:{label:'Iron + sulfur, heated',action:'Mixed and heated strongly. It glowed and turned into a dark solid.',before:[['Iron filings','solid, gray','7.87','1,538','yes','no'],['Sulfur powder','solid, yellow','2.07','115','no','no']],after:[['Black solid that formed','solid, black','4.84','1,194','no','no']],newsub:true,why:'The black solid has a density and melting point that match neither iron nor sulfur, and a magnet no longer pulls it. Iron and sulfur reacted to form a new substance, iron sulfide.'}};
 const order=['sandiron','saltwater','soda','ironsulfur'];const head=['Substance','State and color','Density (g/cm³)','Melting point (°C)','Magnetic?','Dissolves in water?'];
 return{state:{exp:'sandiron',measured:false,ans:{}},kicker:'Property Detective',title:'Is it a new substance?',blurb:'Each test shows measured properties before and after. If every property after matches a starting substance, nothing new formed. If not, a chemical reaction made a new substance.',summary:'Physical properties like density and melting point identify substances. A reaction is proven when the products have properties that match none of the starting substances.',rebuildControls:true,
 steps:order.map((k,i)=>({prompt:`Test ${i+1}: ${X[k].label}. Measure, then decide.`,hint:'Pick the test, press Measure after, then compare every row.',why:X[k].why,check:s=>s.ans[k]===X[k].newsub})),
 onStep:(s,i)=>{s.exp=order[i];s.measured=false;},
 view:s=>{const x=X[s.exp];const tb=r=>table(head,r.map(row=>row.map(esc)));return `<p><b>${esc(x.label)}</b> <span class="muted">${esc(x.action)}</span></p><p class="muted">Before</p>${tb(x.before)}${s.measured?`<p class="muted">After</p>${tb(x.after)}`:'<p class="muted">After: not measured yet.</p>'}${s.ans[s.exp]!==undefined?`<p>${s.ans[s.exp]===x.newsub?'✅':'❌ Not quite. Compare each property again.'}</p>`:''}`;},
 controls:s=>act('measure','Measure after','',s.exp)+(s.measured?`<div class="ctl"><span>Did a new substance form?</span>${act('ans','Yes, new substance','alt','y')}${act('ans','No, same substances','alt','n')}</div>`:''),
 bind:(root,s,set)=>bindAll(root,s,set,{measure:()=>({measured:true}),ans:(s,a)=>{const ans=Object.assign({},s.ans);ans[s.exp]=a==='y';return{ans};}})};};

// 7.PS1.3 Particle Box
DEF.particles=()=>{const N=36;let P=[];
 const stateOf=s=>{const bp=100+ (s.press>1.3?25:0);return s.T<0?'solid':s.T<bp?'liquid':'gas';};
 function init(){P=[];for(let i=0;i<N;i++)P.push({x:rnd(20,300),y:rnd(20,180),vx:rnd(-1,1),vy:rnd(-1,1),gx:40+(i%9)*26,gy:0,row:Math.floor(i/9)});}
 init();
 return{state:{T:-20,V:100,press:1,hits:0,seenGas:false,squeezed:false,cooled:false},kicker:'Particle Box',title:'Heat it, cool it, squeeze it',blurb:'This box holds 36 water particles. Temperature sets how fast they move. The piston changes how much room they have. Watch the motion and spacing, not the size: the particles never change size.',summary:'Adding energy speeds particles up and spreads them apart (solid to liquid to gas). Squeezing a gas crowds particles so they hit the walls more often: higher pressure.',
 steps:[{prompt:'Melt the ice. Raise the temperature until the particles slide past each other.',hint:'Slide temperature above 0 °C.',why:'Above 0 °C, water particles have enough energy to break out of fixed positions and slide past each other: a liquid.',check:s=>stateOf(s)==='liquid'},
  {prompt:'Boil it. Keep heating until the particles fly apart and fill the box.',hint:'Go above 100 °C.',why:'As a gas, particles move fast and spread out to fill the whole box. Same particles, same size, just farther apart and faster.',check:s=>stateOf(s)==='gas'},
  {prompt:'Keep it a gas and push the piston in to half the space or less. Watch the pressure.',hint:'Keep temperature above 125 °C, then slide the piston to 50 or below.',why:'Less room means particles hit the walls more often, so pressure goes up. That is why a squeezed syringe pushes back.',check:s=>stateOf(s)==='gas'&&s.V<=50},
  {prompt:'Now cool it all the way back to a solid.',hint:'Slide temperature below 0 °C.',why:'Removing energy slows particles until they lock into fixed positions again. Count them: still 36 particles, still the same size. Only motion and spacing changed.',check:s=>stateOf(s)==='solid'&&s._step===3}],
 view:s=>{const st=stateOf(s),W=40+s.V*2.6;let g=rect(0,0,320,210,C.bg)+rect(10,10,W,180,'none',`stroke="${C.gray}" stroke-width="2"`)+rect(10+W,10,8,180,C.sand)+rect(18+W,96,300-W,8,C.sand);
  P.forEach(p=>{g+=circ(p.x.toFixed(1),p.y.toFixed(1),5,st==='solid'?'#9fd3f0':st==='liquid'?C.blue:C.teal);});
  const press=st==='gas'?((s.T+273)/373*(100/s.V)):null;
  g+=txt(16,204,`${s.T} °C · ${st}`,C.fg,12,'start')+txt(312,204,press?`pressure ≈ ${press.toFixed(1)} atm`:'pressure ≈ 1 atm',press&&press>1.5?C.rose:C.gray,12,'end');
  return svg('0 0 320 210',g,`Particles: ${st}`);},
 controls:s=>slider('T','Temperature',-40,180,s.T,5,' °C')+slider('V','Piston: space for particles',30,100,s.V,5,'%'),
 bind:(root,s,set)=>bindAll(root,s,set,{_slide:(s,k,v)=>{if(k==='V'||k==='T'){const T=k==='T'?v:s.T,V=k==='V'?v:s.V;return{press:((T+273)/373)*(100/V)};}}}),
 animate:(s,redraw)=>loop(dt=>{const st=stateOf(s),W=40+s.V*2.6,L=16,R=10+W-6,TOP=16,B=184;const sp=Math.max(.2,(s.T+60)/40);
  P.forEach((p,i)=>{if(st==='solid'){const cols=Math.max(4,Math.floor((W-12)/13));const gx=L+6+(i%cols)*13,gy=B-6-Math.floor(i/cols)*13;p.x+=(gx-p.x)*.2+rnd(-.6,.6)*sp*.4;p.y+=(gy-p.y)*.2+rnd(-.6,.6)*sp*.4;p.vx=rnd(-1,1);p.vy=rnd(-1,1);}
   else{const v=st==='liquid'?sp*30:sp*70;p.x+=p.vx*v*dt;p.y+=p.vy*v*dt+(st==='liquid'?20*dt:0);
    if(st==='liquid'&&p.y<B-70){p.vy=Math.abs(p.vy);}
    if(p.x<L){p.x=L;p.vx=Math.abs(p.vx);}if(p.x>R){p.x=R;p.vx=-Math.abs(p.vx);}if(p.y<TOP){p.y=TOP;p.vy=Math.abs(p.vy);}if(p.y>B){p.y=B;p.vy=-Math.abs(p.vy);}
    if(Math.random()<.02){p.vx+=rnd(-.5,.5);p.vy+=rnd(-.5,.5);const m=Math.hypot(p.vx,p.vy)||1;p.vx/=m;p.vy/=m;}}});redraw();})};};

// 7.PS1.4 Atom Balance
DEF.balance=()=>{const RX={
 water:{label:'Hydrogen + oxygen → water',L:[{f:'H2',a:{H:2}},{f:'O2',a:{O:2}}],R:[{f:'H2O',a:{H:2,O:1}}],best:[2,1,2]},
 methane:{label:'Methane burning',L:[{f:'CH4',a:{C:1,H:4}},{f:'O2',a:{O:2}}],R:[{f:'CO2',a:{C:1,O:2}},{f:'H2O',a:{H:2,O:1}}],best:[1,2,1,2]},
 ammonia:{label:'Making ammonia',L:[{f:'N2',a:{N:2}},{f:'H2',a:{H:2}}],R:[{f:'NH3',a:{N:1,H:3}}],best:[1,3,2]},
 rust:{label:'Iron rusting',L:[{f:'Fe',a:{Fe:1}},{f:'O2',a:{O:2}}],R:[{f:'Fe2O3',a:{Fe:2,O:3}}],best:[4,3,2]}};
 const order=['water','methane','ammonia','rust'];
 const tally=(side,co)=>{const t={};side.forEach((m,i)=>{for(const e in m.a)t[e]=(t[e]||0)+m.a[e]*co[i];});return t;};
 const status=(s)=>{const r=RX[s.rx],nL=r.L.length,cl=s.co.slice(0,nL),cr=s.co.slice(nL),tl=tally(r.L,cl),tr=tally(r.R,cr);const els=[...new Set([...Object.keys(tl),...Object.keys(tr)])];return{tl,tr,els,ok:els.every(e=>tl[e]===tr[e])};};
 const sub=f=>f.replace(/(\d+)/g,'<sub>$1</sub>');
 return{state:{rx:'water',co:[1,1,1]},kicker:'Atom Balance',title:'Every atom accounted for',blurb:'Use + and − to change coefficients, the big numbers in front. You can never change the small numbers (subscripts): that would make a different substance. Balanced means each kind of atom has the same count on both sides.',summary:'Atoms are rearranged in a reaction, never created or destroyed. Counting coefficient × subscript for each element proves the Law of Conservation of Mass.',rebuildControls:true,
 steps:order.slice(0,3).map(k=>({prompt:`Balance: ${RX[k].label}.`,hint:'Count each element on both sides. Fix one element at a time.',why:`Balanced with ${RX[k].best.join(', ')} (in order). Every atom on the left appears on the right, so mass is conserved.`,check:s=>s.rx===k&&status(s).ok})).concat([{prompt:'Challenge: balance iron rusting (Fe2O3).',hint:'Get oxygen even on both sides first: try 3 O2 and 2 Fe2O3. Then fix iron.',why:'4Fe + 3O2 → 2Fe2O3. 4 iron and 6 oxygen atoms on each side. Rust weighs more than the iron alone because oxygen atoms joined it.',check:s=>s.rx==='rust'&&status(s).ok}]),
 onStep:(s,i)=>{s.rx=order[i];s.co=Array(RX[s.rx].L.length+RX[s.rx].R.length).fill(1);},
 view:s=>{const r=RX[s.rx],st=status(s),nL=r.L.length;const side=(arr,off)=>arr.map((m,i)=>`<span class="eqm"><b>${s.co[off+i]}</b>${sub(m.f)}</span>`).join(' + ');
  const tilt=Math.max(-12,Math.min(12,(st.els.reduce((a,e)=>a+(st.tr[e]||0)-(st.tl[e]||0),0))*3));
  const scale=svg('0 0 320 80',`${line(160,70,160,30,C.gray,3)}<g transform="rotate(${tilt} 160 30)">${line(60,30,260,30,st.ok?C.green:C.sand,4)}${rect(40,30,40,8,C.dim)}${rect(240,30,40,8,C.dim)}</g>${txt(60,76,'reactants',C.gray,11)}${txt(260,76,'products',C.gray,11)}`,'balance scale');
  return `<p class="eq">${side(r.L,0)} → ${side(r.R,nL)}</p>${table(['Element','Left','Right',''],st.els.map(e=>[e,String(st.tl[e]||0),String(st.tr[e]||0),(st.tl[e]||0)===(st.tr[e]||0)?'✅':'❌']))}${scale}<p>${st.ok?'<b>Balanced.</b>':'Not balanced yet.'}</p>`;},
 controls:s=>{const r=RX[s.rx];return [...r.L,...r.R].map((m,i)=>`<div class="ctl atomrow"><span>${sub(m.f)}: <b>${s.co[i]}</b></span>${act('dec','−','alt',String(i))}${act('inc','+','alt',String(i))}</div>`).join('');},
 bind:(root,s,set)=>bindAll(root,s,set,{inc:(s,i)=>{const co=s.co.slice();co[+i]=Math.min(9,co[+i]+1);return{co};},dec:(s,i)=>{const co=s.co.slice();co[+i]=Math.max(1,co[+i]-1);return{co};}})};};

// 7.PS3.1 Thermometer Lab
DEF.thermo=()=>{const RX={soda:{label:'Baking soda + vinegar',d:-2.1},steel:{label:'Steel wool + vinegar (closed jar)',d:1.6},yeast:{label:'Yeast + hydrogen peroxide',d:3.2},citric:{label:'Citric acid + baking soda solution',d:-2.6}};
 return{state:{rx:'yeast',amt:1,T:22,target:22,running:false,trials:[]},kicker:'Thermometer Lab',title:'Release or store?',blurb:'Each trial starts with 50 mL of liquid at 22 °C. Choose what to mix and how many scoops, then measure. Warmer means energy was released (exothermic). Colder means energy was taken in and stored (endothermic). Data are realistic sample values.',summary:'A temperature change is evidence that a reaction releases or stores energy. A fair test changes one variable, keeps the rest the same, and repeats trials.',rebuildControls:true,
 steps:[{prompt:'Run a reaction that releases energy (temperature goes up).',hint:'Try yeast + hydrogen peroxide or steel wool + vinegar.',why:'The temperature rose, so energy moved from the reaction into the liquid. That reaction is exothermic.',check:s=>s.trials.some(t=>t.dT>0)},
  {prompt:'Run a reaction that takes in energy (temperature goes down).',hint:'Try baking soda + vinegar or citric acid + baking soda.',why:'The temperature dropped, so energy moved out of the liquid into the reaction, where it was stored in the products. That reaction is endothermic.',check:s=>s.trials.some(t=>t.dT<0)},
  {prompt:'Fair test: run ONE reaction with 1, 2, and 3 scoops. What pattern do you see?',hint:'Keep the same reaction. Change only the number of scoops.',why:'More reactant gives a bigger temperature change. You changed one variable (amount) and kept the liquid volume and starting temperature the same, so the comparison is fair.',check:s=>Object.keys(RX).some(k=>[1,2,3].every(a=>s.trials.some(t=>t.rx===k&&t.amt===a)))}],
 view:s=>{const h=Math.max(4,Math.min(150,(s.T-5)*5));const col=s.T>22.05?C.rose:s.T<21.95?C.blue:C.gray;
  const g=rect(0,0,320,190,C.bg)+rect(40,20,24,160,C.panel,`rx="12" stroke="${C.gray}"`)+rect(46,176-h,12,h,col,'rx="6"')+circ(52,176,14,col)+txt(80,40,`${s.T.toFixed(1)} °C`,C.fg,22,'start')+txt(80,62,s.running?'Measuring…':'Start: 22.0 °C',C.gray,12,'start')+
   rect(170,80,110,90,'none',`stroke="${C.gray}" stroke-width="2"`)+rect(172,120,106,48,s.running?'#2c4a5a':'#1f3340')+(s.running?[0,1,2,3,4].map(i=>circ(190+i*20,150-((performance.now()/9+i*37)%40),3,C.fg,'opacity=".6"')).join(''):'')+txt(225,74,RX[s.rx].label,C.gray,10);
  return svg('0 0 320 190',g,'Thermometer reading '+s.T.toFixed(1))+(s.trials.length?table(['Trial','Reaction','Scoops','Start °C','End °C','Change'],s.trials.map((t,i)=>[String(i+1),esc(RX[t.rx].label),String(t.amt),'22.0',t.end.toFixed(1),(t.dT>0?'+':'')+t.dT.toFixed(1)+(t.dT>0?' (warmer)':' (colder)')])):'');},
 controls:s=>choice('rx','What to mix',Object.keys(RX).map(k=>({id:k,label:RX[k].label})),s.rx)+choice('amt','Scoops of solid (independent variable)',[1,2,3].map(n=>({id:String(n),label:String(n)})),String(s.amt))+act('run',s.running?'Measuring…':'Mix and measure',s.running?'alt':''),
 bind:(root,s,set)=>bindAll(root,s,set,{_choose:(s,k,v)=>k==='amt'?{amt:+v}:{},run:s=>{if(s.running)return{};const dT=+(RX[s.rx].d*s.amt+rnd(-.2,.2)).toFixed(1);return{running:true,T:22,target:22+dT,pend:{rx:s.rx,amt:s.amt,dT,end:22+dT}};}}),
 animate:(s,redraw,full)=>loop(dt=>{if(!s.running)return;const d=s.target-s.T;if(Math.abs(d)<.05){s.T=s.target;s.running=false;s.trials=s.trials.concat([s.pend]);full();return;}s.T+=Math.sign(d)*Math.min(Math.abs(d),dt*4);redraw();})};};

// 7.PS3.2 Follow Your Lunch
DEF.lunch=()=>{const F={starch:{label:'Starch (bread)',small:'glucose',build:'glycogen stored in liver and muscle',buildOK:true},protein:{label:'Protein (chicken)',small:'amino acids',build:'new muscle protein',buildOK:true},fat:{label:'Fat (peanut butter)',small:'fatty acids and glycerol',build:'cell membranes and stored fat',buildOK:true}};
 const SM=['glucose','amino acids','fatty acids and glycerol'];const STG=['Mouth','Stomach','Small intestine','Blood','Body cell'];
 return{state:{food:'starch',stage:0,small:null,msg:'',built:0,burned:0,co2:0,water:0,energy:0,log:[]},kicker:'Follow Your Lunch',title:'Build it or burn it',blurb:'Pick a food. Move it through digestion, into the blood, and into a cell. Then the cell decides: build new molecules (growth) or burn it in cellular respiration (energy). Watch where the atoms go.',summary:'Digestion breaks food into small molecules. Cells rearrange them into new molecules for growth, or use respiration to release energy, sending carbon dioxide and water out of the body. Atoms are never destroyed.',rebuildControls:true,
 steps:[{prompt:'Digest starch into the right small molecule and get it into a body cell.',hint:'Digest, pick the small molecule starch is made of, absorb into blood, deliver to a cell.',why:'Starch is a chain of glucose units. Digestion breaks the chain, the small intestine absorbs glucose into the blood, and blood carries it to cells.',check:s=>s.food==='starch'&&s.stage===4},
  {prompt:'Burn a glucose molecule in cellular respiration. Where do its atoms go?',hint:'In the cell, choose "Burn it (respiration)".',why:'Glucose + oxygen → carbon dioxide + water + energy. The carbon leaves in your breath as CO2. The energy powers the cell, and some becomes body heat.',check:s=>s.burned>0},
  {prompt:'Now digest protein and use it to build new body molecules.',hint:'Choose Protein, digest to amino acids, deliver, then "Build with it".',why:'Amino acids are rearranged into your own proteins, like muscle. That is growth: new molecules built from the matter in food.',check:s=>s.log.some(l=>l==='build:protein')}],
 view:s=>{let g=rect(0,0,360,170,C.bg);STG.forEach((n,i)=>{const x=14+i*70;g+=rect(x,40,60,40,i===s.stage?'#1f3d3a':C.panel,`rx="8" stroke="${i===s.stage?C.teal:C.line}"`);const w=n.split(' ');const col=i===s.stage?C.fg:C.gray;g+=w.length>1?txt(x+30,58,w[0],col,10)+txt(x+30,71,w.slice(1).join(' '),col,10):txt(x+30,64,n,col,10);if(i<4)g+=line(x+60,60,x+70,60,C.dim,2);});
  const x=14+s.stage*70+30;g+=circ(x,105,10,s.small?C.yellow:C.sand)+txt(x,130,s.small||F[s.food].label.split(' ')[0],C.fg,10);
  g+=txt(10,22,`Food: ${F[s.food].label}`,C.gray,12,'start')+txt(350,150,`Built: ${s.built} · Burned: ${s.burned}`,C.gray,11,'end')+txt(350,165,`Out of body: CO2 ${s.co2} · water ${s.water} · energy used ${s.energy}`,C.teal,10,'end');
  return svg('0 0 360 170',g,'Food path')+(s.msg?`<p>${esc(s.msg)}</p>`:'');},
 controls:s=>{let h=choice('food','Food',Object.keys(F).map(k=>({id:k,label:F[k].label})),s.food);
  if(s.stage<2)h+=act('chew',s.stage===0?'Chew and swallow':'Churn in the stomach');
  else if(s.stage===2&&!s.small)h+=`<div class="ctl"><span>Enzymes break it into…</span>${SM.map(m=>act('digest',m,'alt',m)).join('')}</div>`;
  else if(s.stage===2)h+=act('absorb','Absorb into the blood');
  else if(s.stage===3)h+=act('deliver','Deliver to a body cell');
  else h+=`<div class="ctl"><span>The cell decides</span>${act('build','Build with it (growth)')}${act('burn','Burn it (respiration)','alt')}</div>`;
  return h+act('again','Start a new bite','alt');},
 bind:(root,s,set)=>bindAll(root,s,set,{_choose:(s,k)=>k==='food'?{stage:0,small:null,msg:''}:{},
  chew:s=>({stage:s.stage+1,msg:s.stage===0?'Teeth break food into smaller pieces (a physical change). Saliva starts breaking starch.':'The stomach mixes food with acid and enzymes. Most absorption happens next, in the small intestine.'}),
  digest:(s,m)=>m===F[s.food].small?{small:m,msg:`Correct: ${F[s.food].label.split(' ')[0].toLowerCase()} breaks into ${m}. That is a chemical reaction.`}:{msg:`Not quite. ${F[s.food].label.split(' ')[0]} is not made of ${m}. Try again.`},
  absorb:()=>({stage:3,msg:'Small molecules pass through the intestine wall into the blood.'}),
  deliver:()=>({stage:4,msg:'Blood delivers the molecules to a cell. What will the cell do?'}),
  build:s=>({built:s.built+1,log:s.log.concat(['build:'+s.food]),stage:0,small:null,msg:`Built into ${F[s.food].build}. The atoms are now part of your body: growth and repair.`}),
  burn:s=>({burned:s.burned+1,co2:s.co2+1,water:s.water+1,energy:s.energy+1,log:s.log.concat(['burn:'+s.food]),stage:0,small:null,msg:'Respiration in the mitochondria: the molecule + oxygen → carbon dioxide + water + energy. CO2 is breathed out; energy powers the cell and warms you.'}),
  again:()=>({stage:0,small:null,msg:''})})};};

// 7.LS1.1 Cell Explorer
DEF.cell=()=>{
 const O={
  membrane:{n:'Cell membrane',f:'Thin, flexible double layer around every cell. It controls what enters and leaves.',both:true},
  wall:{n:'Cell wall',f:'Stiff cellulose layer outside the membrane. It supports and protects plant cells. Animal cells do not have a cell wall.',plant:true},
  nucleus:{n:'Nucleus',f:'Holds the DNA and directs the cell\'s activities. A double membrane called the nuclear envelope surrounds it. The darker spot inside is the nucleolus, where the cell starts making ribosomes.',both:true},
  cytoplasm:{n:'Cytoplasm',f:'Jelly-like fluid that fills the cell and holds the organelles. Many chemical reactions happen here.',both:true},
  mito:{n:'Mitochondria',f:'Bean-shaped organelles that release energy from food through cellular respiration. The inner membrane folds into shelves called cristae, which increase the surface area for these reactions. Plant and animal cells both have them.',both:true},
  chloro:{n:'Chloroplasts',f:'Capture light energy and make glucose by photosynthesis. Inside are stacks of membranes called grana, which hold the green chlorophyll. Found in plant cells and algae, not in animal cells.',plant:true},
  vacuole:{n:'Vacuole',f:'Stores water, food, and wastes. A plant cell has one large central vacuole that pushes against the cell wall and keeps the plant firm. Animal cells have only small vacuoles.',both:true},
  lyso:{n:'Lysosomes',f:'Small sacs of digestive chemicals that break down wastes and worn-out cell parts. They are common in animal cells. In plant cells, the large central vacuole does much of this work.',animal:true},
  rer:{n:'Rough ER',f:'Folded membrane attached to the nucleus and studded with ribosomes (the dots). It helps make proteins and move them through the cell.',both:true},
  ser:{n:'Smooth ER',f:'Folded membrane with no ribosomes. It helps make lipids (fats) and process some chemicals.',both:true},
  golgi:{n:'Golgi apparatus',f:'A stack of flattened sacs, like a pile of pancakes. It packages proteins and other materials and sends them where they are needed.',both:true},
  ribo:{n:'Ribosomes',f:'Tiny structures that build proteins. Some float free in the cytoplasm; others stick to the rough ER. Real ribosomes are much smaller than these dots.',both:true}};
 const has=(t,k)=>O[k].both||(t==='plant'?O[k].plant:O[k].animal);
 const miss=(t,k)=>t==='animal'?`Animal cells do not have this. ${O[k].f}`:(k==='lyso'?'Plant cells usually do not show lysosomes. The large central vacuole does much of the breaking-down and storage work.':`Plant cells do not have this. ${O[k].f}`);
 return{state:{type:'animal',sel:null},kicker:'Cell Explorer',title:'Who does each job?',blurb:'Tap a part of the cell, or use the buttons. Switch between an animal cell and a plant cell. Some parts are only in one kind. This diagram is drawn like a textbook model, with the parts you would label in class.',summary:'Each organelle has a job, and the jobs depend on each other. Plant cells add a cell wall, chloroplasts, and a large central vacuole. Both kinds of cell have a nucleus (with a nucleolus and nuclear envelope), mitochondria with cristae, ribosomes, ER, and a Golgi apparatus.',rebuildControls:true,
 steps:[{prompt:'In the animal cell, find the part that releases energy from food.',hint:'Think "power plant." Look for bean-shaped organelles with folds inside.',why:'Mitochondria carry out cellular respiration, releasing energy from glucose for the cell to use. The inner folds are cristae.',check:s=>s.type==='animal'&&s.sel==='mito'},
  {prompt:'In the animal cell, find the part that breaks down worn-out parts and wastes.',hint:'Small sacs full of digestive chemicals.',why:'Lysosomes break down old cell parts and wastes so they can be removed or reused.',check:s=>s.type==='animal'&&s.sel==='lyso'},
  {prompt:'Switch to the plant cell. Find the part that captures light energy.',hint:'Green, only in plant cells (and algae), with stacked membranes inside.',why:'Chloroplasts use light to make glucose. The stacks inside are grana, which hold chlorophyll. Plant cells still need mitochondria to release that energy.',check:s=>s.type==='plant'&&s.sel==='chloro'},
  {prompt:'In the plant cell, find the part that stops a plant from wilting when it is full of water.',hint:'The huge storage sac that fills most of the plant cell.',why:'The large central vacuole fills with water and pushes against the cell wall, keeping the plant firm. When it loses water, the plant wilts.',check:s=>s.type==='plant'&&s.sel==='vacuole'}],
 view:s=>{
  const P=s.type==='plant';
  const on=k=>s.sel===k;
  const hi=(k,def)=>on(k)?`stroke="${C.yellow}" stroke-width="2.8"`:def;
  const lab=(x,y,anchor,lx,ly,label,k)=>`<line x1="${lx}" y1="${ly}" x2="${x}" y2="${y-2}" stroke="${on(k)?C.yellow:C.dim}" stroke-width="1" pointer-events="none"/>`+txt(x,y,label,on(k)?C.yellow:C.gray,10,anchor,'pointer-events="none"');
  const mito=(x,y,rot)=>{
   const h=hi('mito',`stroke="#8a4540" stroke-width="1.5"`);
   return `<g data-pick="mito" transform="translate(${x} ${y}) rotate(${rot})" style="cursor:pointer">
    <ellipse rx="24" ry="12.5" fill="#d58a80" ${h}/>
    <ellipse rx="20" ry="9" fill="none" stroke="#8a4540" stroke-width="0.9" pointer-events="none"/>
    <path d="M-14,-3 L-10,6 L-5,-4 L-1,6 L5,-4 L9,6 L14,-2" fill="none" stroke="#7a3c38" stroke-width="1.15" pointer-events="none"/>
   </g>`;};
  const chloro=(x,y,rot)=>{
   const h=hi('chloro',`stroke="#1e5a28" stroke-width="1.5"`);
   const gran=(gx,gy)=>`<g transform="translate(${gx} ${gy})" pointer-events="none">
     <rect x="-6" y="-5" width="12" height="2.2" rx="0.8" fill="#1d4d22"/>
     <rect x="-6" y="-2.4" width="12" height="2.2" rx="0.8" fill="#163d1b"/>
     <rect x="-6" y="0.2" width="12" height="2.2" rx="0.8" fill="#1d4d22"/>
     <rect x="-6" y="2.8" width="12" height="2.2" rx="0.8" fill="#163d1b"/>
    </g>`;
   return `<g data-pick="chloro" transform="translate(${x} ${y}) rotate(${rot})" style="cursor:pointer">
    <ellipse rx="26" ry="14" fill="#3f9a4a" ${h}/>
    <ellipse rx="23" ry="11.5" fill="none" stroke="#2a6b32" stroke-width="0.8" pointer-events="none"/>
    ${gran(-9,-1)}${gran(7,1)}
   </g>`;};
  const nucleus=(x,y,rx,ry)=>{
   const h=hi('nucleus',`stroke="#b7a6d8" stroke-width="2.2"`);
   const pores=[];
   for(let i=0;i<8;i++){const a=-0.3+i*(Math.PI*2/8);pores.push(`<circle cx="${(Math.cos(a)*rx).toFixed(1)}" cy="${(Math.sin(a)*ry).toFixed(1)}" r="2.6" fill="#3a2a48" stroke="#b7a6d8" stroke-width="0.8" pointer-events="none"/>`);}
   return `<g data-pick="nucleus" transform="translate(${x} ${y})" style="cursor:pointer">
    <ellipse rx="${rx+3}" ry="${ry+3}" fill="#5a4a78" ${h}/>
    <ellipse rx="${rx}" ry="${ry}" fill="#4a3a68" stroke="#c4b4e0" stroke-width="1.4" pointer-events="none"/>
    ${pores.join('')}
    <path d="M${-rx*0.45},${-ry*0.2} q ${rx*0.2} ${-ry*0.35} ${rx*0.4} ${-ry*0.05}" fill="none" stroke="#7a6a98" stroke-width="1.2" pointer-events="none"/>
    <path d="M${-rx*0.15},${ry*0.15} q ${rx*0.25} ${ry*0.3} ${rx*0.5} 0" fill="none" stroke="#7a6a98" stroke-width="1.2" pointer-events="none"/>
    <circle cx="${(-rx*0.15).toFixed(1)}" cy="${(ry*0.05).toFixed(1)}" r="${Math.max(7,ry*0.28)}" fill="#2c1e42" stroke="#8a70b0" stroke-width="1" pointer-events="none"/>
    <text x="${(-rx*0.15).toFixed(1)}" y="${(ry*0.05+3).toFixed(1)}" fill="#c8bdd8" font-size="7" text-anchor="middle" pointer-events="none">nucleolus</text>
   </g>`;};
  const golgi=(x,y,rot,flip)=>{
   const h=hi('golgi',`stroke="#c4a45a" stroke-width="1.4"`);
   let sacs='';
   for(let i=0;i<5;i++){const yy=-10+i*5,w=22-Math.abs(i-2)*3,sk=flip?-1:1;sacs+=`<path d="M${-w} ${yy} Q 0 ${yy-6*sk} ${w} ${yy}" fill="none" stroke="#e0c35a" stroke-width="2.6" pointer-events="none"/>`;}
   return `<g data-pick="golgi" transform="translate(${x} ${y}) rotate(${rot})" style="cursor:pointer">
    <ellipse rx="26" ry="16" fill="transparent" ${on('golgi')?h:''}/>
    ${sacs}
    <circle cx="${flip?-20:20}" cy="12" r="3" fill="#e0c35a" opacity=".85" pointer-events="none"/>
    <circle cx="${flip?-16:18}" cy="17" r="2.2" fill="#e0c35a" opacity=".85" pointer-events="none"/>
   </g>`;};
  const rer=(x,y,rot,sx)=>{
   const h=hi('rer',`stroke="#6ea8c8" stroke-width="1.6"`);
   let bands='',dots='';
   for(let i=0;i<4;i++){const yy=-10+i*7;bands+=`<path d="M-28 ${yy} Q -8 ${yy-4} 8 ${yy} T 36 ${yy}" fill="none" stroke="#7eb8d0" stroke-width="2.4"/>`;
    for(let d=0;d<8;d++){const px=-24+d*8,py=yy-3.2+(d%2?0.6:-0.4);dots+=`<circle cx="${px}" cy="${py}" r="1.6" fill="#d8d0c0" pointer-events="none"/>`;}}
   return `<g data-pick="rer" transform="translate(${x} ${y}) rotate(${rot}) scale(${sx||1},1)" style="cursor:pointer">
    <rect x="-30" y="-16" width="70" height="36" fill="transparent" ${on('rer')?h:''}/>
    ${bands}${dots}
   </g>`;};
  const ser=(x,y,rot)=>{
   const h=hi('ser',`stroke="#5a9a8a" stroke-width="1.5"`);
   return `<g data-pick="ser" transform="translate(${x} ${y}) rotate(${rot})" style="cursor:pointer">
    <ellipse rx="28" ry="16" fill="transparent" ${on('ser')?h:''}/>
    <path d="M-22,0 C-22,-10 -8,-12 -4,-4 C0,6 10,8 16,0 C20,-8 26,-2 24,6 C20,14 6,10 0,6 C-10,0 -22,10 -22,0" fill="none" stroke="#6eb8a8" stroke-width="2.2"/>
    <path d="M-12,8 C-4,16 10,14 14,8" fill="none" stroke="#6eb8a8" stroke-width="2.2"/>
   </g>`;};
  const ribo=pts=>pts.map(([x,y])=>`<circle data-pick="ribo" cx="${x}" cy="${y}" r="2.3" fill="#e6dcc8" stroke="${on('ribo')?C.yellow:'#9a9078'}" stroke-width="${on('ribo')?1.4:0.6}" style="cursor:pointer"/>`).join('');
  let g=rect(0,0,520,360,C.bg);
  if(P){
   const wallStroke=on('wall')?C.yellow:'#5c6f32';
   const memStroke=on('membrane')?C.yellow:C.teal;
   g+=`<rect data-pick="wall" x="96" y="22" width="328" height="316" rx="14" fill="#6d8040" stroke="${wallStroke}" stroke-width="${on('wall')?4:2}" style="cursor:pointer"/>`;
   g+=`<rect data-pick="cytoplasm" x="114" y="40" width="292" height="280" rx="8" fill="${on('cytoplasm')?'#2c4a34':'#1c3322'}" stroke="none" style="cursor:pointer"/>`;
   g+=`<rect data-pick="membrane" x="114" y="40" width="292" height="280" rx="8" fill="none" stroke="${memStroke}" stroke-width="${on('membrane')?3.5:2.2}" style="cursor:pointer" pointer-events="stroke"/>`;
   g+=`<path data-pick="vacuole" d="M155,68 C230,50 330,52 382,78 C400,140 398,230 378,278 C300,312 230,308 200,298 C168,288 158,268 168,248 C148,230 140,180 148,120 C150,90 150,74 155,68 Z" fill="${on('vacuole')?'#4a7a88':'#2f5e6a'}" ${hi('vacuole',`stroke="#4a8490" stroke-width="1.4`)}" style="cursor:pointer"/>`;
   g+=txt(270,175,'central vacuole',on('vacuole')?C.yellow:'#9cc4cc',12,'middle','pointer-events="none"');
   g+=nucleus(150,278,28,23);
   g+=rer(200,305,8,0.7);
   g+=golgi(125,200,80,true);
   g+=ser(125,140,70);
   g+=chloro(150,78,-25)+chloro(250,58,8)+chloro(350,78,20)+chloro(385,170,-80)+chloro(360,270,30)+chloro(250,310,-8);
   g+=mito(195,95,25)+mito(380,120,-70)+mito(125,240,70);
   g+=ribo([[175,120],[130,165],[200,330],[390,230],[365,95],[300,325]]);
   g+=lab(42,36,'start',96,30,'cell wall','wall');
   g+=lab(42,68,'start',114,48,'cell membrane','membrane');
   g+=lab(42,140,'start',125,140,'smooth ER','ser');
   g+=lab(42,175,'start',130,165,'cytoplasm','cytoplasm');
   g+=lab(42,218,'start',125,200,'Golgi apparatus','golgi');
   g+=lab(42,278,'start',128,278,'nucleus','nucleus');
   g+=lab(42,322,'start',190,312,'rough ER','rer');
   g+=lab(478,70,'end',350,78,'chloroplast','chloro');
   g+=lab(478,125,'end',380,120,'mitochondrion','mito');
   g+=lab(478,230,'end',390,230,'ribosomes','ribo');
   g+=lab(478,310,'end',360,270,'chloroplast','chloro');
  }else{
   const blob='M260,46 C368,38 455,92 450,180 C446,262 362,318 258,316 C150,318 64,262 60,178 C55,96 150,52 260,46 Z';
   g+=`<path data-pick="cytoplasm" d="${blob}" fill="${on('cytoplasm')?'#4a3238':'#3a242c'}" style="cursor:pointer"/>`;
   g+=`<path data-pick="membrane" d="${blob}" fill="none" stroke="${on('membrane')?C.yellow:C.teal}" stroke-width="${on('membrane')?4:3}" style="cursor:pointer" pointer-events="stroke"/>`;
   g+=`<ellipse data-pick="vacuole" cx="200" cy="92" rx="18" ry="14" fill="#2f5e6a" ${hi('vacuole',`stroke="#4a8490" stroke-width="1`)}" style="cursor:pointer"/>`;
   g+=nucleus(155,175,50,42);
   g+=rer(230,165,8,1);
   g+=ser(300,250,-20);
   g+=golgi(370,150,15,false);
   g+=mito(230,78,-28)+mito(355,88,32)+mito(340,255,-48)+mito(155,255,18);
   g+=`<g data-pick="lyso" style="cursor:pointer">`;
   [[305,72,11],[400,210,10],[200,268,9.5]].forEach(([x,y,r])=>{g+=`<circle cx="${x}" cy="${y}" r="${r}" fill="#9a6ab8" ${hi('lyso',`stroke="#6a4078" stroke-width="1.2`)}"/>`;});
   g+=`</g>`;
   g+=ribo([[210,130],[250,230],[320,120],[280,280],[390,250],[120,230],[180,210],[330,200]]);
   g+=lab(36,46,'start',90,70,'cell membrane','membrane');
   g+=lab(36,90,'start',185,92,'vacuole','vacuole');
   g+=lab(36,130,'start',108,145,'nuclear envelope','nucleus');
   g+=lab(36,168,'start',105,175,'nucleus','nucleus');
   g+=lab(36,210,'start',80,200,'cytoplasm','cytoplasm');
   g+=lab(36,255,'start',155,255,'mitochondrion','mito');
   g+=lab(36,302,'start',200,268,'lysosome','lyso');
   g+=txt(255,136,'rough ER',on('rer')?C.yellow:C.gray,10,'middle','pointer-events="none"');
   g+=lab(488,78,'end',370,85,'mitochondrion','mito');
   g+=lab(488,150,'end',385,150,'Golgi apparatus','golgi');
   g+=lab(488,210,'end',400,210,'lysosome','lyso');
   g+=lab(488,262,'end',325,250,'smooth ER','ser');
   g+=lab(488,312,'end',390,250,'ribosomes','ribo');
  }
  g+=txt(260,348,P?'Plant cell  ·  thick wall, chloroplasts, large central vacuole':'Animal cell  ·  flexible membrane, no cell wall',C.gray,11);
  const info=s.sel?(has(s.type,s.sel)?`<p><b>${O[s.sel].n}.</b> ${esc(O[s.sel].f)}</p>`:`<p><b>${O[s.sel].n}:</b> ${esc(miss(s.type,s.sel))}</p>`):'<p class="muted">Tap a part of the cell. Lines and labels match a standard textbook diagram.</p>';
  return svg('0 0 520 360',g,(P?'Plant':'Animal')+' cell diagram')+info;},
 controls:s=>choice('type','Cell type',[{id:'animal',label:'Animal cell'},{id:'plant',label:'Plant cell'}],s.type)+`<div class="ctl"><span>Or choose a part</span>${Object.keys(O).map(k=>`<button class="btn ${s.sel===k?'':'alt'}" data-act="pick" data-arg="${k}">${esc(O[k].n)}</button>`).join('')}</div>`,
 bind:(root,s,set)=>bindAll(root,s,set,{_choose:()=>({sel:null}),pick:(s,k)=>({sel:k})},(s,k)=>({sel:k}))};};


// 7.LS1.2 Microbe Sorter
DEF.microbe=()=>{const ORG=[
 {n:'Hot-spring microbe',clue:['one cell','no nucleus','lives in 80 °C acidic water','absorbs chemicals for energy'],a:'archaea',why:'No nucleus means a prokaryote. Thriving in boiling, acidic water is a classic sign of archaea.'},
 {n:'Paramecium',clue:['one cell','has a nucleus','beats cilia to swim and sweep in food','contractile vacuole pumps out extra water'],a:'protist',why:'A single eukaryotic cell that is not a fungus, plant, or animal is a protist. Cilia bring in food, and the contractile vacuole handles water.'},
 {n:'Bread mold',clue:['many cells in threads (hyphae)','has a nucleus','cell walls, no chloroplasts','releases enzymes and absorbs food'],a:'fungus',why:'Fungi have cell walls but no chloroplasts. They digest food outside their cells and absorb it.'},
 {n:'E. coli',clue:['one cell','no nucleus','cell wall and a flagellum','common in soil, water, and intestines'],a:'bacteria',why:'No nucleus means a prokaryote. Living in ordinary places like your intestines points to bacteria.'},
 {n:'Moss',clue:['many cells','has a nucleus','cell walls and chloroplasts','makes its own food from light'],a:'plant',why:'Multicellular, with cell walls and chloroplasts, making food by photosynthesis: a plant.'},
 {n:'Hydra',clue:['many cells','has a nucleus','no cell walls','catches and eats tiny animals'],a:'animal',why:'Multicellular, no cell walls, and eats other organisms: an animal (a small relative of jellyfish).'}];
 const G=[{id:'bacteria',label:'Bacteria (domain)'},{id:'archaea',label:'Archaea (domain)'},{id:'protist',label:'Protist'},{id:'fungus',label:'Fungus'},{id:'plant',label:'Plant'},{id:'animal',label:'Animal'}];
 return{state:{i:0,pick:null,tries:0},kicker:'Microbe Sorter',title:'Read the clues, sort the organism',blurb:'Bacteria and Archaea are domains of single cells with no nucleus. Everything with a nucleus is in domain Eukarya: protists, fungi, plants, and animals. Use the cell clues to sort each organism.',summary:'Cell structures tell you how an organism gets food and water, removes waste, and survives where it lives, whether it has one cell or many.',rebuildControls:true,
 steps:ORG.map((o,i)=>({prompt:`Organism ${i+1} of ${ORG.length}: ${o.n}. Where does it belong?`,hint:'Nucleus or not? One cell or many? Cell walls? Chloroplasts? How does it get food?',why:o.why,check:s=>s.i===i&&s.pick===o.a})),
 onStep:(s,i)=>{s.i=i;s.pick=null;},
 view:s=>{const o=ORG[s.i];const many=/many/.test(o.clue[0]),nuc=!/no nucleus/.test(o.clue[1]);let g=rect(0,0,320,120,C.bg);
  const cells=many?[[110,50],[140,50],[170,50],[200,50],[125,78],[155,78],[185,78]]:[[160,60]];cells.forEach(([x,y])=>{g+=`<ellipse cx="${x}" cy="${y}" rx="${many?14:40}" ry="${many?12:26}" fill="#1f3340" stroke="${/walls/.test(o.clue.join())&&!/no cell walls/.test(o.clue.join())?'#6d8f4e':C.teal}" stroke-width="${many?2:3}"/>`;if(nuc)g+=circ(x,y,many?4:9,'#4a3c6a');else g+=`<path d="M${x-12} ${y} q6 -8 12 0 t12 0" stroke="${C.sand}" fill="none"/>`;});
  g+=txt(160,112,o.n,C.fg,13);
  const r=s.pick?(s.pick===o.a?'<p>✅ Correct.</p>':`<p>❌ Not ${esc(G.find(x=>x.id===s.pick).label)}. Check the clues again.</p>`):'';
  return svg('0 0 320 120',g,o.n)+`<ul>${o.clue.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>${r}`;},
 controls:s=>`<div class="ctl"><span>Sort it</span>${G.map(x=>`<button class="btn ${s.pick===x.id?'':'alt'}" data-act="pick" data-arg="${x.id}">${esc(x.label)}</button>`).join('')}</div>`,
 bind:(root,s,set)=>bindAll(root,s,set,{pick:(s,a)=>({pick:a,tries:s.tries+1})})};};

// 7.LS1.3 Body Systems Switchboard
DEF.systems=()=>{const SYS=[{id:'dig',n:'Digestive'},{id:'resp',n:'Respiratory'},{id:'circ',n:'Circulatory'},{id:'exc',n:'Excretory'},{id:'nerv',n:'Nervous'},{id:'integ',n:'Integumentary (skin)'},{id:'musk',n:'Musculoskeletal'},{id:'repro',n:'Reproductive'},{id:'imm',n:'Immune'}];
 const LV=['Cell','Tissue','Organ','Organ system','Organism'];
 const TASK=[{n:'Run a race',need:['resp','circ','musk','nerv'],ok:['integ'],why:'Muscles and bones move you (musculoskeletal), the brain coordinates (nervous), breathing speeds up for oxygen (respiratory), and the heart pumps it to muscles (circulatory). Sweating (skin) helps too.'},
  {n:'Touch a hot pan and pull away',need:['integ','nerv','musk'],ok:[],why:'Skin receptors detect heat (integumentary), nerves and the spinal cord carry the signal (nervous), and muscles pull the hand away (musculoskeletal).'},
  {n:'Fight off a cold virus',need:['imm','circ'],ok:['resp','nerv'],why:'White blood cells (immune) travel in the blood (circulatory) to the infection. The airways (respiratory) are where the virus gets in.'}];
 const ev=(s,t)=>{const T=TASK[t];const on=s.on;return T.need.every(x=>on.includes(x))&&on.every(x=>T.need.includes(x)||T.ok.includes(x));};
 return{state:{seq:[],task:0,on:[]},kicker:'Body Systems Switchboard',title:'Systems never work alone',blurb:'First stack the levels of organization. Then, for each task, switch on every system it needs and leave the others off.',summary:'Cells form tissues, organs, and organ systems. Systems are specialized but always interact: a task like running needs several at once.',rebuildControls:true,
 steps:[{prompt:'Tap the levels in order, from smallest to largest.',hint:'Start with the smallest living unit.',why:'Cells → tissues → organs → organ systems → organism. Each level is built from the one before.',check:s=>s.seq.join()===LV.join()}].concat(TASK.map((t,i)=>({prompt:`Task: ${t.n}. Switch on every system it needs.`,hint:'Turn on what is needed. Extra systems that do not play a main role will block the check.',why:t.why,check:s=>s.task===i&&ev(s,i)}))),
 onStep:(s,i)=>{s.task=Math.max(0,i-1);s.on=[];},
 view:s=>{if(s._step===0){return `<p>${LV.map((l,i)=>`<span class="tag ${s.seq[i]?'t-mastered':'t-new'}">${s.seq[i]?esc(s.seq[i]):i+1}</span>`).join(' → ')}</p>${s.bad?`<p>❌ ${esc(s.bad)} is not next. Try again from the start.</p>`:''}`;}
  const T=TASK[s.task];let g=rect(0,0,320,200,C.bg);const pts={dig:[160,120],resp:[160,70],circ:[175,90],exc:[160,140],nerv:[160,30],integ:[110,100],musk:[200,170],repro:[160,160],imm:[130,85]};
  g+=circ(160,30,18,'#1f2a33',`stroke="${C.dim}"`)+rect(130,52,60,100,'#1f2a33',`rx="18" stroke="${C.dim}"`)+rect(135,150,18,45,'#1f2a33',`rx="8" stroke="${C.dim}"`)+rect(167,150,18,45,'#1f2a33',`rx="8" stroke="${C.dim}"`);
  SYS.forEach(x=>{if(s.on.includes(x.id)){const[p,q]=pts[x.id];g+=circ(p,q,7,C.teal)+txt(p+(p<160?-10:10),q+4,x.n.split(' ')[0],C.fg,9,p<160?'end':'start');}});
  return svg('0 0 320 200',g,'Body systems on')+`<p><b>${esc(T.n)}</b>: ${s.on.length} system${s.on.length===1?'':'s'} on.</p>`;},
 controls:s=>s._step===0?`<div class="ctl"><span>Tap in order</span>${['Organ','Cell','Organism','Tissue','Organ system'].map(l=>act('lv',l,s.seq.includes(l)?'':'alt',l)).join('')}${act('reset','Start over','alt')}</div>`:`<div class="ctl"><span>Systems</span>${SYS.map(x=>act('tog',(s.on.includes(x.id)?'✓ ':'')+x.n,s.on.includes(x.id)?'':'alt',x.id)).join('')}</div>`,
 bind:(root,s,set)=>bindAll(root,s,set,{lv:(s,l)=>{if(s.seq.includes(l))return{};const want=LV[s.seq.length];return l===want?{seq:s.seq.concat([l]),bad:null}:{seq:[],bad:l};},reset:()=>({seq:[],bad:null}),tog:(s,id)=>({on:s.on.includes(id)?s.on.filter(x=>x!==id):s.on.concat([id])})})};};

// 7.LS1.4 Growth Lab
DEF.growth=()=>{const KIND={dog:{label:'Dogs',unit:'kg',breeds:{chi:['Chihuahua',2.5],bea:['Beagle',11],lab:['Labrador',30],gd:['Great Dane',60]}},corn:{label:'Corn',unit:'m',breeds:{dw:['Dwarf corn',0.9],st:['Field corn',2.4],tall:['Tall tropical corn',3.6]}}};
 const env=(food,space)=>(0.45+0.55*food/100)*(0.6+0.4*space/100);
 return{state:{kind:'dog',breed:'lab',food:100,space:100,runs:[]},kicker:'Growth Lab',title:'Genes or environment?',blurb:'Genes set the possible size for a breed or variety. Food and space decide how much of that size an organism reaches. Run trials and compare. Change one thing at a time.',summary:'Genetic factors (breed, variety) and environmental factors (food, space) both affect growth. Comparing trials where only one factor changes shows which one caused the difference.',rebuildControls:true,
 steps:[{prompt:'Same breed, different food: run two trials of one breed with different food levels.',hint:'Keep the breed and space the same. Change only food.',why:'Same genes, different food, different size. That difference comes from the environment.',check:s=>s.runs.some((a,i)=>s.runs.some((b,j)=>j>i&&a.kind===b.kind&&a.breed===b.breed&&a.space===b.space&&a.food!==b.food))},
  {prompt:'Different breeds, same conditions: run two breeds with the same food and space.',hint:'Keep food and space the same. Change only the breed.',why:'Same environment, different breeds, very different sizes. That difference comes from genes.',check:s=>s.runs.some((a,i)=>s.runs.some((b,j)=>j>i&&a.kind===b.kind&&a.breed!==b.breed&&a.space===b.space&&a.food===b.food))},
  {prompt:'Show that crowding matters for corn: run one corn variety with lots of space and with little space.',hint:'Switch to Corn. Keep variety and food the same. Change space.',why:'Crowded plants compete for light, water, and nutrients, so they grow smaller even with the same genes.',check:s=>s.runs.some((a,i)=>s.runs.some((b,j)=>j>i&&a.kind==='corn'&&b.kind==='corn'&&a.breed===b.breed&&a.food===b.food&&a.space!==b.space))}],
 view:s=>{const K=KIND[s.kind];const rows=s.runs.slice(-8);const max=Math.max(...rows.map(r=>KIND[r.kind].breeds[r.breed][1]),1);let g=rect(0,0,320,176,C.bg)+line(30,140,310,140,C.dim,1);
  rows.forEach((r,i)=>{const b=KIND[r.kind].breeds[r.breed];const h=r.size/(r.kind==='dog'?60:3.6)*120,x=36+i*34;g+=rect(x,140-h,24,h,r.kind==='dog'?C.sand:C.green,'rx="3"')+txt(x+12,136-h,String(r.size),C.fg,9)+txt(x+12,152,b[0].split(' ')[0].slice(0,7),C.gray,8)+txt(x+12,162,`food ${r.food}`,C.dim,7)+txt(x+12,170,`space ${r.space}`,C.dim,7);});
  if(!rows.length)g+=txt(170,80,'Run a trial to see results',C.dim,13);
  return svg('0 0 320 176',g,'Growth results')+(s.runs.length?table(['Trial','Organism','Food %','Space %','Adult size','Typical for breed'],s.runs.map((r,i)=>{const b=KIND[r.kind].breeds[r.breed];return[String(i+1),esc(b[0]),String(r.food),String(r.space),r.size+' '+KIND[r.kind].unit,b[1]+' '+KIND[r.kind].unit];})):'');},
 controls:s=>{const K=KIND[s.kind];return choice('kind','Organism',[{id:'dog',label:'Dogs'},{id:'corn',label:'Corn'}],s.kind)+choice('breed','Breed or variety (genetic)',Object.keys(K.breeds).map(k=>({id:k,label:K.breeds[k][0]})),s.breed)+slider('food','Food / nutrients (environment)',20,100,s.food,20,'%')+slider('space','Space (environment)',20,100,s.space,20,'%')+act('grow','Grow to adult')+act('clear','Clear data','alt');},
 bind:(root,s,set)=>bindAll(root,s,set,{_choose:(s,k,v)=>k==='kind'?{breed:Object.keys(KIND[v].breeds)[1]}:{},grow:s=>{const b=KIND[s.kind].breeds[s.breed][1];const size=+(b*env(s.food,s.space)*rnd(.97,1.03)).toFixed(s.kind==='dog'?1:2);return{runs:s.runs.concat([{kind:s.kind,breed:s.breed,food:s.food,space:s.space,size}])};},clear:()=>({runs:[]})})};};

// 7.LS1.5 Reaction Pathway
DEF.reflex=()=>{const PATH={stove:{n:'Touch a hot pan',route:'spinal',why:'Heat receptors in the skin → sensory nerve → spinal cord → motor nerve → arm muscles. The spinal cord sends the pull-back signal before the brain even registers pain.'},
 ball:{n:'Catch a thrown ball',route:'brain',why:'Eyes → optic nerve → brain (judges speed and direction) → spinal cord → hand muscles. It needs the brain, so it is slower than a reflex.'},
 bee:{n:'A dog that was stung avoids bees for months',route:'memory',why:'The sting was stored as a memory in the brain. Seeing a bee later triggers avoidance: information changing behavior over a longer time scale.'}};
 const R=[{id:'spinal',label:'Receptor → spinal cord → muscle (reflex)'},{id:'brain',label:'Receptor → brain → spinal cord → muscle'},{id:'memory',label:'Stored memory in the brain changes later behavior'}];
 return{state:{phase:'idle',t0:0,times:[],early:false,stim:'stove',pick:{}},kicker:'Reaction Pathway',title:'From receptor to response',blurb:'Your eyes are receptors. When the circle turns green, a signal travels to your brain, then down to your hand. Measure how long that takes, then trace different pathways.',summary:'Sensory receptors turn stimuli into nerve signals. The spinal cord handles fast reflexes; the brain handles decisions and stores memories that change behavior later.',rebuildControls:true,
 steps:[{prompt:'Do 3 reaction tests. Press "Tap!" as soon as the circle turns green.',hint:'Press Start, wait for green, then tap. Tapping early does not count.',why:'Most people take about 0.2 to 0.3 seconds. That time is the signal going eye → brain → spinal cord → hand muscles.',check:s=>s.times.length>=3},
  {prompt:'Pick the pathway for each stimulus. Start with the hot pan.',hint:'Which one skips the brain for speed?',why:PATH.stove.why,check:s=>s.pick.stove==='spinal'},
  {prompt:'Now pick the pathway for catching a ball.',hint:'You must judge where the ball is going.',why:PATH.ball.why,check:s=>s.pick.ball==='brain'},
  {prompt:'Now pick the pathway for the dog that avoids bees for months.',hint:'This one happens over a long time.',why:PATH.bee.why,check:s=>s.pick.bee==='memory'}],
 onStep:(s,i)=>{s.stim=['stove','stove','ball','bee'][i];},
 view:s=>{if(s._step===0){const col=s.phase==='go'?C.green:s.phase==='wait'?C.rose:C.dim;const avg=s.times.length?(s.times.reduce((a,b)=>a+b,0)/s.times.length):0;
   return svg('0 0 320 150',rect(0,0,320,150,C.bg)+circ(160,70,50,col)+txt(160,76,s.phase==='go'?'TAP!':s.phase==='wait'?'wait…':'ready',C.bg,16)+txt(160,140,s.early?'Too early! Try again.':s.times.length?`Last: ${s.times[s.times.length-1]} ms · average ${Math.round(avg)} ms · tests ${s.times.length}`:'',C.fg,12),'Reaction test light');}
  const P=PATH[s.stim];const nodes={receptor:[40,90],spinal:[160,130],brain:[160,40],muscle:[280,90]};const pk=s.pick[s.stim];
  const route=pk==='spinal'?['receptor','spinal','muscle']:pk==='brain'?['receptor','brain','spinal','muscle']:pk==='memory'?['brain','brain']:[];
  let g=rect(0,0,320,170,C.bg);for(const k in nodes){const[x,y]=nodes[k];g+=circ(x,y,20,'#1f2a33',`stroke="${route.includes(k)?C.teal:C.dim}" stroke-width="2"`)+txt(x,y+36,k==='spinal'?'spinal cord':k,C.gray,10);}
  for(let i=0;i<route.length-1;i++){const a=nodes[route[i]],b=nodes[route[i+1]];if(a!==b)g+=line(a[0],a[1],b[0],b[1],C.teal,3);}
  if(pk==='memory')g+=txt(160,16,'memory stored → later behavior',C.teal,11);
  return svg('0 0 320 170',g,'Nerve pathway')+`<p><b>${esc(P.n)}</b>${pk?(pk===P.route?' ✅':' ❌ Not that pathway. Try again.'):''}</p>`;},
 controls:s=>s._step===0?act('start',s.phase==='idle'?'Start':'Restart')+act('tap','Tap!','alt'):`<div class="ctl"><span>Pathway</span>${R.map(r=>act('pick',r.label,s.pick[s.stim]===r.id?'':'alt',r.id)).join('')}</div>`,
 bind:(root,s,set)=>{bindAll(root,s,set,{start:s=>{clearTimeout(tmo);tmo=setTimeout(()=>{s.phase='go';s.t0=performance.now();set({});},rnd(1200,3000));return{phase:'wait',early:false};},
  tap:s=>{if(s.phase==='go'){const t=Math.round(performance.now()-s.t0);return{phase:'idle',times:s.times.concat([t])};}if(s.phase==='wait'){clearTimeout(tmo);return{phase:'idle',early:true};}return{};},
  pick:(s,r)=>{const pick=Object.assign({},s.pick);pick[s.stim]=r;return{pick};}});}};};

// 7.LS1.6 Clone or Mix
DEF.clone=()=>{const PA={B:'Bb',S:'Ss',E:'Ee',R:'rr'},PB={B:'bb',S:'Ss',E:'ee',R:'Rr'};
 const pickA=g=>g[Math.random()<.5?0:1];const norm=(a,b)=>[a,b].sort((x,y)=>x===x.toUpperCase()&&y!==y.toUpperCase()?-1:x!==x.toUpperCase()&&y===y.toUpperCase()?1:0).join('');
 const kid=(sex)=>{const k={};for(const g in PA)k[g]=sex?norm(pickA(PA[g]),pickA(PB[g])):PA[g];return k;};
 const ph=k=>({col:/B/.test(k.B)?'#8a5a3c':'#e8dcc8',spots:/S/.test(k.S),ears:/E/.test(k.E)?'long':'short',res:/R/.test(k.R)});
 const critter=(k,x,y,dead)=>{const p=ph(k);return `<g transform="translate(${x} ${y})" opacity="${dead?.25:1}"><ellipse cx="0" cy="0" rx="18" ry="13" fill="${p.col}" stroke="${C.dim}"/>${p.spots?circ(-6,-3,3,'#3a2a1c')+circ(5,4,3,'#3a2a1c'):''}<ellipse cx="-8" cy="${p.ears==='long'?-20:-14}" rx="4" ry="${p.ears==='long'?9:4}" fill="${p.col}" stroke="${C.dim}"/><ellipse cx="8" cy="${p.ears==='long'?-20:-14}" rx="4" ry="${p.ears==='long'?9:4}" fill="${p.col}" stroke="${C.dim}"/>${circ(-5,-2,1.6,'#111')}${circ(5,-2,1.6,'#111')}${dead?txt(0,4,'✕',C.rose,16):''}</g>`;};
 return{state:{mode:null,kids:[],sick:false,tested:{asex:false,sex:false}},kicker:'Clone or Mix',title:'Identical copies or a new mix?',blurb:'Parent A can reproduce alone (asexual) or with Parent B (sexual). Each critter has four genes: fur color, spots, ear length, and resistance to a disease. R = resistant (dominant); rr = not resistant.',summary:'Asexual reproduction copies one parent, so offspring are identical. Sexual reproduction combines a random allele from each parent, so offspring vary, and variation helps some survive a change.',rebuildControls:true,
 steps:[{prompt:'Make 8 offspring by asexual reproduction. Compare them.',hint:'Press "Asexual: Parent A alone."',why:'Every offspring is a copy of Parent A: same alleles, same traits. Asexual reproduction passes on identical genetic information.',check:s=>s.mode==='asex'&&s.kids.length},
  {prompt:'Make 8 offspring by sexual reproduction. Compare them.',hint:'Press "Sexual: A × B." Try it more than once.',why:'Each offspring got one random allele from each parent for each gene, so the litter shows different combinations: genetic variation.',check:s=>s.mode==='sex'&&new Set(s.kids.map(k=>JSON.stringify(k))).size>1},
  {prompt:'Release the disease on a clone litter AND on a mixed litter. Which group has survivors?',hint:'Make a litter, press "Release disease," then do it with the other kind.',why:'All the clones are rr like Parent A, so none survive. The mixed litter got R from Parent B about half the time, so some survive. Variation protects a population.',check:s=>s.tested.asex&&s.tested.sex}],
 view:s=>{let g=rect(0,0,320,210,C.bg)+txt(60,18,'Parent A',C.gray,11)+critter(PA,60,48,false)+txt(60,80,'Bb Ss Ee rr',C.dim,9)+txt(260,18,'Parent B',C.gray,11)+critter(PB,260,48,false)+txt(260,80,'bb Ss ee Rr',C.dim,9);
  s.kids.forEach((k,i)=>{const x=40+(i%4)*80,y=118+Math.floor(i/4)*52;g+=critter(k,x,y,s.sick&&!ph(k).res)+txt(x,y+26,`${k.B} ${k.S} ${k.E} ${k.R}`,C.dim,8);});
  if(!s.kids.length)g+=txt(160,150,'No offspring yet',C.dim,13);
  const surv=s.kids.filter(k=>ph(k).res).length;
  return svg('0 0 320 210',g,'Parents and offspring')+(s.kids.length?`<p>${s.mode==='asex'?'Asexual litter':'Sexual litter'}: ${new Set(s.kids.map(k=>JSON.stringify(k))).size} different genotype${new Set(s.kids.map(k=>JSON.stringify(k))).size===1?'':'s'}.${s.sick?` Disease: <b>${surv} of ${s.kids.length} survived.</b>`:''}</p>`:'');},
 controls:s=>act('asex','Asexual: Parent A alone')+act('sex','Sexual: A × B','alt')+act('sick','Release disease',s.kids.length&&!s.sick?'danger':'alt'),
 bind:(root,s,set)=>bindAll(root,s,set,{asex:()=>({mode:'asex',kids:Array.from({length:8},()=>kid(false)),sick:false}),
  sex:()=>{let kids;do{kids=Array.from({length:8},()=>kid(true));}while(!kids.some(k=>/R/.test(k.R))||kids.every(k=>/R/.test(k.R)));return{mode:'sex',kids,sick:false};},
  sick:s=>{if(!s.kids.length||s.sick)return{};const t=Object.assign({},s.tested);t[s.mode]=true;return{sick:true,tested:t};}})};};

// 7.LS1.7 Sealed Jar Lab
DEF.jar=()=>{const ORG={plant:'Water plant only',both:'Water plant + snail',snail:'Snail only',yeast:'Yeast + sugar, no oxygen'};
 const reset=s=>({O2:50,CO2:50,balloon:0,alc:0,t:0,running:true,res:null});
 return{state:{org:'plant',light:'on',O2:50,CO2:50,balloon:0,alc:0,t:0,running:false,res:null,done:{}},kicker:'Sealed Jar Lab',title:'Follow the gases',blurb:'Each jar is sealed. The water has an indicator: blue means little carbon dioxide, yellow means a lot. Pick what goes in, set the light, and run 8 hours. The yeast flask has no oxygen at all, and a balloon on top catches any gas.',summary:'Photosynthesis (light) uses CO2 and releases O2. Respiration (always, in plants and animals) uses O2 and releases CO2. Without oxygen, yeast uses anaerobic respiration (fermentation) and makes CO2 and alcohol, releasing much less energy.',rebuildControls:true,
 steps:[{prompt:'Run the plant alone in the light. What happens to the gases?',hint:'Choose "Water plant only," light on, then Run.',why:'In light, photosynthesis is faster than respiration: CO2 goes down (blue) and O2 goes up. The plant is still respiring, just less than it photosynthesizes.',check:s=>s.done['plant:on']},
  {prompt:'Run the plant alone in the dark.',hint:'Same plant, light off.',why:'No light, no photosynthesis. But the plant keeps respiring, using O2 and releasing CO2, so the water turns yellow. Plants respire day and night.',check:s=>s.done['plant:off']},
  {prompt:'Run the yeast flask. What fills the balloon?',hint:'Choose the yeast flask, then Run.',why:'With no oxygen, yeast ferments sugar into carbon dioxide and alcohol. The CO2 fills the balloon. Fermentation releases far less energy than aerobic respiration.',check:s=>s.done['yeast:on']||s.done['yeast:off']},
  {prompt:'Put a plant and a snail together in the light. Can both stay alive?',hint:'Choose plant + snail, light on.',why:'The plant releases O2 that the snail uses, and the snail releases CO2 that the plant uses. Matter cycles between them while light supplies energy.',check:s=>s.done['both:on']}],
 view:s=>{const ind=s.CO2<40?'#3a6fd8':s.CO2<60?'#4aa86a':'#d8c23a';let g=rect(0,0,320,200,C.bg);
  if(s.org==='yeast'){g+=`<path d="M120 190 h80 v-80 l-20 -30 v-20 h-40 v20 l-20 30 z" fill="#2a2f22" stroke="${C.gray}"/>`+`<ellipse cx="160" cy="${50-s.balloon*30}" rx="${12+s.balloon*26}" ry="${10+s.balloon*30}" fill="${C.rose}" opacity=".8"/>`+rect(140,58,40,6,C.gray)+txt(160,175,'yeast + sugar water',C.gray,10);}
  else{g+=rect(90,40,140,150,ind,`opacity=".55" rx="10"`)+rect(90,40,140,150,'none',`stroke="${C.gray}" stroke-width="2" rx="10"`)+rect(84,30,152,12,C.dim,'rx="3"');
   if(s.org!=='snail')g+=`<path d="M160 188 q-6 -40 4 -80 q8 -20 -4 -50" stroke="#3f8f47" stroke-width="5" fill="none"/>`+[70,95,120,145].map((y,i)=>`<ellipse cx="${i%2?172:148}" cy="${y}" rx="12" ry="5" fill="#3f8f47"/>`).join('');
   if(s.org!=='plant')g+=`<ellipse cx="200" cy="178" rx="16" ry="9" fill="#8a6a4a"/>`+circ(196,172,7,'#a5825c');
   if(s.light==='on')g+=circ(270,30,16,C.yellow)+txt(270,60,'light',C.gray,10);else g+=txt(270,30,'dark',C.dim,12);}
  g+=txt(10,16,`Hour ${Math.min(8,Math.floor(s.t))} of 8`,C.gray,11,'start');
  const bars=s.org==='yeast'?`<p>Oxygen: none · Carbon dioxide made: <b>${Math.round(s.balloon*100)}</b> · Alcohol made: <b>${Math.round(s.alc*100)}</b></p>`:`<p>Oxygen: <b>${Math.round(s.O2)}</b> · Carbon dioxide: <b>${Math.round(s.CO2)}</b> <span class="muted">(both started at 50)</span></p>`;
  return svg('0 0 320 200',g,'Sealed jar')+bars+(s.res?`<p>${esc(s.res)}</p>`:'');},
 controls:s=>choice('org','What is in the jar?',Object.keys(ORG).map(k=>({id:k,label:ORG[k]})),s.org)+(s.org==='yeast'?'':choice('light','Light',[{id:'on',label:'Light on'},{id:'off',label:'Dark'}],s.light))+act('run',s.running?'Running…':'Run 8 hours',s.running?'alt':''),
 bind:(root,s,set)=>bindAll(root,s,set,{_choose:()=>({running:false,t:0,O2:50,CO2:50,balloon:0,alc:0,res:null}),run:s=>s.running?{}:reset(s)}),
 animate:(s,redraw,full)=>loop(dt=>{if(!s.running)return;const h=dt*2;s.t+=h;
  if(s.org==='yeast'){s.balloon=Math.min(1,s.balloon+h*.12);s.alc=Math.min(1,s.alc+h*.12);}
  else{let dO=0;if(s.org!=='snail'){dO+=s.light==='on'?3:0;dO-=.8;}if(s.org!=='plant')dO-=1.6;s.O2=Math.max(0,Math.min(100,s.O2+dO*h));s.CO2=Math.max(0,Math.min(100,s.CO2-dO*h));}
  if(s.t>=8){s.running=false;const k=s.org+':'+(s.org==='yeast'?'on':s.light);const d=Object.assign({},s.done);d[k]=true;s.done=d;
   s.res=s.org==='yeast'?'The balloon inflated with carbon dioxide from fermentation.':s.O2>52?'Oxygen went up and carbon dioxide went down.':s.O2<48?'Oxygen went down and carbon dioxide went up.':'Gases stayed about the same.';
   if(s.org==='both'&&s.light==='on')s.res+=' Both organisms are still alive.';if(s.org==='snail')s.res+=' Without a plant, the snail will eventually run out of oxygen.';full();return;}
  redraw();})};};

// 7.LS2.1 Carbon Atom Journey
DEF.carbon=()=>{const N={air:{n:'Air (CO2)',x:160,y:28},plant:{n:'Grass',x:60,y:100},rabbit:{n:'Rabbit',x:160,y:110},fox:{n:'Fox',x:260,y:100},soil:{n:'Decomposers in soil',x:160,y:178},fossil:{n:'Fossil fuel',x:40,y:178},ocean:{n:'Ocean',x:285,y:30}};
 const E={air:[['plant','Photosynthesis: grass takes in CO2'],['ocean','Dissolves into the ocean']],plant:[['air','Grass respiration'],['rabbit','Eaten by a rabbit'],['soil','Grass dies; decomposers break it down'],['fossil','Buried for millions of years']],rabbit:[['air','Rabbit respiration'],['fox','Eaten by a fox'],['soil','Rabbit dies; decomposers break it down']],fox:[['air','Fox respiration'],['soil','Fox dies; decomposers break it down']],soil:[['air','Decomposer respiration']],fossil:[['air','Burned as fuel (combustion)']],ocean:[['air','Released back to the air']]};
 return{state:{at:'air',path:[],mark:0,energy:0,heat:0,sun:0,log:[]},kicker:'Carbon Atom Journey',title:'Matter cycles, energy flows',blurb:'You are one carbon atom. Choose a process to move. Energy enters only when sunlight powers photosynthesis, and at every step some leaves as heat. Watch the meters.',summary:'Carbon and oxygen cycle among living and nonliving parts of an ecosystem again and again. Energy enters as sunlight, passes along food chains, and leaves as heat: it flows one way.',rebuildControls:true,
 steps:[{prompt:'Travel from the air into the fox.',hint:'Air → grass → rabbit → fox.',why:'Producers build CO2 into sugar. Consumers get that carbon by eating. Notice the energy meter: only about 10% of the energy passes along each feeding step; the rest became heat.',check:s=>s.at==='fox'},
  {prompt:'Get the carbon back into the air.',hint:'Respiration or decomposition returns carbon to the air.',why:'Respiration breaks down sugar and releases the carbon as CO2. The atom is reused. The energy that was in the food left as heat and will not come back.',check:s=>s._step===1&&s.at==='air'},
  {prompt:'Make a loop that goes through the decomposers.',hint:'Air → grass → (dies) → decomposers → air.',why:'Decomposers break down dead matter and respire, returning carbon to the air and nutrients to the soil.',check:s=>s.path.slice(s.mark).includes('soil>air')},
  {prompt:'Take the long way: through fossil fuel and back to the air.',hint:'Air → grass → buried → burned.',why:'Carbon can be locked in fossil fuels for millions of years. Burning them releases that carbon as CO2 quickly, which is why burning fuel raises CO2 in the air.',check:s=>s.path.slice(s.mark).includes('fossil>air')}],
 onStep:s=>{s.mark=s.path.length;},
 view:s=>{let g=rect(0,0,320,200,C.bg);for(const a in E)E[a].forEach(([b])=>{g+=line(N[a].x,N[a].y,N[b].x,N[b].y,C.line,2);});
  for(const k in N){const n=N[k];g+=circ(n.x,n.y,s.at===k?17:13,s.at===k?'#1f3d3a':C.panel,`stroke="${s.at===k?C.teal:C.dim}" stroke-width="2"`)+txt(n.x,n.y+(n.y>150?-20:28),n.n,C.gray,9);}
  g+=circ(N[s.at].x,N[s.at].y,6,C.fg)+txt(N[s.at].x,N[s.at].y+4,'C',C.bg,8);
  return svg('0 0 320 200',g,'Carbon atom at '+N[s.at].n)+`<p>Energy entered as sunlight: <b>${s.sun}</b> · Stored in food with this carbon: <b>${s.energy}</b> · Lost as heat: <b>${s.heat}</b></p>${s.log.length?`<p class="muted">${esc(s.log.slice(-3).join(' → '))}</p>`:''}`;},
 controls:s=>`<div class="ctl"><span>From ${esc(N[s.at].n)}, choose a process</span>${E[s.at].map(([b,l])=>act('go',l,'alt',b)).join('')}</div>`,
 bind:(root,s,set)=>bindAll(root,s,set,{go:(s,b)=>{const p={at:b,path:s.path.concat([s.at+'>'+b]),log:s.log.concat([E[s.at].find(e=>e[0]===b)[1]])};
  if(s.at==='air'&&b==='plant'){p.sun=s.sun+100;p.energy=100;p.heat=s.heat;}
  else if(b==='rabbit'||b==='fox'){const keep=Math.round(s.energy*.1);p.heat=s.heat+(s.energy-keep);p.energy=keep;}
  else if(b==='air'||b==='soil'){p.heat=s.heat+s.energy;p.energy=0;}
  return p;}})};};

// 7.LS3.1 Gene to Trait Zoom
DEF.genezoom=()=>{const G={INS:{pos:.12,prot:'Insulin',job:'a hormone that tells cells to take in sugar from the blood',trait:'healthy blood sugar levels'},HBB:{pos:.2,prot:'Hemoglobin (beta part)',job:'carries oxygen inside red blood cells',trait:'blood that delivers oxygen to every cell'},TYR:{pos:.7,prot:'Tyrosinase (an enzyme)',job:'helps make melanin, the pigment in skin, hair, and eyes',trait:'skin, hair, and eye color'}};
 return{state:{level:'cell',gene:null,allele:'working'},kicker:'Gene to Trait Zoom',title:'Chromosome → gene → protein → trait',blurb:'Human chromosome 11 is one of 46 in most of your cells. It carries about 1,300 genes. Zoom in, pick a gene, and follow it to a protein and a trait.',summary:'Chromosomes carry many distinct genes. Each gene codes for a protein, and proteins build structures and do jobs that shape traits. A different allele can make a protein that works differently.',rebuildControls:true,
 steps:[{prompt:'Zoom into the nucleus and open chromosome 11.',hint:'Press "Zoom in" until you see the chromosome.',why:'Chromosomes are in the nucleus. Each is one long DNA molecule carrying many genes.',check:s=>s.level==='chromosome'||s.level==='gene'},
  {prompt:'Open the gene that affects skin, hair, and eye color.',hint:'Pick a gene and read what its protein does.',why:'The TYR gene codes for tyrosinase, an enzyme that helps make melanin pigment. Gene → protein → trait.',check:s=>s.gene==='TYR'},
  {prompt:'Switch TYR to the allele that makes a non-working enzyme. What happens to the trait?',hint:'Use the allele buttons.',why:'With two non-working copies, very little melanin is made, so skin, hair, and eyes are very light (albinism). A change in the gene changed the protein, which changed the trait.',check:s=>s.gene==='TYR'&&s.allele==='broken'},
  {prompt:'Open the gene whose protein carries oxygen in the blood.',hint:'Another gene on the same chromosome.',why:'HBB codes for part of hemoglobin. One chromosome holds genes for very different traits: blood sugar, oxygen transport, and pigment.',check:s=>s.gene==='HBB'}],
 view:s=>{let g=rect(0,0,320,200,C.bg);
  if(s.level==='cell'){g+=`<ellipse cx="160" cy="100" rx="130" ry="85" fill="#2a1f24" stroke="${C.teal}" stroke-width="2"/>`+circ(160,100,40,'#4a3c6a')+txt(160,104,'nucleus',C.fg,11)+txt(160,190,'A body cell',C.gray,11);}
  else{g+=txt(160,16,'Chromosome 11 (about 1,300 genes)',C.gray,11)+rect(20,30,280,26,'#4a3c6a',`rx="13"`);for(let i=0;i<28;i++)g+=rect(26+i*10,30,4,26,'#3a2f55');
   g+=rect(150,30,8,26,C.bg);
   for(const k in G){const x=20+G[k].pos*280;g+=`<g data-pick="${k}" style="cursor:pointer">${rect(x-6,26,12,34,s.gene===k?C.yellow:C.sand,'rx="2"')}${txt(x,74,k,s.gene===k?C.yellow:C.fg,11)}</g>`;}
   if(s.gene){const q=G[s.gene];const broken=s.gene==='TYR'&&s.allele==='broken';
    g+=txt(20,100,'Gene',C.gray,10,'start')+txt(20,116,`${s.gene}: DNA instructions`,C.fg,12,'start')+txt(20,138,'Protein',C.gray,10,'start')+txt(20,154,q.prot+(broken?' (does not work)':''),broken?C.rose:C.fg,12,'start')+txt(20,176,'Trait',C.gray,10,'start')+txt(20,192,s.gene==='TYR'?(broken?'very little melanin: very light skin, hair, eyes':'melanin made: typical pigment'):q.trait,C.teal,11,'start');
    if(s.gene==='TYR'){const col=broken?'#f1e6dc':'#8a5a3c';g+=circ(270,150,26,col,`stroke="${C.dim}"`)+`<path d="M244 140 q26 -34 52 0" fill="${broken?'#f5f0e6':'#3a2a1c'}"/>`;}
    if(s.gene==='HBB')[0,1,2].forEach(i=>g+=`<ellipse cx="${250+i*18}" cy="150" rx="9" ry="6" fill="#c0392b"/>`);}}
  return svg('0 0 320 200',g,'Gene zoom')+(s.gene?`<p><b>${esc(G[s.gene].prot)}</b> ${esc(G[s.gene].job)}.</p>`:'');},
 controls:s=>(s.level==='cell'?act('zoom','Zoom in to the chromosome'):act('out','Zoom out','alt'))+(s.level!=='cell'?`<div class="ctl"><span>Pick a gene</span>${Object.keys(G).map(k=>act('gene',k,s.gene===k?'':'alt',k)).join('')}</div>`:'')+(s.gene==='TYR'?choice('allele','TYR allele',[{id:'working',label:'Working allele'},{id:'broken',label:'Non-working allele (two copies)'}],s.allele):''),
 bind:(root,s,set)=>bindAll(root,s,set,{zoom:()=>({level:'chromosome'}),out:()=>({level:'cell',gene:null}),gene:(s,k)=>({gene:k,level:'gene'})},(s,k)=>({gene:k,level:'gene'}))};};

// 7.LS3.2 Mutation Lab
DEF.mutation=()=>{const AA={F:'Phe',L:'Leu',S:'Ser',Y:'Tyr','*':'STOP',C:'Cys',W:'Trp',P:'Pro',H:'His',Q:'Gln',R:'Arg',I:'Ile',M:'Met',T:'Thr',N:'Asn',K:'Lys',V:'Val',A:'Ala',D:'Asp',E:'Glu',G:'Gly'};
 const B='TCAG',CODE='FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
 const tr=c=>AA[CODE[B.indexOf(c[0])*16+B.indexOf(c[1])*4+B.indexOf(c[2])]];
 const ORIG='ATGGTGCACCTGACTCCTGAGGAGAAG';
 const prot=d=>{const out=[];for(let i=0;i<d.length;i+=3){const a=tr(d.slice(i,i+3));out.push(a);if(a==='STOP')break;}return out;};
 const P0=prot(ORIG);
 const kind=d=>{if(d===ORIG)return'none';const p=prot(d);if(p.includes('STOP'))return'nonsense';if(p.join()===P0.join())return'silent';return'missense';};
 const nxt={A:'C',C:'G',G:'T',T:'A'};
 return{state:{dna:ORIG,region:null},kicker:'Mutation Lab',title:'One letter can matter, or not',blurb:'This is the real start of the human hemoglobin gene (HBB). Each group of 3 DNA letters codes for one amino acid. Tap a letter to change it and watch the protein. Codon 7 (GAG) is where the sickle cell change happens. (Scientists call it position 6, because the first amino acid, Met, is trimmed off the finished protein.)',summary:'A mutation changes the DNA of a gene. If the protein stays the same, the effect is neutral. If the protein changes or is cut short, the effect can be harmful, and in some environments a change can be beneficial.',rebuildControls:true,
 steps:[{prompt:'Make a neutral (silent) mutation: change the DNA but keep the protein exactly the same.',hint:'Change the LAST letter of a codon. Try changing GAG to GAA.',why:'Several codons code for the same amino acid. GAG and GAA both mean Glu. The DNA changed but the protein did not, so there is no effect.',check:s=>kind(s.dna)==='silent'},
  {prompt:'Make the sickle cell mutation: change codon 7 so Glu becomes Val.',hint:'Change the middle letter of codon 7: GAG → GTG.',why:'One letter change swaps Glu for Val. The hemoglobin sticks together when oxygen is low, bending red blood cells into a sickle shape. With two copies this causes sickle cell disease.',check:s=>{const p=prot(s.dna);return p[6]==='Val'&&p.length===P0.length&&p.every((a,i)=>i===6||a===P0[i]);}},
  {prompt:'Make a mutation that cuts the protein short.',hint:'Make a STOP codon: TAA, TAG, or TGA. Try codon 9, AAG → TAG.',why:'A STOP codon ends the protein early. A shortened protein usually cannot do its job, so this kind of mutation is often harmful.',check:s=>kind(s.dna)==='nonsense'},
  {prompt:'One copy of the sickle cell allele protects against malaria. Where is carrying one copy beneficial?',hint:'Malaria is common in parts of Africa, South Asia, and the Mediterranean.',why:'Where malaria is common, people with one copy are more likely to survive malaria, so the allele helps. Where there is no malaria, it gives no benefit. The same mutation can help or hurt depending on the environment.',check:s=>s.region==='malaria'}],
 onStep:s=>{s.dna=ORIG;},
 view:s=>{const p=prot(s.dna);const k=kind(s.dna);let h='<div class="dna">';for(let c=0;c<9;c++){h+=`<span class="codon"><span class="muted">${c+1}</span><br>`;for(let j=0;j<3;j++){const i=c*3+j,ch=s.dna[i],chg=ch!==ORIG[i];h+=`<button class="base ${chg?'chg':''}" data-pick="${i}" aria-label="Codon ${c+1} letter ${j+1}: ${ch}">${ch}</button>`;}h+=`<br><b class="${p[c]&&p[c]!==P0[c]?'aachg':''}">${p[c]||'—'}</b></span>`;}h+='</div>';
  const msg={none:'No mutation yet. Original protein.',silent:'Silent: the DNA changed, but the protein is the same. Neutral.',missense:'One amino acid changed. The protein may work differently.',nonsense:'STOP: the protein is cut short.'}[k];
  return h+`<p><b>${esc(msg)}</b></p><p class="muted">Original protein start: ${P0.join(' - ')}</p>`;},
 controls:s=>act('reset','Reset DNA','alt')+(s._step===3?`<div class="ctl"><span>Where is one sickle cell allele beneficial?</span>${act('reg','Where malaria is common',s.region==='malaria'?'':'alt','malaria')}${act('reg','Where there is no malaria',s.region==='none'?'':'alt','none')}</div>${s.region==='none'?'<p>❌ Without malaria, there is nothing to protect against.</p>':''}`:''),
 bind:(root,s,set)=>bindAll(root,s,set,{reset:()=>({dna:ORIG}),reg:(s,r)=>({region:r})},(s,i)=>{if(s._step===3)return{};i=+i;return{dna:s.dna.slice(0,i)+nxt[s.dna[i]]+s.dna.slice(i+1)};})};};

// 7.LS3.3 Punnett Builder
DEF.punnett=()=>{const GT=['BB','Bb','bb'];
 const boxes=(a,b)=>{const r=[];for(const x of a)for(const y of b)r.push([x,y].sort((p,q)=>p===p.toUpperCase()?-1:q===q.toUpperCase()?1:0).join(''));return r;};
 const cnt=(arr)=>({BB:arr.filter(x=>x==='BB').length,Bb:arr.filter(x=>x==='Bb').length,bb:arr.filter(x=>x==='bb').length});
 return{state:{p1:'Bb',p2:'Bb',filled:false,bred:null},kicker:'Punnett Builder',title:'Predict, then test',blurb:'Fur color in guinea pigs: B (brown) is dominant, b (white) is recessive. Each parent passes ONE allele, with a 1/2 chance for each. Choose parents, fill the square, then breed 100 babies to compare prediction and result.',summary:'Each parent passes one allele. A Punnett square shows the four equally likely combinations, giving genotype and phenotype ratios. Real results get close to the prediction when there are many offspring.',rebuildControls:true,
 steps:[{prompt:'Cross Bb × Bb and fill the square. What are the ratios?',hint:'Set both parents to Bb, then press Fill the square.',why:'1 BB : 2 Bb : 1 bb (genotypes) and 3 brown : 1 white (phenotypes). Each baby has a 1/4 chance of being white.',check:s=>s.p1==='Bb'&&s.p2==='Bb'&&s.filled},
  {prompt:'Breed 100 babies from Bb × Bb. How close is it to 75 brown : 25 white?',hint:'Keep Bb × Bb and press Breed 100.',why:'Results are close to 3:1 but rarely exact. Probability predicts patterns over many offspring, not each single baby.',check:s=>s.bred&&s.bred.cross==='Bb×Bb'},
  {prompt:'Find a cross where about half the babies are white.',hint:'One parent must give b every time.',why:'Bb × bb gives 2 Bb : 2 bb, a 1:1 ratio. Half brown, half white.',check:s=>s.filled&&[s.p1,s.p2].sort().join()==='Bb,bb'},
  {prompt:'Find a cross where EVERY baby is Bb.',hint:'One parent can only give B, the other only b.',why:'BB × bb: every baby gets B from one parent and b from the other. All are Bb, so all are brown but carry the white allele.',check:s=>s.filled&&[s.p1,s.p2].sort().join()==='BB,bb'}],
 view:s=>{const a=s.p1.split(''),b=s.p2.split('');const bx=boxes(a,b);const c=cnt(bx);let g=rect(0,0,320,190,C.bg);
  g+=txt(110,20,`Parent 1: ${s.p1}`,C.gray,11)+txt(20,110,`Parent 2: ${s.p2}`,C.gray,11,'start',`transform="rotate(-90 30 110)"`);
  a.forEach((x,i)=>g+=txt(110+i*70-35+35,44,x,C.fg,16));b.forEach((y,j)=>g+=txt(52,90+j*70,y,C.fg,16));
  for(let i=0;i<2;i++)for(let j=0;j<2;j++){const v=bx[i*2+j];const x=75+i*70,y=55+j*70;g+=rect(x,y,70,70,s.filled?(/B/.test(v)?'#3a2a1c':'#3a3a36'):C.panel,`stroke="${C.gray}"`)+(s.filled?txt(x+35,y+42,v,/B/.test(v)?C.sand:C.fg,18):txt(x+35,y+42,'?',C.dim,18));}
  const brown=c.BB+c.Bb;
  let h=svg('0 0 320 190',g,'Punnett square');
  if(s.filled)h+=`<p>Genotypes: <b>${c.BB} BB : ${c.Bb} Bb : ${c.bb} bb</b> · Phenotypes: <b>${brown} brown : ${c.bb} white</b> · Chance of white: <b>${c.bb}/4</b></p>`;
  if(s.bred)h+=`<p>Bred 100 babies from ${esc(s.bred.cross)}: <b>${s.bred.brown} brown, ${s.bred.white} white</b> (predicted ${s.bred.pb} : ${100-s.bred.pb}).</p>`;
  return h;},
 controls:s=>choice('p1','Parent 1',GT.map(x=>({id:x,label:x})),s.p1)+choice('p2','Parent 2',GT.map(x=>({id:x,label:x})),s.p2)+act('fill','Fill the square')+act('breed','Breed 100','alt'),
 bind:(root,s,set)=>bindAll(root,s,set,{_choose:()=>({filled:false}),fill:()=>({filled:true}),breed:s=>{let br=0;for(let i=0;i<100;i++){const x=s.p1[Math.random()<.5?0:1],y=s.p2[Math.random()<.5?0:1];if(x==='B'||y==='B')br++;}const pb=cnt(boxes(s.p1.split(''),s.p2.split('')));return{bred:{cross:s.p1+'×'+s.p2,brown:br,white:100-br,pb:(pb.BB+pb.Bb)*25}};}})};};

// 7.ETS1.1 Prosthetic Design Studio
DEF.prosthetic=()=>{const PY={steel:['Steel',300,1.6,5],alum:['Aluminum',700,0.6,4],ti:['Titanium',1500,0.5,5],carbon:['Carbon fiber',2000,0.3,4]};
 const FT={sach:['Solid-ankle foot',300,0.7,'walk'],keel:['Flexible-keel foot',1200,0.6,'walk'],blade:['Running blade',3000,0.5,'run']};
 const LN={foam:['Foam liner',200,0.3,2],sil:['Silicone liner',600,0.4,5]};
 const CL=[{n:'Maya, 13, sprinter on the track team',need:'run',budget:6000,maxW:1.5,comfort:true,adj:false,txt:'Needs to sprint. Weight 1.5 kg or less. Budget $6,000. Comfortable for long practices.'},
  {n:'Mr. Ortiz, 68, walks every day',need:'walk',budget:2800,maxW:2.0,comfort:true,adj:false,txt:'Needs a stable walking foot. Weight 2.0 kg or less. Budget $2,800. Comfortable all day.'},
  {n:'Leo, 9, still growing',need:'walk',budget:2500,maxW:2.2,comfort:false,adj:true,txt:'Needs to walk and play. Must adjust in length as he grows. Budget $2,500. Durable.'}];
 const score=s=>{const c=CL[s.client],py=PY[s.py],ft=FT[s.ft],ln=LN[s.ln];const cost=py[1]+ft[1]+ln[1]+(s.adj?400:0),w=+(py[2]+ft[2]+ln[2]+(s.adj?0.1:0)).toFixed(1);
  const rows=[['Foot matches the activity ('+(c.need==='run'?'running':'walking')+')',ft[3]===c.need],['Weight '+w+' kg (limit '+c.maxW+' kg)',w<=c.maxW],['Cost $'+cost.toLocaleString()+' (budget $'+c.budget.toLocaleString()+')',cost<=c.budget]];
  if(c.comfort)rows.push(['Comfortable liner',ln[3]>=5]);if(c.adj)rows.push(['Adjustable length for growth',!!s.adj]);if(s.client===2)rows.push(['Durable pylon',py[3]>=4]);return{rows,ok:rows.every(r=>r[1]),cost,w};};
 return{state:{client:0,py:'steel',ft:'sach',ln:'foam',adj:false},kicker:'Prosthetic Design Studio',title:'Design a leg for each client',blurb:'Criteria are what the leg must do. Constraints are limits like budget and weight. Choose parts, then check the decision matrix. The fanciest parts are not always the best design.',summary:'Medical engineers define the problem for a specific person, then balance criteria and constraints. Scientific principles, like forces when running and materials the body tolerates, limit which designs can work.',rebuildControls:true,
 steps:CL.map((c,i)=>({prompt:`Client ${i+1}: ${c.n}. Meet every criterion within the constraints.`,hint:c.txt,why:i===0?'A running blade stores and returns energy like a spring. A light pylon keeps weight down, and silicone keeps it comfortable, all under $6,000. Running pushes on the leg with 2 to 3 times body weight, so strong materials matter.':i===1?'A blade is unstable for everyday walking. A flexible-keel foot gives a smooth step, aluminum keeps weight and cost down, and silicone is comfortable. Steel would be too heavy.':'A growing child needs an adjustable design and durable, affordable parts. Spending the budget on carbon fiber would leave nothing for the adjustable feature: a trade-off.',check:s=>s.client===i&&score(s).ok})),
 onStep:(s,i)=>{s.client=i;s.py='steel';s.ft='sach';s.ln='foam';s.adj=false;},
 view:s=>{const c=CL[s.client],r=score(s);const ft=FT[s.ft];let g=rect(0,0,320,170,C.bg)+rect(140,10,40,40,LN[s.ln][0].startsWith('S')?'#5a7b8a':'#8a7a5a','rx="10"')+rect(154,50,12,80,s.py==='carbon'?'#222':s.py==='ti'?'#9aa':s.py==='alum'?'#ccd':'#778');
  g+=ft[3]==='run'?`<path d="M160 130 q30 0 30 20 q0 10 -25 12 h-20" stroke="#222" stroke-width="7" fill="none"/>`:rect(130,130,60,22,'#665','rx="8"');if(s.adj)g+=rect(150,86,20,8,C.yellow);
  g+=txt(240,40,`$${r.cost.toLocaleString()}`,r.cost<=c.budget?C.green:C.rose,16)+txt(240,62,`${r.w} kg`,r.w<=c.maxW?C.green:C.rose,14);
  return `<p><b>${esc(c.n)}</b> <span class="muted">${esc(c.txt)}</span></p>`+svg('0 0 320 170',g,'Prosthetic leg design')+table(['Decision matrix','Meets it?'],r.rows.map(x=>[esc(x[0]),x[1]?'✅':'❌']));},
 controls:s=>choice('py','Pylon (the shin)',Object.keys(PY).map(k=>({id:k,label:`${PY[k][0]} $${PY[k][1]} · ${PY[k][2]} kg`})),s.py)+choice('ft','Foot',Object.keys(FT).map(k=>({id:k,label:`${FT[k][0]} $${FT[k][1]} · ${FT[k][2]} kg`})),s.ft)+choice('ln','Socket liner',Object.keys(LN).map(k=>({id:k,label:`${LN[k][0]} $${LN[k][1]} · ${LN[k][2]} kg`})),s.ln)+`<div class="ctl"><span>Adjustable length (+$400, +0.1 kg)</span>${act('adj',s.adj?'✓ Adjustable':'Not adjustable',s.adj?'':'alt')}</div>`,
 bind:(root,s,set)=>bindAll(root,s,set,{adj:s=>({adj:!s.adj})})};};

function render(root,id,api){stopAnim();const meta=LABS.find(l=>l.id===id);if(!meta){root.innerHTML='<p>Station not found.</p><a class="btn" href="#/labs">All stations</a>';return;}
 const cfg=Object.assign({id,standard:meta.standard},DEF[id](api));station(root,cfg,api);}
window.Labs={LABS,BY_STD,render,stop:stopAnim};
})();
