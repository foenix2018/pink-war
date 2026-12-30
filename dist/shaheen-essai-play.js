import {readHangarTrip,hangarReturnURL,finishHangarTrip,nearHangarPad,RETURN_RADIUS,mountHangarReturnButton,hangarLoading} from './aegis-hangar-passage.js?v=2';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createLevelFluidity,writeText} from './level-fluidity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createM18Rendu} from './m18-rendu.js?v=t01-vallee-libre-2';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createPinkWarsInput} from './level2-input.js?v=i2-right-3';
import {shaheenRefugeReturnURL} from './shaheen-refuge-station.js?v=1';
import {normalizeMissionQuality,appendMissionQuality} from './mission-quality.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import {solTerrain,solRoulant,bloque,impactSol,impactVolume} from './t01-vallee-terrain.js?v=2';
import {readBlenderAsset} from './goeland.js?v=1';
import {creerShaheenArcade,valleySurface,SHAHEEN_FLOOR,SHAHEEN_START} from './shaheen-arcade.js?v=2-access';
import {monterShaheen} from './shaheen-essai-model.js?v=3-feel';
import {monterHudShaheen} from './shaheen-essai-hud.js?v=3-tactile';
import {vehicleLook} from './vehicle-touch.js?v=1';
// Dépendance expresse du lot T01 Mixamo vérifié : les huit vraies tenues,
 // le squelette commun et les deux rigs civils, jamais un personnage générique.
