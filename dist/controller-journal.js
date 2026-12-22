export const QUICK_DIRECTIONS=Object.freeze({left:'←',right:'→',up:'↑',down:'↓'});
const QUICK_LABELS=Object.freeze({left:'Grenade',right:'Grappin',up:'Arc électrique',down:'Bouclier'});
export function quickControllerSlots(state={},invoke=()=>{}){
 const g=state.game;if(state.combat===false||!g)return {};
 const equip=(id,label,use)=>({id,label,use});
 return {
  left:equip('grenade',QUICK_LABELS.left,()=>invoke('grenade')),
  right:g.grappleEnabled&&typeof g.toggleGrapple==='function'?equip('grapple',QUICK_LABELS.right,()=>g.toggleGrapple()):null,
  up:g.arcEnabled&&typeof g.triggerArc==='function'?equip('arc',QUICK_LABELS.up,()=>g.triggerArc()):null,
  down:g.projectedShieldsEnabled&&!(g.suitStats?.level<2)&&typeof g.toggleProjectedShield==='function'?equip('shield',QUICK_LABELS.down,()=>g.toggleProjectedShield()):null
 };
}
// This receives gamepad button edges only. Keyboard, touch and XR skill controls are separate.
export function applyQuickControllerEdges(state,edges,selected,invoke){
 const slots=quickControllerSlots(state,invoke);
 if(!Object.keys(slots).length)return {selected,feedback:null};
 const note=(direction,slot,suffix='')=>QUICK_DIRECTIONS[direction]+' '+(slot?slot.label+suffix:QUICK_LABELS[direction]+' indisponible');
 if(edges.has('down')){
  // The shield is immediate, and doesn't replace the action selected for R1.
  slots.down?.use();
  edges.delete('melee');
  return {selected,feedback:note('down',slots.down)};
 }
 let feedback=null;
 for(const direction of ['left','right','up'])if(edges.has(direction)){
  selected=slots[direction]?direction:null;
  feedback=note(direction,slots[direction],' · R1');
  break;
 }
 if(edges.has('melee')){
  if(selected&&selected!=='down')slots[selected]?.use();
  edges.delete('melee');
 }
 return {selected,feedback};
}
const names=['Carte','Objectifs','Conversations','Inventaire','Équipement'];
let activeJournal;
// Le carrousel d'armes du HUD (ouvert par le bouton du compagnon) prend la main sur la manette tant qu'il est ouvert, et s'ouvre au
// bouton « arme suivante » : il consomme alors la commande, le déplacement et le tir sont suspendus le temps du choix.
let weaponMenuRoute=null;
export function setWeaponMenuRoute(fn){weaponMenuRoute=typeof fn==='function'?fn:null;}
export function routeControllerEdges(edges){
 if(weaponMenuRoute?.(edges))return true;
 return activeJournal?.control(edges)??false;
}
export function attachControllerJournal(root, read, invoke){
 const doc=root.ownerDocument, w=doc.defaultView;
 let tab=0,selected=null,open=false,path=[],comms=[],last='';
 const panel=doc.createElement('section'), heading=doc.createElement('header'),bar=doc.createElement('nav'),body=doc.createElement('div'),quick=doc.createElement('output');
 panel.hidden=quick.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Journal de mission');
 panel.className='pw-glass';panel.style.cssText='position:fixed;inset:10% max(14px,12vw);z-index:90;overflow:auto;background:#111b2bee;color:white;padding:clamp(12px,3vw,34px);border:1px solid #b5ceec66;border-radius:20px;user-select:text;pointer-events:auto;';
 quick.style.cssText='position:fixed;right:5%;top:20%;z-index:60;padding:8px 14px;border:1px solid #aec5e9;border-radius:20px;background:#111b2bee;color:white;pointer-events:none';
 heading.textContent='JOURNAL DE MISSION • L1 / R1 • Pavé tactile ou SHARE';const close=doc.createElement('button');close.type='button';close.textContent='Fermer';close.onclick=()=>set(false);heading.append(' ',close);
 const tabs=names.map((n,i)=>{const b=doc.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{tab=i;last='';draw()};bar.append(b);return b;});
 panel.append(heading,bar,body);root.append(panel,quick);
 const listener=e=>{const t=e.detail;if(t?.text){comms.push((t.name||'Radio')+' : '+t.text);comms=comms.slice(-30);} };
 doc.addEventListener('pw-journal-radio',listener);
 function set(v){open=v;panel.hidden=!v;last='';if(v){doc.exitPointerLock?.();draw();tabs[tab].focus({preventScroll:true});}}
 function draw(){
  if(!open)return;
  const s=read(), hud=s.equipment??{},p=s.game?.player??{};
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)));
  const values=tab===0?['Trajet exploré · Nord en haut']:tab===1?(s.objective?.filter(Boolean)??[]):tab===2?comms:tab===3?['Santé : '+Math.ceil(p.hp??0),'Bouclier : '+Math.ceil(p.shield??0),'Grenades à impulsion : '+(hud.charges??0),'Soins de réserve : '+(s.game?.medkitReserve??0),...(s.game?.canEquipWeapon?.(5)?['Arme de dotation : ÉCLIPSE-01']:[])]:[s.game?.equipment?.name,...(hud.weapons??[]).map(t=>(t.index===hud.weaponIndex?'✓ ':'')+t.name)].filter(Boolean);
  const key=JSON.stringify([tab,values,tab===0?path.length:0]);if(key===last)return;last=key;
  body.replaceChildren(...(values.length?values:['Aucune entrée enregistrée.']).map(v=>{const t=doc.createElement('p');t.textContent=v;return t;}));
  if(tab===0&&path.length){const v=doc.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox','0 0 360 160');v.style.cssText='width:min(100%,520px);background:#142439;color:#f8a5da';
   const coords=path, minX=Math.min(...coords.map(p=>p.x)),minZ=Math.min(...coords.map(p=>p.z)), scale=Math.min(320/Math.max(12,...coords.map(p=>p.x-minX)),130/Math.max(12,...coords.map(p=>p.z-minZ)));
   const points=coords.map(p=>[20+(p.x-minX)*scale,15+(p.z-minZ)*scale]);
   const line=doc.createElementNS(v.namespaceURI,'polyline');line.setAttribute('points',points.map(p=>p.join(',')).join(' '));line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');v.append(line);
   const dot=doc.createElementNS(v.namespaceURI,'circle');dot.setAttribute('cx',points.at(-1)[0]);dot.setAttribute('cy',points.at(-1)[1]);dot.setAttribute('r',4);dot.setAttribute('fill','white');v.append(dot);body.append(v);}
 }
 let quickTimer;
 const api={get open(){return open;},close(){selected=null;quick.hidden=true;set(false);},update(game,position){
  const p=position??game?.player,a=path.at(-1);
  if(Number.isFinite(p?.x)&&Number.isFinite(p?.z)&&(!a||Math.hypot(p.x-a.x,p.z-a.z)>1.3)){path.push({x:p.x,z:p.z});if(path.length>450)path.shift();}
  draw();
 },control(edges){
  const was=open,s=read();if(edges.has('journal')&&s.active){set(!open);return true;}
  if(open){
   if(edges.has('pause')){set(false);return false;}
   if(edges.has('interact'))set(false);
   else if(edges.has('charge')||edges.has('melee')){tab=(tab+names.length+(edges.has('charge')?-1:1))%names.length;last='';draw();}
   return was;
  }
  if(!s.active)return false;
  const next=applyQuickControllerEdges(s,edges,selected,invoke);selected=next.selected;
  if(next.feedback){quick.textContent=next.feedback;quick.hidden=false;w.clearTimeout(quickTimer);quickTimer=w.setTimeout(()=>quick.hidden=true,1700);}
  return false;
 },dispose(){if(activeJournal===api)activeJournal=null;doc.removeEventListener('pw-journal-radio',listener);w.clearTimeout(quickTimer);panel.remove();quick.remove();}};
 activeJournal=api;return api;
}
