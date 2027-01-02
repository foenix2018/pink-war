import {showMissionInterruption} from './mission-outcome.js';
import {engager,guiderChasse} from './shaheen-c-guidage.js?v=1';
import {compressValleyMaps} from './vallee-astc.mjs?v=1';
import {createCabinSlot} from './shaheen-cockpit-slot.mjs?v=4';
import {createHangarInterlock,createHangarTerrain,mapTransfer,parked,limitHangarShaheen,valleeAvecSas,PARK,VALLEY_GATE} from './hangar-drive-physics.js?v=grand-hall-2';
import {makeHangarWorld,makeExteriorGate} from './hangar-drive-world.js?v=vallee-astc-1-b03';
import {readHangarTrip,hangarReturnURL,finishHangarTrip,crossVehicleScene,hangarLoading} from './aegis-hangar-passage.js?v=grand-hall-2';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createLevelFluidity,writeText} from './level-fluidity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createM18Rendu} from './m18-rendu.js?v=montagne-2';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createPinkWarsInput} from './level2-input.js?v=i2-right-3';
import {shaheenRefugeReturnURL} from './shaheen-refuge-station.js?v=grand-hall-1';
import {normalizeMissionQuality,appendMissionQuality} from './mission-quality.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import * as valleyTerrain from './t01-vallee-terrain.js?v=hud-compact-1-pied-1';
import {readBlenderAsset} from './goeland.js?v=1';
import {creerShaheenArcade,librePieton,valleySurface,SHAHEEN_FLOOR,SHAHEEN_START} from './shaheen-arcade.js?v=hud-compact-1-pied-1-b03';
import {monterShaheen} from './shaheen-essai-model.js?v=saut-1';
import {monterHudShaheen} from './shaheen-essai-hud.js?v=icones-1-moteurs-1-hud-compact-1-marche-b03';
import {resetMotorPanel,motorCount,toggleMotor} from './shaheen-motor-panel.js?v=1';
import {createTouchOrbit,TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-edge-v56';
import {massif,chargerMontagne,dansCarte,lieuMassif,MARGE} from './montagne-terrain.js?v=2';
// Dépendance expresse du lot T01 Mixamo vérifié : les huit vraies tenues,
 // le squelette commun et les deux rigs civils, jamais un personnage générique.
import {createT01Person,t01Outfit} from './t01-personnage.js?v=hud-compact-1-pied-1';
/** Monte le Shaheen. Sans `hote` : page d'essai autonome. Avec `hote` (sortie-monde.js) : même vol dans le monde du refuge, avec son moteur, son terrain et son sas. */
export async function monterJeuShaheen(hote=null){
const p=hote?.params??new URLSearchParams(location.search),hero=p.get('character')==='lylu'?'lylu':'ghju',quality=normalizeMissionQuality(p.get('quality'))||'auto',suit0=t01Outfit(p.get('suit'));let suit=suit0;
const chasse=hote?hote.genre==='chasse':p.get('appareil')==='chasse',genre=chasse?'chasse':'shaheen';
const safeBoot=p.get('shaheenSafe')==='1',launch=hote?null:window.__SHAHEEN_LAUNCH,hangarTrip=hote?null:readHangarTrip(sessionStorage,p,hero,genre);let hangarLeaving=false,hangarWorld=null,montagne=null;const hangarMode=hangarTrip?.segment==='hangar'&&p.get('terrain')==='hangar',lock=hangarTrip?createHangarInterlock(genre,{interior:!!hangarMode,entry:hangarMode?(hangarTrip.direction==='in'?'return':'park'):'outbound'}):null;const hangarReveal=hangarLoading(hangarTrip?.motion?hangarTrip:null,document.getElementById('load'));
const $=id=>hote?hote.element(id):document.getElementById(id),keys=new Set(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angle=n=>Math.atan2(Math.sin(n),Math.cos(n)),scene=hote?hote.groupe:new T.Scene(),v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
let haut=()=>0;const raw=hote?hote.terrain:hangarMode?createHangarTerrain(genre,lock):lock?valleeAvecSas(valleyTerrain,lock,(x,z)=>valleySurface(x,z,valleyTerrain.solTerrain),()=>haut()):valleyTerrain;const {solTerrain,solRoulant,impactSol,impactVolume}=raw;const bloque=raw.bloque;const terrain={solTerrain,solRoulant,bloque,surface:raw.surface||((x,z)=>valleySurface(x,z,solTerrain)),vaste:raw.vaste||(()=>!hangarMode&&!!massif())};const m=hangarTrip?.motion,start=hote?raw.DEPART:hangarMode?m?{x:m.x,z:m.z,yaw:m.yaw}:PARK[genre]:m?{x:m.x,z:m.z,yaw:m.yaw}:SHAHEEN_START,controller=creerShaheenArcade(terrain,chasse?{...start,chasse}:start),e=controller.e;haut=()=>e.y;resetMotorPanel(e);
const placeC=hote?raw.DEPART:hangarMode?PARK.chasse:null;
async function monterAppareil(){
 if(!chasse)return monterShaheen(T,scene);
 const {monterChasseur}=await import('./shaheen-c-vol.js?v=2-b03-fix1');
 const avion=await monterChasseur(T,scene,hote?.chasseur,raw,placeC,hangarMode);
 avion.ajouterObstacles(terrain);
 return avion;
}
const partner=hero==='ghju'?'gaby':'cara';
const retour=()=>hangarTrip?hangarReturnURL(hangarTrip):shaheenRefugeReturnURL({characterId:hero,suit,quality,renderer:p.get('renderer')});
let rendu,renderer,camera,craft,person,hud,pause,profile,fluide,feel,active=false,paused=false,view=readPreferredView(),temps=0,lastNotice='',noticeAge=0,lookPitch=0,dx=0,dy=0,pointer=null;
const orbit=createTouchOrbit({swipe:true});let jumpPressed=false,crouchPressed=false;const motorAudioQueue=[];
const sun=new T.DirectionalLight(0xffa884,2.1),sky=new T.HemisphereLight(0xa890c8,0x40303a,1.1),sunDir=v(-.43,.2,.88).normalize();
const etape=(q,s)=>{$('load-bar').style.width=Math.round(q*100)+'%';writeText($('load-text'),s);launch?.stage(s);};
const souffle=()=>new Promise(resolve=>setTimeout(resolve,0));
function verifierContexte(){if(launch?.failed||renderer?.isWebGLRenderer&&renderer.getContext().isContextLost())throw Error('Contexte WebGL perdu pendant le démarrage.');}
const cabine3D=chasse?{draw(){},release(){},reset(){},diagnostic:()=>craft?.combat()}:createCabinSlot(T, readBlenderAsset,()=>document.getElementById('shaheen-cockpit'),()=>hud?.racine?.querySelector('[data-h=cadran]'));
function dire(s){if(hote&&!active)return;lastNotice=s;noticeAge=temps+3.1;writeText($('shaheen-dit'),s);$('shaheen-dit').hidden=!s;}
const hangarReady=()=>e.mode==='pied'&&e.pied.grounded!==false&&!e.transition&&!e.assistance&&(hote?hote.rentrer(e.pied,e):!!hangarMode&&parked(genre,e)&&Math.hypot(e.pied.x-e.x,e.pied.z-e.z)>(chasse?5.4:9.6));
function hangarPilot(){if(!hangarTrip)return;const m=hangarTrip.motion;if(m){e.mode='pilote';if(chasse)e.cibles.cabine=e.ouvrants.cabine=0;Object.assign(e.cabine,{x:0,z:-.04,y:SHAHEEN_FLOOR,yaw:0,vx:0,vz:0});Object.assign(e,{phase:m.phase,vx:m.vx,vz:m.vz,vy:m.vy,y:e.sol+Math.max(0,m.altitude||0)});resetMotorPanel(e,true);e.message='Franchissement du sas · garde les commandes.';}else if(hangarMode&&hangarTrip.player){const a=hangarTrip.player;Object.assign(e.pied,{x:a.x,z:a.z,y:terrain.solRoulant(a.x,a.z),yaw:a.yaw,vx:0,vz:0});}}
function rentrerHangar(){if(hangarLeaving)return;if(!hangarReady()){if(paused)pause.hide();dire(hangarMode?'Pose le Shaheen à sa place, descends et éloigne-toi.':'Rejoins la porte extérieure et franchis-la.');return;}finishHangarTrip(sessionStorage,hangarTrip,{gaby:!!e.spheres.gaby,cara:!!e.spheres.cara},{x:e.pied.x,z:e.pied.z,y:e.pied.y,yaw:e.pied.yaw});hangarLeaving=true;reset();feel?.pause();$('voile').classList.add('noir');setTimeout(()=>location.assign(retour()),450);}
function crossing(before){if(!hangarTrip||e.mode!=='pilote'||hangarLeaving||!lock.crossing(before,e))return;const target=hangarMode?'vallee':'hangar',motion=mapTransfer(genre,e,target),t=crossVehicleScene(sessionStorage,hangarTrip,target,motion,{gaby:!!e.spheres.gaby,cara:!!e.spheres.cara});if(!t)return;hangarLeaving=true;reset();feel?.pause();$('voile').classList.add('noir');setTimeout(()=>location.assign(t.url),420);}
function action(k){
 if(!active||hangarLeaving)return;
 if(k==='pause'){if(paused)pause.hide();else pause.show();return;}
 if(paused)return;
 if(k==='vue'){view=view==='fps'?'third':'fps';savePreferredView(view);return;}
 if(k==='jump'&&e.mode==='pied'){jumpPressed=true;return;}
 if(k==='crouch'&&e.mode==='pied'){crouchPressed=true;return;}
 if(k==='moteurs'&&e.mode==='pilote'){hud.toggleEngines();return;}
 if(/^motor-[0-3]$/.test(k)){const i=Number(k.slice(-1));if(toggleMotor(e,i)){if(e.moteurs[i]){if(feel)feel.ignite(i,view,camera);else motorAudioQueue.push({i,at:temps});}dire('Moteurs · '+motorCount(e)+'/4 allumés');}return;}
 if(chasse&&k==='cible'){craft.changer();return;}
 if(chasse&&k==='lancer'&&e.mode==='pilote'){
  if(motorCount(e)<4){dire('Allume les quatre moteurs.');return;}
  engager(e,placeC);lookPitch=0;return;
 }
 if(chasse&&k==='ouvrants')return;
 if(k==='ouvrants'){hud.toggle();return;}
 if(k==='interact'||k==='sortir'){hud.reset();controller.action(k==='sortir'?'sortir':e.mode==='soute'?'pilote':null);hud.hideDrawer();return;}
 if(k==='gaby'||k==='cara'){controller.sph(k);return;}
 if(Object.hasOwn(e.ouvrants,k)){controller.ouvrir(k);return;}
}
function releaseLook(){orbit.reset();pointer=null;dx=dy=0;}
function reset(){craft?.reset?.();cabine3D.reset();keys.clear();releaseLook();jumpPressed=crouchPressed=false;motorAudioQueue.length=0;hud?.reset();}
function flushMotorAudio(){while(motorAudioQueue.length&&(feel||temps-motorAudioQueue[0].at>1.25)){const a=motorAudioQueue.shift();if(feel&&temps-a.at<=1.25)feel.ignite(a.i,view,camera);}}
function readInput(c,g,dt){
 const yaw=(c.lookX||0)*dt+dx*TOUCH_LOOK_YAW+orbit.step(dt)*TOUCH_LOOK_HOLD;
 const pitch=(c.lookY||0)*dt+dy*TOUCH_LOOK_PITCH;
 const keyTurn=(keys.has('KeyN')?.9:0)-(keys.has('KeyM')?.9:0);
 const turn=clamp(-yaw/Math.max(.016,dt)+keyTurn,-1,1);
 lookPitch=clamp(lookPitch-pitch,-.65,.65);dx=dy=0;
 const inp={x:clamp((c.moveX||0)+hud.st.x,-1,1),z:clamp(-(c.moveZ||0)+hud.st.z,-1,1),turn,lookYaw:-yaw+keyTurn*dt*1.6,
  climb:clamp(Number(!!c.jump||keys.has('PageUp'))+hud.st.up-Number(!!g?.buttons?.[1]?.pressed||keys.has('ControlLeft')||keys.has('PageDown'))-hud.st.down,-1,1),
  sprint:!!c.sprint,jump:jumpPressed||!!c.jumpPressed,crouchToggle:crouchPressed||!!c.crouchToggle,gamepadMoving:!!c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:!!(hud.st.x||hud.st.z),ground:solRoulant};
 jumpPressed=crouchPressed=false;
 if(e.mode==='pilote'&&e.phase==='sol'&&inp.climb>0&&motorCount(e)<4){inp.climb=0;if(lastNotice!=='Allume les quatre moteurs.'||temps>noticeAge)dire('Allume les quatre moteurs.');}
 if(chasse){inp.fire=keys.has('KeyF')||keys.has('KeyX')||c.fire;return guiderChasse(e,inp,dt);}
 return inp;
}
function cameraGround(from,to){const l=from.distanceTo(to);if(l<.1)return;const a=impactSol(from,to),b=impactVolume(from,to),k=Math.min(a??1,b??1);if(k<1)to.lerpVectors(from,to,Math.max(chasse?0:.14,k-.25/l));to.y=Math.max(solTerrain(to.x,to.z)+.28,to.y);}
function placerCamera(){
 const portrait=innerHeight>innerWidth;
 const frame=craft.frame;
 if(e.mode==='pilote'){
  if(chasse)craft.camera(camera,e,view,lookPitch,cameraGround,hote?hote.abrite(e):hangarMode);
  else if(view==='fps'){
   // Poste pilote : affichage optique vivant du monde, encadré par le véritable
   // cockpit rendu dans Blender. La coque originale n'a pas de verrière.
   // Dehors, l'optique est solidaire de l'appareil : l'horizon penche dans les virages.
   const o=craft.visual;o.updateWorldMatrix(true,false);const from=o.localToWorld(v(0,1.95,-6.84)),towards=o.localToWorld(v(0,1.95+lookPitch*10,-22));
   camera.up.set(0,1,0).transformDirection(o.matrixWorld);camera.position.copy(from);camera.lookAt(towards);camera.up.set(0,1,0);camera.fov=(portrait?82:72)+8*(e.allure||0);
  }else{
   const r=craft.visual.rotation,m=e.allure||0,plat=(x,y,z)=>v(e.x+Math.cos(e.yaw)*x+Math.sin(e.yaw)*z,e.y+y,e.z-Math.sin(e.yaw)*x+Math.cos(e.yaw)*z),focus=plat(0,1.30,0),dist=(portrait?16:13)+2.2*m;   // il s'écarte dans le virage et la vue penche un peu avec lui
   const dest=plat(r.z*m*5,5.9-1.1*m+lookPitch*3.0,dist);if(hote?hote.abrite(e):hangarMode)dest.y=Math.min(dest.y,4.55);cameraGround(focus,dest);camera.position.copy(dest);camera.lookAt(focus);camera.rotateZ(r.z*m*.16);camera.fov=(portrait?63:68)+15*m;
  }
 }else if(e.mode==='soute'){
  const q=e.cabine,d=view==='fps'?0:.80,from=v(q.x+Math.sin(q.yaw)*d,view==='fps'?2.07:2.08,q.z+Math.cos(q.yaw)*d),to=v(q.x-Math.sin(q.yaw)*1.6,1.96+lookPitch*.36,q.z-Math.cos(q.yaw)*1.6);
  // Courte focale intérieure : pas de caméra à travers le plafond ni les sièges.
  from.x=clamp(from.x,-.32,.32);from.z=clamp(from.z,.75,6.08);camera.position.copy(frame.localToWorld(from));camera.lookAt(frame.localToWorld(to));camera.fov=portrait?76:65;
 }else{
  let q,yaw;
  if(e.mode==='transition'&&e.transition?.pose){const x=e.transition.pose;q=frame.localToWorld(v(x.x,x.y,x.z));yaw=e.yaw+x.yaw;}else{q=v(e.pied.x,e.pied.y,e.pied.z);yaw=e.pied.yaw;}
  const crouched=e.mode==='pied'&&e.pied.crouched,focus=q.clone().add(v(0,crouched?.73:1.1,0)),dir=v(-Math.sin(yaw)*Math.cos(lookPitch),Math.sin(lookPitch),-Math.cos(yaw)*Math.cos(lookPitch));
  if(view==='fps'&&e.mode==='pied'){camera.position.copy(q).add(v(0,crouched?.98:1.56,0));camera.lookAt(camera.position.clone().add(dir));camera.fov=portrait?78:70;}
  else{const dst=focus.clone().add(v(Math.sin(yaw)*3.3+Math.cos(yaw)*.52,.62-Math.sin(lookPitch)*2.1,Math.cos(yaw)*3.3-Math.sin(yaw)*.52));{const coque=q=>{const l=frame.worldToLocal(q.clone());if(chasse)return Math.abs(l.x)<2.33&&Math.abs(l.z)<4.2&&l.y<2.35?l:null;return Math.abs(l.x)<4.9&&l.z>-7.2&&l.z<6.95&&l.y<3.5?l:null;};let k=1;   // près de l'appareil, la vue se rapproche pour ne pas entrer dans la coque
    while(k>.36&&coque(dst))dst.lerpVectors(focus,dst,(k-.05)/k),k-=.05;const l=coque(dst);if(l)dst.y+=3.5-l.y;else if(k<1)dst.y+=.45*(1-k);}
   cameraGround(focus,dst);camera.position.copy(dst);camera.lookAt(focus.clone().add(dir.multiplyScalar(.5)));camera.fov=66;}
 }
 if(chasse&&view==='fps'&&e.mode==='pilote')camera.near=.028;else if(massif())camera.near=e.mode==='pilote'&&view!=='fps'&&!(hote?hote.abrite(e):hangarMode)?.35:.06;
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}
function ambiance(){const q=e.mode==='pied'?e.pied:e;sun.target.position.set(q.x,q.y,q.z);sun.position.copy(sun.target.position).addScaledVector(sunDir,55);sun.target.updateMatrixWorld();if(!hote&&!hangarMode)rendu.zones.get('antre').group.visible=q.z<35;}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
function ecouter(canvas){
 // Échap appartient au menu pause commun : l'écouter ici aussi le refermait aussitôt.
 addEventListener('keydown',ev=>{if(hote&&!active)return;
  if(active&&!paused&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(ev.code))ev.preventDefault();
  if(ev.ctrlKey&&ev.code!=='ControlLeft'||ev.metaKey||ev.code==='Escape')return;keys.add(ev.code);if(ev.repeat||paused||hote?.pied.actif)return;
  const k={KeyF:chasse&&e.mode==='pilote'?null:'interact',KeyE:'interact',KeyV:'vue',KeyR:chasse?'cible':'rampe',KeyL:chasse?'lancer':null,KeyB:'cabine',KeyG:'gaby',KeyH:'cara',KeyO:'ouvrants',KeyI:e.mode==='pilote'?'moteurs':null,Digit1:'motor-0',Digit2:'motor-1',Digit3:'motor-2',Digit4:'motor-3',KeyC:'crouch',Space:e.mode==='pied'?'jump':null,KeyJ:e.mode==='pied'?'jump':null}[ev.code];if(k)action(k);
 },true);addEventListener('keyup',ev=>keys.delete(ev.code));addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();if(active&&!paused)pause.show();}});
 canvas.addEventListener('pointerdown',ev=>{
  if(chasse&&active&&!paused&&e.mode==='pilote'){
   if(craft.tap(camera,ev,view==='fps'))return;
   if(ev.pointerType==='mouse'&&ev.button===0)canvas.setPointerCapture(ev.pointerId);
  }
  if(paused||!active||hote?.pied.actif||pointer!==null||ev.clientX<innerWidth*.5||ev.pointerType==='mouse'&&ev.button!==0)return;dx=dy=0;pointer={id:ev.pointerId,x:ev.clientX,y:ev.clientY,touch:ev.pointerType!=='mouse'};if(pointer.touch)orbit.start(ev.pointerId,ev.clientX,ev.clientY,innerWidth);try{canvas.setPointerCapture(ev.pointerId);}catch{};});
 canvas.addEventListener('pointermove',ev=>{if(pointer?.id!==ev.pointerId)return;if(pointer.touch){const q=orbit.move(ev.pointerId,ev.clientX,ev.clientY);dx+=q.fineX;dy+=q.deltaY;}else{dx+=ev.clientX-pointer.x;dy+=ev.clientY-pointer.y;}pointer.x=ev.clientX;pointer.y=ev.clientY;});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,ev=>{craft?.relacher?.(ev.pointerId);if(pointer?.id===ev.pointerId){orbit.end(ev.pointerId);pointer=null;}});
 document.addEventListener('touchend',ev=>{if(!ev.touches.length)releaseLook();},{passive:true,capture:true});document.addEventListener('touchcancel',ev=>{if(!ev.touches.length)releaseLook();},{passive:true,capture:true});
 for(const n of ['orientationchange','pagehide'])addEventListener(n,reset);
 canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
}
/** Dans le monde du refuge : décor, moteur et boucle appartiennent à l'hôte ; ici l'appareil, la personne à bord, le tableau de bord et la pause. */
async function bootHote(){
 const pied=hote.pied;let siege=0;
 renderer=hote.renderer;profile=hote.profile;const compact=hote.compact;hote.altitude(()=>e.mode==='pied'?e.pied.y:e.y);
 camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.06,6000);camera.rotation.order='YXZ';addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();});
 craft=await monterAppareil();await hote.souffle();
 const habiller=async tenue=>{const n=t01Outfit(tenue);if(person&&n===suit)return;const c=await createT01Person(scene,{hero,stage:n,mobile:hote.mobile}),ancien=person;suit=n;person=c;craft.personne(c);if(ancien){ancien.root.removeFromParent();ancien.dispose?.();}};
 await habiller(suit0);await hote.souffle();
 hud=monterHudShaheen({hero,action,chasse});craft.bind?.(hud.racine,action);hud.racine.hidden=true;
 pause=createPauseMenu({title:'SHAHEEN — vallée',canOpen:()=>active,view:{getView:()=>view,onSelect:n=>{view=n;savePreferredView(n);pied.choisirVue(n);},canChange:()=>true},onPause(){paused=true;reset();feel?.pause();pied.suspendre(true);},onResume(){paused=false;feel?.resume();pied.suspendre(false);},onHome:()=>{paused=false;pied.suspendre(false);hote.sortir();},onVR:()=>{throw Error('Shaheen disponible sur écran.');}});
 pause.dialog.querySelector('[data-pause-action="home"]').textContent='Revenir au refuge';
 pause.setVisible(false);hote.adopterInterface(hud.racine,pause,document.getElementById('shaheen-cockpit'));ecouter(hote.canvas);
 for(const name of ['pointerdown','touchstart','keydown'])addEventListener(name,()=>{if(active)feel?.unlock();},{capture:true,passive:true});
 const pad=createPinkWarsInput(),caches=[],materiaux=[];let prevPause=false,inp={};craft.poser(e,.01,{},view);
 scene.traverse(o=>{if(o.isMesh)for(const m of [o.material].flat())if(m.isMeshStandardMaterial&&!materiaux.includes(m))materiaux.push(m);});
 /** À pied, Gaby ou Cara quitte son logement et accompagne ; elle le reprend quand on remonte à bord. */
 function descendre(){siege=e.spheres[partner];if(siege)e.spheres[partner]=0;pied.descendre({x:e.pied.x,z:e.pied.z,y:e.pied.y},e.pied.yaw);}
 function monter(){if(!pied.actif)return;view=pied.vue;pied.monter();if(siege)e.spheres[partner]=1;siege=0;lookPitch=0;reset();}
 const guide=(h,s)=>{controller.avancer(h,{...s,externe:true});const q=e.pied;return e.assistance||e.mode!=='pied'?{x:q.x,z:q.z,y:q.y,yaw:q.yaw}:null;};
 return {
  genre,cockpitDiagnostic:cabine3D.diagnostic,apresRendu(dt){return cabine3D.draw(renderer,dt,inp,e,view);},libererCockpit:cabine3D.release,camera:()=>pied.actif?pied.camera:camera,materiaux:()=>materiaux,habiller,
  montrerTout(oui){if(oui){const f=o=>{if(o===person?.root)return;if(!o.visible){caches.push(o);o.visible=true;}for(const q of o.children)f(q);};f(craft.root);}else{for(const o of caches)o.visible=false;caches.length=0;}},
  entrer({joueur,spheres,equipement}){
   reset();craft.rearmer?.();paused=false;view=readPreferredView();controller.reinit();resetMotorPanel(e);Object.assign(e.spheres,{gaby:spheres?.gaby?1:0,cara:spheres?.cara?1:0});
   Object.assign(e.pied,{x:joueur.x,z:joueur.z,y:terrain.solRoulant(joueur.x,joueur.z),yaw:joueur.yaw,vx:0,vz:0});lookPitch=0;active=true;hud.racine.hidden=false;hud.maj(e,view);pause.setVisible(true);
   e.pied.externe=true;pied.lier({kind:genre,terrain:raw,libre:(x,z)=>librePieton(e,{x,z},terrain),engin:()=>e,abrite:()=>hote.abrite(e.pied),personne:()=>person,escorte:()=>true,pause:()=>action('pause')});pied.partir(equipement);descendre();
   if(!chasse)e.ouvrants.rampe=e.cibles.rampe=1;controller.action();if(chasse)monter();
   if(!feel)void import('./shaheen-feel.js?v=5-allumage-moteurs-b03').then(({createShaheenFeel})=>{feel??=createShaheenFeel(T,{scene,craft,ground:solTerrain,renderer,compact,enabled:true});feel.reset(e);if(!active||paused)feel.pause();else feel.unlock();}).catch(err=>console.warn('SHAHEEN / effets optionnels ignorés',err));else{feel.reset(e);feel.resume();}
  },
  sortir(){cabine3D.release();if(pause.isOpen)pause.hide();monter();active=false;paused=false;reset();feel?.pause();hud.racine.hidden=true;pause.setVisible(false);$('shaheen-dit').hidden=true;const c=document.getElementById('shaheen-cockpit');if(c)c.hidden=true;return {spheres:{gaby:!!e.spheres.gaby,cara:!!e.spheres.cara},joueur:{x:e.pied.x,z:e.pied.z,yaw:e.pied.yaw},aPied:e.mode==='pied'};},
  image(dt){
   const gps=navigator.getGamepads?.()||[],c=pad.read(dt,keys,gps,{focused:!document.hidden});if(c.pause&&!prevPause)action('pause');prevPause=!!c.pause;if(paused||document.hidden)return false;
   temps+=dt;const before={...e};hote.porte.step(dt,e,e.mode==='pied'?e.pied:null);if(hangarReady()){hote.sortir();return false;}
   if(e.mode==='pied'){   // le jeu habituel : HUD, course, saut, couvert, armes (sortie-pied.js)
    if(!pied.actif)descendre();
    const pres=controller.proche(),q=e.pied,veut=pied.image(dt,c,{contexte:pres&&!e.assistance&&q.grounded!==false?'Monter à bord':'',lieuNom:hote.abrite(q)?'HANGAR AEGIS':(lieuMassif(q.x,q.z)||'VALLÉE AEGIS').toUpperCase(),guide});
    if(e.mode==='pied'&&!e.assistance){const s=pied.etat();Object.assign(q,{x:s.x,z:s.z,y:s.y,yaw:s.yaw,vx:s.vx,vz:s.vz,grounded:s.grounded,crouched:s.crouched});if(veut&&!pied.game.player.mantle)controller.action();}
    if(e.mode!=='pied')monter();inp={};
   }else{
    if(c.interact&&(!chasse||!keys.has('KeyF')))action('interact');if(c.companion)action(partner);if(c.next&&(!chasse||!keys.has('KeyE')))action('vue');
    const g=[...gps].find(q=>q?.connected);inp=readInput(c,g,dt);controller.avancer(dt,inp);if(e.mode==='pied')descendre();
   }
   if(e.mode==='pied'&&e.phase==='sol'&&motorCount(e)>0)resetMotorPanel(e);e.proche=e.mode!=='pied'||controller.proche();if(hote.limiter(before,e,terrain))dire('Trop haut pour la porte · descends sous le linteau.');feel?.before(e,dt);craft.poser(e,dt,inp,view);if(!pied.actif)placerCamera();craft.update?.(e,dt,inp,view,camera,lookPitch);feel?.after(e,view,pied.actif?pied.camera:camera,dt,inp);flushMotorAudio();if(!pied.actif)hud.maj(e,view,hote.abrite(e.mode==='pied'?e.pied:e)?'Hangar AEGIS':lieuMassif(e.mode==='pied'?e.pied.x:e.x,e.mode==='pied'?e.pied.z:e.z)||'Vallée AEGIS · vol libre');
   if(massif()&&e.mode==='pilote'&&!dansCarte(e.x,e.z,MARGE+6)&&temps>noticeAge)dire('Limite du massif · fais demi-tour.');
   if(e.message&&e.message!==lastNotice)dire(e.message);if(temps>noticeAge)$('shaheen-dit').hidden=true;return true;
  },
  sujet:()=>{const q=e.mode==='pied'?e.pied:e;return {x:q.x,y:q.y,z:q.z};},etat:()=>({...(chasse?{combat:craft.combat(),guidage:!!e.guideC}:{}),mode:e.mode,phase:e.phase,view,x:e.x,y:e.y,z:e.z,yaw:e.yaw,pied:{x:e.pied.x,z:e.pied.z},transition:!!e.transition,message:e.message,paused}),controller,action,
 };
}
let renderInterrupted=false;
function interruptShaheen(error){
 if(renderInterrupted||hangarLeaving)return;renderInterrupted=true;active=false;paused=true;
 reset();feel?.pause();if(hud?.racine)hud.racine.hidden=true;launch?.fail(error);console.error(error);
 const safe=new URL(location.href);safe.searchParams.set('shaheenSafe','1');safe.searchParams.set('renderer','webgl');
 showMissionInterruption({mission:chasse?'shaheen-c':'shaheen',characterId:hero,error,checkpoint:false,description:'L’essai du Shaheen a été interrompu par le rendu. Aucun résultat n’est enregistré.',onReload:()=>location.reload(),onSafeReload:()=>location.replace(safe.href),onHome:()=>location.assign(retour()),homeLabel:'Retour à la planque'});
}
async function boot(){
 if(hote)return bootHote();
 document.documentElement.dataset.universe=hero==='lylu'?'blue':'pink';$('load-secours').href=retour();
 profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},safeBoot?'low':quality,true),preferWebGL:true};
 const mobile=!!(profile.phone||profile.tablet),compact=safeBoot||mobile||['low','performance'].includes(profile.artQuality)||profile.economy===true;
 etape(.07,'Initialisation du rendu WebGL…');
 fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});renderer=fluide.renderer;verifierContexte();const renderCanvas=fluide.canvas||$('world');renderCanvas.addEventListener('webglcontextlost',event=>{event.preventDefault();interruptShaheen(Error('Contexte WebGL perdu'));});renderer.onDeviceLost=()=>interruptShaheen(Error('Périphérique graphique perdu'));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 // Keep the locomotive scope smaller than the road test: precomputed source AO,
 // only one sun and a sky light. No dynamic rotor or spotlight shadows on phone.
 renderer.shadowMap.enabled=!compact;renderer.shadowMap.type=T.PCFShadowMap;
 camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.06,6000);camera.rotation.order='YXZ';scene.add(camera,sun,sun.target,sky);scene.background=new T.Color(0x2b2438);scene.fog=new T.FogExp2(0x57455f,.0009);
 const rel=new T.Group();scene.add(rel);
 if(hangarMode){etape(.12,'Hangar AEGIS…');hangarWorld=await makeHangarWorld(T,scene,genre,lock,{low:compact});{const vue=hangarWorld.prepareOutside().then(ok=>{if(ok)lock.autoriser();});if(hangarTrip.direction==='in')await vue;}verifierContexte();etape(.53,'Shaheen · appareil et accès…');craft=await monterAppareil();verifierContexte();}
 else{
rendu=createM18Rendu(T,rel,{compact,dossier:'vallee',renderer,economie:safeBoot,niveaux:compact,geometryFiles:{vallee:'vallee-coeur.bin.gz?v=1'}});rendu.reste.setRGB(.44,.40,.50);
 // Sur téléphone, ne pas décompresser tous les gros maillages simultanément.
 // Le décor, le modèle et la tenue sélectionnée restent tous les mêmes.
 etape(.12,'Vallée AEGIS · terrain et matières…');
 const reliefURL=new URL('./assets/vallee/vallee-coeur.glb.gz?v=1',import.meta.url);
 let _relief;const paysage=async()=>{await chargerMontagne();const d=await import('./montagne-decor.js?v=2');montagne=await d.creerDecorMontagne(T,scene,{renderer,compact,rendu});paysage.mat=d.matifier;};
 if(compact){
  await rendu.zone('vallee');verifierContexte();await souffle();
  etape(.25,'Vallée AEGIS · relief et ciel…');
  _relief=await readBlenderAsset(reliefURL);await paysage();verifierContexte();await souffle();
  etape(.40,'Vallée AEGIS · accès au refuge…');await rendu.zone('antre');verifierContexte();await souffle();
  etape(.53,'SHAHEEN · appareil et accès…');craft=await monterAppareil();
 }else{
  [,,,_relief,craft]=await Promise.all([rendu.zone('vallee'),rendu.zone('antre'),paysage(),readBlenderAsset(reliefURL),monterAppareil()]);
 }
 verifierContexte();await compressValleyMaps(T,_relief.root,renderer,'relief');verifierContexte();scene.add(_relief.root);paysage.mat(_relief.root);_relief.root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 const zone=rendu.zones.get('vallee');scene.environment=zone.env;scene.environmentIntensity=zone.KE;
await makeExteriorGate(scene,lock,{T,renderer});
 }
 etape(.67,'Personnage · '+hero.toUpperCase()+' · '+(suit==='civil'?'tenue civile':'tenue '+suit)+'…');person=await createT01Person(scene,{hero,stage:suit,mobile});verifierContexte();craft.personne(person);
 if(p.get('gaby')==='0')e.spheres.gaby=0;if(p.get('cara')==='0')e.spheres.cara=0;
 hud=monterHudShaheen({hero,action,chasse});craft.bind?.(hud.racine,action);hud.racine.hidden=true;hangarPilot();lock?.step(0,e);
 pause=createPauseMenu({title:'SHAHEEN — essai vallée',canOpen:()=>active,view:{getView:()=>view,onSelect:n=>{view=n;savePreferredView(n);},canChange:()=>true},onPause(){paused=true;reset();feel?.pause();},onResume(){paused=false;feel?.resume();},onHome:()=>{if(hangarTrip){rentrerHangar();return;}reset();feel?.pause();location.href=retour();},onVR:()=>{throw Error('Essai Shaheen disponible sur écran.');}});
 {const b=document.querySelector('dialog.fracture-pause [data-pause-action="home"]');if(b){b.textContent=hangarTrip?(hangarMode?'Revenir à la planque (à pied)':'Rentrer par la porte du hangar'):'Retour à la planque';const d=document.createElement('button');d.type='button';d.textContent='Replacer au départ';d.onclick=()=>{controller.reinit();resetMotorPanel(e);hangarPilot();feel?.reset(e);pause.hide();};b.before(d);}}
 resize();addEventListener('resize',resize);ecouter(fluide.canvas||$('world'));
 for(const name of ['pointerdown','touchstart','keydown'])addEventListener(name,()=>feel?.unlock(),{capture:true,passive:true});addEventListener('pagehide',ev=>{if(ev.persisted){feel?.pause();cabine3D.reset();}else{feel?.dispose();cabine3D.release();}});
 const pad=createPinkWarsInput();let prevPause=false;
 etape(.86,'Préparation du premier affichage…');await souffle();verifierContexte();
 craft.poser(e,.01,{},view);placerCamera();ambiance();
 // WebGL : le premier dessin compile ce qui est visible. Ne pas bloquer la
 // présentation iPhone sur le préchauffage exhaustif ni compileAsync, dont
 // le polling peut ne jamais finir si le contexte a été perdu.
 if(!hangarMode){if(!compact){await rendu.prechauffer({renderer,scene,camera});verifierContexte();}}
 renderer.render(scene,camera);verifierContexte();
 active=true;hud.racine.hidden=false;hud.maj(e,view);pause.setVisible(true);$('load').hidden=true;document.body.classList.add('en-jeu');dire(e.message);launch?.ready();hangarReveal?.();if(hangarMode&&!hangarTrip.motion)controller.action();
 // Les effets décoratifs et les sept téléchargements audio ne conditionnent
 // plus le lancement. En mode sûr, ils ne sont pas démarrés.
 if(!safeBoot)setTimeout(async()=>{try{const {createShaheenFeel}=await import('./shaheen-feel.js?v=5-allumage-moteurs-b03');if(!active)return;feel=createShaheenFeel(T,{scene,craft,ground:solTerrain,renderer,compact,enabled:p.get('effects')!=='0'});feel.reset(e);if(paused||document.hidden)feel.pause();}catch(err){console.warn('SHAHEEN / effets optionnels ignorés',err);}},0);
 if(p.has('debug'))window.__SHAHEEN={cockpitDiagnostic:cabine3D.diagnostic,hangar:()=>({trip:!!hangarTrip,local:!!hangarMode,near:hangarReady(),lock:lock?.snapshot(),return:retour()}),controller,craft,scene,hud,renderer,camera,snapshot:()=>({hero,suit,mode:e.mode,phase:e.phase,x:e.x,y:e.y,z:e.z,altitude:e.y-e.sol,yaw:e.yaw,speed:Math.hypot(e.vx,e.vz),pied:{...e.pied},cabine:{...e.cabine},transition:e.transition?{kind:e.transition.kind,progress:e.transition.progress}:null,ouvrants:{...e.ouvrants},moteurs:[...e.moteurs],assistance:e.assistance,notice:e.message,spheres:{...e.spheres},view,cameraVisual:e.mode==='pilote'?(view==='fps'?'cockpit-optique':'exterieur'):(view==='fps'?'fps':'third'),cockpit:!document.querySelector('#shaheen-cockpit')?.hidden,paused,feel:feel?.stats(),pose:craft.snapshot(),return:retour(),info:{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}})};requestAnimationFrame(frame);
 function frame(now){
  if(renderInterrupted)return;requestAnimationFrame(frame);const dt=Math.min(.09,Math.max(.001,fluide.tick(now)||1/60));temps+=dt;
  const gps=navigator.getGamepads?.()||[],c=pad.read(dt,keys,gps,{focused:!document.hidden});
  if(c.pause&&!prevPause)action('pause');prevPause=!!c.pause;if(paused||document.hidden||hangarLeaving)return;
  const before={...e};if(lock){lock.step(dt,e,e.mode==='pied'?e.pied:null);if(hangarReady()){rentrerHangar();return;}}
  if(c.interact&&(!chasse||!keys.has('KeyF')))action('interact');if(c.companion)action(partner);if(c.next&&(!chasse||!keys.has('KeyE')))action('vue');
  const g=[...gps].find(q=>q?.connected),inp=readInput(c,g,dt);
  try{controller.avancer(dt,inp);if(e.mode==='pied'&&e.phase==='sol'&&motorCount(e)>0)resetMotorPanel(e);e.proche=e.mode!=='pied'||controller.proche();if(hangarMode)limitHangarShaheen(before,e,terrain);crossing(before);feel?.before(e,dt);craft.poser(e,dt,inp,view);placerCamera();craft.update?.(e,dt,inp,view,camera,lookPitch);feel?.after(e,view,camera,dt,inp);flushMotorAudio();ambiance();montagne?.suivre(camera,dt);if(!hangarMode&&compact)rendu.eloigner(camera.position,{pres:20,loin:55});hud.maj(e,view);if(e.message&&e.message!==lastNotice)dire(e.message);if(temps>noticeAge)$('shaheen-dit').hidden=true;renderer.render(scene,camera);cabine3D.draw(renderer,dt,inp,e,view);}catch(err){interruptShaheen(err);}
 }
}
if(hote)return boot();
return boot().catch(interruptShaheen);
}
if(document.getElementById('load-secours'))void monterJeuShaheen();