import {createT01Person,t01Outfit} from './t01-personnage.js?v=2-mixamo';
const p=new URLSearchParams(location.search),hero=p.get('character')==='lylu'?'lylu':'ghju',quality=normalizeMissionQuality(p.get('quality'))||'auto',suit=t01Outfit(p.get('suit'));
const safeBoot=p.get('shaheenSafe')==='1',launch=window.__SHAHEEN_LAUNCH,hangarTrip=readHangarTrip(sessionStorage,p,hero,'shaheen');let hangarButton=null,hangarLeft=false,hangarLeaving=false;const hangarReveal=hangarLoading(hangarTrip,document.getElementById('load'));
const $=id=>document.getElementById(id),keys=new Set(),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),angle=n=>Math.atan2(Math.sin(n),Math.cos(n)),scene=new T.Scene(),v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const terrain={solTerrain,solRoulant,bloque,surface:(x,z)=>valleySurface(x,z,solTerrain)},controller=creerShaheenArcade(terrain),e=controller.e;
const partner=hero==='ghju'?'gaby':'cara';
const retour=()=>hangarTrip?hangarReturnURL(hangarTrip):shaheenRefugeReturnURL({characterId:hero,suit,quality,renderer:p.get('renderer')});
let rendu,renderer,camera,craft,person,hud,pause,profile,fluide,feel,active=false,paused=false,view=readPreferredView(),temps=0,lastNotice='',noticeAge=0,lookPitch=0,dx=0,dy=0,pointer=null;
const sun=new T.DirectionalLight(0xffa884,2.1),sky=new T.HemisphereLight(0xa890c8,0x40303a,1.1),sunDir=v(-.43,.2,.88).normalize();
const etape=(q,s)=>{$('load-bar').style.width=Math.round(q*100)+'%';writeText($('load-text'),s);launch?.stage(s);};
const souffle=()=>new Promise(resolve=>setTimeout(resolve,0));
function verifierContexte(){if(launch?.failed||renderer?.isWebGLRenderer&&renderer.getContext().isContextLost())throw Error('Contexte WebGL perdu pendant le démarrage.');}
function dire(s){lastNotice=s;noticeAge=temps+3.1;writeText($('shaheen-dit'),s);$('shaheen-dit').hidden=!s;}
const hangarReady=()=>!!hangarTrip&&nearHangarPad('shaheen',{x:e.x,z:e.z,mode:e.mode,phase:e.phase,speed:Math.hypot(e.vx,e.vz),altitude:e.y-e.sol},SHAHEEN_START);
function hangarPilot(){if(!hangarTrip)return;e.mode='pilote';Object.assign(e.cabine,{x:0,z:-.04,y:SHAHEEN_FLOOR,yaw:0,vx:0,vz:0});e.message='Sortie hangar · Shaheen prêt sur la zone extérieure.';}
function rentrerHangar(){if(hangarLeaving)return;if(!hangarReady()){if(paused)pause.hide();dire('Repose le Shaheen au point de départ du hangar et reste au poste pilote.');return;}finishHangarTrip(sessionStorage,hangarTrip,{gaby:!!e.spheres.gaby,cara:!!e.spheres.cara});hangarLeaving=true;reset();feel?.pause();$('voile').classList.add('noir');setTimeout(()=>location.assign(retour()),450);}
function action(k){
 if(!active||hangarLeaving)return;
 if(k==='pause'){if(paused)pause.hide();else pause.show();return;}
 if(paused)return;
 if(k==='vue'){view=view==='fps'?'third':'fps';savePreferredView(view);return;}
 if(k==='ouvrants'){hud.toggle();return;}
 if(k==='interact'||k==='sortir'){hud.reset();controller.action(k==='sortir'?'sortir':e.mode==='soute'?'pilote':null);hud.hideDrawer();return;}
 if(k==='gaby'||k==='cara'){controller.sph(k);return;}
 if(Object.hasOwn(e.ouvrants,k)){controller.ouvrir(k);return;}
}
function reset(){keys.clear();pointer=null;dx=dy=0;hud?.reset();}
function cameraGround(from,to){const l=from.distanceTo(to);if(l<.1)return;const a=impactSol(from,to),b=impactVolume(from,to),k=Math.min(a??1,b??1);if(k<1)to.lerpVectors(from,to,Math.max(.14,k-.25/l));to.y=Math.max(solTerrain(to.x,to.z)+.28,to.y);}
function placerCamera(){
 const portrait=innerHeight>innerWidth;
 const frame=craft.frame;
 if(e.mode==='pilote'){
  if(view==='fps'){
   // Poste pilote : affichage optique vivant du monde, encadré par le véritable
   // cockpit rendu dans Blender. La coque originale n'a pas de verrière.
   const from=frame.localToWorld(v(0,1.95,-6.84)),towards=frame.localToWorld(v(0,1.95+lookPitch*10,-22));
   camera.position.copy(from);camera.lookAt(towards);camera.fov=portrait?82:72;
  }else{
   const focus=frame.localToWorld(v(0,1.30,0)),dist=portrait?16:13;
   const dest=frame.localToWorld(v(0,5.9+lookPitch*3.0,dist));cameraGround(focus,dest);camera.position.copy(dest);camera.lookAt(focus);camera.fov=portrait?63:68;
  }
 }else if(e.mode==='soute'){
  const q=e.cabine,d=view==='fps'?0:.80,from=v(q.x+Math.sin(q.yaw)*d,view==='fps'?2.07:2.08,q.z+Math.cos(q.yaw)*d),to=v(q.x-Math.sin(q.yaw)*1.6,1.96+lookPitch*.36,q.z-Math.cos(q.yaw)*1.6);
  // Courte focale intérieure : pas de caméra à travers le plafond ni les sièges.
  from.x=clamp(from.x,-.32,.32);from.z=clamp(from.z,.75,6.08);camera.position.copy(frame.localToWorld(from));camera.lookAt(frame.localToWorld(to));camera.fov=portrait?76:65;
 }else{
  let q,yaw;
  if(e.mode==='transition'&&e.transition?.pose){const x=e.transition.pose;q=frame.localToWorld(v(x.x,x.y,x.z));yaw=e.yaw+x.yaw;}else{q=v(e.pied.x,e.pied.y,e.pied.z);yaw=e.pied.yaw;}
  const focus=q.clone().add(v(0,1.1,0)),dir=v(-Math.sin(yaw),lookPitch,-Math.cos(yaw));
  if(view==='fps'&&e.mode==='pied'){camera.position.copy(q).add(v(0,1.56,0));camera.lookAt(camera.position.clone().add(dir));camera.fov=portrait?78:70;}
  else{const dst=focus.clone().add(v(Math.sin(yaw)*4.7,1.35,Math.cos(yaw)*4.7));cameraGround(focus,dst);camera.position.copy(dst);camera.lookAt(focus.clone().add(dir.multiplyScalar(.5)));camera.fov=66;}
 }
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
}
function ambiance(){const q=e.mode==='pied'?e.pied:e;sun.target.position.set(q.x,q.y,q.z);sun.position.copy(sun.target.position).addScaledVector(sunDir,55);sun.target.updateMatrixWorld();rendu.zones.get('antre').group.visible=q.z<35;}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
function ecouter(canvas){
 addEventListener('keydown',ev=>{
  if(active&&!paused&&['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(ev.code))ev.preventDefault();
  if(ev.ctrlKey&&ev.code!=='ControlLeft'||ev.metaKey)return;keys.add(ev.code);if(ev.repeat||paused&&ev.code!=='Escape')return;
  const k={Escape:'pause',KeyF:'interact',KeyE:'interact',KeyV:'vue',KeyR:'rampe',KeyB:'cabine',KeyG:'gaby',KeyH:'cara',KeyO:'ouvrants'}[ev.code];if(k)action(k);
 },true);addEventListener('keyup',ev=>keys.delete(ev.code));addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){reset();if(active&&!paused)pause.show();}});
 canvas.addEventListener('pointerdown',ev=>{if(paused||!active||pointer!==null||ev.clientX<innerWidth*.32)return;pointer={id:ev.pointerId,x:ev.clientX,y:ev.clientY};try{canvas.setPointerCapture(ev.pointerId);}catch{};});
 canvas.addEventListener('pointermove',ev=>{if(pointer?.id!==ev.pointerId)return;dx+=ev.clientX-pointer.x;dy+=ev.clientY-pointer.y;pointer.x=ev.clientX;pointer.y=ev.clientY;});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,ev=>{if(pointer?.id===ev.pointerId)pointer=null;});
 canvas.addEventListener('contextmenu',ev=>ev.preventDefault());
}
async function boot(){
 document.documentElement.dataset.universe=hero==='lylu'?'blue':'pink';$('load-secours').href=retour();
 profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},safeBoot?'low':quality,true),preferWebGL:true};
 const mobile=!!(profile.phone||profile.tablet),compact=safeBoot||mobile||['low','performance'].includes(profile.artQuality)||profile.economy===true;
 etape(.07,'Initialisation du rendu WebGL…');
 fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});renderer=fluide.renderer;verifierContexte();
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 // Keep the locomotive scope smaller than the road test: precomputed source AO,
 // only one sun and a sky light. No dynamic rotor or spotlight shadows on phone.
 renderer.shadowMap.enabled=!compact;renderer.shadowMap.type=T.PCFShadowMap;
 camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.06,1100);camera.rotation.order='YXZ';scene.add(camera,sun,sun.target,sky);scene.background=new T.Color(0x2b2438);scene.fog=new T.FogExp2(0x57455f,.0024);
 const rel=new T.Group();scene.add(rel);rendu=createM18Rendu(T,rel,{compact,dossier:'vallee',renderer,economie:safeBoot,niveaux:compact,geometryFiles:{vallee:'t01-vallee-libre-base.bin.gz'}});rendu.reste.setRGB(.44,.40,.50);
 // Sur téléphone, ne pas décompresser tous les gros maillages simultanément.
 // Le décor, le modèle et la tenue sélectionnée restent tous les mêmes.
 etape(.12,'Vallée AEGIS · terrain et matières…');
 const reliefURL=new URL('./assets/vallee/t01-vallee-libre.glb.gz?v=2',import.meta.url);
 let _relief;
 if(compact){
  await rendu.zone('vallee');verifierContexte();await souffle();
  etape(.25,'Vallée AEGIS · relief et ciel…');
  [_relief]=await Promise.all([readBlenderAsset(reliefURL),rendu.poserCiel(scene,{fichier:'ciel',intensite:1})]);verifierContexte();await souffle();
  etape(.40,'Vallée AEGIS · accès au refuge…');await rendu.zone('antre');verifierContexte();await souffle();
  etape(.53,'SHAHEEN · appareil et accès…');craft=await monterShaheen(T,scene);
 }else{
  [,,,_relief,craft]=await Promise.all([rendu.zone('vallee'),rendu.zone('antre'),rendu.poserCiel(scene,{fichier:'ciel',intensite:1}),readBlenderAsset(reliefURL),monterShaheen(T,scene)]);
 }
 verifierContexte();scene.add(_relief.root);_relief.root.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 const zone=rendu.zones.get('vallee');scene.environment=zone.env;scene.environmentIntensity=zone.KE;
 etape(.67,'Personnage · '+hero.toUpperCase()+' · '+(suit==='civil'?'tenue civile':'tenue '+suit)+'…');person=await createT01Person(scene,{hero,stage:suit,mobile});verifierContexte();craft.personne(person);
 if(p.get('gaby')==='0')e.spheres.gaby=0;if(p.get('cara')==='0')e.spheres.cara=0;
 hud=monterHudShaheen({hero,action});hud.racine.hidden=true;if(hangarTrip)hangarButton=mountHangarReturnButton(hud.racine,rentrerHangar);hangarPilot();
 pause=createPauseMenu({title:'SHAHEEN — essai vallée',canOpen:()=>active,view:{getView:()=>view,onSelect:n=>{view=n;savePreferredView(n);},canChange:()=>true},onPause(){paused=true;reset();feel?.pause();},onResume(){paused=false;feel?.resume();},onHome:()=>{if(hangarTrip){rentrerHangar();return;}reset();feel?.pause();location.href=retour();},onVR:()=>{throw Error('Essai Shaheen disponible sur écran.');}});
 {const b=document.querySelector('dialog.fracture-pause [data-pause-action="home"]');if(b){b.textContent=hangarTrip?'Retour au hangar':'Retour à la planque';const d=document.createElement('button');d.type='button';d.textContent='Replacer au départ';d.onclick=()=>{controller.reinit();hangarPilot();feel?.reset(e);pause.hide();};b.before(d);}}
 resize();addEventListener('resize',resize);ecouter(fluide.canvas||$('world'));
 for(const name of ['pointerdown','touchstart','keydown'])addEventListener(name,()=>feel?.unlock(),{capture:true,passive:true});addEventListener('pagehide',ev=>{if(ev.persisted)feel?.pause();else feel?.dispose();});
 const pad=createPinkWarsInput();let prevPause=false;
 etape(.86,'Préparation du premier affichage…');await souffle();verifierContexte();
 craft.poser(e,.01,{},view);placerCamera();ambiance();
 // WebGL : le premier dessin compile ce qui est visible. Ne pas bloquer la
 // présentation iPhone sur le préchauffage exhaustif ni compileAsync, dont
 // le polling peut ne jamais finir si le contexte a été perdu.
 if(!compact){await rendu.prechauffer({renderer,scene,camera});verifierContexte();}
 renderer.render(scene,camera);verifierContexte();
 active=true;hud.racine.hidden=false;hud.maj(e,view);pause.setVisible(true);$('load').hidden=true;document.body.classList.add('en-jeu');dire(e.message);launch?.ready();hangarReveal?.();
 // Les effets décoratifs et les sept téléchargements audio ne conditionnent
 // plus le lancement. En mode sûr, ils ne sont pas démarrés.
 if(!safeBoot)setTimeout(async()=>{try{const {createShaheenFeel}=await import('./shaheen-feel.js?v=1');if(!active)return;feel=createShaheenFeel(T,{scene,craft,ground:solTerrain,renderer,compact,enabled:p.get('effects')!=='0'});feel.reset(e);if(paused||document.hidden)feel.pause();}catch(err){console.warn('SHAHEEN / effets optionnels ignorés',err);}},0);
 if(p.has('debug'))window.__SHAHEEN={hangar:()=>({trip:!!hangarTrip,near:hangarReady(),left:hangarLeft,return:retour()}),controller,craft,scene,hud,renderer,camera,snapshot:()=>({hero,suit,mode:e.mode,phase:e.phase,x:e.x,y:e.y,z:e.z,altitude:e.y-e.sol,yaw:e.yaw,speed:Math.hypot(e.vx,e.vz),pied:{...e.pied},cabine:{...e.cabine},transition:e.transition?{kind:e.transition.kind,progress:e.transition.progress}:null,ouvrants:{...e.ouvrants},assistance:e.assistance,notice:e.message,spheres:{...e.spheres},view,cameraVisual:e.mode==='pilote'?(view==='fps'?'cockpit-optique':'exterieur'):(view==='fps'?'fps':'third'),cockpit:!document.querySelector('#shaheen-cockpit')?.hidden,paused,feel:feel?.stats(),pose:craft.snapshot(),return:retour(),info:{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles}})};requestAnimationFrame(frame);
 function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.09,Math.max(.001,fluide.tick(now)||1/60));temps+=dt;
  const gps=navigator.getGamepads?.()||[],c=pad.read(dt,keys,gps,{focused:!document.hidden});
  if(c.pause&&!prevPause)action('pause');prevPause=!!c.pause;if(paused||document.hidden||hangarLeaving)return;
  if(hangarTrip){if(Math.hypot(e.x-SHAHEEN_START.x,e.z-SHAHEEN_START.z)>RETURN_RADIUS+1.5)hangarLeft=true;if(hangarButton)hangarButton.hidden=!hangarReady();}
  if(c.interact){if(hangarLeft&&hangarReady())rentrerHangar();else action('interact');}if(c.companion)action(partner);if(c.next)action('vue');
  const g=[...gps].find(q=>q?.connected);const look=vehicleLook(dx,dy,c.lookX,c.lookY,dt);const turn=clamp(look.turn+(keys.has('KeyN')?.9:0)-(keys.has('KeyM')?.9:0),-1,1);
  lookPitch=clamp(lookPitch+look.pitch,-.48,.65);dx=dy=0;
  let inp={x:clamp(c.moveX+hud.st.x,-1,1),z:clamp(-c.moveZ+hud.st.z,-1,1),turn,climb:clamp(Number(!!c.jump||keys.has('PageUp'))+hud.st.up-Number(!!g?.buttons?.[1]?.pressed||keys.has('ControlLeft')||keys.has('PageDown'))-hud.st.down,-1,1)};
  try{controller.avancer(dt,inp);feel?.before(e,dt);craft.poser(e,dt,inp,view);placerCamera();feel?.after(e,view,camera,dt);ambiance();if(compact)rendu.eloigner(camera.position,{pres:20,loin:55});hud.maj(e,view);if(e.message&&e.message!==lastNotice)dire(e.message);if(temps>noticeAge)$('shaheen-dit').hidden=true;renderer.render(scene,camera);}catch(err){if(!frame.warn){frame.warn=true;console.error('SHAHEEN / trame',err);}}
 }
}
boot().catch(err=>{console.error('SHAHEEN / démarrage',err);if(launch)launch.fail(err);else{writeText($('load-text'),'Le Shaheen n’a pas pu démarrer.');$('load-secours').hidden=false;}});
