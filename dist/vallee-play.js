import {showMissionInterruption} from './mission-outcome.js';
import {readHangarTrip,hangarReturnURL,finishHangarTrip,hangarLoading} from './aegis-hangar-passage.js?v=grand-hall-1';
import {createCampaignVoicePlayer} from './campaign-voice.js?v=2';
import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {visualStance} from './posture-visual.js';
// La vallée de la planque : on arrive par le chemin, deux gardes d'AEGIS tiennent la grotte, la galerie mène au sas de départ.
// Décor cuit dans Blender (tools/blender/vallee), héros, commandes, HUD et pause communs. Aucun combat ici.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {createLevelFluidity,writeText,writeHidden} from './level-fluidity.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createM18Rendu} from './m18-rendu.js';
import {createHumanActor,loadHumanBody,loadHumanClips} from './human-actor.js?v=melee-1';
import {makeJanusEquipment} from './m08-guard-equipment.js';
import {tenueAegis} from './aegis-tenue.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {ArenaGame,clamp,segmentBox} from './game-logic.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js?v=i2-right-3';
import {installPinkWarsSoldier} from './level2-player.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {readPreferredView,savePreferredView} from './view-options.js';
import {tpsAimFrame} from './third-person-aim.js?v=1';
import {heroFlightFlags} from './hero-capabilities.js';
import {arrowGuidance} from './objective-arrow.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {createSurfaceSteps} from './surface-steps.js';
import {readHideoutProfile} from './hideout-state.js';
import {maraArrived} from './story-contacts.js';
import {normalizeMissionQuality} from './mission-quality.js';
import {setScreenMusic} from './menu-music.js';
import {ARRIVEE,SORTIE_SAS,PORTE,creerTraversee,volumes,objectif,devantPorte,dansGalerie,solVallee} from './vallee-layout.js?v=porte-1';
import {GARDES,phase,halte,conversation,DISTANCE_HALTE,rocheTombee} from './vallee-gardes.js?v=roche-1-custody-2';
import {lireI3} from './i3-save.js';
import {planqueDepuisVallee} from './vallee-route.js?v=arrival-receipt-3';
import {valleyCustody,applyValleyCustody} from './vallee-custody.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const hero=params.get('character')==='lylu'?'lylu':'ghju',retour=params.get('depuis')==='planque',quality=normalizeMissionQuality(params.get('quality'))||'auto';
const hangarTrip=readHangarTrip(sessionStorage,params,hero,'foot'),originalCustody=valleyCustody(hero,localStorage,location.search);
const hangarReveal=hangarLoading(hangarTrip,$('load'));
const custody=hangarTrip?.suit==='civil'?Object.freeze({...originalCustody,suit:null}):originalCustody;
const retourPlanque=()=>hangarTrip?hangarReturnURL(hangarTrip):planqueDepuisVallee({characterId:hero,quality,renderer:params.get('renderer'),depuis:retour?'planque':'film'});
const profil=readHideoutProfile(hero),PHASE=phase(profil.completed,maraArrived(hero,k=>localStorage.getItem(k))),SOLEIL=new T.Vector3(-.43,.20,.88).normalize();
const SANS_ROCHE=rocheTombee(profil.completed,!!lireI3(hero).fini),PRESENTS=GARDES.filter(g=>!(SANS_ROCHE&&g.id==='roche'));
const settings=(()=>{try{return JSON.parse(localStorage.getItem('rosee-settings')||'{}')||{};}catch{return{};}})();
const keys=new Set(),scene=new T.Scene();
let renderer,camera,game,rendu,hud,touch,pause,companion,playerCover,rig=null,civil=null,hudGame=null,viewReady=null,view=readPreferredView(),yaw=0,pitch=.02;
let playing=false,paused=false,leaving=false,jumpPressed=false,crouch=false,touchSprint=false,mouseDrag=null,parler=null,interpelle=retour,zoneCourante=null,porte=retour?1:0,porteVoulue=0,audio=null,pas=null,sousTitre=0,temps=0;
const footfalls=createFootfallCadence();
const gardes=[];

