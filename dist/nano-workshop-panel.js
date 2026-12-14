import {MODULE_FAMILIES,SUIT_MODULES,WEAPON_PARTS,weaponSupportsPart} from './weapon-attachments.js';
import {ARMOR_STAGES} from './armor-progression.js';
import {fitNanoModule,nanoModuleStatus,NANO_BLUEPRINTS} from './nano-forge.js';
import {reticleSegments} from './nano-reticles.js';

export function workshopSlots(game,kind){
 if(kind==='suit')return ARMOR_STAGES.filter(stage=>stage.level<=game.nano.profile.suitStage).map(stage=>[stage.level,stage.name]);
 return [...game.ownedWeapons].filter(i=>game.canEquipWeapon(i)&&weaponSupportsPart(i,kind)).sort((a,b)=>a-b).map(i=>[i,game.nanoWeapons[i].name]);
}
export const workshopCatalog=kind=>kind==='suit'?SUIT_MODULES:WEAPON_PARTS[kind];
const hex=color=>'#'+color.toString(16).padStart(6,'0');

// A readable technical projection on the workbench screen, with the same
// reticle lines and finish as the instantiated in-game part.
export function drawNanoPlan(canvas,kind,spec){
 const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
 c.clearRect(0,0,w,h);c.fillStyle='#0a2234';c.fillRect(0,0,w,h);
 c.strokeStyle='#234659';c.lineWidth=1;c.beginPath();
 for(let x=0;x<w;x+=16){c.moveTo(x,0);c.lineTo(x,h);}
 for(let y=0;y<h;y+=16){c.moveTo(0,y);c.lineTo(w,y);}
 c.stroke();
 const line=(x,y,x2,y2)=>{c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();};
 const circle=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.stroke();};
 function shape(points){
  c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();c.stroke();
 }
 c.save();c.translate(w/2,h/2);c.scale(w/440,h/200);
 c.strokeStyle='#8cc6da';c.lineWidth=1.5;c.fillStyle='#15364b';
 const signal=hex(spec?.color||0x87a5b8);
 c.setLineDash([6,6]);line(-194,0,194,0);line(105,-73,105,73);c.setLineDash([]);
 if(kind==='optic'){
  const depth=spec?.magnification>=2?127:91;
  shape([[-168,-16],[-148,-32],[-172+depth,-32],[-153+depth,-19],[-153+depth,21],[-168+depth,31],[-150,31],[-168,16]]);
  shape([[-157,31],[-61,31],[-48,48],[-174,48]]);
  c.strokeStyle=signal;circle(105,0,59);circle(105,0,51);
  for(const [x,y,xx,yy] of reticleSegments(spec?.reticle))line(105+x*47,-y*47,105+xx*47,-yy*47);
  c.fillStyle=signal;c.beginPath();c.arc(105,0,2.1,0,Math.PI*2);c.fill();
 }else if(kind==='laser'||kind==='barrel'){
  const length=kind==='barrel'?112+Math.round((spec?.length||.03)*540):110;
  const left=-186,right=left+length;
  shape([[left+10,-22],[left+25,-32],[right-12,-32],[right,-21],[right,21],[right-12,32],[left+25,32],[left+10,22]]);
  for(let i=left+42;i<right-16;i+=15)line(i,-19,i,19);
  c.strokeStyle=signal;circle(106,0,34);circle(106,0,21);
  line(right-15,-22,right-15,22);
  if(kind==='laser'){c.setLineDash([7,3]);line(right,0,63,0);c.setLineDash([]);}
 }else{
  const side=kind==='suit'?40:43*(spec?.capacity||1);
  shape([[-152,-side],[-77,-side],[-55,-side+12],[-55,side-9],[-72,side],[-148,side],[-163,side-12],[-163,-side+12]]);
  for(const pos of [-140,-113,-86])line(pos,-side+12,pos,side-12);
  for(const x of [70,142])for(const y of [-39,39])circle(x,y,5);
  shape([[62,-48],[150,-48],[150,48],[62,48]]);
  c.strokeStyle=signal;for(let y=-26;y<32;y+=13)line(79,y,133,y);
 }
 c.strokeStyle='#6598ae';line(-170,72,-31,72);line(-170,66,-170,78);line(-31,66,-31,78);
 c.restore();
}

