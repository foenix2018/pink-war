// Tableau de bord du T-01 : mêmes verres, couleurs et chiffres que le HUD commun. Commandes tactiles propres à la conduite (volant, pédales).
import {writeText,writeHidden,writeAttr} from './level-fluidity.js';
import {bindVehicleTouch,readVehicleStick} from './vehicle-touch.js?v=1';
import {vehicleIcon} from './vehicle-hud-icons.js?v=1';
const I=p=>`<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICONES={porte:I('<path d="M4 20h8V4H4zM8 11h.2M12 12h8M17 9l3 3-3 3"/>'),saut:I('<path d="M12 20V4M6 10l6-6 6 6M5 20h14"/>'),accroupi:I('<circle cx="14" cy="6" r="2"/><path d="M13 8l-5 5h8l2 5h4M8 13l-2 5H2"/>'),volant:I('<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2"/><path d="M3.6 11h6.6M13.8 11h6.6M12 14v6.4"/>'),tourelle:I('<path d="M5 18h11l2 2H3zM7 18v-4h7v4M14 15.4h7.5M14 16.6h7.5M8.6 14l1-3h3"/>'),vue:I('<path d="M3 8V5h4M17 5h4v3M21 16v3h-4M7 19H3v-3"/><circle cx="12" cy="12" r="3.2"/>'),
 gaby:I('<path d="M12 3l7 3v5.2c0 4.4-3 7.8-7 9.8-4-2-7-5.4-7-9.8V6z"/><circle cx="12" cy="11.4" r="2.6"/>'),cara:I('<circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="1.4"/><path d="M12 2.6v5M12 16.4v5M2.6 12h5M16.4 12h5"/>'),esp:I('<path d="M7 5c4 3-4 6 0 9s-2 4-1 5M16 5c4 3-4 6 0 9s-2 4-1 5"/>'),frein:I('<circle cx="12" cy="12" r="6"/><path d="M4 7a9.6 9.6 0 000 10M20 7a9.6 9.6 0 010 10M12 8.6v4M12 15.2v.2"/>'),zoom:I('<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5M8 10.5h5M10.5 8v5"/>'),pause:I('<path d="M8.5 5v14M15.5 5v14"/>')};
export function monterHudT01({hero,action}){
 document.body.classList.add('pw-immersion-hud','t01');document.body.dataset.pwHero=hero;
 const r=document.createElement('div');r.id='t01-hud';r.innerHTML=`
 <div class="t01-haut t01-verre"><b data-h="poste"></b><span data-h="but"></span></div>
 <button type="button" class="t01-rond t01-pause" data-a="pause" aria-label="Pause">${ICONES.pause}</button>
 <div class="t01-cadran t01-verre" role="group" aria-label="Tableau de bord"><div class="t01-vitesse"><b data-h="kmh">0</b><small>km/h</small><i data-h="rapport">P</i></div>
  <div class="t01-puissance" aria-hidden="true"><i class="regen" data-h="regen"></i><i class="kw" data-h="kw"></i></div>
  <div class="t01-ligne"><span data-h="watts">0 kW</span><span data-h="batterie">86 %</span></div>
  <div class="t01-ligne t01-etats"><span>CAISSE <b data-h="caisse">100</b></span><span data-h="ligne-bouclier">BOUCLIER <b data-h="bouclier">—</b></span></div></div>
 <div class="t01-colonne"><button type="button" class="t01-rond t01-icone" data-a="poste" aria-label="Accès véhicule" title="Accès véhicule"><span data-h="ico-poste">${vehicleIcon('enter')}</span></button>
  <button type="button" class="t01-rond t01-icone" data-a="vue" aria-label="Changer de vue" title="Changer de vue" aria-pressed="false">${vehicleIcon('view')}</button>
  <button type="button" class="t01-rond t01-icone" data-a="esp" aria-label="Antipatinage activé" title="Antipatinage activé" aria-pressed="true">${ICONES.esp}</button></div>

 <div class="t01-stick" data-tactile aria-label="Volant"><div><i></i></div></div>
 <div class="t01-pedales" data-tactile><button type="button" class="t01-rond" data-t="main" aria-label="Frein à main">${ICONES.frein}</button><button type="button" class="t01-pedale frein t01-pedale-icone" data-t="frein" aria-label="Freiner puis reculer" title="Freiner puis reculer">${vehicleIcon('brake')}</button><button type="button" class="t01-pedale gaz t01-pedale-icone" data-t="gaz" aria-label="Accélérer" title="Accélérer">${vehicleIcon('accel')}</button></div>
 <div class="t01-tir" data-tactile><button type="button" class="t01-rond" data-a="zoom" aria-label="Zoom">${ICONES.zoom}</button><button type="button" class="t01-feu t01-pedale-icone" data-t="feu" aria-label="Tir" title="Tir">${vehicleIcon('aim')}</button></div>
 <div class="t01-pieton" data-tactile><button type="button" class="t01-rond" data-a="crouch" aria-label="S’accroupir">${ICONES.accroupi}</button><button type="button" class="t01-rond" data-a="jump" aria-label="Sauter">${ICONES.saut}</button></div>
 <div class="t01-mire" aria-hidden="true"><i class="croix"></i><i class="canon" data-h="canon"></i><i class="cadre" data-h="cadre"></i><div class="chauffe"><i data-h="chauffe"></i></div><span data-h="etat-canon"></span></div>`;
 document.body.append(r);const h={};for(const o of r.querySelectorAll('[data-h]'))h[o.dataset.h]=o;
 const tactile=globalThis.matchMedia?.('(pointer:coarse)')?.matches||navigator.maxTouchPoints>0;r.classList.toggle('tactile',!!tactile);
 const etat={volant:0,avance:0,gaz:0,frein:0,main:false,feu:false};
 const annulerActions=new Set();
 // Les commandes hors tir utilisent un propriétaire tactile unique (TouchEvent ou PointerEvent).
 for(const b of r.querySelectorAll('[data-a]'))annulerActions.add(bindVehicleTouch(b,{activate:()=>action(b.dataset.a)}));
 // Chaque doigt commande son propre bouton. Le doigt TIR reste propriétaire même hors du cercle.
 const tenus=new Map(),gesteFeu={dx:0,dy:0},feu=r.querySelector('[data-t="feu"]');
 let idTouchFeu=null;
 const borne=v=>Math.max(-90,Math.min(90,v))*1.5;
 const consommerRegardTir=()=>{const d={...gesteFeu};gesteFeu.dx=gesteFeu.dy=0;return d;};
 for(const b of r.querySelectorAll('[data-t]')){
  const cle=b.dataset.t;
  if(cle!=='feu'){
   const set=e=>{if(cle==='main')etat.main=true;else{const q=b.getBoundingClientRect();etat[cle]=.35+.65*Math.max(0,Math.min(1,1-(e.clientY-q.top)/q.height*1.15+.1));}};
   const reset=bindVehicleTouch(b,{start:e=>{set(e);tenus.set(b,reset);b.classList.add('tenu');},move:set,release:()=>{etat[cle]=cle==='main'?false:0;tenus.delete(b);b.classList.remove('tenu');}});continue;
  }
  let id=null,x=0,y=0;
  const mettre=e=>{// la pédale est progressive : le haut du bouton vaut 100 %, le bas 35 %
   if(cle==='main'||cle==='feu')etat[cle]=true;else{const q=b.getBoundingClientRect();etat[cle]=.35+.65*Math.max(0,Math.min(1,1-(e.clientY-q.top)/q.height*1.15+.1));}};
  const lacher=(e)=>{if(id===null||(e&&e.pointerId!==id))return;const ancien=id;id=null;tenus.delete(b);etat[cle]=cle==='main'||cle==='feu'?false:0;b.classList.remove('tenu');if(cle==='feu')idTouchFeu=null;try{if(b.hasPointerCapture(ancien))b.releasePointerCapture(ancien);}catch{}};
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(id!==null||(e.pointerType==='mouse'&&e.button!==0))return;id=e.pointerId;x=e.clientX;y=e.clientY;try{b.setPointerCapture(id);}catch{}tenus.set(b,lacher);b.classList.add('tenu');mettre(e);});
  b.addEventListener('pointermove',e=>{if(id!==e.pointerId)return;if(cle==='feu'&&e.pointerType!=='mouse'){gesteFeu.dx+=borne(e.clientX-x);gesteFeu.dy+=borne(e.clientY-y);x=e.clientX;y=e.clientY;}else if(cle!=='main'&&cle!=='feu')mettre(e);});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,lacher);b.addEventListener('contextmenu',e=>e.preventDefault());
  // Safari peut perdre la capture en présence d'un autre doigt : la fin du pointer d'origine arrête aussi le tir.
  for(const n of ['pointerup','pointercancel'])document.addEventListener(n,e=>{if(e.pointerId===id)lacher(e);},{capture:true});
 }
 {const s=r.querySelector('.t01-stick'),anneau=s.firstElementChild,bille=anneau.firstElementChild;
  const lire=e=>{const q=readVehicleStick(anneau.getBoundingClientRect(),e.clientX,e.clientY),m=v=>Math.sign(v)*Math.pow(Math.abs(v),1.35);bille.style.transform=`translate(${q.dx}px,${q.dy}px)`;etat.volant=m(q.x);etat.avance=m(q.z);};
  const fin=bindVehicleTouch(s,{start:e=>{tenus.set(s,fin);lire(e);},move:lire,release:()=>{tenus.delete(s);etat.volant=etat.avance=0;bille.style.transform='';}});}
 const relacher=({actions=true}={})=>{if(actions)for(const f of annulerActions)f();for(const f of [...tenus.values()])f();idTouchFeu=null;consommerRegardTir();};
 document.addEventListener('touchstart',e=>{if(idTouchFeu===null)for(const t of Array.from(e.changedTouches||[])){if(feu.contains(t.target)){idTouchFeu=t.identifier;break;}}},{passive:true,capture:true});
 for(const n of ['touchend','touchcancel'])document.addEventListener(n,e=>{if(idTouchFeu!==null&&Array.from(e.changedTouches||[]).some(t=>t.identifier===idTouchFeu)){tenus.get(feu)?.();idTouchFeu=null;}if(!e.touches.length){const d=consommerRegardTir();relacher({actions:n!=='touchend'});if(n==='touchend')Object.assign(gesteFeu,d);}},{passive:true,capture:true});
 for(const n of ['blur','pagehide','orientationchange'])addEventListener(n,relacher);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)relacher();});
 let ico='';const pc=v=>Math.round(v*100)+'',larg=(o,v)=>{const s='scaleX('+v.toFixed(3)+')';if(o.style.transform!==s)o.style.transform=s;};
 return {racine:r,commandes:etat,tactile,relacher,consommerRegardTir,visible(v){if(!v)relacher();r.hidden=!v;},
  maj(s){
   writeText(h.kmh,String(Math.round(s.kmh)));writeText(h.rapport,s.rapport);writeText(h.watts,(s.kw<0?'+ ':'')+Math.abs(Math.round(s.kw))+' kW'+(s.kw<-1?' récup.':''));writeText(h.batterie,Math.round(s.charge*100)+' %');
   larg(h.kw,Math.max(0,Math.min(1,s.kw/285)));larg(h.regen,Math.max(0,Math.min(1,-s.kw/90)));writeText(h.caisse,pc(s.caisse));writeText(h.bouclier,s.gaby?pc(s.bouclier):'—');
   const tir=s.poste==='tireur',pied=s.poste==='pied',trans=s.poste==='transition';writeAttr(r,'data-poste',s.poste);
   writeText(h.poste,tir?'POSTE DE TIR':pied?'À PIED':trans?'ACCÈS AU VÉHICULE':'PILOTAGE 4×4');writeText(h.but,s.but);
   // Une seule action, choisie par l'endroit où l'on se tient : au volant sur le côté et devant, à la tourelle derrière.
   const feu=s.vise==='tireur',b=r.querySelector('[data-a=poste]');writeHidden(b,pied&&!s.vise);const label=trans?'Accès en cours':pied?(feu?'Monter au poste de tir':'Prendre le volant'):'Descendre du véhicule';for(const attr of ['aria-label','title'])writeAttr(b,attr,label);
   const name=trans?'wait':pied?(feu?'station':'steering'):'exit';if(ico!==name){ico=name;h['ico-poste'].innerHTML=vehicleIcon(name);}
   writeAttr(r.querySelector('[data-a=crouch]'),'aria-pressed',String(!!s.accroupi));

   const viewButton=r.querySelector('[data-a=vue]'),espButton=r.querySelector('[data-a=esp]'),fps=s.vue==='fps';
   const vueLabel=fps?'Vue FPS · passer en 3P':'Vue 3P · passer en FPS',espLabel=s.esp?'Antipatinage activé · désactiver':'Antipatinage désactivé · activer';
   for(const a of ['aria-label','title']){writeAttr(viewButton,a,vueLabel);writeAttr(espButton,a,espLabel);}
   writeAttr(viewButton,'aria-pressed',String(fps));writeAttr(espButton,'aria-pressed',String(!!s.esp));
   writeAttr(r,'data-choc',s.choc>0?'1':'0');
   if(tir){larg(h.chauffe,s.chaleur);writeAttr(r,'data-canon',s.canon);writeText(h['etat-canon'],s.canon==='surchauffe'?'SURCHAUFFE · '+Math.round(s.avance*100)+' %':s.chaleur>.72?'CANON CHAUD':s.zoom>1?'× '+s.zoom.toFixed(1).replace('.',','):'');}
  },
  /** Position à l'écran de l'axe réel du canon et de la cible suivie par Cara. */
  viser(canon,cadre){for(const [o,p] of [[h.canon,canon],[h.cadre,cadre]]){writeHidden(o,!p);if(p){const s=`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) translate(-50%,-50%) scale(${(p.s||1).toFixed(2)})`;if(o.style.transform!==s)o.style.transform=s;}}}
 };
}
