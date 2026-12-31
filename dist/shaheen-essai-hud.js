// Le HUD Shaheen reprend les composants Liquid Glass, identité rose/bleue et
// le menu de pause commun du jeu. Les commandes de vol remplacent les pédales.
import {writeText,writeHidden,writeAttr} from './level-fluidity.js';
import {MOTOR_LABELS,motorCount} from './shaheen-motor-panel.js?v=1';
import {bindVehicleTouch,readVehicleStick} from './vehicle-touch.js?v=1';
import {vehicleIcon,vehicleDoorIcon} from './vehicle-hud-icons.js?v=1';
const svg=p=>'<svg viewBox="0 0 24 24" aria-hidden="true">'+p+'</svg>';
const icons={moteurs:svg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 9l6 6M15 9l-6 6"/>'),pause:svg('<path d="M9 5v14M15 5v14"/>'),door:svg('<path d="M4 20h8V4H4zM8 11h.2M12 12h8"/>'),view:svg('<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2"/>'),gaby:svg('<path d="M12 3l7 3v5c0 5-7 9-7 9s-7-4-7-9V6z"/>'),cara:svg('<circle cx="12" cy="12" r="6"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5"/>')};
export function monterHudShaheen({hero,action}){
 document.body.classList.add('pw-immersion-hud','t01','shaheen');document.body.dataset.pwHero=hero;
 const r=document.createElement('div');r.id='t01-hud';r.dataset.shaheen='1';r.classList.toggle('tactile',matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0);
 r.innerHTML='<div class="t01-haut t01-verre"><b>SHAHEEN · AEGIS</b><span data-h="etat">Essai en vallée</span><small data-h="zone"></small></div>'+ 
 '<button class="t01-rond t01-pause" data-a="pause" aria-label="Pause">'+icons.pause+'</button>'+

 '<div class="t01-colonne"><button type="button" class="t01-rond t01-icone" data-a="interact" aria-label="Monter à bord" title="Monter à bord"><span data-h="actionIcon">'+vehicleIcon('enter')+'</span></button><button type="button" class="t01-rond t01-icone" data-a="sortir" data-h="sortie" aria-label="Descendre" title="Descendre" hidden>'+vehicleIcon('exit')+'</button><button type="button" class="t01-rond t01-icone" data-a="ouvrants" aria-label="Ouvrants" title="Ouvrants">'+vehicleIcon('doors')+'</button><button class="t01-rond t01-icone" data-a="vue" aria-label="Changer de vue" title="Changer de vue" aria-pressed="false">'+vehicleIcon('view')+'</button></div>'+
 '<div class="shaheen-drawer shaheen-drawer-icons t01-verre" hidden><div class="shaheen-drawer-title">'+vehicleIcon('doors')+'<button type="button" class="t01-rond t01-icone" data-a="ouvrants" aria-label="Fermer le panneau des ouvrants" title="Fermer le panneau">'+vehicleIcon('close')+'</button></div>'+[['latG','Porte de service gauche'],['latD','Porte de service droite'],['cabine','Double porte cabine'],['rampe','Rampe arrière'],['trappeG','Trappe arrière gauche'],['trappeD','Trappe arrière droite']].map(([k,n])=>'<button type="button" data-a="'+k+'" class="shaheen-door-icon" aria-label="'+n+' fermée" title="'+n+'" aria-pressed="false">'+vehicleDoorIcon(k)+'<i data-door="'+k+'"></i></button>').join('')+'</div>'+

 '<div class="t01-cadran t01-verre" data-h="cadran"><div class="t01-vitesse"><b data-h="alt">0</b><small>m sol</small><i data-h="vol">SOL</i></div><div class="t01-ligne"><span>VIT. <b data-h="speed">0</b> km/h</span><span>COQUE 100</span></div><div class="t01-ligne"><span data-h="lock">PORTES</span><span data-h="mode"></span></div></div>'+
 '<div class="shaheen-engine-switch" data-h="engineControl" hidden><button type="button" class="t01-rond t01-icone" data-a="moteurs" aria-label="Commandes moteurs" aria-expanded="false" aria-controls="shaheen-engines">'+icons.moteurs+'</button></div>'+
 '<section id="shaheen-engines" class="shaheen-engines t01-verre" aria-label="Allumage des quatre moteurs" hidden><b>'+vehicleIcon('motors')+' <span data-h="motorCount">0/4</span></b><div class="shaheen-engine-grid">'+MOTOR_LABELS.map((label,i)=>'<button type="button" data-a="motor-'+i+'" aria-pressed="false" aria-label="'+label+' éteint"><span class="engine-glyph">'+vehicleIcon('fan')+'</span><i data-motor="'+i+'"></i></button>').join('')+'</div></section>'+
 '<div class="t01-stick" data-tactile aria-label="Déplacement"><div><i></i></div></div>'+
 '<div class="shaheen-vertical" data-h="vertical" data-tactile><button class="t01-pedale gaz" data-hold="up" aria-label="Monter" title="Monter">'+vehicleIcon('up')+'</button><button class="t01-pedale frein" data-hold="down" aria-label="Descendre" title="Descendre">'+vehicleIcon('down')+'</button></div>'+ 
 '<div class="shaheen-foot" data-h="foot" data-tactile hidden><button class="t01-pedale" data-a="jump" aria-label="Sauter" title="Sauter">'+vehicleIcon('jump')+'</button><button class="t01-pedale" data-a="crouch" aria-label="S’accroupir" title="S’accroupir" aria-pressed="false">'+vehicleIcon('crouch')+'</button></div>';
 const cockpit=document.createElement('div');cockpit.id='shaheen-cockpit';cockpit.hidden=true;cockpit.setAttribute('aria-hidden','true');cockpit.innerHTML='<img src="./assets/aegis-rd/cockpit-frame.webp?v=2" alt=""><div class="cockpit-screen"><small>SHAHEEN / OPTIQUE AVANT</small><span data-c="etat">VEILLE · SOL</span></div><div class="cockpit-label left">AEGIS<br><b>VUE DIRECTE</b></div><div class="cockpit-label right">VISION<br><b>NUMÉRIQUE</b></div>';
 document.body.append(cockpit,r);const h=Object.fromEntries([...r.querySelectorAll('[data-h]')].map(e=>[e.dataset.h,e])),d=r.querySelector('.shaheen-drawer'),engines=r.querySelector('#shaheen-engines'),engineToggle=r.querySelector('[data-a=moteurs]'),st={x:0,z:0,up:0,down:0};
 const releasers=[];let actionIcon='';
 for(const b of r.querySelectorAll('[data-a]'))releasers.push(bindVehicleTouch(b,{activate:()=>action(b.dataset.a)}));
 for(const b of r.querySelectorAll('[data-hold]'))releasers.push(bindVehicleTouch(b,{start:()=>{st[b.dataset.hold]=1;b.classList.add('tenu');},release:()=>{st[b.dataset.hold]=0;b.classList.remove('tenu');}}));
 const stick=r.querySelector('.t01-stick'),ring=stick.firstElementChild,knob=ring.firstElementChild;
 const read=e=>{const a=readVehicleStick(ring.getBoundingClientRect(),e.clientX,e.clientY);st.x=a.x;st.z=a.z;knob.style.transform=`translate(${a.dx}px,${a.dy}px)`;};
 releasers.push(bindVehicleTouch(stick,{start:read,move:read,release:()=>{st.x=st.z=0;knob.style.transform='';}}));
 function showEngines(open){writeHidden(engines,!open);writeAttr(engineToggle,'aria-expanded',String(!!open));}
 function reset(){showEngines(false);for(const f of releasers)f();st.x=st.z=st.up=st.down=0;knob.style.transform='';for(const b of r.querySelectorAll('.tenu'))b.classList.remove('tenu');}
 for(const n of ['blur','pagehide','orientationchange'])addEventListener(n,reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 return {racine:r,st,reset,toggle(){d.hidden=!d.hidden;if(!d.hidden)showEngines(false);},hideDrawer(){d.hidden=true;},toggleEngines(){showEngines(!!engines.hidden);d.hidden=true;},maj(e,view,lieu='Vallée AEGIS · essai indépendant'){
  const phase=e.phase==='vol',inside=e.mode==='soute',pilot=e.mode==='pilote';
  writeText(h.etat,phase?'VOL LIBRE':pilot?'POSTE PILOTE':inside?'SOUTE · ACCROUPI':e.mode==='transition'?'ACCÈS EN COURS':'À PIED');
  writeText(h.zone,lieu);writeText(h.alt,Math.round(Math.max(0,e.y-e.sol)));writeText(h.vol,phase?'VOL':'SOL');writeText(h.speed,Math.round(Math.hypot(e.vx,e.vz)*3.6));writeText(h.lock,phase?'OUVRANTS VERROUILLÉS':Object.values(e.ouvrants).some(v=>v>.01)?'OUVRANTS OUVERTS':'OUVRANTS FERMÉS');writeText(h.mode,pilot?'PILOTE':inside?'SOUTE':'');
  const interact=r.querySelector('[data-a=interact]'),busy=e.mode==='transition'||!!e.assistance,name=busy?'wait':pilot?(phase?'land':'exit'):inside?'cockpit':'enter',label=busy?'Accès en cours':pilot?(phase?'Poser avant la sortie':'Descendre du Shaheen'):inside?'Aller au poste pilote':'Monter à bord du Shaheen';
  if(actionIcon!==name){actionIcon=name;h.actionIcon.innerHTML=vehicleIcon(name);}for(const attr of ['aria-label','title'])writeAttr(interact,attr,label);
  writeHidden(interact,e.mode==='pied'&&!e.assistance&&e.proche===false);writeHidden(h.sortie,!inside);const cockpitVisible=pilot&&view==='fps';writeHidden(cockpit,!cockpitVisible);writeText(cockpit.querySelector('[data-c="etat"]'),phase?'VOL · ACTIF':'VEILLE · SOL');const viewButton=r.querySelector('[data-a=vue]'),fps=view==='fps',vueLabel=pilot?(fps?'Cockpit · passer en vue extérieure':'Vue extérieure · passer au cockpit'):(fps?'Vue FPS · passer en 3P':'Vue 3P · passer en FPS');for(const a of ['aria-label','title'])writeAttr(viewButton,a,vueLabel);writeAttr(viewButton,'aria-pressed',String(fps));
  const doorLabels={latG:'Porte de service gauche',latD:'Porte de service droite',cabine:'Double porte cabine',rampe:'Rampe arrière',trappeG:'Trappe arrière gauche',trappeD:'Trappe arrière droite'};
  for(const [id,v] of Object.entries(e.ouvrants)){const b=r.querySelector('[data-a='+id+']'),status=v>.98?'ouverte':v<.02?'fermée':'en cours';writeAttr(b,'data-state',status);writeAttr(b,'aria-pressed',String(v>.98));writeAttr(b,'aria-label',doorLabels[id]+' '+status);writeAttr(b,'title',doorLabels[id]+' '+status);}
  writeHidden(h.vertical,!pilot);writeHidden(h.cadran,!pilot);writeHidden(h.engineControl,!pilot);if(!pilot)showEngines(false);
  const count=motorCount(e);writeText(h.motorCount,count+'/4');writeAttr(engineToggle,'aria-label','Moteurs · '+count+' sur 4 allumés');writeAttr(engineToggle,'title','Moteurs · '+count+'/4');writeAttr(engineToggle,'data-running',String(count>0));
  MOTOR_LABELS.forEach((label,i)=>{const b=r.querySelector('[data-a=motor-'+i+']'),on=Array.isArray(e.moteurs)?!!e.moteurs[i]:phase;writeAttr(b,'aria-pressed',String(on));writeAttr(b,'aria-label',label+' '+(on?'allumé':'éteint'));if(b)b.disabled=phase||!pilot;writeAttr(b,'title',label+' '+(on?'allumé':'éteint'));});
writeHidden(h.foot,e.mode!=='pied'||!!e.assistance);writeAttr(r.querySelector('[data-a=crouch]'),'aria-pressed',String(!!e.pied.crouched));
 }};
}