function audioOn(){
 if(settings.sound===false)return;
 try{const A=window.AudioContext||window.webkitAudioContext;if(!A)return;if(!audio){audio=window.__PINKWAR_BOOT_AUDIO||new A();pas=createSurfaceSteps(audio);void pas.load();}void audio.resume().catch(()=>{});}catch{}
}
function clearMouseLook(){const d=mouseDrag;mouseDrag=null;const c=$('world');if(d&&c.hasPointerCapture?.(d.id))c.releasePointerCapture(d.id);if(document.pointerLockElement===c)document.exitPointerLock?.();}
function clear(){keys.clear();touch?.reset();touchSprint=false;clearMouseLook();}
const valleyVoice=createCampaignVoicePlayer({getContext:()=>audio,enabled:()=>settings.sound!==false&&!paused&&!leaving&&!document.hidden});
window.addEventListener('pagehide',e=>{if(e.persisted)valleyVoice.stop();else valleyVoice.dispose();});
const canLook=()=>playing&&!paused&&!parler&&!leaving&&!hud?.isOpen&&!document.hidden;
function rotateLook(dx,dy){yaw-=dx;pitch=clamp(pitch-dy,-1.30,1.30);}
function dire(texte,duree=5){const m=String(texte).match(/^(SERGENTE ROCHE|BASTIEN) — (.+)$/u);if(m)valleyVoice.play({speaker:m[1],text:m[2]});writeText($('sous-titre'),texte);writeHidden($('sous-titre'),!texte);sousTitre=temps+duree;}

// ---- gardes : corps humains du jeu, tenue d'AEGIS (toile olive), carabine tenue basse
let equipement=null;
async function placerGardes(){
 const clips=await loadHumanClips();equipement=makeJanusEquipment(T);
 await Promise.all(PRESENTS.map(async(g,i)=>{
  const a=createHumanActor(g.corps,await loadHumanBody(g.corps),clips,{seed:i*9+4});tenueAegis(T,a);a.fitWeapon(equipement.carbine());a.setIntent({armed:true});
  a.root.position.set(g.x,game.traversal.height(g.x,g.z),g.z);a.root.rotation.y=g.yaw;scene.add(a.root);gardes.push({...g,actor:a,regard:new T.Vector3(),cap:g.yaw});
 }));
}
const garderPres=()=>{let best=null,d=2.7;for(const g of gardes){const q=Math.hypot(g.x-game.player.x,g.z-game.player.z);if(q<d){d=q;best=g;}}return best;};
function vivreGardes(dt){
 const p=game.player;
 for(const g of gardes){
  const d=Math.hypot(p.x-g.x,p.z-g.z);if(d>75||dansGalerie(p.z)&&p.z<-24){g.actor.root.visible=false;continue;}g.actor.root.visible=true;
  const suivi=d<16&&!dansGalerie(p.z);
  if(suivi)g.regard.set(p.x,(p.elevation||0)+1.6,p.z);else g.regard.set(g.x+Math.sin(temps*.17+g.x)*9,1.7,g.z+20);
  // le corps tourne lentement vers la personne qui parle, sinon il reste face au chemin
  const vise=parler?.garde===g?Math.atan2(-(p.x-g.x),-(p.z-g.z)):g.yaw,ecart=Math.atan2(Math.sin(vise-g.cap),Math.cos(vise-g.cap));g.cap+=ecart*Math.min(1,dt*3.2);g.actor.root.rotation.y=g.cap;
  g.actor.setIntent({vx:0,vz:0,armed:true,aiming:false,look:g.regard});g.actor.update(dt);
 }
}

