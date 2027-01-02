import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(8,'sables-muets');
import {missionReturnURL,readRefugeCycle,cycleEnforced} from './refuge-mission-cycle.js';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {campaignHeroMotion} from './campaign-hero-motion.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-nano.js?v=nano-v2-1';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {SAND_BOUNDS,attachRedBoundary} from './m21-red-boundary.js?v=1';
import {createFootDust} from './m21-foot-dust.js?v=1';
import {addDesertLampAction} from './m21-lamp-action.js?v=1';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,traceEnemyHit} from './game-logic.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=human-1';
const suitLock=createSuit6TargetLock(T,{traceEnemyHit});
import {graphicsProfile,rendererLabel,renderPixelRatio} from './renderer-policy.js';
import {createLevelFluidity} from './level-fluidity.js';
import {createGraphicsRecovery} from './graphics-recovery.js';
import {installCineGrade} from './cine-grade.js';
import {createWorldShadows} from './world-shadows.js';
import {createLightBudget} from './light-budget.js';
import {mountFilmLook} from './film-look.js';
import {createM21Decor} from './m21-decor.js';
import {SABLES_START,SABLES_SHAFT,chargerRelief,desertSolides,dessousSolides,surSable} from './m21-monde.js';
import {createSablesRecit,sceneMessage,FILE_APPELS,NOMBRE} from './m21-recit.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {mountCombatHud} from './combat-hud.js?v=accroupi-fixe-1-charge-3';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {readPreferredView,savePreferredView} from './view-options.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {authoredRound,assignAuthoredRound} from './authored-patrol.js';
import {createEnemyFactory} from './enemies.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
import {preferCampaignPatrol} from './campaign-physical-arrivals.js';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {createGlove} from './hands.js';
import {buildGun,attachViewmodelLight,weaponOptic} from './weapons.js';
import {flatSightPose,magnifiedFov} from './optics.js';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js';
import {shotIntersection,segmentBox,solidCollider,bodyOverlapsHeight,footprintContains} from './world-collision.js';
import {PROBE,updateProbe} from './aerial-probes.js?v=infiltration-1';
import {probeRotorMaxHp} from './probe-damage.js';
import {createPlayerCover} from './player-cover.js';
import {createSceneCeilingProbe} from './player-ceiling.js';
import {createFireBuffer} from './fire-input.js';
import {createSurfaceSteps} from './surface-steps.js';
import {playEnemyEvent,playLaserShot,loadCombatSamples,loadRealLaserSample,footfallReflection,laserRoomState} from './laser-sound.js';
import {createCompanionSkills} from './companion-skills.js';
import {createCompanionMenu} from './companion-menu.js';
import {createArmorFeedback,MELEE_POSE} from './armor-feedback.js';
import {createMissionXR} from './mission-xr.js';
import {createMineReader,MINE_WALL_READER,scanNear} from './m21-pweis-scan.js';
import {levelArrow} from './objective-arrow.js';
import {showMissionFailure} from './mission-failure.js';
import {mountNoxConsole} from './m21-nox-console.js?v=1';
import {readNoxPlan,lineForCompanion} from './m21-nox-read.js?v=1';
import {createSablesPatrols,onSablesServiceApproach} from './m21-patrols.js?v=service-contact-4';
import {createSablesAscent,sablesAscentBand,chooseSablesAscentSite} from './m21-ascent.js?v=1';
import {trooperInit} from './human-combat-ai.js';
import {guardFall} from './m08-guard-neutralization.js?v=viseur214';
import {createTrooperEnemy,TROOPER_BODIES} from './m12-trooper-v237.js?v=renforts237';
import {loadHumanBody,loadHumanClips} from './human-actor.js';
import {createFieldRadio} from './m21-radio.js?v=1';
import {buildMine,MINE_CARD,MINE_GATE} from './m21-mine.js?v=chrome-2-optique-1';
import {createTracks} from './m21-sand-steps.js';
import {sablesChapter9URL,SABLES_NEXT,SABLES_SUCCESS} from './m21-campaign-route.js?v=1';
const $=id=>document.getElementById(id),P=Math.PI, clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const params=new URLSearchParams(location.search);
const read=(k,fallback)=>{try{return localStorage.getItem(k)||fallback}catch{return fallback}};
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const hero=(params.get('character')||read('pink-war-character','ghju'))==='lylu'?'lylu':'ghju',blue=hero==='lylu',speaker=blue?'Cara':'Gaby';
const saveKey='pink-war-sables-radio-'+hero, noxKey='pink-war-sables-nox-plan', decodeKey='pink-war-sables-nox-guide-r07';
const settings=(()=>{try{return JSON.parse(read('rosee-settings','{}'))||{}}catch{return {}}})();
const qa=params.get('debug')==='1',fromCampaign=params.get('route')==='campaign';
const finishPanel=$('interlude-debrief'),nextChapter=$('interlude-continue');
$('hero-select').hidden=fromCampaign;
$('interlude-summary').textContent=SABLES_SUCCESS;$('interlude-next').textContent=SABLES_NEXT;
nextChapter.href=sablesChapter9URL(hero,params);
document.documentElement.dataset.universe=blue?'blue':'pink';
for(const e of document.querySelectorAll('[data-hero]')){
 e.classList.toggle('chosen',e.dataset.hero===hero);const q=new URLSearchParams(params);q.set('character',e.dataset.hero);e.href='?'+q;
}
// Le décor cuit est dessiné par WebGL, sur tous les appareils.
const profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints},params.get('quality')||settings.quality||'auto',true),preferWebGL:true};
const low=['low','performance'].includes(profile.artQuality)||profile.phone||profile.headset,compact=['low','performance'].includes(profile.artQuality)||(profile.phone||profile.headset)&&!profile.mac;
const recovery=createGraphicsRecovery({page:'m21'}),avancement=v=>{$('pw-native-load').value=v;};
avancement(.06);
const fluide=await createLevelFluidity({canvas:$('game'),WebGL:WebGLRenderer,WebGPU:T.WebGPURenderer,profile}).catch(error=>{showMissionInterruption({error,mission:'sables',characterId:hero});throw error;}),{renderer,canvas}=fluide;
renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;installCineGrade(renderer);renderer.shadowMap.enabled=false;
const repriseGalerie=(()=>{try{return params.get('fresh')!=='1'&&JSON.parse(read(saveKey,'null'))?.phase==='gallery';}catch{return false;}})();
const dehors=new T.Scene(),under=new T.Scene(),meshHeight=await chargerRelief(),terrain=meshHeight,desert={scene:dehors,solids:desertSolides(),pitY:meshHeight(SABLES_SHAFT.x,SABLES_SHAFT.z)};
avancement(.12);
const art=createM21Decor(T,{dehors,dessous:under},{compact,renderer,economie:recovery.economie,low});
const cam=new T.PerspectiveCamera(67,1,.065,1250);cam.rotation.order='YXZ';
const lamp=new T.SpotLight(0xffefd7,0,29,.46,.54,1.35);lamp.position.set(.13,-.085,.06);lamp.target.position.set(.01,-.16,-5);cam.add(lamp,lamp.target);desert.scene.add(cam);
const perimeter=attachRedBoundary(T,desert.scene,meshHeight,SAND_BOUNDS);
let mine=null,murs=null,blueprints=null,printNox=null,archiveKit=null,archiveComputer=null,noxPlan=read(noxKey,'0')==='1',noxDecoded=read(decodeKey,'0')==='1',openFile=null,noxConsole=null;
const tracks=createTracks(T,desert.scene,meshHeight);
const dust=createFootDust(T,{low});desert.scene.add(dust.mesh);
const shaftDist=(x,z)=>Math.hypot(x-SABLES_SHAFT.x,z-SABLES_SHAFT.z);
function galleryFloor(x,z,max){
 const reference=Number.isFinite(max)?max-.30:Infinity;
 const hub=gallery?.floorAt?.(x,z,0,reference)??0,cave=upperCaveKit?.m21UpperCaveFloor(x,z);
 return cave!=null&&cave<=reference+.53?Math.max(hub,cave):hub;
}
const traversal={
 bounds:{minX:-248,maxX:248,minZ:-248,maxZ:248},routes:[],lifts:[],
 height:(x,z,time=0,max=Infinity)=>phase==='surface'||phase==='descent'?terrain(x,z):galleryFloor(x,z,max),
 surfaces(x,z){
  if(phase==='surface'||phase==='descent')return [{id:'sables',height:terrain(x,z),surface:'sand'}];
  const metal=(gallery?.heights?.(x,z)??[]).filter(y=>y>.014);
  const cave=upperCaveKit?.m21UpperCaveFloor(x,z);
  return [{id:'sables-floor',height:0,surface:z<31?'stone':'metal'},
   ...metal.map((height,i)=>({id:'sables-deck-'+i,height,surface:'metal'})),
   ...(cave!=null?[{id:'sables-upper-cave',height:cave,surface:'stone'}]:[])];
 },
 routeForSurface:()=>null,
 canWalk(x,z,radius,p){
  if(phase==='surface')return shaftDist(x,z)>2.43;
  return phase!=='gallery'||(gallery?.canWalk(x,z,p,upperCaveKit?.m21UpperCaveFloor)??true);
 },maxMoveStep:.32
};
let armor=null,enemyDestructionFX=null;
const heroAudio=createHeroCapabilityAudio(()=>settings.sound!==false&&audio?.state==='running'?audio:null);
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>settings.sound!==false&&audio?.state==='running'?audio:null,getListener:()=>game?.player,getYaw:()=>yaw});
let recit=null,appels=false,silence=false,tenue=false,contexteTenu=false,finTenue=-9,finAttendue=false;
let phase='surface',step=0,card=false,bulkhead=false,running=false,paused=false,reading=false,switching=false,scene=desert.scene,view=readPreferredView(),
 yaw=-Math.atan2(SABLES_SHAFT.x-SABLES_START.x,-(SABLES_SHAFT.z-SABLES_START.z))+.29,pitch=0,lookAim=0,
 held=false,fireEdge=false,aimHeld=false,crouch=false,touchSprint=false,queuedJump=false,
 melee=false,charge=false,lampOn=false,beamAt=-10,signalReference=250,noticeUntil=0,descentAge=0,descentStart=null,journal=null,
 game,fieldRadio=createFieldRadio(),hack=null,radioLine=null,radioPulseAt=0,rig=null,weapon,companion,fx,xr,touch,gallery=null,loadingGallery=null,upperCaveKit=null,egressOpened=false,exitReached=false,patrols=null,ascent=null,robotFactory=null,colliders=[],doorCount=-1,alarmCleared=false,serviceDoorVoice=null,serviceDoorSample=null,audio,foley,wind,windFilter;
