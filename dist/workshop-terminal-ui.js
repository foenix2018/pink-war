// Interface du terminal de l’atelier : familles sur la ligne du haut, objets de la famille en dessous, silhouette de
// l’objet avec ses pièces repérées, panneau de pièce (état, réparation, amélioration, variantes). Tactile, souris,
// clavier. La 3D est fournie par `view` (workshop-terminal-view.js) ; les règles par le catalogue.
import {TERMINAL_FAMILIES,MARKS,MAX_MARK,UPGRADE_MIN_CONDITION,terminalItems,isLocked,lockLabel,isDormant,partState,partReading,itemSummary,
 repairCost,upgradeCost,variantStatus,installedVariant,repairPart,repairItem,upgradePart,installVariant,wearState,formatNP} from './workshop-terminal-catalog.js';

import {mountWeaponCarousel} from './workshop-weapon-carousel.js';

const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]);
const bar=(condition,segments=10,cls='')=>{const on=Math.round(condition/100*segments),lv=wearState(condition).level;
 return`<span class="wt-bar ${cls}" data-level="${lv}" aria-hidden="true">${Array.from({length:segments},(_,i)=>`<i class="${i<on?'on':''}"></i>`).join('')}</span>`;};
const marks=m=>`<span class="wt-marks" aria-label="${MARKS[m]}">${MARKS.map((_,i)=>`<i class="${i<=m?'on':''}"></i>`).join('')}<b>${MARKS[m]}</b></span>`;

// Courts bips d’écran joués sur un contexte audio existant (planque) ou propre à l’aperçu ; jamais avant un geste.
const BEEPS={tick:[[1800,.012,.025]],select:[[1180,.028,.05]],tab:[[880,.03,.05],[1320,.03,.05,.035]],confirm:[[990,.05,.06],[1480,.07,.06,.06]],error:[[190,.16,.07],[150,.14,.06,.09]]};
export function playTerminalBeep(audio,kind,destination=audio?.destination){
 if(!audio||!destination)return;
 try{
  if(audio.state==='suspended')void audio.resume?.().catch(()=>{});
  const t=audio.currentTime;
  for(const [f,d,v,delay=0] of BEEPS[kind]||[]){const o=audio.createOscillator(),g=audio.createGain();o.type=kind==='error'?'sawtooth':'square';o.frequency.value=f;
   g.gain.setValueAtTime(0,t+delay);g.gain.linearRampToValueAtTime(v*.5,t+delay+.004);g.gain.exponentialRampToValueAtTime(.0001,t+delay+d);
   o.connect(g).connect(destination);o.start(t+delay);o.stop(t+delay+d+.02);}
 }catch{}
}