// ---- conversation : le jeu s'arrête, on choisit ses questions
function ouvrirConversation(g){
 const c=conversation(g.id,hero,PHASE,SANS_ROCHE,{spherePresent:custody.sphere,armored:custody.suit!=null});parler={garde:g,c,vus:new Set()};clear();dire('');document.body.classList.add('en-conversation');
 const v=Math.atan2(-(g.x-game.player.x),-(g.z-game.player.z));yaw=v;pitch=-.25;ligne(c.accueil);
}
function ligne(texte){
 const {c,vus}=parler;valleyVoice.play({speaker:c.nom,text:texte});writeText($('dit-nom'),c.nom);writeText($('dit-texte'),texte);writeHidden($('dialogue'),false);
 const boutons=c.sujets.map(([q,r],i)=>{const b=document.createElement('button');b.type='button';b.textContent=(i+1)+' · '+q;b.className=vus.has(i)?'vu':'';b.onclick=()=>{vus.add(i);ligne(r);};return b;});
 const fin=document.createElement('button');fin.type='button';fin.textContent='Reprendre la marche';fin.className='fin';fin.onclick=()=>fermerConversation(true);
 $('dit-choix').replaceChildren(...boutons,fin);(boutons.find((_,i)=>!vus.has(i))||fin).focus({preventScroll:true});
}
function fermerConversation(adieu=false){
 if(!parler)return;valleyVoice.stop();const c=parler.c;parler=null;writeHidden($('dialogue'),true);document.body.classList.remove('en-conversation');pitch=.02;clear();if(adieu)dire(c.nom+' — '+c.adieu,4);
}
// Dialogue : navigation commune de la manette (questions et retour).
// ---- porte du sas
const vantaux=()=>rendu?.zones.get('antre')?.pieces;
function bougerPorte(dt){
 if(porte===porteVoulue&&bougerPorte.fait===porte)return;
 porte+=clamp(porteVoulue-porte,-dt*.9,dt*.9);bougerPorte.fait=porte;const k=porte*porte*(3-2*porte)*1.60,P=vantaux();if(!P)return;
 for(const [n,s] of [['vantail-g',-1],['vantail-d',1]]){const o=P.get(n);if(o){o.position.x=s*k;o.updateMatrixWorld(true);}}
}
async function entrerPlanque(){
 if(leaving)return;leaving=true;clear();porteVoulue=1;audioOn();pas?.play('creak',{destination:audio?.destination,volume:.12});
 dire('Ouverture du sas…',6);await new Promise(r=>setTimeout(r,900));$('voile').classList.add('noir');await new Promise(r=>setTimeout(r,650));
 if(hangarTrip)finishHangarTrip(sessionStorage,hangarTrip);location.assign(retourPlanque());
}
function interact(){
 if(!playing||paused||parler||leaving)return;
 if(devantPorte(game.player))return void entrerPlanque();
 const g=garderPres();if(g)ouvrirConversation(g);
}