const skills=createCompanionSkills({characterId:hero,mission:2,mode:'campaign'});
const mineReader=createMineReader();let scanFound=false;
const sablesBodies=new Map();
let sablesGuardReady=null;
function warmSablesGuards(){
 sablesGuardReady??={state:'loading'};
 const t=sablesGuardReady;
 if(!t.promise)t.promise=Promise.all([loadHumanClips(),loadHumanBody(TROOPER_BODIES[0]),loadHumanBody(TROOPER_BODIES[1])])
  .then(()=>{t.state='ready';},()=>{t.state='unavailable';});
}
const enemyMeshes=new Map(),keys=new Set(),pad=createPinkWarsInput(),fire=createFireBuffer(),cover=createPlayerCover();
const accent=blue?0x65b9ff:0xff7bab;
const metal=(color,roughness=.54,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness}),glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
const mats={dark:metal(0x17202b),iron:metal(0x45535d),black:metal(0x101a22),cyan:glow(0x58dde5),white:glow(0xcdedef),
 armor:metal(blue?0x356fa6:0xb64472),armorLight:metal(blue?0xb6d9e8:0xdec3cf),steel:metal(0x39464d),rose:glow(accent),pale:glow(0xe4f0ff),violet:glow(0x7d89ef),monster:metal(0x41494f),monsterFace:metal(0x12161a)};