const MOUNT_NAMES={optic:'Viseur',laser:'Laser',barrel:'Canon',magazine:'Chargeur',blade:'Lame'};
const SIGHT_SYMBOLS={dot:'•',cross:'+',chevron:'⌃',ring:'⊙',diamond:'◇',bracket:'[·]',range:'╫',duplex:'┼',trident:'⅄',split:'⋮'};

export function createNanoWorkshopPanel({parent,getGame,initialFamily='laser',workbench,view,onChange=()=>{},onBlade=()=>{}}){
 const doc=parent.ownerDocument;
 const root=doc.createElement('section');root.className='nano-workshop';
 root.innerHTML=`
 <div class="nano-toolbar">
   <div class="nano-modes" role="group" aria-label="Équipement à modifier">
     <button type="button" data-nano-mode="weapon">Armes</button>
     <button type="button" data-nano-mode="suit">Tenues</button>
   </div>
   <label class="nano-target"><span>Équipement</span><select data-nano-target></select></label>
   <div class="nano-console-head">
     <div class="nano-reserve" aria-hidden="true"><i></i></div>
     <div><span>Réserve nano</span><output data-nano-wallet></output></div>
   </div>
 </div>
 <div class="nano-workshop-layout">
   <div class="nano-stage" data-nano-stage>
     <div class="nano-pin-layer" role="group" aria-label="Points de montage"></div>
     <p class="nano-stage-note">Choisis une zone de l’arme</p>
   </div>
   <aside class="nano-drawer" aria-label="Accessoires et plans">
     <h3 data-nano-heading></h3>
     <div class="nano-blueprint">
       <canvas width="440" height="200" role="img"></canvas>
       <div class="nano-blueprint-copy"><strong data-nano-part-name></strong><p data-nano-effect></p><p data-nano-plan></p></div>
     </div>
     <p class="nano-empty" hidden></p>
     <button type="button" class="nano-fit" data-nano-fit></button><p class="nano-result" role="status"></p>
     <div class="nano-inventory">
       <div class="nano-options" role="group" aria-label="Accessoires disponibles"></div>
       <details class="nano-recipes-extra"><summary>Forge et progression</summary></details>
     </div>
   </aside>
 </div>`;
 parent.append(root);
 const $=selector=>root.querySelector(selector);
 const chooser=$('[data-nano-target]'),action=$('[data-nano-fit]'),status=$('.nano-result'),stage=$('.nano-stage');
 const options=$('.nano-options'),canvas=$('canvas'),forge=$('.nano-recipes-extra'),empty=$('.nano-empty');
 const buttons=[...root.querySelectorAll('[data-nano-mode]')];
 let mode=initialFamily==='suit'?'suit':'weapon',kind=initialFamily,slot=null,id='standard';
 const selections={weapon:null,suit:null};
 const option=(value,label)=>{const o=doc.createElement('option');o.value=value;o.textContent=label;return o;};
 const savedPart=()=>{
  const p=getGame().nano.profile;
  return (kind==='suit'?p.suitModules[slot]:p.weaponParts[slot]?.[kind])||'standard';
 };
 function refreshChoices(){
  const game=getGame(),isSuit=mode==='suit';
  const choices=isSuit?workshopSlots(game,'suit'):[...game.ownedWeapons].filter(i=>game.canEquipWeapon(i)).sort((a,b)=>a-b).map(i=>[i,game.nanoWeapons[i].name]);
  const preferred=isSuit?game.nano.profile.equippedSuit:game.weaponIndex;
  slot=choices.find(([key])=>key===selections[mode])?.[0]??choices.find(([key])=>key===preferred)?.[0]??choices[0]?.[0]??null;
  chooser.replaceChildren(...choices.map(([key,label])=>option(key,label)));
  if(slot===null)chooser.append(option('','Aucun équipement'));
  else chooser.value=String(slot);
  chooser.disabled=slot===null;
  const mounts=slot===null||isSuit?[]:slot===5?['blade']:Object.keys(MOUNT_NAMES).filter(key=>weaponSupportsPart(slot,key));
  kind=isSuit?'suit':mounts.includes(kind)?kind:mounts[0]||null;
  id=savedPart();
  for(const button of buttons)button.setAttribute('aria-pressed',String(button.dataset.nanoMode===mode));
  const pins=new Map(mounts.map(key=>{
   const node=doc.createElement('div');node.className='nano-pin';
   node.innerHTML='<span class="nano-pin-point" aria-hidden="true"></span><span class="nano-pin-leader" aria-hidden="true"></span><button type="button"></button>';
   const button=node.querySelector('button');button.textContent=MOUNT_NAMES[key];button.dataset.nanoFamily=key;
   button.onclick=()=>{kind=key;id=savedPart();status.textContent='';refreshOptions();node.querySelector('button').focus({preventScroll:true});};
   return[key,node];
  }));
  $('.nano-pin-layer').replaceChildren(...pins.values());
  $('.nano-stage-note').textContent=isSuit?'Choisis un module pour cette tenue':mounts.length>1?'Choisis une zone de l’arme':'';
  view?.setWeapon(isSuit?null:slot,stage,pins);
  refreshOptions();
 }
 function refreshOptions(){
  const game=getGame();
  for(const button of root.querySelectorAll('[data-nano-family]'))button.setAttribute('aria-pressed',String(button.dataset.nanoFamily===kind));
  const catalog=workshopCatalog(kind);
  options.replaceChildren(...Object.keys(catalog||{}).map(key=>{
   const spec=nanoModuleStatus(game,kind,key,slot);
   const button=doc.createElement('button');button.type='button';button.dataset.nanoOption=key;
   button.setAttribute('aria-pressed',String(key===id));
   const symbol=doc.createElement('i');symbol.setAttribute('aria-hidden','true');
   symbol.textContent=kind==='optic'?(SIGHT_SYMBOLS[spec.part?.reticle]||'⊙'):key==='standard'?'−':'◇';
   if(spec.part?.color)symbol.style.color=hex(spec.part.color);
   const copy=doc.createElement('span'),title=doc.createElement('strong'),meta=doc.createElement('small');
   title.textContent=spec.part?.label||MODULE_FAMILIES[kind].standard;
   meta.textContent=spec.reason||(spec.cost?spec.cost+' NP':'Prêt à monter');
   copy.append(title,meta);button.append(symbol,copy);
   button.onclick=()=>{id=key;status.textContent='';for(const b of options.children)b.setAttribute('aria-pressed',String(b===button));refreshDetail();};
   return button;
  }));
  options.hidden=!catalog;
  refreshDetail();
 }
 function refreshDetail(){
  const game=getGame(),p=game.nano.profile,catalog=workshopCatalog(kind);
  $('.nano-reserve').style.setProperty('--nano-amount',Math.min(1,p.balance/1000));
  $('[data-nano-wallet]').textContent=p.balance.toLocaleString('fr-FR')+' NP';
  $('[data-nano-heading]').textContent=kind==='suit'?'Modules de tenue':MOUNT_NAMES[kind]||'Accessoires';
  $('.nano-blueprint').hidden=!catalog;
  empty.hidden=!!catalog;action.hidden=!catalog&&kind!=='blade';
  if(!catalog){
   empty.textContent=kind==='blade'?'Les réglages d’impact et de précision d’ÉCLIPSE-01 se fabriquent dans la forge.':'Aucun équipement compatible dans l’inventaire.';
   action.disabled=false;action.textContent='Ouvrir la forge ÉCLIPSE-01';
   workbench?.select('laser','standard',p.balance);
   return;
  }
  const {part,cost,built,enabled,reason}=nanoModuleStatus(game,kind,id,slot);
  const label=part?.label||MODULE_FAMILIES[kind].standard;
  const plan=part&&NANO_BLUEPRINTS.find(bp=>bp.id===part.plan);
  drawNanoPlan(canvas,kind,part);canvas.setAttribute('aria-label','Plan technique · '+label);
  $('[data-nano-part-name]').textContent=label;
  $('[data-nano-effect]').textContent=part?part.detail+(part.minStage?' · Tenue '+part.minStage+' ou supérieure':''):'Configuration d’origine';
  $('[data-nano-plan]').textContent=plan?plan.name+' · '+(p.discovered.includes(plan.id)?'Acquis':plan.source+' · Niveau '+plan.level):'Montage réversible';
  action.disabled=!enabled;
  action.textContent=reason||(id==='standard'?'Remettre la pièce d’origine':built?'Monter · 0 NP':'Fabriquer et monter · '+cost+' NP');
  workbench?.select(kind,id,p.balance);
 }
 for(const button of buttons)button.onclick=()=>{mode=button.dataset.nanoMode;status.textContent='';refreshChoices();};
 chooser.onchange=()=>{selections[mode]=Number(chooser.value);status.textContent='';refreshChoices();};
 action.onclick=()=>{
  if(kind==='blade'){forge.open=true;onBlade();forge.scrollIntoView({block:'nearest'});return;}
  const game=getGame();
  if(!fitNanoModule(game,kind,id,slot)){refreshDetail();status.textContent='Montage indisponible. Réessaie.';return;}
  refreshOptions();status.textContent=id==='standard'?'Pièce d’origine remontée.':'Module installé et sauvegardé.';
  workbench?.pulse();onChange();
 };
 refreshChoices();
 return {forge,refresh:refreshChoices,dispose(){root.remove();}};
}