// ---- image : reflets et lumière de l'endroit où l'on se trouve
const lampe=new T.DirectionalLight(0xffb48c,2.1),voute=new T.HemisphereLight(0xb9a6d8,0x4a3a34,.55);
function ambiance(p){
 const id=dansGalerie(p.z)?'antre':'vallee',z=rendu.zones.get(id);
 if(id!==zoneCourante){zoneCourante=id;scene.environment=z.env;scene.environmentIntensity=z.KE;lampe.visible=id==='vallee';voute.color.setHex(id==='vallee'?0xb9a6d8:0xffd9ae);voute.intensity=id==='vallee'?.55:.75;
  rendu.reste.setRGB(...(id==='vallee'?[.44,.40,.50]:[.50,.46,.42]));}
 if(lampe.visible){lampe.target.position.set(Math.round(p.x*2)/2,p.elevation||0,Math.round(p.z*2)/2);lampe.position.copy(lampe.target.position).addScaledVector(SOLEIL,40);lampe.target.updateMatrixWorld();}
 const f=.92+.06*Math.sin(temps*7.3)+.04*Math.sin(temps*12.7+1.3);for(const q of rendu.zones.values())if(q.force)q.force.value=f;
 rendu.zones.get('antre').group.visible=p.z<34;rendu.zones.get('vallee').group.visible=p.z>-25;
}
const mats=(()=>{
 const mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false}),l=hero==='lylu';
 return {dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),armor:mat(l?0x356fa6:0xb64472),armorLight:mat(l?0xb6d9e8:0xdec3cf),steel:mat(0x3b4752,.45,.76),rose:glow(l?0x4da8ff:0xff4fa1),pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
})();
function loadRig(){
 return viewReady??=(async()=>{
  if(custody.suit==null){
   const {createCivilHero}=await import('./lylu-civil-hideout.js');
   civil=await createCivilHero(scene,{characterId:hero,maxTextureEdge:profile?.phone?512:1024});
   if(custody.weapon!=null){rig=await installPinkWarsSoldier(T,scene,hero,mats);rig.model.setWeapon(custody.weapon);rig.model.root.visible=false;civil.setStowed(rig.model.gun,[custody.weapon],true);}
   else civil.setStowed(null,[],false);
   civil.update(game.time,0,{position:game.player,yaw,visible:view==='third'});
  }else{
   rig=await installPinkWarsSoldier(T,scene,hero,mats);const m=rig.model;
   m.root.traverse(o=>{if(o.isMesh)o.castShadow=true;});m.setLevel(custody.suit);
   if(custody.weapon!=null)m.setWeapon(custody.weapon);
   m.gun.visible=false;m.freeHand.visible=false;
   m.shadowUnit?.gear.setStowed(game.player.carriedWeapons,game.weaponIndex,true);
   m.root.visible=view==='third';
  }
 })().catch(e=>{viewReady=null;console.warn('Vallée / héros',e);});
}
function chooseView(next){view=next;savePreferredView(view);if(next==='third')void loadRig();return true;}
function updateCamera(){
 const pp=game.player,eye=custody.suit==null?(civil?.faceHeight||1.67):1.67,y=pp.elevation+eye-.69*visualStance(camera,pp,game.time,{obstacles:game.obstacles,standing:eye,drop:.69});camera.position.set(pp.x,y,pp.z);camera.rotation.set(pitch,yaw,0,'YXZ');
 const model=rig?.model,tiers=view==='third'&&!!(custody.suit==null?civil:model)&&!parler;if(model)model.root.visible=tiers&&custody.suit!=null;if(civil)civil.root.visible=tiers&&custody.suit==null;
 if(tiers){
  const start={x:pp.x,y,z:pp.z},D=3.2,end={x:pp.x+Math.sin(yaw)*D*Math.cos(pitch)+Math.cos(yaw)*.5,y:y-Math.sin(pitch)*D+.25,z:pp.z+Math.cos(yaw)*D*Math.cos(pitch)-Math.sin(yaw)*.5};
  playerCover.cameraEnd(end);end.y=Math.max(end.y,game.traversal.height(end.x,end.z)+.25);if(dansGalerie(pp.z))end.y=Math.min(end.y,2.9);
  const limit=smoothShoulderBoom(camera,shoulderClearance(start,end,game.obstacles,{padding:0,margin:.045}),game.time,start);
  camera.position.lerp(new T.Vector3(end.x,end.y,end.z),limit);
 }else resetShoulderBoom(camera);
 camera.updateMatrixWorld(true);
}
let profile=null;
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?78:70;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
const etape=(v,t)=>{$('load-bar').style.width=Math.round(v*100)+'%';writeText($('load-text'),t);};
function togglePause(){if(!playing||leaving)return;if(parler){fermerConversation();return;}if(pause.isOpen)pause.hide();else{valleyVoice.stop();pause.show();}}