const gloves={astraHero:hero,fabric:metal(0x222736,.86,.05),plate:mats.armor,trim:mats.armorLight,glow:mats.rose,accent:mats.cyan,metal:mats.iron};
const createGun=()=>buildGun({mats,gloves,sleeve:false,makeFlash:()=>{const f=new T.Mesh(new T.SphereGeometry(.062,8,6),mats.rose);f.visible=false;return f;}});
weapon=createGun();cam.add(weapon);attachViewmodelLight(cam,{rim:accent});
function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,w,h));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
function audioReady(){
 if(settings.sound===false)return;if(audio){void audio.resume().catch(()=>{});return;}
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 try{
  audio=new C();foley=createSurfaceSteps(audio,{surfaces:['sand','metal','stone']});void foley.load();
  let buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),d=buf.getChannelData(0),v=0;for(let i=0;i<d.length;i++){v=(v+Math.random()*.032-.016)*.984;d[i]=v*2;}
  const noise=audio.createBufferSource();noise.buffer=buf;noise.loop=true;wind=audio.createGain();wind.gain.value=.18;windFilter=audio.createBiquadFilter();windFilter.type='lowpass';windFilter.frequency.value=850;noise.connect(windFilter);windFilter.connect(wind);wind.connect(audio.destination);noise.start();
  if(phase==='gallery')preloadServiceDoor();void loadRealLaserSample(audio);void loadCombatSamples(audio);void audio.resume().catch(()=>{});
 }catch(e){console.warn('Sables / audio',e);}
}
function preloadServiceDoor(){
 if(!audio||settings.sound===false)return null;
 return serviceDoorSample??=fetch(new URL('./assets/audio/doors/heavy-open.wav',import.meta.url))
  .then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&audio.decodeAudioData(b)).catch(()=>null);
}
function serviceDoorSound(){
 const sample=preloadServiceDoor(),ctx=audio,owner=game;
 sample?.then(buffer=>{
  if(!buffer||ctx.state!=='running'||game!==owner||!gallery.isDoorOpen('service'))return;
  serviceDoorVoice?.stop();const source=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
  const d=gallery.doors.service,p=game.player,dx=d.x-p.x,dz=d.z-p.z,dist=Math.hypot(dx,dz);
  if(dist>5)return;
  source.buffer=buffer;gain.gain.value=.35/(1+.08*dist);
  source.connect(gain);gain.connect(pan??ctx.destination);
  if(pan){pan.pan.value=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(dist,1.8),-.8,.8);pan.connect(ctx.destination);}
  let ended=false;
  const stop=()=>{if(ended)return;ended=true;try{source.stop();}catch{}source.disconnect();gain.disconnect();pan?.disconnect();};
  source.onended=stop;serviceDoorVoice={stop};source.start();
 });
}
// `parler` affiche ; `say` est une phrase de jeu : le récit attend qu'elle soit finie.
function parler(text,forTime=4,who=speaker){$('comms').hidden=false;$('comms').querySelector('b').textContent=who;$('comms').querySelector('span').textContent=text;noticeUntil=(game?.time||0)+forTime}
function say(text,forTime=4,who=speaker){parler(text,forTime,who);recit?.ceder((game?.time||0)+forTime);}
const voixClips=new Map();let voixSource=null;
function jouerVoix(nom){
 if(settings.sound===false||!audio)return;
 if(!voixClips.has(nom))voixClips.set(nom,fetch(new URL('./audio/m21-voix/'+nom+'.mp3',import.meta.url)).then(r=>r.ok?r.arrayBuffer():null).then(b=>b&&audio.decodeAudioData(b)).catch(()=>null));
 void voixClips.get(nom).then(son=>{if(!son||audio.state!=='running')return;couperVoix();const s=audio.createBufferSource(),g=audio.createGain();s.buffer=son;g.gain.value=.85;s.connect(g);g.connect(audio.destination);s.onended=()=>{s.disconnect();g.disconnect();if(voixSource===s)voixSource=null;};voixSource=s;s.start();});
}
function couperVoix(){try{voixSource?.stop();}catch{}voixSource=null;}
function nouveauRecit(d={}){couperVoix();recit=createSablesRecit(hero,{vues:d.vues||[],dire:l=>parler(l.texte,l.duree,l.nom),voix:jouerVoix});recit.etage=d.etage||0;}
function ping(high=false){
 if(audio?.state!=='running')return;
 const n=audio.currentTime,osc=audio.createOscillator(),gain=audio.createGain();osc.type='sine';osc.frequency.setValueAtTime(high?980:610,n);osc.frequency.exponentialRampToValueAtTime(high?1340:700,n+.09);
 gain.gain.setValueAtTime(.0001,n);gain.gain.exponentialRampToValueAtTime(.041,n+.012);gain.gain.exponentialRampToValueAtTime(.0001,n+.12);osc.connect(gain);gain.connect(audio.destination);osc.start(n);osc.stop(n+.125);osc.onended=()=>{osc.disconnect();gain.disconnect();};
}
function signal(d){return d<=8?'Brûlant':d<34?'Très chaud':d<82?'Chaud':d<148?'Tiède':d<211?'Froid':'Très froid';}
let portails=null;
function initScene(s,next){
 phase=next;scene=s;s.add(cam,dust.mesh);cam.far=next==='gallery'?420:1250;dust.reset();perimeter.reset();
 enemyDestructionFX?.dispose();enemyDestructionFX=next==='gallery'?createEnemyDestructionFX(T,s,{camera:cam,low,maxDeaths:low?2:4,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)}):null;
 robotShutdownAudio.stop();heroAudio.stop();
 if(next==='gallery'&&audio&&settings.sound!==false){void robotShutdownAudio.preload(audio);preloadServiceDoor();}
 if(!rig){/* Model is loaded in the background. */}else s.add(rig.model.root);
 const p=game.player;companion?.root.removeFromParent();companion=createCampaignPlayerCompanion(T,s,hero);
 fx=createCampaignCombatEffects(T,s,hero,{low});
 armor?.dispose?.();armor=createArmorFeedback({T,scene:s,camera:cam,renderer,getGame:()=>game,getModel:()=>rig?.model,getWeapon:()=>weapon,canControl:()=>running&&!reading&&!paused&&phase!=='descent',low,accent,audio:()=>audio?.state==='running'?audio:null,listener:()=>game.player,haptic:kind=>xr?.active&&xr.haptic(kind)});
 portails?.dispose();portails=next==='gallery'?createCampaignArrivalPresentation(T,s,{renderer,low,getContext:()=>settings.sound!==false&&!document.hidden?audio:null,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>settings.sound!==false&&running&&!paused&&!reading}):null;
 game.playerCeiling=next==='gallery'?createSceneCeilingProbe(T,s):()=>null;
 p.worldBounds=next==='gallery'?{minX:-24,maxX:24,minZ:-3,maxZ:89.25}:traversal.bounds;
 syncSolids();
 game.acousticRoomAt=eye=>phase==='surface'?'outdoor':eye.z<31?'corridor':eye.y>12.5&&upperCaveKit?.m21UpperCaveFloor(eye.x,eye.z)!=null?'corridor':'hall';
 game.campaignVisualCover=(p)=>phase==='gallery'&&(p.z<32||!gallery.read().power)&&!lampOn&&p.crouched;
}
function normalizeSolid(b){return b.baseY===undefined?b:{...b,y:b.baseY};}
function syncSolids(){
 const leaves=phase==='gallery'?gallery.doorColliders():[];
 doorCount=leaves.length;
 const list=phase==='gallery'?[...(murs??=dessousSolides({sas:mine.solids,hall:gallery.solids,grotte:upperCaveKit.m21UpperCaveSolids()})),...leaves,...(mine.clear?[]:[mine.gateCollider])]:phase==='surface'?desert.solids:[];
 game.replaceObstacles(list.map(normalizeSolid));colliders=game.obstacles;
}
function resetBodies(){
 for(const o of enemyMeshes.values())if(o.userData.human)o.userData.dispose?.();else o.removeFromParent();
 for(const b of sablesBodies.values())b.model.userData.dispose?.();
 sablesBodies.clear();enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();heroAudio.stop();
}
function pose(x,z,a,y){yaw=a;pitch=0;const p=game.player;Object.assign(p,{x,z,elevation:y??traversal.height(x,z,0,.3),yaw:a,grounded:true,verticalSpeed:0,crouched:false});Object.assign(game.planarVelocity,{x:0,z:0});}
function stateWrite(){save(saveKey,JSON.stringify({phase:phase==='gallery'?'gallery':'surface',step,card,bulkhead,scanFound,noxPlan,egressOpened,exitReached,completed:exitReached,appels,vues:recit?.vues||[],etage:recit?.etage||0}));}
function status(){const labels=['Suivre le signal de '+speaker+' au chaud-froid.','Explorer la mine. Comprendre ce qui est arrivé au poste de nuit.','Ouvrir le sas d’ORDRE au bout de la galerie ouest.','Rétablir l’alimentation du Secteur Zéro.','Écouter le relais avec '+speaker+' dans la salle Radio.',appels?'Copier les ordres et les schémas d’ORDRE au terminal des archives.':'Entendre les appels retenus, dans les archives.',fromCampaign&&!noxPlan?'Récupérer le plan de NOX-1 dans les archives.':'Revenir à la console radio et couper le relais avec '+speaker+'.',exitReached?'Interlude réussi · les serres ont répondu. Appuie pour continuer.':'Les appels sont partis. Monter les cinq étages et suivre la grotte jusqu’au jour.'];hud.setObjective({label:'LES SABLES MUETS',detail:labels[step]});}
function closeInterlude(){reading=false;if(finishPanel.open)finishPanel.close();stableReset();}
async function advanceInterlude(vr=false){
 if(step!==7||!exitReached)return;
 const incoming=new URLSearchParams(location.search);if(vr)incoming.set('vr','1');
 if(vr)try{await xr.exit();}catch{return;}
 location.assign(missionReturnURL(hero,{level:8,beat:'sables-muets',search:incoming,suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex})||sablesChapter9URL(hero,incoming));
}
function showInterludeEnd(){
 if(step!==7||!exitReached||reading)return;
 finAttendue=false;reading=true;stableReset();document.exitPointerLock?.();
 const mandatory=missionReturnURL(hero,{level:8,beat:'sables-muets',suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex});if(mandatory){nextChapter.href=mandatory;nextChapter.textContent='Retour au refuge';}
 if(xr?.active){xr.showJournal({stamp:'INTERLUDE TERMINÉ',title:'Ils nous entendent',lines:[SABLES_SUCCESS,SABLES_NEXT],choices:[
  {label:'RETOUR AU REFUGE / CHAPITRE 09',action:()=>void advanceInterlude(true)},
  {label:'RESTER DANS LA GALERIE',action:()=>xr.closeJournal()}]},closeInterlude);
 }else{showMissionResult({kind:'success',mission:'sables',characterId:hero,title:'Ils nous entendent',description:SABLES_SUCCESS+'\n\n'+SABLES_NEXT,actions:[{label:mandatory?'Retour au refuge':'Mission suivante',action:()=>void advanceInterlude()},{label:'Rester dans la galerie',action:closeInterlude}]});}
}
function finishEscape(){
 if(exitReached||step!==7||!egressOpened)return false;
 exitReached=true;
 // Success is persisted at arrival, independently of audio, held input and the debrief.
 for(const id of ['marques','lampesfin','appel','reponse'])recit.jouer(id);
 stateWrite();status();ping(true);
 const mandatory=missionReturnURL(hero,{level:8,beat:'sables-muets',suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex});if(mandatory){nextChapter.href=mandatory;nextChapter.textContent='Retour au refuge';}
 finAttendue=recit.occupe;
 if(!finAttendue)showInterludeEnd();
 return true;
}
nextChapter.addEventListener('click',()=>{nextChapter.href=missionReturnURL(hero,{level:8,beat:'sables-muets',suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex})||sablesChapter9URL(hero,location.search);});
$('interlude-stay').onclick=closeInterlude;
finishPanel.addEventListener('cancel',e=>{e.preventDefault();closeInterlude();});
function updateBroadcast(){
 const enabled=step<7;
 fieldRadio.setOnline(enabled,game?.enemies,game?.time);
 gallery?.setBroadcast(enabled);
 if(!enabled)patrols?.closeRelay();
}
function stableReset(){suitLock.clear();held=fireEdge=aimHeld=crouch=queuedJump=false;fire.reset();keys.clear();pad.reset();touch?.reset();tracks.reset();foley?.pause();}
function newGame(){
 skills.reset();fieldRadio=createFieldRadio();patrols=null;ascent=null;alarmCleared=false;serviceDoorVoice?.stop();serviceDoorVoice=null;game=new ArenaGame([],Math.random,traversal,hero);game.configureWeaponAccess({mode:'campaign',level:cycleEnforced()&&readRefugeCycle(hero)?.phase==='deployed'&&readRefugeCycle(hero)?.beat==='sables-muets'?8:2});game.enableArmorShield();game.enableProjectedShields();
 game.toSpawn=0;game.spawned=0;game.nextWave=Infinity;game.ordreTroopers=false;game.campaignArrivalPolicy=true;
 weapon.userData.setVariant(game.weaponIndex);
}
function getGallery(){
 if(!loadingGallery)loadingGallery=Promise.all([
  import('./m21-hub.js?v=archives-2-pweis1'),import('./m21-blueprints.js?v=archive-3'),
  import('./m21-archive-terminal.js?v=1'),import('./m21-upper-cave.js?v=sortie-2-fin'),art.preparer('dessous'),
 ]).then(([m,b,terminal,cave])=>{
  if(!mine)mine=buildMine(T,under);
  upperCaveKit=cave;
  gallery=m.buildSablesHub(T,under,{low,decor:false});
  gallery.ambushCanWalk=m.serviceAmbushCanWalk;
  blueprints=b.buildEnemyBlueprints(T,under,{low});printNox=b.createNoxPlanCanvas;archiveKit=terminal;return gallery;
 }).catch(e=>{loadingGallery=null;throw e;});
 return loadingGallery;
}
function spawnPatrols(){
 warmSablesGuards();
 game.enemies=[];game.wave=3;game.spawned=0;
 robotFactory??=createEnemyFactory(mats,{detail:low?'low':'high'});
 patrols=createSablesPatrols(low,step);ascent=createSablesAscent(low);ascentBandCurrent=0;nextAscentRecovery=0;
}
let ascentBandCurrent=0,nextAscentRecovery=0;
const sablesFlightBounds=Object.freeze({minX:-13.55,maxX:13.55,minZ:33.1,maxZ:60.35});
function sablesGroundRoom(x,z){return gallery.ambushCanWalk(x,z)&&gallery.roofAt(x,z,0)>=2.08;}
function openSablesSpawn(x,z,elevation,flying){
 if(!flying&&!sablesGroundRoom(x,z))return false;
 const candidate={x,z,elevation,bodyHeight:flying?PROBE.height:1.8},padding=flying?PROBE.radius:.52;
 return !colliders.some(b=>solidCollider(b)&&footprintContains(b,x,z,padding)&&bodyOverlapsHeight(candidate,b));
}
function sablesArrival(path,flying,p){
 const y=flying?PROBE.hover:0;
 const from={x:p.x,y:p.elevation+1.55,z:p.z};
 const outerSight={x:-9.10,y:5.20,z:53.15};
 const aims=[from,outerSight], aimHeight=flying?PROBE.aimHeight:1.3;
 let best=null,high=-Infinity;
 for(let i=0;i<path.length;i++){
  const [x,z]=path[i];
  if(Math.abs(p.elevation-y)<1.9&&Math.hypot(p.x-x,p.z-z)<2.1)continue;
  if(!openSablesSpawn(x,z,y,flying)||game.enemies.some(e=>Math.hypot(e.x-x,e.z-z)<1.72&&(e.form==='probe')===flying))continue;
  const to={x,y:y+aimHeight,z};
  const score=(!game.blockedByShot(aims[0],to)?8:0)+(!game.blockedByShot(aims[1],to)?3:0)-i*.2;
  if(score>high){high=score;best=[...path.slice(i),...path.slice(0,i)];}
 }
 return best;
}
function tickPatrols(){
 if(!patrols||!mine.clear||silence)return;
 const p=game.player;
 if(step>=3&&!exitReached&&onSablesServiceApproach(p,{doorOpen:gallery.isDoorOpen('service'),spiral:gallery.onSpiral(p.x,p.z,p.elevation)})){
  const source=patrols.service(game.time);
  if(source==='radio'){
   gallery.setAlarm(true);ping(true);
   say('Détecteur ! Des unités d’ORDRE arrivent en contrebas. Surveille aussi les airs.',5);
  }else if(source==='local'){
   ping(true);say('Le relais est coupé, mais il reste une garnison dans la galerie. Regarde en contrebas.',5);
  }
 }
 let alarmAlive=0,airborne=0,upperAlive=0;
 for(const e of game.enemies){
  if(e.sablesUpper){if(e.hp>0)upperAlive++;continue;}
  if(e.isServiceAmbush){if(!e.sablesNeutralized&&e.hp>0)alarmAlive++;if(e.form==='probe'&&e.hp>0)airborne++;}
 }
 const band=ascentBandCurrent=step>=3&&!exitReached&&!egressOpened&&p.z<60.6?sablesAscentBand(p):0;
 if(band){
  // If an older drone is still in a lower bay and has been out of combat
  // for several seconds, let it cycle out behind structure. Never retire
  // a drone the player can see or that is still firing.
  if(upperAlive>=(low?2:3)&&game.time>=nextAscentRecovery){
   nextAscentRecovery=game.time+2.7;
   const eye={x:p.x,y:p.elevation+1.25,z:p.z};
   const stale=game.enemies.findIndex(e=>e.sablesUpper&&e.serviceWave<band&&
    e.elevation<p.elevation-2.9&&game.time-Math.max(e.lastSeenAt??-Infinity,e.lastShotAt??-Infinity)>6.0&&
    game.blocked(eye,{x:e.x,y:e.elevation+.55,z:e.z}));
   if(stale>=0){game.enemies.splice(stale,1);upperAlive--;}
  }
  ascent?.tick({band,time:game.time,active:upperAlive,total:game.enemies.length,limit:low?9:13,
   spawn:(floor,serial)=>{
    const site=chooseSablesAscentSite({p,serial,
     canOccupy:(x,y,z)=>openSablesSpawn(x,z,y,true)&&!game.enemies.some(e=>Math.abs(e.elevation-y)<1.9&&Math.hypot(e.x-x,e.z-z)<2.05),
     isClear:(a,b)=>!game.blocked(a,b)&&!game.blocked(b,a)});
    if(!site)return false;
    const result=spawnSablesEnemy({form:'probe',path:[[site.x,site.z]],ambush:true,wave:floor,source:'palier',site},p);
    if(result&&ascent.stats().perBand[floor]===0){
     ping(true);say(floor===1?'Drone de garde, dans le vide au-dessus de toi. Repère les abris le long de la passerelle.':'Palier '+(floor+1)+' : un autre drone de garde. Baisse-toi quand il charge.',3.1);
    }
    return result;
   }});
 }
 patrols.update({step,inside:p.z>=31.5,time:game.time,enemies:game.enemies.length,alarmAlive,airborne,
  onWave:id=>{
   ping(true);
   const lines=['Équipe, répondez. Signal perdu. Envoyez une nouvelle vague.','Plus de réponse au sol. Déployez les renforts, surveillance aérienne incluse.','Intrusion confirmée. Unités suivantes, prenez le relais.'];
   say(lines[(id-2)%lines.length],3.7,'ORDRE · RADIO INTERCEPTÉE');
  },
  spawn:spec=>spawnSablesEnemy(spec,p),
 });
 if(patrols.isAlarmTriggered()&&patrols.isStopped()&&!alarmCleared&&!band&&alarmAlive===0&&!patrols.stats().localPending){
  alarmCleared=true;gallery.setAlarm(false);say('Plus de renforts. Le relais d’ORDRE est coupé.',3);
 }
}
function spawnSablesEnemy({form,path,ambush=false,wave=0,source='radio',site:upper},p){
  if(form==='trooper'){
   if(sablesGuardReady?.state==='loading')return false;
   if(sablesGuardReady?.state!=='ready')form='synth';
  }
  const flying=form==='probe',human=form==='trooper';
  if(ambush&&!upper){path=sablesArrival(path,flying,p);if(!path)return false;}
  const [x,z]=path[0];
  if(game.enemies.some(e=>Math.hypot(e.x-x,e.z-z)<1.7&&(e.form==='probe')===flying&&(!upper||Math.abs(e.elevation-upper.y)<1.9)))return false;
  const site={id:900+game.spawned,x,z,openedAt:game.time};
  // Reuse campaign damage, movement and events with these exact authored positions.
  game.activePortals=[site];game.toSpawn=1;
  try{
   game.spawnEnemy();
   const altitude=upper?.y??(flying?PROBE.hover:0);
   const e=game.enemies.at(-1),ranged=form==='synth'||flying||human,
    hp=flying?122:form==='synth'?145:form==='spectre'?131:human?104:116;
   Object.assign(e,{x,z,elevation:altitude,homeHeight:upper?Math.max(0,altitude-PROBE.hover):0,grounded:!flying,verticalSpeed:0,form,ranged,elite:false,
    hp,maxHp:hp,radius:flying?PROBE.radius:human?.45:.52,hitRadius:(flying||human)?.44:.60,aimHeight:flying?PROBE.aimHeight:human?1.32:1.3,
    speed:flying?3.58:form==='synth'?2.45:form==='spectre'?3.16:2.72,
    homeX:x,homeZ:z,lastKnownX:x,lastKnownZ:z,lastKnownHeight:0,worldBounds:flying?sablesFlightBounds:p.worldBounds,radioLinked:true});
   if(!upper)assignAuthoredRound(e,authoredRound(path,ambush?19:9));
   if(ambush){
    Object.assign(e,{isServiceAmbush:true,serviceWave:wave,serviceSource:source,
      lastKnownX:p.x,lastKnownZ:p.z,lastKnownHeight:p.elevation,lastSeenAt:game.time,awareness:'search',alertedUntil:game.time+5,
      yaw:Math.atan2(p.x-x,p.z-z)+P});
    if(!flying)e.worldCanWalk=sablesGroundRoom;
   }
   if(upper)Object.assign(e,{sablesUpper:true,radioLinked:false,attackTimer:.43+(wave%2)*.24});
   if(flying){
    e.rotorHp=Array(4).fill(probeRotorMaxHp(game.wave,false));e.rotorDestroyed=[false,false,false,false];
    e.stepCustom=(g,dt)=>{
     // Local drones can regroup upward without a new radio call. They still
     // need actual line of sight to charge or fire in the main probe AI.
     if(e.sablesUpper&&ascentBandCurrent>0&&e.awareness==='patrol')
      e.homeHeight=Math.max(e.homeHeight,Math.min(14.55,(ascentBandCurrent-1)*3.65+2.6));
     updateProbe(g,e,dt,segmentBox,g.localDarknessActive());
     const ceiling=e.sablesUpper?17.55:7.38;
     if(e.elevation>ceiling){e.elevation=ceiling;e.verticalSpeed=Math.min(0,e.verticalSpeed);}
    };
   }else{delete e.rotorHp;delete e.rotorDestroyed;}
   if(human){
    trooperInit(e,()=>game.random());e.shield=0;
    e.resolveBossDamage=({target,amount,at,source,zone})=>{
     if(target.sablesNeutralized)return 0;
     if(amount<target.hp)return amount;
     target.sablesNeutralized={at,source,zone};target.stunnedUntil=Infinity;target.shotIntent=null;
     return Math.max(0,target.hp-.001);
    };
   }
   // La garnison patrouille déjà hors de vue ; un renfort appelé par radio franchit un portail électrique.
   if(!ambush)preferCampaignPatrol(game,e);
   return true;
  }finally{game.activePortals=[];game.toSpawn=0;game.nextWave=Infinity;}
 }
