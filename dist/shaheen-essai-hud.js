// Le HUD Shaheen reprend les composants Liquid Glass, identité rose/bleue et
// le menu de pause commun du jeu. Les commandes de vol remplacent les pédales.
import {writeText,writeHidden,writeAttr} from './level-fluidity.js';
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const icons={pause:svg('<path d="M9 5v14M15 5v14"/>'),door:svg('<path d="M4 20h8V4H4zM8 11h.2M12 12h8"/>'),view:svg('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2"/>'),gaby:svg('<path d="M12 3l7 3v5c0 5-7 9-7 9s-7-4-7-9V6z"/>'),cara:svg('<circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>')};
export function monterHudShaheen({hero,action}){
 document.body.classList.add('pw-immersion-hud','t01','shaheen');document.body.dataset.pwHero=hero;
 const r=document.createElement('div');r.id='t01-hud';r.dataset.shaheen='1';r.classList.toggle('tactile',matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0);
 r.innerHTML='<div class="t01-haut t01-verre"><b>SHAHEEN · AEGIS</b><span data-h="etat">Essai en vallée</span><small data-h="zone"></small></div>'+ 
 '<button class="t01-rond t01-pause" data-a="pause" aria-label="Pause">'+icons.pause+'</button>'+
 '<div class="t01-spheres"><button class="t01-carte t01-verre gaby" data-a="gaby">'+icons.gaby+'<em>GABY<small data-h="gaby"></small></em></button><button class="t01-carte t01-verre cara" data-a="cara">'+icons.cara+'<em>CARA<small data-h="cara"></small></em></button></div>'+
 '<div class="t01-colonne"><button class="t01-carte t01-verre" data-a="interact">'+icons.door+'<em data-h="action">MONTER</em></button><button class="t01-carte t01-verre" data-a="ouvrants">'+icons.door+'<em>OUVRANTS</em></button><button class="t01-carte t01-verre" data-a="vue">'+icons.view+'<em data-h="vue">VUE 3P</em></button></div>'+
 '<div class="shaheen-drawer t01-verre" hidden><b>OUVRANTS</b>'+[['rampe','Rampe arrière'],['cabine','Double porte cabine'],['latG','Porte de service G'],['latD','Porte de service D'],['trappeG','Trappe arrière Gaby'],['trappeD','Trappe arrière Cara']].map(([k,n])=>'<button data-a="'+k+'">'+n+'<span data-door="'+k+'">Fermée</span></button>').join('')+'<button data-a="ouvrants">Fermer le panneau</button></div>'+
 '<div class="t01-cadran t01-verre" data-h="cadran"><div class="t01-vitesse"><b data-h="alt">0</b><small>m sol</small><i data-h="vol">SOL</i></div><div class="t01-ligne"><span>VIT. <b data-h="speed">0</b> km/h</span><span>COQUE 100</span></div><div class="t01-ligne"><span data-h="lock">PORTES</span><span data-h="mode"></span></div></div>'+
 '<div class="t01-stick" data-tactile aria-label="Déplacement"><div><i></i></div></div>'+
 '<div class="shaheen-vertical" data-h="vertical" data-tactile><button class="t01-pedale gaz" data-hold="up" aria-label="Monter">▲<small>MONTER</small></button><button class="t01-pedale frein" data-hold="down" aria-label="Descendre">▼<small>DESCENDRE</small></button></div>';
 const cockpit=document.createElement('div');cockpit.id='shaheen-cockpit';cockpit.hidden=true;cockpit.setAttribute('aria-hidden','true');cockpit.innerHTML='<img src="./assets/aegis-rd/cockpit-frame.webp?v=2" alt=""><div class="cockpit-screen"><small>SHAHEEN / OPTIQUE AVANT</small><span data-c="etat">VEILLE · SOL</span></div><div class="cockpit-label left">AEGIS<br><b>VUE DIRECTE</b></div><div class="cockpit-label right">VISION<br><b>NUMÉRIQUE</b></div>';
 document.body.append(cockpit,r);const h=Object.fromEntries([...r.querySelectorAll('[data-h]')].map(e=>[e.dataset.h,e])),d=r.querySelector('.shaheen-drawer'),st={x:0,z:0,up:0,down:0};
 let active=new Map(),stickId=null,last=0;
 for(const b of r.querySelectorAll('[data-a]')){
  let id=null,committed=false;
  b.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;e.preventDefault();e.stopPropagation();id=e.pointerId;committed=false;try{b.setPointerCapture(id)}catch{}});
  b.addEventListener('pointerup',e=>{if(e.pointerId!==id)return;e.preventDefault();e.stopPropagation();id=null;committed=true;last=performance.now();action(b.dataset.a);});
  b.addEventListener('pointercancel',()=>id=null);
  b.addEventListener('click',e=>{e.stopPropagation();if(committed&&performance.now()-last<500||e.sourceCapabilities?.firesTouchEvents)return;action(b.dataset.a);b.blur();});
 }
 for(const b of r.querySelectorAll('[data-hold]')){
  b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();active.set(e.pointerId,b);st[b.dataset.hold]=1;try{b.setPointerCapture(e.pointerId)}catch{};b.classList.add('tenu');});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>{if(active.get(e.pointerId)===b){active.delete(e.pointerId);st[b.dataset.hold]=0;b.classList.remove('tenu');}});
 }
 const stick=r.querySelector('.t01-stick'),ring=stick.firstElementChild,knob=ring.firstElementChild;
 function read(e){const a=ring.getBoundingClientRect(),R=a.width*.34;let x=(e.clientX-a.left-a.width*.5)/R,z=(e.clientY-a.top-a.height*.5)/R,q=Math.max(1,Math.hypot(x,z));x/=q;z/=q;st.x=Math.abs(x)>.07?x:0;st.z=Math.abs(z)>.07?-z:0;knob.style.transform='translate('+x*R+'px,'+z*R+'px)';}
 stick.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();if(stickId!==null)return;stickId=e.pointerId;try{stick.setPointerCapture(stickId)}catch{};read(e)});
 stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)read(e)});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(n,e=>{if(e.pointerId===stickId){stickId=null;st.x=st.z=0;knob.style.transform='';}});
 function reset(){stickId=null;active.clear();st.x=st.z=st.up=st.down=0;knob.style.transform='';for(const b of r.querySelectorAll('.tenu'))b.classList.remove('tenu');}
 for(const n of ['blur','pagehide','orientationchange'])addEventListener(n,reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return {racine:r,st,reset,toggle(){d.hidden=!d.hidden;},hideDrawer(){d.hidden=true;},maj(e,view){
  const phase=e.phase==='vol',inside=e.mode==='soute',pilot=e.mode==='pilote';
  writeText(h.etat,phase?'VOL LIBRE':pilot?'POSTE PILOTE':inside?'SOUTE · ACCROUPI':e.mode==='transition'?'ACCÈS EN COURS':'À PIED');
  writeText(h.zone,'Vallée AEGIS · essai indépendant');writeText(h.alt,Math.round(Math.max(0,e.y-e.sol)));writeText(h.vol,phase?'VOL':'SOL');writeText(h.speed,Math.round(Math.hypot(e.vx,e.vz)*3.6));writeText(h.lock,phase?'OUVRANTS VERROUILLÉS':Object.values(e.ouvrants).some(v=>v>.01)?'OUVRANTS OUVERTS':'OUVRANTS FERMÉS');writeText(h.mode,pilot?'PILOTE':inside?'SOUTE':'');
  writeText(h.action,e.mode==='transition'?'EN COURS':pilot?'QUITTER PILOTE':inside?(e.cabine.z>5.38?'DESCENDRE':'SIÈGE PILOTE'):'MONTER');const cockpitVisible=pilot&&view==='fps';writeHidden(cockpit,!cockpitVisible);writeText(cockpit.querySelector('[data-c="etat"]'),phase?'VOL · ACTIF':'VEILLE · SOL');writeText(h.vue,pilot?(view==='fps'?'COCKPIT':'EXTÉRIEUR'):(view==='fps'?'VUE FPS':'VUE 3P'));
  writeText(h.gaby,e.spheres.gaby?'À bord':'En attente');writeText(h.cara,e.spheres.cara?'À bord':'En attente');
  for(const id of ['gaby','cara'])writeAttr(r.querySelector('[data-a="'+id+'"]'),'aria-pressed',String(!!e.spheres[id]));
  for(const [id,v] of Object.entries(e.ouvrants))writeText(r.querySelector('[data-door="'+id+'"]'),v>.98?'Ouverte':v<.02?'Fermée':'En cours');
  writeHidden(h.vertical,!pilot);writeHidden(h.cadran,!pilot);
 }};
}