let renderInterrupted=false;
function interruptValley(error){
 if(renderInterrupted||leaving)return;renderInterrupted=true;playing=false;paused=true;
 clear();footfalls.reset();valleyVoice.stop();pas?.pause();audio?.suspend?.();hud?.setVisible(false);console.error(error);
 showMissionInterruption({mission:'vallee',characterId:hero,error,checkpoint:false,description:'L’affichage de la vallée a été interrompu. Tes données de campagne restent intactes.',onReload:()=>location.reload(),onHome:()=>location.assign(retourPlanque()),homeLabel:'Retour à la planque'});
}
async function boot(){
 profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},quality,true),preferWebGL:true};
 const compact=!!(profile.phone||profile.tablet),fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 renderer=fluide.renderer;const canvas=fluide.canvas||$('world');canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();interruptValley(Error('Contexte WebGL perdu'));});renderer.onDeviceLost=()=>interruptValley(Error('Périphérique graphique perdu'));
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
 camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.05,600);scene.add(camera);scene.background=new T.Color(0x2b2438);scene.fog=new T.FogExp2(0x57455f,.0024);
 addEventListener('resize',resize);resize();
 lampe.castShadow=true;lampe.shadow.mapSize.setScalar(compact?1024:2048);Object.assign(lampe.shadow.camera,{left:-11,right:11,top:11,bottom:-11,near:1,far:80});lampe.shadow.bias=-.0004;lampe.shadow.normalBias=.03;scene.add(lampe,lampe.target,voute);
 const racine=new T.Group();racine.name='Vallée / décor Blender';scene.add(racine);rendu=createM18Rendu(T,racine,{compact,dossier:'vallee',renderer,niveaux:compact,geometryFiles:{vallee:'vallee-hangar.bin.gz?v=1'}});
 etape(.1,'La vallée…');await Promise.all([rendu.zone('vallee').then(()=>etape(.45,'La grotte…')),rendu.zone('antre'),rendu.poserCiel(scene,{fichier:'ciel',intensite:1}),import('./hangar-drive-world.js?v=grand-hall-1').then(m=>m.makeExteriorGate(racine)).catch(e=>console.warn('Vallée / porte du hangar',e))]);
 playerCover=createPlayerCover();
 const corps=PRESENTS.map(g=>({x:g.x,z:g.z,y:-.3,hx:.30,hz:.30,height:2.1,kind:'garde',surface:'fabric',mantle:false,noPlayerCover:true}));
 game=new ArenaGame([...volumes(),...corps],Math.random,creerTraversee(),hero);
 game.mode='campaign';game.inHideout=true;game.reset(hero);hudGame=applyValleyCustody(game,custody);game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;game.enemies=[];
 const d=retour?SORTIE_SAS:ARRIVEE;Object.assign(game.player,{x:d.x,z:d.z,elevation:game.traversal.height(d.x,d.z),verticalSpeed:0,grounded:true,crouched:false});yaw=d.yaw;
 ambiance(game.player);bougerPorte(1e-4);
 etape(.6,'Les gardes…');await placerGardes().catch(e=>console.warn('Vallée / gardes',e));
 companion=custody.sphere?createCampaignPlayerCompanion(T,scene,hero):null;
 etape(.75,'Préparation de l’image…');updateCamera();if(view==='third')await loadRig();
 await rendu.prechauffer({renderer,scene,camera});await fluide.prewarm(scene,camera).catch(()=>{});
 const pad=createPinkWarsInput();
 touch=createPinkWarsTouch(canvas,{swipeLook:true,lookSurface:document,canStartLook:e=>canLook()&&!e.target?.closest?.('button,a,input,select,textarea,[role="button"],#m02-move,#dialogue'),
  onAimView:a=>a==='enter'?view==='third'&&!!chooseView('fps'):view==='fps'&&!!(rig||civil)&&!!chooseView('third'),
  onFire:()=>{},onNext:()=>{},onReload:()=>{},onJump:()=>jumpPressed=true,onInteract:interact,onCrouch:()=>crouch=true,onView:()=>chooseView(view==='fps'?'third':'fps'),onPause:togglePause});
 hud=mountCombatHud({aimView:()=>({camera,view,live:false,active:false}),characterId:hero,onAction:(kind,value)=>{
  if(kind==='sprint'){touchSprint=!!value;return;}if(!playing||paused)return;if(kind==='interact')interact();if(kind==='crouch')crouch=true;}});
 hud.root.setAttribute('aria-label','HUD de campagne · Vallée');hud.setCompanionAvailable(custody.sphere);const portrait=hud.root.querySelector('.pw-hud-companion');if(portrait){portrait.disabled=true;portrait.setAttribute('aria-label',custody.sphere?(hero==='lylu'?'CAR-14 accompagne LYLU':'GAB-1 accompagne GHJU'):'Sphère au refuge');portrait.removeAttribute('aria-controls');}
 pause=createPauseMenu({title:'La vallée',canOpen:()=>playing&&!leaving&&!parler,view:{getView:()=>view,onSelect:chooseView,canChange:()=>true},
  onPause:()=>{paused=true;footfalls.reset();pas?.pause();clear();audio?.suspend?.();},onResume:()=>{paused=false;audio?.resume?.().catch(()=>{});},
  onCheckpoint:()=>{paused=false;Object.assign(game.player,{x:d.x,z:d.z,elevation:game.traversal.height(d.x,d.z)});yaw=d.yaw;pitch=.02;},
  onHome:()=>{if(hangarTrip){if(devantPorte(game.player))void entrerPlanque();else{pause.hide();dire('Retourne au seuil de la grotte pour rentrer au hangar.',5);}}else location.assign('./index.html');},onVR:()=>{throw Error('Le casque n’est pas pris en charge dans la vallée.');}});
 addEventListener('keydown',e=>{
  if(parler){if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();fermerConversation(true);}const n=Number(e.key);if(n>=1&&n<=9)$('dit-choix').children[n-1]?.click();
   if(e.code==='ArrowDown'||e.code==='ArrowUp'){e.preventDefault();const L=[...$('dit-choix').children],k=Math.max(0,L.indexOf(document.activeElement));L[(k+(e.code==='ArrowDown'?1:L.length-1))%L.length].focus();}return;}
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)&&playing)e.preventDefault();audioOn();keys.add(e.code);if(e.repeat||!playing||paused)return;
  if(e.code==='KeyF'||e.code==='KeyE')interact();if(e.code==='KeyC')crouch=true;if(e.code==='Space')jumpPressed=true;if(e.code==='KeyV')chooseView(view==='fps'?'third':'fps');
 },true);
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',clear);addEventListener('pointerdown',audioOn);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){valleyVoice.stop();clear();if(playing&&!paused&&!parler&&!leaving)pause.show();audio?.suspend?.();}else if(!paused)audio?.resume?.().catch(()=>{});});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||!canLook()||document.pointerLockElement===canvas)return;mouseDrag={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture?.(e.pointerId);}catch{}try{void canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}});
 canvas.addEventListener('pointermove',e=>{if(mouseDrag?.id!==e.pointerId||!canLook()||document.pointerLockElement===canvas)return;rotateLook((e.clientX-mouseDrag.x)*.003,(e.clientY-mouseDrag.y)*.0027);mouseDrag.x=e.clientX;mouseDrag.y=e.clientY;});
 for(const k of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(k,e=>{if(mouseDrag?.id===e.pointerId)mouseDrag=null;});
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&canLook())rotateLook(e.movementX*.003,e.movementY*.0027);});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());

 function avancer(dt,c,mx,mz,saut){
  const player=game.player,coverMove=playerCover.step(player,game.obstacles,{dt,x:mx,z:mz,yaw,allow:view==='third'&&!!rig,jump:saut,aim:false});if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
  game.step(dt,{coverMove,x:mx,z:mz,yaw,moveYaw:c.moveYaw??yaw,gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:!!(touch.state.x||touch.state.z),sprint:!coverMove&&(c.sprint||touch.state.sprint||touchSprint),jump:saut,jumpPressed:jumpPressed||c.jumpPressed,crouchToggle:crouch||c.crouchToggle});
  jumpPressed=crouch=false;return coverMove;
 }
 function frame(now){
  if(renderInterrupted)return;requestAnimationFrame(frame);
  try{
   const brut=fluide.tick(now),dt=brut||1/60;
   const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});if(c.pause)togglePause();
   if(playing&&!paused){
    temps+=dt;const player=game.player;
    if(!parler){
     const st=touch.state,orbit=touch.step(dt);
     if(canLook())rotateLook(c.lookX*dt+(st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD),c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH);else{touch.releaseLook();if(mouseDrag||document.pointerLockElement===canvas)clearMouseLook();}
     st.lookDX=st.lookDY=0;const fixe=leaving,mx=fixe?0:clamp(c.moveX+st.x,-1,1),mz=fixe?0:clamp(c.moveZ+st.z,-1,1),saut=!fixe&&(c.jump||st.jump||jumpPressed);
     let couvert=null;const S=fluide.slices(dt);for(let i=0;i<S.count;i++)couvert=avancer(S.dt??dt/S.count,c,mx,mz,saut);
     const v=Math.hypot(game.planarVelocity.x,game.planarVelocity.z);const contact=footfalls.step(dt,player,{active:!leaving&&audio?.state==='running'});if(contact)pas?.play(solVallee(player.x,player.z),{destination:audio.destination,crouched:contact.crouched,speed:contact.speed,foot:contact.foot,landing:contact.kind==='landing'});
     const m=rig?.model,sprint=!couvert&&(c.sprint||st.sprint||touchSprint||game.analogPadRunning),ground=(x,z,y)=>game.footGroundHeight(x,z,y);
     if(m&&view==='third'&&custody.suit!=null){
      m.root.position.set(player.x,player.elevation,player.z);playerCover.place(m.root);m.root.rotation.y=playerCover.yaw(yaw);
      m.gun.visible=false;m.freeHand.visible=false;
      m.animate(game.time,v>.1,0,0,0,dt,{velocity:game.playerVelocity,ground,airborne:!player.grounded,verticalSpeed:player.verticalSpeed,crouched:player.crouched,...heroFlightFlags(player),sprint,aim:false,firing:false,unarmed:true,...tpsAimFrame(T,{camera,enabled:true,aiming:false,game})});
     }else playerCover.show(false);
     if(civil&&view==='third')civil.update(game.time,dt,{position:player,yaw,velocity:game.playerVelocity,ground,speed:v,moving:v>.1,sprint,crouched:player.crouched,visible:true});
     if(c.interact)interact();
    }else footfalls.reset();
    updateCamera();ambiance(player);vivreGardes(dt);bougerPorte(dt);if(compact)rendu.eloigner(camera.position,{pres:9,loin:30});
    companion?.update(dt,{game,camera,active:true,escort:true,assistance:false,torchEnabled:false,tracked:false,audioContext:audio,sound:true});
    if(!interpelle&&player.z<DISTANCE_HALTE){interpelle=true;dire(halte(hero,PHASE,SANS_ROCHE),6.5);}
    if(sousTitre&&temps>sousTitre){sousTitre=0;dire('');sousTitre=0;}
    const g=parler?null:garderPres(),b=objectif(player.z);hud.setContext(leaving||parler?'':devantPorte(player)?(hangarTrip?'Rentrer au hangar':'Entrer dans la planque'):g?'Parler · '+g.nom:'');
    hudGame.state=paused?'paused':'playing';hud.update(hudGame,{calme:'zone amie, armes rangées'});hud.root.querySelector('.pw-hud-reload').disabled=true;hud.setObjective(parler?{label:''}:{label:'LA VALLÉE',detail:retour?'Prends l’air, ou reviens à la porte de la planque':'Rejoins la planque par la grotte',guided:!retour,guidance:retour?null:arrowGuidance(player,b,yaw)});
   }
   renderer.render(scene,camera);
  }catch(error){interruptValley(error);}
 }
 porteVoulue=0;playing=true;hud.setVisible(true);pause.setVisible(true);document.body.classList.add('en-jeu');
 if(view==='third')void loadRig();if(settings.music!==false)setScreenMusic('menu',1,undefined,{mode:'planque'});
 requestAnimationFrame(frame);etape(1,'');requestAnimationFrame(()=>requestAnimationFrame(()=>{$('load').hidden=true;hangarReveal?.();}));
 window.__VALLEE=Object.freeze({snapshot:()=>({playing,paused,leaving,view,yaw,x:game.player.x,z:game.player.z,y:game.player.elevation,zone:zoneCourante,gardes:gardes.length,rig:!!(rig||civil),custody,heroModel:civil?{type:'civil',...civil.snapshot()}:rig?{type:'armor',level:rig.model.equipmentLevel,visible:rig.model.root.visible}:null,companion:companion?.snapshot()??null,phase:PHASE,parler:parler?.garde.id||null,porte,info:{...renderer.info.render}}),
  tp(x,z,a=yaw,b=pitch){Object.assign(game.player,{x,z,elevation:game.traversal.height(x,z)});yaw=a;pitch=b;},view:chooseView,interact,get game(){return game;},scene,rendu});
}
boot().catch(interruptValley);