async function checkpoint(wanted=null){
 if(switching)return;switching=true;
 try{
  const prev=wanted??(()=>{try{return JSON.parse(read(saveKey,'null'))}catch{return null}})();
  step=0;card=false;bulkhead=false;scanFound=false;appels=silence=finAttendue=false;mineReader.reset();egressOpened=false;exitReached=false;journal=null;nouveauRecit();openFile=null;reading=false;archiveComputer?.close();hack=null;radioLine?.removeFromParent();$('radio-progress').hidden=true;lampOn=false;descentAge=0;resetBodies();stableReset();newGame();$('archive').hidden=true;$('fade').style.opacity=0;
  if(finishPanel.open)finishPanel.close();
  if(prev?.phase==='gallery'){
   await getGallery();step=clamp(Number(prev.step)||1,1,7);appels=!!prev.appels||step>=6;nouveauRecit(prev);await art.prechauffer({camera:cam,quoi:'dessous'});card=step>=2;bulkhead=step>=3;scanFound=card||!!prev.scanFound;
   mine.takeBadge(card);mine.setGate(bulkhead,true);
   egressOpened=step===7&&Boolean(prev.egressOpened??prev.exitReached);
   exitReached=step===7&&Boolean(prev.exitReached);
   for(const id of Object.keys(gallery.doors))gallery.setDoor(id,id==='egress'&&egressOpened,true);gallery.setAlarm(false);
   gallery.setPower(step>=4);gallery.setRelay(step>=5);gallery.setArchive(step>=6);blueprints.setPowered(step>=5);
   initScene(under,'gallery');spawnPatrols();updateBroadcast();
   if(exitReached){const a=upperCaveKit.M21_UPPER_CAVE_EXIT;pose(a.x,a.z,P,a.y);}
   else if(egressOpened)pose(0,59.42,P,gallery.doors.egress.baseY);else if(step>=3)pose(0,34,P);else if(step===2)pose(9.42,9.52,-P/2);else pose(0,0,P);
   if(!exitReached&&step>=3)say(step===7?'Le relais est coupé. La sortie est en haut, au cinquième niveau.':'Secteur Zéro. Je reconnais les appels des patrouilles.');else if(!exitReached)recit.jouer('mine');
  }else{
   if(!art.pret('dehors')){$('fade').style.opacity=1;await art.preparer('dehors');await art.prechauffer({camera:cam,quoi:'dehors'});$('fade').style.opacity=0;}
   initScene(desert.scene,'surface');pose(SABLES_START.x,SABLES_START.z,-Math.atan2(SABLES_SHAFT.x-SABLES_START.x,-(SABLES_SHAFT.z-SABLES_START.z))+.29);
   tracks.reset(true);beamAt=-10;signalReference=250;$('comms').querySelector('span').dataset.tag='';recit.jouer('depart');
  }
  lampAction.set(false);
  if(wind)wind.gain.setTargetAtTime(phase==='surface'?.18:.016,audio.currentTime,.25);
  $('pw-native-load').value=1;running=true;paused=false;skillMenu.setVisible(true);document.body.classList.remove('pw-shaded');$('shade').hidden=true;pauseUI.setVisible(true);hud.setVisible(true);hud.setCompanionAvailable(true);status();camera();snapActors(0,false,false,false);decorer(0);recovery.ouvrir(phase);if(!xr?.active)renderer.render(scene,cam);
  if(exitReached)showInterludeEnd();
 }finally{switching=false;}
}
// Dehors, la recherche se fait au chaud-froid (aucun repère) ; dans la mine, le point de guidage mène à l'étape en cours.
function guideMine(){
 if(!running||paused||reading||hack||silence||mineReader.active||phase!=='gallery'||!gallery)return null;
 const doors=gallery.doors,station=key=>gallery.stations[key],par=(porte,but)=>gallery.isDoorOpen(porte)?but:{...doors[porte],y:0,label:but.label},p=game.player;
 const vers=(o,label)=>o&&{x:o.x,z:o.z,y:o.baseY??o.y??0,label};
 let but=null;
 if(!card)but=scanFound?vers({x:MINE_CARD.x,z:MINE_CARD.z,y:0},'Registre et badge'):vers(MINE_WALL_READER,'Plaque de maintenance de la mine');
 else if(!bulkhead)but=vers({x:MINE_GATE.x,z:MINE_GATE.z,y:0},'Sas d’ORDRE');
 else if(step<=3)but=par('energy',vers({x:station('power').x,z:station('power').z,y:0},'Alimentation'));
 else if(step===4||step===6)but=par('sync',vers({x:station('relay').x,z:station('relay').z,y:0},'Console radio'));
 else if(step===5)but=par('archive',vers({x:station('archive').x,z:station('archive').z,y:0},appels?'Terminal des archives':'Appels retenus'));
 else if(!exitReached){const e=doors.egress,exit=upperCaveKit?.M21_UPPER_CAVE_EXIT;but=gallery.isDoorOpen('egress')&&exit?vers(exit,'Sortie de la grotte'):vers({x:e.x,z:e.z,y:e.baseY},'Porte de sortie haute');}
 return but&&levelArrow([{id:'mine',...but}],{done:[],available:()=>true},p,yaw);
}
function near(){
 if(!running||paused||reading)return null;
 if(phase==='gallery'&&step===7&&exitReached)return ['cave-exit','Interlude réussi · Continuer'];
 if(hack||silence||finAttendue||mineReader.active)return null;const p=game.player;
 if(phase==='surface')return shaftDist(p.x,p.z)<4.35?['descend','Descendre dans la mine']:null;
 if(phase!=='gallery')return null;
 const close=(x,z,r=1.77)=>Math.hypot(p.x-x,p.z-z)<r&&p.elevation<.68;
 if(!card&&close(MINE_CARD.x,MINE_CARD.z))return ['badge','Consulter le registre et prendre le badge'];
 if(!card&&!scanFound&&scanNear(p))return ['wall-scan','Scanner la plaque sur la paroi'];
 if(!bulkhead&&close(MINE_GATE.x,MINE_GATE.z))return ['bulkhead','Déverrouiller le sas d’ORDRE'];
 if(!mine.clear)return null;
 const egress=gallery.doors.egress;
 if(upperCaveKit?.m21ReachedExit(p,{phase,step,egressOpened,doorOpen:gallery.isDoorOpen('egress')}))return ['answer','Répondre aux serres'];
 if(Math.abs(p.elevation-egress.baseY)<.73&&Math.hypot(p.x-egress.x,p.z-egress.z)<1.86&&!gallery.isDoorOpen('egress'))
  return ['door:egress',step===7?'Ouvrir la porte vers la grotte':'Examiner la porte de sortie haute'];
 for(const [id,d] of Object.entries(gallery.doors)){
  if(id==='egress'||!close(d.x,d.z,1.90))continue;
  if(gallery.isDoorOpen(id))continue;
  return ['door:'+id,({energy:'Ouvrir la salle Énergie',sync:'Ouvrir la salle Radio',archive:'Ouvrir les Archives',service:'Ouvrir la porte de l’étage'})[id]];
 }
 const use=(key)=>{const a=gallery.stations[key];return close(a.x,a.z,1.95);};
 if(use('power'))return ['power',gallery.read().power?'Consulter l’alimentation':'Rétablir l’alimentation'];
 if(use('relay'))return ['relay',step<5?'Écouter le relais avec '+speaker:step===6?'Tenir pour couper le relais':step>=7?'Consulter le bilan de l’interlude':'Vérifier l’interception'];
 const nox=blueprints?.noxStation;
 if(step>=5&&nox&&close(nox.x,nox.z,1.56))return ['nox',noxPlan?'Relire le plan de NOX-1':'Récupérer le plan de NOX-1'];
 if(use('archive'))return ['archive',step>=5&&!appels?'Entendre les appels retenus':'Ouvrir le terminal des archives'];
 return null;
}
function toggleLamp(){if(!running||paused||reading||phase==='descent')return false;lampOn=!lampOn;lampAction.set(lampOn);camera();return lampOn;}
function interact(){
 audioReady();if(hack||mineReader.active||performance.now()-finTenue<450)return;const id=near()?.[0];
 if(!id){if(phase==='gallery')toggleLamp();return;}
 if(id==='descend'){
  if(phase!=='surface')return;phase='descent';descentAge=0;descentStart=cam.position.clone();stableReset();
  void getGallery().catch(()=>{});recit.vider();recit.jouer('puits');
 }else if(id==='cave-exit'){
  showInterludeEnd();
 }else if(id==='answer'){
  finishEscape();
 }else if(id==='wall-scan'){
  if(mineReader.start(game.player)){showMineBeam();say('Je lis les anciennes marques. Reste près de la paroi.',2);}
 }else if(id==='badge'){
  card=true;scanFound=true;mine.takeBadge(true);step=Math.max(step,2);stateWrite();status();ping(true);
  say('Un badge technique, dans le tiroir du chef de poste. Quelqu’un entretenait une porte, tout au fond à l’ouest.',6);
 }else if(id==='bulkhead'){
  if(!card){say('Le lecteur attend un badge. Le chef de poste devait en avoir un, dans la galerie de droite.');return;}
  mine.setGate(true);bulkhead=true;step=Math.max(step,3);stateWrite();status();
  recit.jouer('sas');
 }else if(id.startsWith('door:')){
  const key=id.split(':')[1];
  if(key==='sync'&&!gallery.read().power){say('La console radio est hors tension. L’alimentation se trouve dans la salle Énergie, à l’ouest.');return;}
  if(key==='egress'&&step!==7){say('La porte haute obéit au relais. Il faut d’abord le couper, dans la salle Radio.');return;}
  if(key==='archive'&&!gallery.read().relay){say('Les archives obéissent au relais. Laisse-moi d’abord l’écouter, dans la salle Radio.');return;}
  gallery.setDoor(key,true);syncSolids();
  if(key==='service')serviceDoorSound();
  else if(key==='egress'){egressOpened=true;stateWrite();ping(true);}
  else ping(true);
 }else if(id==='power'){
  gallery.setPower(true);
  if(step<4){step=4;stateWrite();status();}ping(true);
  if(!recit.jouer('courant'))say('Le courant est là. La console radio est de l’autre côté du noyau.',4);
 }else if(id==='relay'){
  if(!gallery.read().power){say('La console ne répond pas. Rétablis l’alimentation.');return;}
  if(step>=7){say('La sortie se trouve au cinquième niveau. Prends la galerie technique et monte le long des murs.',6);return;}
  if(step===5){if(!recit.jouer('avantcoupure'))say(appels?'Copie d’abord les ordres au terminal des archives.':'Les appels, d’abord. Ils sont aux archives.');return;}
  if(step===6&&fromCampaign&&!noxPlan){say('Le plan d’assemblage de NOX-1 est encore dans les archives. Récupère-le avant de couper le relais.',7);return;}
  startHack(step===6?'cut':'listen');
 }else if(id==='archive'||id==='nox'){
  if(step<5){say('Il faut d’abord accéder au signal dans la salle Radio.');return;}
  if(id==='archive'){if(appels)openArchiveTerminal();else ouvrirAppels();return;}
  openFile='nox';reading=true;stableReset();document.exitPointerLock?.();
  const stamp='DOSSIER CHÂSSIS · RÉVISION 0',title='NOX-1 : plan d’assemblage';
  const lines=['Fichier source d’assemblage. Il est séparé des fiches des unités d’ORDRE.','La console ne démarre pas le châssis : elle interprète ses pièces et les contrôles requis.'];
  if(xr?.active){
   const data=readNoxPlan(),displayed=[...lines,...data.steps.map((st,i)=>(i+1)+' · '+st.title+' : '+lineForCompanion(st,hero))];
   xr.showJournal({stamp,title,lines:displayed,footer:'Garder le plan'},()=>{
    noxDecoded=true;save(decodeKey,'1');closeArchive();
   });
  }else{
   $('archive-stamp').textContent=stamp;$('archive-title').textContent=title;
   $('archive-line').textContent=lines[0];$('archive-detail').textContent=lines[1];$('archive-close').textContent='Garder le plan';
   const picture=$('archive-picture');picture.hidden=false;picture.replaceChildren();
   if(printNox){
    const diagram=printNox();diagram.setAttribute('role','img');diagram.setAttribute('aria-label','Plan d’assemblage original de NOX-1');picture.append(diagram);
   }
   $('archive-terminal-slot').hidden=true;$('archive-line').hidden=$('archive-detail').hidden=$('archive-close').hidden=false;
   $('nox-console-slot').hidden=false;$('archive').classList.remove('archive-register');$('archive').classList.add('archive-nox');
   noxConsole??=mountNoxConsole($('nox-console-slot'),{hero,onDecoded(){noxDecoded=true;save(decodeKey,'1');}});
   noxConsole.open({decoded:noxDecoded});$('archive').hidden=false;
  }
 }
}
function showMineBeam(){
 if(!radioLine){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));radioLine=new T.Line(g,new T.LineBasicMaterial({color:accent,transparent:true,opacity:.65,toneMapped:false}));radioLine.frustumCulled=false;}
 radioLine.material.color.setHex(accent);scene.add(radioLine);$('radio-progress').hidden=false;$('radio-progress').value=0;
}
function tickMineReader(dt){if(!mineReader.active)return;const outcome=mineReader.tick(dt,game.player);if(outcome){radioLine?.removeFromParent();$('radio-progress').hidden=true;if(outcome==='done'){scanFound=true;stateWrite();ping(true);say('Une trace de maintenance conduit au registre dans la galerie de droite. Le badge est encore là-bas.',5);}else say('Lecture interrompue. Approche-toi de la paroi.',2);return;}
 const a=companion?.root?.position||{x:game.player.x,y:game.player.elevation+1.4,z:game.player.z};const attr=radioLine.geometry.attributes.position;attr.setXYZ(0,a.x,a.y,a.z);attr.setXYZ(1,MINE_WALL_READER.wallX+(mineReader.progress-.5)*.8,MINE_WALL_READER.wallY-.18+mineReader.progress*.36,MINE_WALL_READER.wallZ-.035);attr.needsUpdate=true;$('radio-progress').value=mineReader.progress;
}
// Couper le relais se fait en tenant l'action ; l'écoute se fait seule, à portée.
const tenant=()=>!!xr?.active||tenue||contexteTenu||keys.has('KeyF');
document.addEventListener('pointerdown',e=>{if(!e.target?.closest?.('.pw-hud-context'))return;contexteTenu=true;const id=near()?.[0];if(id==='relay'&&step===6)interact();},true);
for(const n of ['pointerup','pointercancel'])document.addEventListener(n,()=>{contexteTenu=false;},true);
addEventListener('blur',()=>{contexteTenu=false;});
const POINTS={listen:()=>gallery.stations.relay,cut:()=>gallery.stations.relay};
function startHack(mode){
 const duree={listen:3.2,cut:4.6}[mode];hack={mode,duree,left:duree,tenir:mode!=='listen'};$('radio-progress').hidden=false;$('radio-progress').value=0;
 if(mode==='listen')say('Je me branche. Il me faut quelques secondes.',3.4);
 else if(mode==='cut'){recit.vider();if(!recit.jouer('couper'))say('Tiens bon. Je pousse avec toi.',3);}
 ping(true);radioPulseAt=0;
 if(!radioLine){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));
  radioLine=new T.Line(g,new T.LineBasicMaterial({color:0xffffff,transparent:true,opacity:.65,toneMapped:false}));radioLine.frustumCulled=false;
 }
 radioLine.material.color.setHex(0xffffff);scene.add(radioLine);
}
function finirTenue(){radioLine?.removeFromParent();$('radio-progress').hidden=true;finTenue=performance.now();}
function tickHack(dt){
 if(!hack)return;const q=POINTS[hack.mode](),p=game.player;
 if(Math.hypot(p.x-q.x,p.z-q.z)>4.1){hack=null;finirTenue();say('Liaison interrompue. Reviens.',2.4);return;}
 const rr=companion?.root;
 if(rr){rr.position.lerp(new T.Vector3(q.x+.34,1.32,q.z-.38),Math.min(1,dt*6.5));
  const attr=radioLine.geometry.attributes.position;attr.setXYZ(0,rr.position.x,rr.position.y,rr.position.z);attr.setXYZ(1,q.x+.93,1.19,q.z);attr.needsUpdate=true;
 }
 if(!hack.tenir||tenant())hack.left-=dt;
 else{hack.left=Math.min(hack.duree,hack.left+dt*.8);hack.repos=(hack.repos||0)+dt;if(hack.repos>6){hack=null;finirTenue();return;}}
 $('radio-progress').value=1-Math.max(0,hack.left)/hack.duree;
 if(game.time>radioPulseAt){ping(hack.left<1);radioPulseAt=game.time+.40;}
 if(hack.left>0)return;
 const mode=hack.mode;hack=null;finirTenue();ping(true);
 if(mode==='listen'){
  step=5;gallery.setRelay(true);blueprints.setPowered(true);gallery.setDoor('archive',true);syncSolids();recit.jouer('ecoute');
 }else if(mode==='cut'){
  step=7;updateBroadcast();art.liberer();recit.jouer('libres');
 }
 stateWrite();status();
}
// La file des appels retenus : un par page. Le dernier est le leur, et il reste seul à l'écran.
let appelLu=0;
function ouvrirAppels(){
 openFile='appels';appelLu=0;reading=true;stableReset();document.exitPointerLock?.();recit.vider();$('comms').hidden=true;couperVoix();
 if(xr?.active){const montrer=()=>{const a=FILE_APPELS[appelLu],reste=appelLu<FILE_APPELS.length-1;xr.showJournal({stamp:'APPELS RETENUS · '+NOMBRE,title:a.recu,lines:[a.de+' → '+a.a,a.texte],choices:[{label:reste?'APPEL SUIVANT':'LE GARDER',action:()=>{if(reste){appelLu++;montrer();}else xr.closeJournal();}}]},closeArchive);};montrer();return;}
 const A=$('archive');A.classList.remove('archive-nox','archive-register');A.classList.add('archive-appels');
 for(const k of ['archive-picture','nox-console-slot','archive-terminal-slot'])$(k).hidden=true;
 for(const k of ['archive-line','archive-detail','archive-close'])$(k).hidden=false;
 A.hidden=false;montrerAppel();$('archive-close').focus({preventScroll:true});
}
function montrerAppel(){
 const a=FILE_APPELS[appelLu],leur=!!a.leur;$('archive').classList.toggle('archive-leur',leur);
 $('archive-stamp').textContent=leur?a.recu:'APPELS RETENUS · '+NOMBRE+' · TRANSMIS : 0';$('archive-title').textContent=leur?a.de+' → '+a.a:a.recu;
 $('archive-line').textContent=a.texte;$('archive-detail').textContent=leur?'Reçu. Conservé. Jamais transmis.':a.de+' → '+a.a;$('archive-close').textContent=leur?'Le garder':'Appel suivant';
}
function finAppels(){
 $('archive').classList.remove('archive-appels','archive-leur');appels=true;silence=recit.jouer(sceneMessage(hero));if(!silence)say('Copie les ordres au terminal. Après, on coupe.',4);
}
// Scènes jouées en marchant : le lieu parle, jamais un repère.
function scenes(p){
 recit.tick(game.time);
 if(silence&&!recit.occupe){silence=false;say('Les ordres et les schémas sont dans le même terminal. Copie-les. Après, on coupe.',5);}
 if(finAttendue&&!recit.occupe){finAttendue=false;showInterludeEnd();}
 if(phase==='surface'){
  const d=shaftDist(p.x,p.z);if(d<182)recit.jouer('coupure');
  if(!recit.occupe){if(Math.hypot(p.x+83,p.z-66)<15)recit.jouer('autocar');else if(Math.hypot(p.x+52,p.z-34)<25)recit.jouer('onze');}
  return;
 }
 if(!exitReached&&upperCaveKit?.m21ReachedExit(p,{phase,step,egressOpened,doorOpen:gallery?.isDoorOpen('egress')})){finishEscape();return;}
 if(recit.occupe||hack||silence)return;
 if(p.z<31){
  if(p.x>5.6&&p.x<10.6&&p.z>7&&p.z<12.2)recit.jouer('lampes');
  else if(card&&p.x>10)recit.jouer('posteradio');
  else if(p.x<-8.6&&p.z>26.4)recit.jouer('tableau');
 }else if(step===7&&!exitReached){
  if(p.z<61.1&&p.elevation<15.4){if(recit.monter(p.elevation))stateWrite();}
  if(p.elevation>10&&p.z>66)recit.jouer('marques');
  if(p.elevation>10&&p.z>77)recit.jouer('lampesfin');
  if(p.elevation>10&&p.z>82.5&&recit.vu('lampesfin'))recit.jouer('appel');
 }
}
function openArchiveTerminal(){
 openFile='archive';reading=true;stableReset();document.exitPointerLock?.();
 if(xr?.active){
  const show=index=>{
   const args=archiveKit.archiveJournal(index,{change:show,copy(){copyArchive();xr.closeJournal();},close:()=>xr.closeJournal()});
   xr.showJournal(args,closeArchive);
  };
  show(0);return;
 }
 $('archive').classList.remove('archive-nox','archive-appels','archive-leur');$('archive').classList.add('archive-register');
 $('archive-stamp').textContent='ORDRE · ACCÈS LOCAL';
 $('archive-title').textContent='Terminal des archives';
 $('archive-picture').hidden=$('nox-console-slot').hidden=$('archive-line').hidden=$('archive-detail').hidden=$('archive-close').hidden=true;
 $('archive-terminal-slot').hidden=false;$('archive').hidden=false;
 archiveComputer??=archiveKit.mountArchiveTerminal($('archive-terminal-slot'),{onClose:closeArchive,onCopy(){copyArchive();closeArchive();}});
 archiveComputer.open();
}
function copyArchive(){
 if(openFile!=='archive')return;
 gallery.setArchive(true);journal='ORDRE_TRAFFIC';step=Math.max(step,6);
 say(step===7?'Ordres interceptés conservés.':'Schémas d’ORDRE copiés.'+(noxPlan?' On retourne à la console, et on coupe.':' Le plan de NOX-1 est juste à côté. Après, on coupe.'),6);
}
function closeArchive(){
 if(!reading)return;if(openFile==='appels'&&!xr?.active&&appelLu<FILE_APPELS.length-1){appelLu++;montrerAppel();return;}reading=false;noxConsole?.close();archiveComputer?.close();$('archive').hidden=true;
 if(openFile==='nox'){noxPlan=true;save(noxKey,'1');say('Le plan de NOX. Il va enfin pouvoir finir ses phrases.',5);}
 if(openFile==='appels')finAppels();
 openFile=null;stateWrite();status();
}
$('archive-close').onclick=closeArchive;
function descent(dt){
 descentAge+=dt;const v=Math.min(1,descentAge/4.7);$('fade').style.opacity=clamp((v-.67)*4,0,1);
 cam.rotation.set(-.37,yaw,0,'YXZ');cam.position.lerpVectors(descentStart,new T.Vector3(SABLES_SHAFT.x,desert.pitY-12.5,SABLES_SHAFT.z),v);weapon.visible=false;
 if(wind)wind.gain.setTargetAtTime(.18*(1-v)+.016,audio.currentTime,.21);
 if(v!==1||switching)return;
 switching=true;getGallery().then(()=>art.prechauffer({camera:cam,quoi:'dessous'})).then(()=>{
  card=bulkhead=scanFound=egressOpened=exitReached=false;mineReader.reset();step=1;mine.takeBadge(false);mine.setGate(false,true);
  for(const id of Object.keys(gallery.doors))gallery.setDoor(id,false,true);gallery.setAlarm(false);
  gallery.setPower(false);gallery.setRelay(false);gallery.setArchive(false);blueprints.setPowered(false);
  appels=false;initScene(under,'gallery');pose(0,0,P);spawnPatrols();updateBroadcast();stateWrite();status();tracks.reset();decorer(0);if(compact)art.quitterDesert();
  $('fade').animate([{opacity:1},{opacity:0}],{duration:480});$('fade').style.opacity=0;
  recit.jouer('mine');camera();
 }).catch(e=>{console.warn(e);phase='surface';$('fade').style.opacity=0;say('La galerie ne répond pas. Tu peux réessayer depuis le bord du puits.');}).finally(()=>{switching=false;});
}
function camera(){
 lamp.intensity=lampOn&&phase!=='descent'?(phase==='gallery'?41:27):0;
 if(xr?.active){resetShoulderBoom(cam);xr.syncPose();const eye=renderer.xr.getCamera();if(lamp.parent!==scene){scene.add(lamp);scene.add(lamp.target);}
  eye.getWorldPosition(lamp.position);const f=new T.Vector3();eye.getWorldDirection(f);lamp.target.position.copy(lamp.position).addScaledVector(f,6);return;}
 if(lamp.parent!==cam){cam.add(lamp,lamp.target);lamp.position.set(.13,-.085,.06);lamp.target.position.set(.01,-.16,-5);}
 const p=game.player,h=blue?1.71:1.61,eye=p.elevation+h-.53*visualStance(cam,p,game.time,{obstacles:game.obstacles,standing:h,drop:.53});
 const third=view==='third'&&rig,normal=third?65:67,optic=weaponOptic(game.weapon);
 cam.fov=optic?normal+(magnifiedFov(normal,optic.magnification)-normal)*lookAim:normal;
 cam.rotation.set(pitch,yaw,0,'YXZ');cam.position.set(p.x,eye,p.z);
 if(third){
  const a={x:p.x,y:eye-.12,z:p.z},b={x:p.x+Math.sin(yaw)*3.2+Math.cos(yaw)*.54,y:eye-Math.sin(pitch)*3.2,z:p.z+Math.cos(yaw)*3.2-Math.sin(yaw)*.54};cover.cameraEnd(b);
  let t=1;for(const o of colliders){const hit=shotIntersection(a,b,{...o,hx:o.hx+.18,hz:o.hz+.18});if(hit!==null)t=Math.min(t,Math.max(0,hit-.05));}
  t=smoothShoulderBoom(cam,t,game.time,a);
  cam.position.set(a.x+(b.x-a.x)*t,Math.max(p.elevation+.45,a.y+(b.y-a.y)*t),a.z+(b.z-a.z)*t);
 }
 if(!third)resetShoulderBoom(cam);
 if(!third)applyFPSCameraMotion(cam,game,{yaw,active:running&&phase!=='descent'});
 cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 lamp.intensity=lampOn&&phase!=='descent'?(phase==='gallery'?41:27):0;
 const ads=flatSightPose(optic,lookAim);weapon.position.set(ads.x,ads.y,ads.z);weapon.rotation.set(0,ads.yaw,ads.roll);MELEE_POSE.apply(weapon,game);
 weapon.visible=!third;cover.show(!!third);
}
function aimRay(){
 if(xr?.active)return xr.aim();const f=new T.Vector3();cam.getWorldDirection(f);
 const from=cam.position.clone(),to=from.clone().addScaledVector(f,170);let t=1;
 for(const o of colliders){const h=shotIntersection(from,to,o);if(h!==null)t=Math.min(t,h);}
 for(const e of activeCampaignEnemies(game)){const h=traceEnemyHit(from,to,e);if(h)t=Math.min(t,h.t);}
 const origin=new T.Vector3();if(!(view==='third'&&readTpsMuzzle(T,rig?.model,game.nextDualHand,origin))){
  const muzzle=weapon.userData.flashFor?.(game.nextDualHand)||weapon.userData.flash;
  if(muzzle)muzzle.getWorldPosition(origin);else origin.copy(from).addScaledVector(f,.23);
 }
 const direction=from.lerp(to,t).sub(origin);return {origin,direction:direction.dot(f)>.025?direction.normalize():f};
}
function snapActors(dt,moving,sprint,firing){
 const p=game.player,model=rig?.model;if(model){
  model.root.visible=view==='third'&&!xr?.active;model.root.position.set(p.x,p.elevation,p.z);cover.place(model.root);model.root.rotation.y=cover.yaw(yaw);
  if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
  if(model.equipmentLevel!==(game.hideoutArmorLevel||1))model.setLevel(game.hideoutArmorLevel||1);
  const visible=model.root.visible,reveal=visible&&!model.root.userData.pwPosePresented;model.root.userData.pwPosePresented=visible;const travel=campaignHeroMotion(game,{dt,ground:visible,sprintHint:sprint,suppressed:!visible});
  if(visible)model.animate(game.time,travel.moving,0,0,Number(firing),dt,{...heroFlightFlags(p),...travel,presentationSnap:travel.presentationSnap||reveal,firing:!!firing,aim:lookAim>.2,...tpsAimFrame(T,{camera:cam,enabled:true,aiming:lookAim>.2||firing,game,enemies:activeCampaignEnemies(game)})});
 }
 const found=new Set();
 for(let i=game.enemies.length-1;i>=0;i--){
  const e=game.enemies[i],hit=e.sablesNeutralized;
  if(!hit)continue;
  const o=enemyMeshes.get(e.id),source=hit.source??p;
  if(o){
   const f=guardFall({id:'sables-'+e.id,x:e.x,z:e.z,yaw:e.yaw||0,fallBounds:{x0:e.x-2.4,x1:e.x+2.4,z0:e.z-2.4,z1:e.z+2.4},
    fallWalkable:(x,z)=>openSablesSpawn(x,z,e.elevation,false)},
    {zone:hit.zone==='limb'?'jambes':hit.zone==='head'?'haut':'torse'},
    {vx:e.x-source.x,vz:e.z-source.z,power:.68},()=>game.random());
   o.position.set(f.x,e.elevation,f.z);o.rotation.y=Math.atan2(-f.dx,-f.dz);o.userData.neutralize({mode:f.kind,variant:f.kind==='genoux'?2:f.kind==='flanc'?1:0});
   sablesBodies.set(e.id,{model:o,at:game.time});enemyMeshes.delete(e.id);
   if(sablesBodies.size>(low?5:9)){const id=sablesBodies.keys().next().value;sablesBodies.get(id).model.userData.dispose();sablesBodies.delete(id);}
  }
  game.enemies.splice(i,1);
 }
 for(const body of sablesBodies.values()){
  const o=body.model;const distance=Math.hypot(o.position.x-p.x,o.position.z-p.z);
  o.visible=distance<34;
  if(o.visible&&(game.time-body.at<3||o.userData.state?.loading))o.userData.update(dt);
 }
 for(const e of game.enemies){
  found.add(e.id);let o=enemyMeshes.get(e.id);
  if(!o){o=e.form==='trooper'?createTrooperEnemy(e.id%2):robotFactory.create(e.elite,e.ranged,e.form);o.userData.form=e.form;scene.add(o);enemyMeshes.set(e.id,o);}
  o.position.set(e.x,e.elevation,e.z);o.rotation.y=e.yaw||0;o.visible=(!e.arrivalPending||!!e.arrivalVisible);o.userData.animate?.(game.time,e.phase,true,e,game.time);
  if(o.visible&&!o.userData.human)enemyDestructionFX?.mark(e,o,dt);
 }
 for(const [id,o] of enemyMeshes)if(!found.has(id)){
  const event=game.events?.find(e=>e.type==='kill'&&e.id===id);
  if(o.userData.human)o.userData.dispose?.();
  else if(event&&enemyDestructionFX){
   o.visible=true;
   enemyDestructionFX.kill(o,{id,form:event.form||o.userData.form,x:o.position.x,z:o.position.z,groundY:robotFallGround(game,o.position.x,o.position.y,o.position.z)});
  }else o.removeFromParent();
  enemyMeshes.delete(id);
 }
 enemyDestructionFX?.update(dt);
 companion?.update(dt,{game,camera:cam,escort:true,reloadGun:view==='third'?model?.gun:weapon});
}
const skillMenu=createCompanionMenu({getStatus:()=>skills.snapshot(game),onUse:id=>skills.use(id,{game,...aimRay()}),onChange(open){stableReset();if(open)document.exitPointerLock?.();}});
const hud=mountCombatHud({characterId:hero,aimView:()=>({camera:cam,view,active:running&&!reading&&!paused&&!xr?.active}),onAction:action});
const lampAction=addDesertLampAction(hud.root,toggleLamp);hud.setVisible(false);
function action(kind,value){
 if(kind==='sprint'){touchSprint=!!value;return;}if(!running||paused||phase==='descent'||reading)return;
 if(kind==='interact')interact();else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();
 else if(kind==='crouch')crouch=true;else if(kind==='melee')melee=true;else if(kind==='charge')charge=true;
}
function pause(){pauseUI.show();}
const pauseUI=createPauseMenu({title:'LES SABLES MUETS',canOpen:()=>running&&!reading&&phase!=='descent',
 onPause(){paused=true;heroAudio.stop();robotShutdownAudio.stop();stableReset();},onResume(){paused=false;},onRestart(){pauseUI.hide(false);return restart();},onCheckpoint(){return checkpoint();},onVR(){return xr?.enter();},
 onHome:async()=>{await xr?.exit();location.assign('./index.html?screen=chapters');},view:{getView:()=>view,onSelect:v=>{view=v;savePreferredView(v);},canChange:v=>!xr?.active&&(v==='fps'||!!rig)}});
