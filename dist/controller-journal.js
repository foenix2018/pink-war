const names=['Carte','Objectifs','Conversations','Inventaire','Équipement'];
let activeJournal;
export function routeControllerEdges(edges){
 return activeJournal?.control(edges)??false;
}
export function attachControllerJournal(root, read, invoke){
 const doc=root.ownerDocument, w=doc.defaultView;
 let tab=0,selected='',open=false,path=[],comms=[],last='';
 const panel=doc.createElement('section'), heading=doc.createElement('header'),bar=doc.createElement('nav'),body=doc.createElement('div'),quick=doc.createElement('output');
 panel.hidden=quick.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Journal de mission');
 panel.className='pw-glass';panel.style.cssText='position:fixed;inset:10% max(14px,12vw);z-index:90;overflow:auto;background:#111b2bee;color:white;padding:clamp(12px,3vw,34px);border:1px solid #b5ceec66;border-radius:20px;user-select:text;pointer-events:auto;';
 quick.style.cssText='position:fixed;right:5%;top:20%;z-index:60;padding:8px 14px;border:1px solid #aec5e9;border-radius:20px;background:#111b2bee;color:white;pointer-events:none';
 heading.textContent='JOURNAL DE MISSION • L1 / R1';const close=doc.createElement('button');close.type='button';close.textContent='Fermer';close.onclick=()=>set(false);heading.append(' ',close);
 const tabs=names.map((n,i)=>{const b=doc.createElement('button');b.type='button';b.textContent=n;b.onclick=()=>{tab=i;last='';draw()};bar.append(b);return b;});
 panel.append(heading,bar,body);root.append(panel,quick);
 const listener=e=>{const t=e.detail;if(t?.text){comms.push((t.name||'Radio')+' : '+t.text);comms=comms.slice(-30);} };
 doc.addEventListener('pw-journal-radio',listener);
 const choices=(s)=>[
  ...(s.combat!==false?[['Grenade',()=>invoke('grenade')]]:[]),
  ...((s.game?.arcEnabled&&typeof s.game?.triggerArc==='function')?[['Arc électrique',()=>s.game?.triggerArc?.()]]:[]),
  ...(s.game?.grappleEnabled?[['Grappin',()=>s.game?.toggleGrapple?.()]]:[]),
  ...(s.game?.projectedShieldsEnabled?[['Bouclier',()=>s.game?.toggleProjectedShield?.()]]:[]),
  ...(s.game?.medkitReserve>0&&typeof s.game?.useMedkit==='function'?[['Soin de réserve',()=>s.game?.useMedkit?.()]]:[]),
  ...(typeof s.game?.throwEclipse==='function'&&s.game?.canEquipWeapon?.(5)?[['ÉCLIPSE-01',()=>s.game?.throwEclipse?.()]]:[]),
  ...(s.combat!==false?[['Mêlée',()=>invoke('melee')]]:[]),
 ];
 function set(v){open=v;panel.hidden=!v;last='';if(v){doc.exitPointerLock?.();draw();tabs[tab].focus({preventScroll:true});}}
 function draw(){
  if(!open)return;
  const s=read(), hud=s.equipment??{},p=s.game?.player??{};
  tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tab)));
  const values=tab===0?['Trajet exploré · Nord en haut']:tab===1?(s.objective?.filter(Boolean)??[]):tab===2?comms:tab===3?['Santé : '+Math.ceil(p.hp??0),'Bouclier : '+Math.ceil(p.shield??0),'Grenades à impulsion : '+(hud.charges??0),'Soins de réserve : '+(s.game?.medkitReserve??0)]:[s.game?.equipment?.name,...(hud.weapons??[]).map(t=>(t.index===hud.weaponIndex?'✓ ':'')+t.name)].filter(Boolean);
  const key=JSON.stringify([tab,values,tab===0?path.length:0]);if(key===last)return;last=key;
  body.replaceChildren(...(values.length?values:['Aucune entrée enregistrée.']).map(v=>{const t=doc.createElement('p');t.textContent=v;return t;}));
  if(tab===0&&path.length){const v=doc.createElementNS('http://www.w3.org/2000/svg','svg');v.setAttribute('viewBox','0 0 360 160');v.style.cssText='width:min(100%,520px);background:#142439;color:#f8a5da';
   const coords=path, minX=Math.min(...coords.map(p=>p.x)),minZ=Math.min(...coords.map(p=>p.z)), scale=Math.min(320/Math.max(12,...coords.map(p=>p.x-minX)),130/Math.max(12,...coords.map(p=>p.z-minZ)));
   const points=coords.map(p=>[20+(p.x-minX)*scale,15+(p.z-minZ)*scale]);
   const line=doc.createElementNS(v.namespaceURI,'polyline');line.setAttribute('points',points.map(p=>p.join(',')).join(' '));line.setAttribute('stroke','currentColor');line.setAttribute('stroke-width','2');line.setAttribute('fill','none');v.append(line);
   const dot=doc.createElementNS(v.namespaceURI,'circle');dot.setAttribute('cx',points.at(-1)[0]);dot.setAttribute('cy',points.at(-1)[1]);dot.setAttribute('r',4);dot.setAttribute('fill','white');v.append(dot);body.append(v);}
 }
 let quickTimer;
 const api={get open(){return open;},close(){set(false);},update(game,position){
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
  const options=choices(s);if(!options.length)return false;
  const i=Math.max(0,options.findIndex(([title])=>title===selected));
  for(const [a,dir] of [['up',-1],['left',-1],['down',1],['right',1]])if(edges.has(a)){
    selected=options[(i+options.length+dir)%options.length][0];quick.textContent=selected+' · R1';quick.hidden=false;w.clearTimeout(quickTimer);quickTimer=w.setTimeout(()=>quick.hidden=true,1700);break;
  }
  if(edges.has('melee')){(options.find(([title])=>title===selected)??options[i])[1]();edges.delete('melee');}
  return false;
 },dispose(){if(activeJournal===api)activeJournal=null;doc.removeEventListener('pw-journal-radio',listener);w.clearTimeout(quickTimer);panel.remove();quick.remove();}};
 activeJournal=api;return api;
}