// `repair` (facultatif) : remise à neuf de tout l’équipement, comme le terminal de maintenance de l’écran.
export function nanoWorkshopVRMenu({game,family,slot,onFamily,onSlot,onFit,repair=null,eclipse=null}){
 const p=game.nano.profile,choices=workshopSlots(game,family);
 const selected=choices.find(([key])=>key===slot)||choices.find(([key])=>key===(family==='suit'?p.equippedSuit:game.weaponIndex))||choices[0];
 const buttons=Object.entries(MODULE_FAMILIES).map(([key,{name}])=>({label:name,active:key===family,onSelect:()=>onFamily(key)}));
 if(eclipse)buttons.unshift({label:'Recréer ÉCLIPSE-01 · '+eclipse.cost+' nanos',sub:eclipse.status,disabled:!eclipse.enabled,onSelect:eclipse.onSelect});
 if(repair)buttons.unshift({label:'Tout réparer',sub:repair.count?repair.count+' objet'+(repair.count>1?'s':'')+' · '+repair.cost+' NP':'Équipement à 100 %',disabled:!repair.count||!repair.affordable,onSelect:repair.onSelect});
 if(selected){
  const next=choices[(choices.indexOf(selected)+1)%choices.length];
  if(choices.length>1)buttons.push({label:'Changer d’équipement',sub:selected[1],onSelect:()=>onSlot(next[0])});
  const catalog=workshopCatalog(family);
  for(const id of ['standard',...Object.keys(catalog).filter(key=>key!=='standard')]){
   const spec=nanoModuleStatus(game,family,id,selected[0]);
   buttons.push({label:spec.part?.label||MODULE_FAMILIES[family].standard,
    sub:spec.reason||(spec.cost?'Fabriquer et monter · '+spec.cost+' NP':'Monter · 0 NP'),
    active:spec.installed,disabled:!spec.enabled,onSelect:()=>onFit(family,id,selected[0])});
  }
 }
 return{title:'Atelier nano',kicker:p.balance+' NP',body:[selected?.[1]||'Aucun équipement compatible'],buttons};
}