pauseUI.setVisible(false);
async function restart(){stateWrite();save(saveKey,'{}');await checkpoint({phase:'surface'});}
function update(dt){
 if(phase==='descent'){recit.tick(game.time+=dt);tracks.reset();foley?.pause();suitLock.clear();descent(dt);return;}
 const xc=xr?.active?xr.controls:null,c=xc?{moveX:xc.x,moveZ:xc.z,jump:xc.jump,jumpPressed:xc.jumpPressed,interact:xc.interact,aim:xc.aim,fire:xc.fire,sprint:xc.sprint,melee:xc.melee,charge:xc.charge}:pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden}),t=touch.state;
 if(c.companion)skillMenu.setOpen(!skillMenu.isOpen);
 if(finishPanel.open){tracks.reset();foley?.pause();suitLock.clear();if(c.pause)closeInterlude();else if(c.interact)void advanceInterlude();return;}
 if(paused||reading||hud.isOpen||skillMenu.isOpen){tracks.reset();foley?.pause();suitLock.clear();return;}
 if(c.pause){pause();return;}if(c.interact)interact();if(phase==='descent'||reading)return;
 if(c.next)game.cycleWeapon();if(c.reload)game.reload();
 const sens=Number(settings.sensitivity)||1;
 yaw-=((c.lookX||0)*1.8*dt+(t.lookDX||0)*TOUCH_LOOK_YAW+touch.step(dt)*TOUCH_LOOK_HOLD)*sens;
 yaw=meleeCameraYaw(game,yaw,dt);
 pitch=clamp(pitch-((c.lookY||0)*1.35*dt+(t.lookDY||0)*TOUCH_LOOK_PITCH)*sens,-1.30,1.25);
 t.lookDX=t.lookDY=0;const x=(c.moveX||0)+t.x,z=(c.moveZ||0)+t.z;
 const aiming=!!(aimHeld||c.aim||t.aim),sprint=!aiming&&!!(c.sprint||t.sprint||touchSprint);
 lookAim+=(Number(aiming)-lookAim)*(1-Math.exp(-dt*14));
 const jump=queuedJump||c.jump||t.jump,coverMove=cover.step(game.player,colliders,{dt,x,z,yaw,allow:view==='third'&&!!rig&&!xr?.active,jump,aim:aiming||held||c.fire||t.fire});
 if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
 game.step(dt,{x,z,yaw,moveYaw:xc?.moveYaw??yaw,coverMove,sprint:!coverMove&&sprint,jump,jumpPressed:queuedJump||c.jumpPressed,crouchToggle:crouch||c.crouchToggle,
  gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:t.x!==0||t.z!==0,xrRunBlend:xc?.runBlend,xrSprintGrip:xc?.sprintGrip,xrAim:xc?.aim});
 queuedJump=crouch=false;scenes(game.player);if(phase==='gallery'){tickPatrols();portails?.sync(game,performance.now()*.001,true);}camera();
 if(melee||c.melee){const {direction}=aimRay();game.melee(direction);}if(charge||c.charge){const {origin,direction}=aimRay();game.throwCharge(origin,direction);}melee=charge=false;
 if(fireEdge)fire.press(game.time);
 const firing=fire.requested(held||t.fire||c.fire,game.weapon,game.time);if(fireEdge&&game.weapon.semiAuto)game.triggerHeld=false;fireEdge=false;
 const ammo=game.ammo[game.weaponIndex];
 if(!xr?.active&&game.suitStats?.level>=6){
  const a=aimRay();suitLock.update({game,camera:cam,origin:a.origin,direction:a.direction,viewport:canvas,enemies:activeCampaignEnemies(game)});
 }else suitLock.clear();
 if(firing||game.charge){const {origin,direction}=aimRay();suitLock.fire(game,firing,dt,origin,direction);}else{game.triggerHeld=false;game.semiPending=false;}
 if(game.ammo[game.weaponIndex]<ammo)fire.consume();
 snapActors(dt,Math.hypot(x,z)>.1,sprint,firing);
 heroAudio.update(game,settings.sound!==false);
 skills.update(dt,{game});skills.flushEffects(armor);skillMenu.refresh();
 const p=game.player,contact=tracks.step(p,yaw,dt,phase==='surface'&&shaftDist(p.x,p.z)>5.9);
 const reflection=settings.sound!==false?footfallReflection(audio,game):null;
 if(contact){
  const upperSand=phase==='gallery'&&p.elevation>11.5&&surSable(p.x,p.z,p.elevation);
  const surface=phase==='surface'||upperSand?'sand':p.z<31||upperCaveKit?.m21UpperCaveFloor(p.x,p.z)!=null&&p.elevation>10?'stone':'metal';
  if(audio&&settings.sound!==false)foley.play(surface,{destination:audio.destination,...contact,landing:contact.kind==='landing',reflection});
  const kind=(phase==='surface'&&shaftDist(p.x,p.z)>5.9)||upperSand?'sand':phase==='gallery'&&p.z<30.7?'dirt':null;
  if(contact.kind==='step')dust.step(p,yaw,contact.foot,kind,sprint);
 }
 dust.update(dt);
 for(const e of game.drainEvents()){
  if(e.type==='spotted'&&phase==='gallery'){const sender=game.enemies.find(a=>a.id===e.id);fieldRadio.report(sender,game.enemies,game.time);}
  fx?.event(e);armor?.handle(e);if(audio?.state==='running'){if(e.type==='shot'){playLaserShot(audio,e,e.power||1,game.weapon.id);xr?.haptic('shot',game.weapon.id,e.hand);}else playEnemyEvent(audio,e,{game,yaw});}
  if(e.type==='over'){running=false;document.exitPointerLock?.();showMissionFailure({onResume:()=>checkpoint()});}
 }
 fx?.update(game,dt,cam);armor?.update(game,dt);
 if(weapon.userData.index!==game.weaponIndex)weapon.userData.setVariant(game.weaponIndex);
 weapon.userData.setMovementState?.({time:game.time,dt,velocity:game.playerVelocity,yaw,pitch,grounded:p.grounded&&!p.jetpackActive,verticalSpeed:p.verticalSpeed,crouched:p.crouched,aiming:lookAim,sprinting:sprint,tracked:xr?.active||view==='third'});
 weapon.userData.setCombatState?.({weaponSpec:game.weapon,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0,reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0});
 weapon.userData.setFlash?.(running,game.time);weapon.userData.animateHands?.(Number(firing),firing?.34:.18,game.reloadRemaining>0?.8:0,dt);
 if(phase==='surface'){
  perimeter.update(p);
  const d=shaftDist(p.x,p.z);art.updateDehors();
  if(game.time>=beamAt){ping(d<34);const tag=signal(d);const span=$('comms').querySelector('span');
   if(!recit.occupe&&(game.time>noticeUntil||span.dataset.tag!==tag&&game.time>3.5)){
    const shift=d-signalReference;say(tag+' · '+(shift<-2?'Tu te rapproches.':shift>2?'Tu t’éloignes.':'Écoute les bips.'),4);span.dataset.tag=tag;signalReference=d;
   }
   beamAt=game.time+clamp(.24+d/72,.24,3.8);}
  if(d<48&&!loadingGallery)void getGallery().catch(()=>{});
 }else{tickMineReader(dt);tickHack(dt);const clear=mine.clear;mine.animate(dt);gallery.animate(game.time,dt);if(wind)wind.gain.setTargetAtTime(silence?0:p.elevation>10&&p.z>70?.07:.016,audio.currentTime,silence?.5:1.2);if(clear!==mine.clear||gallery.doorColliders().length!==doorCount)syncSolids();if(game.time>noticeUntil)$('comms').hidden=true;}
 hud.setGuide(guideMine());hud.setContext(hack?.tenir?'Tenir':near()?.[1]);hud.update(game,{journalPosition:{x:p.x,z:p.z}});
}
const portesOuvertes=id=>id==='gate'?mine?.ouverture??0:gallery?.read().doors[id]??0;
const ombres={},reserve={};let film=null,filmXr=false;
for(const [nom,s,light,direction,ignorer] of [['surface',dehors,art.lune,art.directions.dehors,art.surface],['gallery',under,art.lampe,art.directions.dessous,art.root]]){
 const maps=!profile.phone&&!profile.headset&&profile.shadows&&!low;
 ombres[nom]=createWorldShadows(T,{scene:s,renderer,light,profile:{...profile,localOnly:!maps,shadowMoveThreshold:2,mapsAllowed:()=>maps},direction});
 reserve[nom]=createLightBudget(T,s,{ignorer:[ignorer]});
}
// Lumières, zones visibles et portes du décor : une fois par image affichée.
function decorer(dt){
 if(!game)return;const p=game.player,bas=phase==='gallery'&&gallery;
 if(bas){const e=gallery.read();art.regler({power:e.powerWarmth??Number(!!e.power),relay:!!e.relay,archive:!!e.archive,broadcast:step<7,alarm:!!e.alarm});art.updateDessous(game.time,dt,p,portesOuvertes);}else art.updateDehors();
 const nom=bas?'gallery':'surface';
 ombres[nom].update(game.time,p,{maps:true,entities:[...visibleCampaignEnemies(game),p],heightAt:e=>traversal.height(e.x,e.z,game.time,(e.elevation||0)+.3)});reserve[nom].tenir();
}
function render(t,frame){
 const dt=fluide.tick(t,!!xr?.active);
 if(document.hidden||!running||switching){tracks.reset();foley?.pause();suitLock.clear();}
 if(document.hidden)return;
 if(running&&!switching){
  if(xr?.active&&frame)xr.input(frame,dt);
  if(phase==='descent')update(dt);else{const S=fluide.slices(dt);for(let i=0;running&&!switching&&i<S.count;i++)update(S.dt);}
  if(xr?.active){xr.update(dt,{kick:0,yaw:0,pitch:0},0);xr.renderScope();}
  if(switching)return;
  decorer(dt);recovery.battre(phase);
  if(film){if(filmXr!==!!xr?.active){filmXr=!!xr?.active;film.setEnabled(!filmXr);}film.update(dt,{health:(game.player.hp??100)/100});}
  updateCampaignOptics(T,renderer,scene,cam,{enabled:running&&!switching&&!paused&&!reading&&!xr?.active,walls:game?.obstacles||[],floor:game?.player?.elevation,mobile:profile.phone||profile.economy});
  if(xr?.active||(!paused&&!reading))try{renderer.render(scene,cam);}catch(error){running=false;stableReset();recovery.fermer();showMissionInterruption({error:error,mission:'sables',characterId:hero,checkpoint:true,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('resume','1');location.replace(u.href);}});}
 }
}
renderer.setAnimationLoop(render);
xr=createMissionXR({getWorld:()=>({T,scene,camera:cam,renderer,game,weapon,soldier:rig?.model.root,obstacles:colliders,accent:blue?'#80baff':'#ef91b4',createGun,createHand:()=>createGlove(gloves,{sleeve:false})}),
 getYaw:()=>yaw,setYaw:v=>{yaw=v},onFrame:render,isPaused:()=>paused||!running,onPause:pause,onResume:()=>{paused=false;pauseUI.hide(false);},onHome:()=>location.assign('./index.html?screen=chapters'),skillsInput:args=>skillMenu.xrInput(args),onExit:()=>{resize();renderer.setAnimationLoop(render);}});