// `extraFamilies` : onglets supplémentaires de la planque (forge) rendus par l’appelant : {id,label,code,mount(el)}.
// `onClose` : bouton QUITTER de l’en-tête (planque) ; absent dans l’aperçu autonome.
export function createWorkshopTerminal({parent,view,profile,sound=()=>{},onChange=()=>{},onClose=null,hero='lylu',extraFamilies=[],partsOnly=false,weaponCarousel=false,weaponSelection=null}){
 const doc=parent.ownerDocument,root=doc.createElement('div');root.className='wt-terminal';
 root.innerHTML=`
 <header class="wt-head">
  <div class="wt-brand">AEGIS NANO-OS<small>TERMINAL DE MAINTENANCE · ATELIER</small></div>
  <div class="wt-meta"><span>OPÉRATEUR ${esc(hero.toUpperCase())}</span><button type="button" class="wt-sound" aria-pressed="true">SON</button><time></time><output class="wt-np"></output>${onClose?'<button type="button" class="wt-quit" aria-label="Quitter le terminal">QUITTER ✕</button>':''}</div>
 </header>
 <nav class="wt-families" role="tablist" aria-label="Familles d’équipement"></nav>
 <div class="wt-items" role="listbox" aria-label="Objets"></div>
 <section class="wt-extra" hidden></section>
 <div class="wt-gallery-host" hidden></div>
 <main class="wt-main">
  <section class="wt-stage" aria-label="Silhouette de l’objet">
   <canvas></canvas><svg class="wt-pins" aria-hidden="true"></svg><div class="wt-labels"></div>
   <div class="wt-stage-title"><b></b><span></span></div>
   <p class="wt-stage-hint">GLISSER : TOURNER · DOUBLE-TOUCHER : RECENTRER</p>
   <p class="wt-stage-status" hidden></p>
  </section>
  <aside class="wt-panel" aria-live="polite"></aside>
 </main>
 <footer class="wt-foot"><span class="wt-log"></span><span class="wt-keys">1-8 PIÈCE · R RÉPARER · A AMÉLIORER · ÉCHAP RETOUR</span></footer>
 <pre class="wt-boot" aria-hidden="true" hidden></pre>`;
 parent.append(root);
 const $=s=>root.querySelector(s);
 const families=$('.wt-families'),items=$('.wt-items'),extra=$('.wt-extra'),main=$('.wt-main'),stage=$('.wt-stage'),canvas=$('canvas'),pins=$('.wt-pins'),labels=$('.wt-labels'),panel=$('.wt-panel'),status=$('.wt-stage-status');
 let family='weapons',item=null,part=null,pending=null,narrow=false,shown=0,npShown=profile.balance,soundOn=true;
 const sides=new Map(),galleryHost=$('.wt-gallery-host');
 let gallery=null,galleryOpen=false,optionsMode=false;
 const photoWeapon=()=>weaponCarousel&&family==='weapons';
 const useStatic=()=>partsOnly||photoWeapon();
 function showGallery(){
  if(!photoWeapon()||!item)return;
  galleryOpen=true;optionsMode=false;root.classList.add('wt-camera-free');part=null;pending=null;gallery?.dispose();
  galleryHost.hidden=false;items.hidden=main.hidden=true;
  const list=terminalItems('weapons');
  gallery=mountWeaponCarousel(galleryHost,{
   indices:list.map(i=>i.model.index),initial:item.model.index,
   readState(i){const w=list.find(w=>w.model.index===i),locked=isLocked(w.requires,profile),s=itemSummary(profile,w);
    const selection=weaponSelection?.read(i);
    return {locked,label:locked?'Non possédée · forge ou récupération en mission':'Intégrité moyenne · '+s.condition+' %'+(selection?.hint?' · '+selection.hint:''),...selection};},
   onBrowse(i){beep('select');item=list.find(w=>w.model.index===i);},
   actionLabel:weaponSelection?(_,state)=>state.chosen?'Équipée':'Équiper':'Voir les pièces',
   onAction(i){beep('select');if(weaponSelection){weaponSelection.equip(i);gallery.refresh();}else showWeaponParts();},
   extraActions:weaponSelection?[
    {id:'options',label:'Ajouter des options',disabled:i=>!list.find(w=>w.model.index===i)?.parts.some(optionPart),run:()=>{beep('select');showWeaponParts(true);}},
    {id:'maintenance',label:'Voir les pièces',run:()=>{beep('select');showWeaponParts();}}
   ]:[],
   footnote:'Valeurs de base, avant les améliorations. Balayer ne modifie pas ton équipement.'
  });
 }
 function hideGallery(){
  galleryOpen=false;root.classList.remove('wt-camera-free');gallery?.dispose();gallery=null;galleryHost.hidden=true;
 }
 const optionPart=p=>p.live&&p.module&&p.variants?.some(v=>v.id!=='standard');
 function showWeaponParts(options=false){
  hideGallery();optionsMode=options;items.hidden=main.hidden=false;
  void selectItem(item.id);
  panel.querySelector('[data-act="catalogue"]')?.focus({preventScroll:true});
 }
 function stageMode(){
  const flat=useStatic();
  root.classList.toggle('wt-parts-only',flat);
  stage.setAttribute('aria-label',flat?'Pièces de cet équipement':'Silhouette de l’objet');
  canvas.hidden=pins.hidden=$('.wt-stage-hint').hidden=flat;
 }

 function setPartsOnly(on){
  partsOnly=!!on;stageMode();
  if(useStatic()){shown++;status.hidden=true;renderPins();}
 }
 stageMode();


 // ── Journal et réserve ────────────────────────────────────────────────────────────────────────────────────────────
 let typing=null,disposed=false;
 function log(text){const out=$('.wt-log');clearInterval(typing);let n=0;out.textContent='';typing=setInterval(()=>{n+=2;out.textContent=text.slice(0,n);if(n>=text.length)clearInterval(typing);},16);}
 function wallet(){
  const out=$('.wt-np'),from=npShown,to=profile.balance,t0=performance.now();npShown=to;
  if(from===to){out.textContent=formatNP(to);return;}
  out.classList.remove('wt-pulse');void out.offsetWidth;out.classList.add('wt-pulse');
  const step=now=>{const k=Math.min(1,(now-t0)/420);out.textContent=formatNP(Math.round(from+(to-from)*k));if(k<1)requestAnimationFrame(step);};requestAnimationFrame(step);
 }
 const clock=()=>{const d=new Date();$('time').textContent=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
 clock();const clockTimer=setInterval(clock,20000);
 if(onClose)$('.wt-quit').onclick=()=>{beep('select');onClose();};
 $('.wt-sound').onclick=()=>{soundOn=!soundOn;$('.wt-sound').setAttribute('aria-pressed',String(soundOn));if(soundOn)sound('select');};
 const beep=k=>{if(soundOn)sound(k);};

 // ── Familles et objets ────────────────────────────────────────────────────────────────────────────────────────────
 const allFamilies=()=>[...TERMINAL_FAMILIES,...extraFamilies];
 let mounted=null;
 function renderFamilies(){
  families.innerHTML=allFamilies().map(f=>`<button type="button" class="wt-family" role="tab" data-family="${f.id}" aria-selected="${f.id===family}"><span>${f.code}</span>${f.label}</button>`).join('');
 }
 families.onclick=e=>{const b=e.target.closest('[data-family]');if(!b||b.dataset.family===family)return;beep('tab');setFamily(b.dataset.family);};
 families.onkeydown=e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const list=allFamilies(),i=list.findIndex(f=>f.id===family),n=list[(i+(e.key==='ArrowRight'?1:list.length-1))%list.length];beep('tab');setFamily(n.id);families.querySelector(`[data-family="${n.id}"]`).focus();};
 function setFamily(id,itemId=null){
  hideGallery();optionsMode=false;family=id;stageMode();renderFamilies();
  // Onglet de l’appelant (forge) : il remplace la bande des objets, la silhouette et le panneau.
  const custom=extraFamilies.find(f=>f.id===id);
  mounted?.dispose?.();mounted=null;extra.replaceChildren();
  extra.hidden=!custom;items.hidden=main.hidden=!!custom;
  if(custom){item=null;part=null;mounted=custom.mount(extra)||null;return;}
  const list=terminalItems(family);
  const chosen=list.find(i=>i.id===itemId)||list.find(i=>!isLocked(i.requires,profile))||list[0];
  if(photoWeapon()){item=chosen;showGallery();}else selectItem(chosen.id);
 }
 function renderItems(){
  items.innerHTML=terminalItems(family).map(i=>{
   const locked=isLocked(i.requires,profile),s=itemSummary(profile,i);
   return`<button type="button" class="wt-item" role="option" data-item="${i.id}" aria-selected="${i.id===item?.id}" ${locked?'data-locked':''} ${!locked&&s.alert?'data-alert':''}>
    <b>${esc(i.name)}</b>${locked?`<small><span>VERROUILLÉ</span><span>${lockLabel(i.requires)}</span></small>`:`${bar(s.condition)}<small><span>${s.wear.label}</span><span>${s.condition} %</span></small>`}</button>`;
  }).join('');
  // Défilement de la seule bande des objets (scrollIntoView décalerait aussi l’écran entier).
  const sel=items.querySelector('[aria-selected=true]');if(sel){const l=sel.offsetLeft-items.offsetLeft,r=l+sel.offsetWidth;if(l<items.scrollLeft||r>items.scrollLeft+items.clientWidth)items.scrollLeft=Math.max(0,l-(items.clientWidth-sel.offsetWidth)/2);}
 }
 items.onclick=e=>{const b=e.target.closest('[data-item]');if(!b||b.dataset.item===item?.id)return;beep('select');selectItem(b.dataset.item);};

 async function selectItem(id){
  item=terminalItems(family).find(i=>i.id===id);part=null;pending=null;sides.clear();
  renderItems();renderPanel();renderPins();
  $('.wt-stage-title b').textContent=item.name;$('.wt-stage-title span').textContent=item.subtitle;
  if(useStatic()){status.hidden=true;return;}
  const my=++shown;status.hidden=false;status.textContent=item.model.kind==='hero'?'CHARGEMENT DE LA SILHOUETTE':'BALAYAGE DE L’OBJET';
  try{const ok=await view.show(item);if(my!==shown||!ok)return;status.hidden=true;renderPins();}
  catch(error){if(my!==shown)return;status.hidden=false;status.textContent='SILHOUETTE INDISPONIBLE';console.warn('Terminal',error);}
 }

 // ── Repères des pièces sur la silhouette ──────────────────────────────────────────────────────────────────────────
 const NS='http://www.w3.org/2000/svg',marks2=new Map();
 function renderPins(){
  labels.innerHTML='';pins.replaceChildren();marks2.clear();if(!item||useStatic())return;
  for(const p of item.parts){
   const g=doc.createElementNS(NS,'g'),line=doc.createElementNS(NS,'polyline'),dot=doc.createElementNS(NS,'circle'),ping=doc.createElementNS(NS,'circle');
   ping.setAttribute('class','wt-ping');ping.setAttribute('r','12');g.append(line,dot,ping);pins.append(g);marks2.set(p.id,{g,line,dot,ping});
  }
  labels.innerHTML=item.parts.map((p,n)=>{
   const s=partState(profile,item,p),locked=isLocked(p.requires,profile),lv=wearState(s.condition).level,dormant=isDormant(profile,p);
   return narrow?`<button type="button" class="wt-dot" data-part="${p.id}" aria-pressed="${p.id===part?.id}" aria-label="${esc(p.label)}" ${dormant?'data-dormant':''}><i>${n+1}</i></button>`
    :`<button type="button" class="wt-label" data-part="${p.id}" data-level="${lv}" aria-pressed="${p.id===part?.id}" ${locked?'data-locked':''} ${dormant?'data-dormant':''}><b>${n+1} · ${esc(p.label)}</b>${locked?`<small><span>${lockLabel(p.requires)} REQUISE</span></small>`:dormant?`<small><span>EFFET À VENIR</span><span>—</span></small>`:`${bar(s.condition)}<small><span>${wearState(s.condition).label}</span><span>${s.condition} %</span></small>`}</button>`;
  }).join('');
 }
 labels.onclick=e=>{const b=e.target.closest('[data-part]');if(!b)return;beep('select');selectPart(b.dataset.part===part?.id?null:b.dataset.part);};
 // Étiquettes en deux colonnes de part et d’autre de l’objet, empilées sans chevauchement, reliées à leur point.
 function layout(){
  if(!item)return;
  const W=w0,H=h0,points=new Map(view.project().map(p=>[p.id,p]));
  const nodes=[...labels.children];
  const mark=(id,p,poly,on)=>{const m=marks2.get(id);if(!m)return;m.g.style.display=p?'':'none';if(!p)return;
   if(poly){m.line.setAttribute('points',poly);m.line.style.display='';}else m.line.style.display='none';
   m.dot.setAttribute('cx',p.x);m.dot.setAttribute('cy',p.y);m.dot.setAttribute('r',narrow?2:on?5:3.5);m.dot.setAttribute('class',on?'on':'');
   m.ping.setAttribute('cx',p.x);m.ping.setAttribute('cy',p.y);m.ping.style.display=on?'':'none';m.line.style.strokeWidth=on?1.5:'';m.line.style.opacity=on?1:'';};
  if(narrow){
   // Points numérotés écartés les uns des autres (26 px au moins), reliés à leur repère par un trait court.
   const list=[];
   for(const node of nodes){const p=points.get(node.dataset.part);if(!p?.inside){node.style.display='none';mark(node.dataset.part,null);continue;}node.style.display='';list.push({node,p,x:p.x,y:p.y});}
   for(let it=0;it<20;it++)for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++){
    const a=list[i],b=list[j];let dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy);if(d>=26)continue;
    if(d<.01){dx=Math.cos(i+j);dy=Math.sin(i+j);d=1;}else{dx/=d;dy/=d;}const push=(26-d)/2;a.x-=dx*push;a.y-=dy*push;b.x+=dx*push;b.y+=dy*push;
   }
   for(const c of list){
    c.x=Math.max(14,Math.min(W-14,c.x));c.y=Math.max(14,Math.min(H-14,c.y));c.node.style.left=c.x+'px';c.node.style.top=c.y+'px';
    mark(c.p.id,c.p,Math.hypot(c.x-c.p.x,c.y-c.p.y)>6?`${c.p.x},${c.p.y} ${c.x},${c.y}`:null,part?.id===c.p.id);
   }
   return;
  }
  const w=Math.max(132,Math.min(196,W*.23)),h=50,gap=6,top=64,bottom=H-28,cols={left:[],right:[]};
  for(const node of nodes){
   const p=points.get(node.dataset.part);if(!p){mark(node.dataset.part,null);continue;}
   const prev=sides.get(p.id),want=p.x<W/2?'left':'right',side=prev&&Math.abs(p.x-W/2)<W*.08?prev:want;
   sides.set(p.id,side);cols[side].push({node,p});
  }
  // Équilibre : une colonne ne porte pas plus de la moitié des étiquettes + 1.
  const limit=Math.ceil(nodes.length/2)+1;
  for(const [a,b] of [['left','right'],['right','left']])while(cols[a].length>limit){cols[a].sort((x,y)=>Math.abs(x.p.x-W/2)-Math.abs(y.p.x-W/2));const m=cols[a].shift();sides.set(m.p.id,b);cols[b].push(m);}
  for(const side of ['left','right']){
   const col=cols[side].sort((a,b)=>a.p.y-b.p.y),x=side==='left'?12:W-12-w;
   let y=top;for(const c of col){c.y=Math.max(y,Math.min(bottom-h,c.p.y-h/2));y=c.y+h+gap;}
   for(let i=col.length-1,limitY=bottom;i>=0;i--){col[i].y=Math.min(col[i].y,limitY-h);limitY=col[i].y-gap;}
   for(const c of col){
    c.node.style.setProperty('--w',w+'px');c.node.style.left=x+'px';c.node.style.top=c.y+'px';
    const edge=side==='left'?x+w:x,elbow=edge+(side==='left'?14:-14),cy=c.y+h/2;
    mark(c.p.id,c.p,`${edge},${cy} ${elbow},${cy} ${c.p.x},${c.p.y}`,part?.id===c.p.id);
   }
  }
 }

 // ── Panneau : vue d’ensemble de l’objet ou détail d’une pièce ─────────────────────────────────────────────────────
 function selectPart(id){part=id?item.parts.find(p=>p.id===id):null;pending=null;renderPins();renderPanel();}
 function renderPanel(){
  if(!item){panel.innerHTML='';return;}
  const fam=TERMINAL_FAMILIES.find(f=>f.id===family).label,locked=isLocked(item.requires,profile);
  if(!part){
   const s=itemSummary(profile,item),visibleParts=optionsMode?item.parts.filter(optionPart):item.parts;
   panel.innerHTML=`<div class="wt-crumb">${photoWeapon()?'<button type="button" data-act="catalogue">‹ Catalogue visuel</button> / ':''}${fam} / ${esc(item.name)}</div>
    <h2 class="wt-h">${esc(item.name)}</h2><p class="wt-sub">${esc(item.subtitle)}</p>
    ${locked?`<p class="wt-state" data-level="3">${Number.isInteger(item.requires.weapon)?'VERROUILLÉ · ARME À FABRIQUER À LA FORGE OU À RÉCUPÉRER EN MISSION':'VERROUILLÉ · FABRIQUE LA TENUE '+item.requires.suit+' À LA NANO-FORGE'}</p>`:profile.liveOnly&&!s.live?`<p class="wt-state" data-level="1">EFFETS EN MISSION À VENIR · CONSULTATION SEULE</p>`:`
    <div class="wt-row"><span>Intégrité moyenne</span><strong>${s.condition} % · <span class="wt-state" data-level="${s.wear.level}">${s.wear.label}</span></strong></div>${bar(s.condition,20,'big')}`}
    <section class="wt-section"><h3>${optionsMode?'OPTIONS COMPATIBLES':'PIÈCES'}</h3>
    ${optionsMode?'<p class="wt-note">Les modules déjà fabriqués au labo se montent gratuitement. Choisis leur emplacement.</p>':''}<div class="wt-parts">${visibleParts.map((p,n)=>{
     const st=partState(profile,item,p),pl=isLocked(p.requires,profile),r=partReading(item,p,st,profile),dormant=isDormant(profile,p);
     const fitted=optionsMode?p.variants.find(v=>v.id===installedVariant(profile,item,p))?.label:null;
     return`<button type="button" class="wt-part" data-part="${p.id}" ${pl?'data-locked':''} ${dormant?'data-dormant':''}><i>${n+1}</i><b>${esc(p.label)}<small>${fitted?'Montée : '+esc(fitted):pl?'Tenue '+p.requires.suit+' requise':dormant?'Effet en mission à venir':MARKS[st.mark]+' · '+esc(r.label)+' '+esc(r.now)}</small></b>${pl||dormant?'<em>—</em>':bar(st.condition,6)}<em>${pl||dormant?'':st.condition+' %'}</em></button>`;
    }).join('')}</div></section>
    ${optionsMode?'':`<div class="wt-actions"><button type="button" class="wt-btn wide" data-act="repair-all" ${locked||!s.repair||s.repair>profile.balance?'disabled':''}><b>RÉPARER TOUT</b><small>${s.repair?formatNP(s.repair):'Rien à réparer'}</small></button></div>
    <p class="wt-note">${profile.liveOnly?'Les pièces opérationnelles s’usent en mission (tirs, coups reçus, grappin, jetpack). Pleine efficacité jusqu’à 70 % ; en dessous, la performance baisse. L’usure de mission s’arrête à 5 %. La réparation consomme des nanoparticules.':'Les pièces s’usent en mission. Pleine efficacité jusqu’à 70 % ; en dessous, la performance baisse, et une pièce à 0 % est hors service. La réparation consomme des nanoparticules.'}</p>`}`;
   return;
  }
  const st=partState(profile,item,part),r=partReading(item,part,st,profile),pl=locked||isLocked(part.requires,profile),dormant=isDormant(profile,part);
  const rc=repairCost(item,part,st),uc=upgradeCost(item,part,st),current=installedVariant(profile,item,part),installed=part.variants?.find(v=>v.id===current);
  const upgradeNote=dormant?'À venir':uc===null?'Cran maximal':st.condition<UPGRADE_MIN_CONDITION?'Réparer d’abord (≥ '+UPGRADE_MIN_CONDITION+' %)':formatNP(uc);
  panel.innerHTML=`<div class="wt-crumb"><button type="button" data-act="back">${esc(item.name)}</button>/ ${esc(part.label.toUpperCase())}</div>
   <h2 class="wt-h">${esc(part.label)}</h2><p class="wt-sub">${installed?esc(installed.label)+(installed.detail?' · '+esc(installed.detail):''):'Pièce d’origine'}</p>
   ${pl?`<p class="wt-state" data-level="3">VERROUILLÉ · ${lockLabel(isLocked(item.requires,profile)?item.requires:part.requires)}${Number.isInteger(item.requires?.weapon)&&isLocked(item.requires,profile)?'':' REQUISE'}</p>`:`
   ${dormant?`<p class="wt-state" data-level="1">EFFET EN MISSION À VENIR · CETTE PIÈCE NE S’USE PAS ENCORE</p>`:''}
   ${optionsMode?'':`<div class="wt-row"><span>État</span><strong>${st.condition} % · <span class="wt-state" data-level="${r.wear.level}">${r.wear.label}</span></strong></div>${bar(st.condition,20,'big')}
   <div class="wt-row"><span>Efficacité</span><strong>${r.efficiency?Math.round(r.efficiency*100)+' %':'PIÈCE INUTILISABLE'}</strong></div>
   <section class="wt-section"><h3>AMÉLIORATION</h3>${marks(st.mark)}
    <div class="wt-stat"><span>${esc(r.label)}</span><strong>${esc(r.now)}</strong>${r.next?`<em>→</em><strong class="next">${esc(r.next)}</strong>`:'<em></em><em>MAX</em>'}</div></section>
   <div class="wt-actions">
    <button type="button" class="wt-btn" data-act="repair" ${dormant||!rc||rc>profile.balance?'disabled':''}><b>RÉPARER</b><small>${rc?formatNP(rc):'100 %'}</small></button>
    <button type="button" class="wt-btn" data-act="upgrade" ${dormant||uc===null||st.condition<UPGRADE_MIN_CONDITION||uc>profile.balance?'disabled':''}><b>AMÉLIORER</b><small>${upgradeNote}</small></button>
   </div>
   `}${part.variants?`<section class="wt-section"><h3>VARIANTES</h3>${profile.modules&&part.module==='suit'?'<p class="wt-note">Un seul module par tenue : en installer un autre remplace le module en place.</p>':''}<div class="wt-variants">${part.variants.map(v=>{
     const vs=variantStatus(profile,item,part,v);
     return`<button type="button" class="wt-variant" data-variant="${v.id}" aria-pressed="${pending===v.id}" ${vs.installed?'data-installed':''} ${vs.available||vs.installed?'':'data-locked'}><i></i><b>${esc(v.label)}<small>${esc(v.detail||'')}</small></b><em>${vs.installed?'INSTALLÉ':vs.reason?esc(vs.reason.toUpperCase()):vs.cost?formatNP(vs.cost):optionsMode&&vs.built&&v.id!=='standard'?'FABRIQUÉE · 0 NP':'DISPONIBLE'}</em></button>`;
    }).join('')}</div>
    ${pending?(()=>{const vs=variantStatus(profile,item,part,part.variants.find(v=>v.id===pending));return`<div class="wt-actions"><button type="button" class="wt-btn wide" data-act="install" ${!vs.available||(vs.cost??0)>profile.balance?'disabled':''}><b>${vs.cost?'FABRIQUER ET INSTALLER':'INSTALLER'}</b><small>${vs.cost?formatNP(vs.cost):'Déjà fabriqué'}</small></button></div>`;})():''}
   </section>`:''}`}`;
 }
 // Planque : chaque achat est enregistré ; si l’écriture échoue, l’état d’avant est rétabli (rien n’est dépensé).
 function act(run){
  const before=profile.snapshot?.(),result=run();
  if(result.ok&&profile.save&&!result.persisted&&!profile.save()){
   profile.restore(before);result.ok=false;result.message='Sauvegarde indisponible : opération annulée, nanoparticules conservées.';
  }
  beep(result.ok?(result.cost>0?'confirm':'select'):'error');log(result.message);
  if(result.ok){wallet();onChange(profile,result);}renderItems();renderPins();renderPanel();
 }
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.part){beep('select');selectPart(b.dataset.part);return;}
  if(b.dataset.variant){const v=part.variants.find(x=>x.id===b.dataset.variant);const vs=variantStatus(profile,item,part,v);if(vs.installed||b.hasAttribute('data-locked')){beep('error');if(vs.reason)log(v.label+' : '+vs.reason.toLowerCase()+'.');return;}beep('select');pending=pending===v.id?null:v.id;renderPanel();return;}
  switch(b.dataset.act){
   case'catalogue':beep('select');showGallery();gallery?.focus();break;
   case'back':beep('select');selectPart(null);break;
   case'repair-all':act(()=>repairItem(profile,item));break;
   case'repair':act(()=>repairPart(profile,item,part));break;
   case'upgrade':act(()=>upgradePart(profile,item,part));break;
   case'install':{const id=pending;pending=null;act(()=>installVariant(profile,item,part,id));break;}
  }
 };
 // Clavier écouté sur la page : le focus se perd quand le panneau est redessiné après une action.
 const onKey=e=>{
  if(!root.isConnected||e.metaKey||e.ctrlKey||e.altKey||/^(INPUT|SELECT|TEXTAREA)$/.test(e.target?.tagName||''))return;
  if(!galleryOpen&&photoWeapon()&&!part&&e.key==='Escape'){e.preventDefault();e.stopPropagation();showGallery();gallery?.focus();return;}
  if(galleryOpen)return;
  if(e.key==='Escape'&&part){e.preventDefault();beep('select');selectPart(null);return;}
  const keyPart=(optionsMode?item?.parts.filter(optionPart):item?.parts)?.[+e.key-1];
  if(/^[1-9]$/.test(e.key)&&keyPart){beep('select');selectPart(keyPart.id);return;}
  if(!part||optionsMode)return;
  if(e.key==='r'||e.key==='R')act(()=>repairPart(profile,item,part));
  if(e.key==='a'||e.key==='A')act(()=>upgradePart(profile,item,part));
 };
 doc.addEventListener('keydown',onKey);

 // ── Silhouette : rotation au doigt ou à la souris, molette ou pincement pour le zoom ───────────────────────────────
 const touches=new Map();let lastTap=0,pinch=0;
 canvas.addEventListener('pointerdown',e=>{touches.set(e.pointerId,[e.clientX,e.clientY]);canvas.setPointerCapture(e.pointerId);
  const now=performance.now();if(now-lastTap<300){view.reset();beep('select');}lastTap=now;});
 canvas.addEventListener('pointermove',e=>{const p=touches.get(e.pointerId);if(!p)return;const before=[...touches.values()];touches.set(e.pointerId,[e.clientX,e.clientY]);
  if(touches.size===1)view.rotate(e.clientX-p[0],e.clientY-p[1]);
  else if(touches.size===2){const now=[...touches.values()],d=Math.hypot(now[0][0]-now[1][0],now[0][1]-now[1][1]),d0=Math.hypot(before[0][0]-before[1][0],before[0][1]-before[1][1]);if(d0>0)view.zoom(d0/d);}});
 const release=e=>touches.delete(e.pointerId);canvas.addEventListener('pointerup',release);canvas.addEventListener('pointercancel',release);
 canvas.addEventListener('wheel',e=>{e.preventDefault();view.zoom(Math.exp(e.deltaY*.001));},{passive:false});

 // ── Boucle d’affichage ────────────────────────────────────────────────────────────────────────────────────────────
 let last=performance.now(),raf=0,w0=0,h0=0;
 // Taille de la scène suivie par observation (aucune lecture de mise en page dans la boucle).
 // Scène étroite ou basse (iPhone portrait ou paysage) : points numérotés à la place des étiquettes, objet plus grand.
 const sizeUp=(W,H)=>{w0=Math.round(W);h0=Math.round(H);view.resize(w0,h0);const n=w0<560||h0<300;if(n!==narrow){narrow=n;view.compact?.(n);renderPins();}};
 const observer=typeof ResizeObserver==='function'?new ResizeObserver(([e])=>sizeUp(e.contentRect.width,e.contentRect.height)):null;
 observer?.observe(stage);
 function frame(now){
  raf=requestAnimationFrame(frame);
  if(main.hidden||useStatic())return;
  if(!w0)sizeUp(stage.clientWidth,stage.clientHeight);
  view.render(Math.min(.05,(now-last)/1000));last=now;layout();
 }
 // Séquence de démarrage courte, ignorée au premier geste.
 function boot(lines){
  const out=$('.wt-boot');let i=0;out.hidden=false;out.textContent='';
  return new Promise(done=>{
   const finish=()=>{clearInterval(t);out.hidden=true;root.removeEventListener('pointerdown',finish);done();};
   const t=setInterval(()=>{out.textContent+=lines[i++]+'\n';beep('tick');if(i>=lines.length){clearInterval(t);setTimeout(finish,260);}},95);
   root.addEventListener('pointerdown',finish,{once:true});
  });
 }
 async function start({family:f='weapons',item:i=null,skipBoot=false,options=false}={}){
  wallet();renderFamilies();
  if(!skipBoot)await boot(['AEGIS NANO-OS 4.31 — TERMINAL DE MAINTENANCE','MÉMOIRE NANO ............ OK','BANC DE DIAGNOSTIC ...... OK','RÉSERVE : '+formatNP(profile.balance),'LIAISON ATELIER ......... ÉTABLIE','> CHARGEMENT DU CATALOGUE']);
  if(disposed)return;
  setFamily(f,i);if(options&&photoWeapon()&&item.parts.some(optionPart))showWeaponParts(true);log('Terminal prêt. Choisis une famille puis un objet.');
  if(!partsOnly)raf=requestAnimationFrame(frame);
 }
 return{
  root,start,log,
  refresh(){wallet();if(galleryOpen){gallery.refresh();return;}renderItems();renderPins();renderPanel();},
  select(f,i,p=null){setFamily(f,i);if(p){if(galleryOpen)showWeaponParts();selectPart(p);}},
  selectPart(id){if(id&&galleryOpen)showWeaponParts();selectPart(id);},
  get state(){return{family,item:item?.id||null,part:part?.id||null,narrow,partsOnly,balance:profile.balance};},
  setPartsOnly,
  dispose(){disposed=true;shown++;hideGallery();mounted?.dispose?.();mounted=null;clearInterval(clockTimer);cancelAnimationFrame(raf);clearInterval(typing);observer?.disconnect();doc.removeEventListener('keydown',onKey);root.remove();}
 };
}