touch=createPinkWarsTouch(canvas,{onFire(v){audioReady();held=v;if(v)fireEdge=true;},onJump(){queuedJump=true},onInteract:interact,onReload:()=>action('reload'),onNext:()=>action('next'),onCrouch:()=>action('crouch'),onPause:pause,swipeLook:true});
canvas.addEventListener('pointerdown',e=>{audioReady();if(!running||paused||reading||phase==='descent'||e.pointerType!=='mouse')return;
 if(e.button===2){aimHeld=true;return;}if(e.button!==0)return;
 if(document.pointerLockElement!==canvas){try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}return;}
 held=fireEdge=true;
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerup',e=>{if(e.button===2)aimHeld=false;else if(e.button===0)held=false;});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas){held=aimHeld=false;keys.clear();}});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!paused&&!reading&&phase!=='descent'){
 yaw-=e.movementX*.00235*(settings.sensitivity||1);pitch=clamp(pitch-e.movementY*.00235*(settings.sensitivity||1),-1.30,1.25);
 }});
document.addEventListener('keydown',audioReady,{passive:true});
document.addEventListener('touchend',audioReady,{passive:true,capture:true});
document.addEventListener('keydown',e=>{
 if(!running||paused||finishPanel.open)return;
 if(reading){
  if(openFile==='archive'){if(archiveComputer?.key(e))e.preventDefault();}
  else if(['KeyF','Escape'].includes(e.code)){e.preventDefault();closeArchive();}
  return;
 }
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(!e.repeat){
  if(e.code==='Escape')pause();else if(e.code==='KeyF')interact();else if(e.code==='KeyL')toggleLamp();
  else if(e.code==='KeyC')action('crouch');else if(e.code==='KeyE')action('next');else if(e.code==='KeyR')action('reload');
  else if(e.code==='KeyX')action('melee');else if(e.code==='KeyB')action('charge');
 }
 keys.add(e.code);
});
document.addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',stableReset);document.addEventListener('visibilitychange',()=>{if(document.hidden){tracks.reset();foley?.pause();}});
try{if(params.get('fresh')!=='1'&&JSON.parse(read(saveKey,'null'))?.phase==='gallery')$('start').textContent='Reprendre l’interlude';}catch{}
recovery.surveiller(canvas,{manual:true,sauver:()=>{if(running)stateWrite();},echec:e=>{running=false;stableReset();recovery.fermer();showMissionInterruption({error:e,mission:'sables',characterId:hero,checkpoint:true,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('resume','1');location.replace(u.href);}});}});
// Tout est prêt avant le premier pas : dehors et dessous pour une partie neuve, dessous seul pour une reprise.
{const quoi=repriseGalerie?'dessous':'tout';
 await art.preparer(quoi,{etape:(i,n)=>{avancement(.14+.56*i/n);$('status').textContent='Décor · '+i+' / '+n;}});
 await art.prechauffer({camera:cam,quoi,etape:(i,n)=>{avancement(.70+.18*i/n);$('status').textContent='Préparation de l’image · '+i+' / '+n;}});}
try{film=mountFilmLook({canvas,low,graded:()=>!!renderer?.fpsPresentation?.stats?.().enabled});}catch(e){console.warn('Sables / image',e);}
$('pw-native-load').value=.88;$('start').disabled=false;$('status').textContent=rendererLabel(renderer)+' · '+(low?'profil léger':'prêt à jouer');
$('start').onclick=async()=>{audioReady();$('start').disabled=true;try{await checkpoint(params.get('fresh')==='1'?{phase:'surface'}:null);}catch(e){$('start').disabled=false;console.error(e);showMissionInterruption({error:e,mission:'sables',characterId:hero});}};
void installPinkWarsSoldier(T,desert.scene,hero,mats).then(r=>{rig=r;scene.add(r.model.root);r.model.root.visible=false;}).catch(e=>console.warn('Sables / modèle 3P',e));
if(qa)window.__PINK_M21={
 heroMotion:()=>{const p=game?.player,m=rig?.model;return p&&{time:game.time,player:{x:p.x,y:p.elevation,z:p.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,motion:m?.nativeMotion||null,speed:m?.locomotion?.speed??null,distance:m?.locomotion?.gait?.distance??null,crouched:p.crouched,grounded:p.grounded};},
 state:()=>({damageFX:enemyDestructionFX?.stats(),suit:game?.hideoutArmorLevel,jetpack:game?.player.jetpackActive,boundary:perimeter.stats(),dust:dust.stats(),decor:art.stats(),recit:recit?.vues,etage:recit?.etage,appels,silence,obstacles:colliders.length,hero,phase,step,card,scanFound,wallScan:mineReader.active?mineReader.progress:null,bulkhead,egressOpened,exitReached,noxPlan,noxDecoded,hack:hack?.mode??null,radio:fieldRadio.read(),gateClear:mine?.clear,tracks:tracks.count,game:!!game,running,pose:game&&{x:game.player.x,z:game.player.z,y:game.player.elevation},lampOn,signal:game&&signal(shaftDist(game.player.x,game.player.z)),archive:journal,models:!!rig,enemies:game?.enemies.map(e=>({id:e.id,form:e.form,x:e.x,z:e.z,y:e.elevation,ambush:!!e.isServiceAmbush,wave:e.serviceWave??0,source:e.serviceSource,visible:enemyMeshes.get(e.id)?.visible,modelLoaded:e.form!=='trooper'||!!enemyMeshes.get(e.id)?.userData.state?.actor,grounded:e.grounded,rotors:e.rotorHp})),power:gallery?.read(),stats:gallery?.stats,patrols:patrols?.stats(),ascent:ascent?.stats(),mineStats:mine?.stats,audio:foley?.stats(),acoustics:laserRoomState(audio),draws:renderer.info.render.calls}),
 walk:(x,z,count=1)=>{yaw=Math.atan2(game.player.x-x,game.player.z-z);for(let i=0;i<count;i++){keys.add('KeyW');update(1/60);}keys.delete('KeyW');},
 locate:(x,z,a)=>{pose(x,z,a??yaw);perimeter.update(game.player,phase==='surface');camera();},
 seek:(i)=>{if(phase!=='descent')throw Error('not descending');for(let k=0;k<i;k++)descent(.08);},
 joueur:()=>game.player,
 image:()=>{camera();snapActors(0,false,false,false);decorer(.016);renderer.render(scene,cam);},
 vue:(x,y,z,tx,ty,tz)=>{const q=game.player;Object.assign(q,{x,z,elevation:Math.max(0,y-1.6)});for(let i=0;i<60;i++)gallery?.animate(game.time+=.05,.05);art.updateDessous&&decorer(1);art.directions&&phase==='gallery'&&art.updateDessous(game.time,1,q,portesOuvertes,performance.now()+9e3);weapon.visible=false;companion&&(companion.root.visible=false);if(rig)rig.model.root.visible=false;cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.updateMatrixWorld(true);renderer.render(scene,cam);},
 view:(x,y,z,tx,ty,tz)=>{weapon.visible=false;cam.position.set(x,y,z);cam.lookAt(tx,ty,tz);cam.updateMatrixWorld(true);renderer.render(scene,cam);},
 ground:meshHeight,surface:()=>desert.solids,murs:()=>murs,art,recit:()=>recit,tenir:v=>{tenue=v;},
 serviceQA:()=>({
  doorBlocked:colliders.some(c=>c.doorID==='service'),
  alarmCleared,
  relayOnline:fieldRadio.read().online,
  lines:game.enemies.filter(e=>e.isServiceAmbush).map(e=>{
   const from={x:game.player.x,y:game.player.elevation+1.55,z:game.player.z},to={x:e.x,y:e.elevation+e.aimHeight,z:e.z};
   return {id:e.id,clear:!game.blockedByShot(from,to),reverseClear:!game.blockedByShot(to,from),shotAt:e.lastShotAt??null};
  })
 }),
 viewMode:mode=>{view=mode;camera();},
 keys:(key,pressed,frames)=>{if(pressed)keys.add(key);else keys.delete(key);for(let i=0;i<frames;i++)update(1/60);},
 jetVisual:()=>{let flame=0,smoke=0;rig?.model.root.traverseVisible(o=>{if(o.name==='Jetpack / flame')flame++;if(o.name==='Jetpack / smoke particles')smoke=o.count;});return {flame,smoke};},
 damageFirst:(ratio=1,id)=>{const a=id==null?game.enemies[0]:game.enemies.find(e=>e.id===id);if(!a)return null;game.damageEnemy(a,(a.shield||0)+a.hp*ratio,{x:a.x,y:a.elevation+a.aimHeight,z:a.z},'torso',1);return {x:a.x,y:a.elevation,z:a.z};},near,interact,checkpoint,idle:n=>{for(let i=0;i<n;i++)update(1/60)},god:()=>{game.invulnerable=1e6},stop:()=>renderer.setAnimationLoop(null),trackCount:()=>tracks.count,doors:()=>gallery?.doors,nox:()=>blueprints?.noxStation};
