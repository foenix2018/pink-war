import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {createCampaignVoicePlayer} from './campaign-voice.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(1,'creuset');
import {missionReturnURL} from './refuge-mission-cycle.js';
import {createMissionFootfallAudio} from './mission-footfall-audio.js';
import {creusetAcousticRoom,creusetFootfallMaterial} from './rebuilt-footfall-materials.js';
import {walkingSurface} from './surface-steps.js';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {trackArmorTarget} from './armor-contact.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {helmetRemoved} from './helmet-state.js';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {createCreusetGuide,creusetGuideGoal} from './m01-creuset-guidance.js';
import {dressRebuiltFPSArms} from './fps-outfit-arms.js';
import {createCreusetWavePads} from './m01-creuset-wave-pads.js?v=1';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,traceEnemyHit} from './game-logic.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=human-1';
const suitLock=createSuit6TargetLock(T,{traceEnemyHit});
import {createCreusetMonde} from './m01-creuset-monde.js?v=blender-2-optique-1';
import {createGraphicsRecovery} from './graphics-recovery.js';
import {createLightBudget} from './light-budget.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {CREUSET_DEFENSES,creusetDefenseObstacles} from './m01-creuset-defenses.js?v=blender-1';
import {createM01Defenses} from './m01-defenses.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {createSoftShadowCoverage} from './soft-shadow-coverage.js';
import {creusetNextURL} from './m01-creuset-route.js?v=1';
import {addHideoutDebrief} from './hideout-links.js';
import {CREUSET_STAGES,readCreusetSave,writeCreusetSave,createCreusetSequence,creusetHandoffPrompt} from './m01-creuset-state.js?v=reacteur-2';
import {createCompatibleRenderer,graphicsProfile,rendererLabel,renderPixelRatio} from './renderer-policy.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {frameDelta} from './frame-timing.js';
import {createArmorFeedback,MELEE_POSE} from './armor-feedback.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {campaignHeroMotion} from './campaign-hero-motion.js';
import {mountDebriefGamepad} from './debrief-gamepad.js';
import {createHelmetAir} from './helmet-air.js';
import {mountCombatHud} from './combat-hud.js?v=accroupi-fixe-1-charge-3';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createEnemyFactory} from './enemies.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
import {preferCampaignPatrol} from './campaign-physical-arrivals.js';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {createGlove} from './hands.js';
import {characterForId} from './characters.js';
import {buildGun,attachViewmodelLight,weaponOptic} from './weapons.js';
import {flatSightPose,magnifiedFov} from './optics.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js';
import {createSceneCeilingProbe} from './player-ceiling.js';
import {createFireBuffer} from './fire-input.js';
import {playEnemyEvent,playLaserShot,loadCombatSamples,loadRealLaserSample} from './laser-sound.js';
import {CREUSET_CERBERE_SCALE_FACTOR,CREUSET_CERBERE_STAGE,eclairerCerbere,isCreusetCerbereWave,spawnCreusetCerbere} from './m01-creuset-cerbere.js?v=blender-1';
import {CERBERE_ASSET} from './m01bis-cerbere-config.js';
import {bindM01CerbereModel} from './m01bis-cerbere.js?v=creuset-calibre-2';
import {createCreusetRadio} from './m01-creuset-dialogue.js?v=1';
import {createMissionXR} from './mission-xr.js';

const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const canStore=()=>{try{return localStorage}catch{return null}},store=canStore();
const hero=(params.get('character')||store?.getItem('pink-war-character'))==='lylu'?'lylu':'ghju',blue=hero==='lylu',speaker=blue?'Cara':'Gaby';
const settings=(()=>{try{return JSON.parse(store?.getItem('rosee-settings')||'{}')||{}}catch{return {}}})();
const env={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints};
// Les matières cuites dans Blender passent par WebGL, comme le reste du niveau 1.
const profile={...graphicsProfile(env,params.get('quality')||settings.quality||'auto',true),preferWebGL:true};
const low=profile.phone||profile.headset||['low','performance'].includes(profile.artQuality);
document.documentElement.dataset.universe=blue?'blue':'pink';
$('next').href=creusetNextURL(hero,params);
$('pw-native-load').value=.08;
const {renderer,canvas}=await createCompatibleRenderer({canvas:$('game'),WebGL:WebGLRenderer,WebGPU:T.WebGPURenderer,profile}).catch(error=>{showMissionInterruption({error,mission:1,characterId:hero});throw error;});
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.outputColorSpace=T.SRGBColorSpace;
const scene=new T.Scene();scene.background=new T.Color(0x040505);scene.fog=new T.FogExp2(0x0b0908,.0095);
const compact=low||profile.economy===true;
const recovery=createGraphicsRecovery({page:'creuset'});
const world=createCreusetMonde(T,scene,{compact,renderer,economie:recovery.economie});
// Lumière reçue par les personnages et leurs ombres portées ; le décor, lui, garde sa lumière cuite.
const sky=new T.DirectionalLight(0xffb074,0),skyDirection=new T.Vector3(18,56,-14);sky.position.copy(skyDirection);scene.add(sky);
const shadowCoverage=createSoftShadowCoverage(T,scene,{compact:true});
const shadowWorld=createWorldShadows(T,{scene,renderer,light:sky,profile:{...profile,localOnly:low,shadowMoveThreshold:1.6},direction:skyDirection});
const shadowScene={player:null,enemies:[],obstacles:[],time:0,surfaceHeight:(x,z)=>world.height(x,z)};
let defenses=null;
let portails=null;
const selectWavePads=createCreusetWavePads(world),guide=createCreusetGuide(world);
const cam=new T.PerspectiveCamera(67,1,.065,370);cam.rotation.order='YXZ';scene.add(cam);
const accent=blue?0x65b9ff:0xff7bab;
const metal=(color,roughness=.54,metalness=.6)=>new T.MeshStandardMaterial({color,roughness,metalness}),glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
const mats={dark:metal(0x17202b),iron:metal(0x45535d),black:metal(0x101a22),cyan:glow(0x58dde5),white:glow(0xcdedef),
 armor:metal(blue?0x356fa6:0xb64472),armorLight:metal(blue?0xb6d9e8:0xdec3cf),steel:metal(0x39464d),rose:glow(accent),pale:glow(0xe4f0ff),violet:glow(0x7d89ef),monster:metal(0x41494f),monsterFace:metal(0x12161a)};
const gloves={astraHero:hero,fabric:metal(0x222736,.86,.05),plate:mats.armor,trim:mats.armorLight,glow:mats.rose,accent:mats.cyan,metal:mats.iron};
const createGun=()=>buildGun({mats,gloves,sleeve:true,makeFlash:()=>{const f=new T.Mesh(new T.SphereGeometry(.062,8,6),mats.rose);f.visible=false;return f;}});
const weapon=createGun(),outfitArms=dressRebuiltFPSArms(T,weapon,characterForId(hero),{loadHeroTexture:compact?createRefugeHeroTextureLoader(T,640):undefined});cam.add(weapon);attachViewmodelLight(cam,{rim:accent});
const lamp=new T.SpotLight(0xffefd7,0,26,.54,.60,1.35);lamp.position.set(.13,-.07,.08);lamp.target.position.set(.02,-.16,-5);cam.add(lamp,lamp.target);
const companion=createCampaignPlayerCompanion(T,scene,hero),fx=createCampaignCombatEffects(T,scene,hero,{low});
const pad=createPinkWarsInput(),fire=createFireBuffer(),cover=createPlayerCover(),factory=createEnemyFactory(mats,{detail:low?'low':'high'}),keys=new Set();
const footfalls=createMissionFootfallAudio({surfaces:['metal','concrete','stone','wood']});
const hostiles=new Map(),sounds={audio:null},lampes=createLightBudget(T,scene,{ignorer:[world.root]});
// Affichage retiré par le téléphone : la page repart au dernier point de contrôle, avec des textures plus légères.
function renderInterruption(error){running=false;recovery.fermer();showMissionInterruption({error:error,mission:1,characterId:hero,checkpoint:true,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('resume','1');location.replace(u.href);}});}
recovery.surveiller(canvas,{manual:true,echec:renderInterruption});
let sessionCheckpoint=false,exitReady=false,nextHeat=0;
let bossModel=null,bossGlow=null,bossActor=null,bossTask=null,bossRetryAt=0,bossGate=-1,bossRequestAt=null;
function loadBoss(){
 if(bossTask||bossModel||game.time<bossRetryAt)return;
 bossTask=Promise.all([import('./vendor/addons/loaders/GLTFLoader.js'),import('./vendor/addons/libs/meshopt_decoder.module.js')])
   .then(([{GLTFLoader},{MeshoptDecoder}])=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(CERBERE_ASSET))
   .then(asset=>{bossModel=bindM01CerbereModel(T,asset,CREUSET_CERBERE_SCALE_FACTOR);bossGlow=eclairerCerbere(bossModel.root,world.reacteur);})
   .catch(()=>{bossRetryAt=(game?.time??0)+6;})
   .finally(()=>{bossTask=null;});
}
const pausesafe=()=>{suitLock.clear();keys.clear();fire.reset();pad.reset();touch?.reset();held=aimHeld=jumpEdge=crouch=melee=charge=touchSprint=false;};
const traversal={bounds:world.bounds,routes:world.routes??[],lifts:world.lifts??[],
 height:(x,z,_time,maxY)=>world.height(x,z,maxY),
 surfaces:(x,z)=>world.surfaces?.(x,z)??[{id:'creuset-deck',height:world.height(x,z),surface:creusetFootfallMaterial(world.stageAt(x,z),{x,z})}],
 routeForSurface:(id)=>world.routeForSurface?.(id)??null,traceGround:world.traceGround,canWalk:(x,z,r,p)=>world.canWalk(x,z,r,p),maxMoveStep:.32};
let game,seq,xr,touch,rig,visualSuit=0,view=['fps','third'].includes(params.get('view'))?params.get('view'):readPreferredView(),running=false,paused=false,yaw=0,pitch=0,last=0,
 held=false,aimHeld=false,jumpEdge=false,crouch=false,melee=false,charge=false,touchSprint=false,lookAim=0,
 colliders=[],cameraColliders=[],gateSignature=-1,gateDone=0,lampOn=false,noticeEnd=0,lastSign='';
const queries=params.has('debug');
// Les deux premières salles suffisent pour jouer ; les suivantes arrivent pendant la descente, et une porte attend toujours la sienne.
async function chargerCreuset(){
 const liste=world.travaux,dire=i=>{$('pw-native-load').value=.24+.50*Math.min(i,2)/2;$('status').textContent='Préparation du Creuset · '+Math.min(i,liste.length)+' / '+liste.length+' salles';};
 dire(0);for(let i=0;i<2;i++){await world.charger(liste[i].id);dire(i+1);}
 void (async()=>{for(let i=2;i<liste.length;i++)for(let attente=1200;;attente=Math.min(8000,attente*1.6))try{await world.charger(liste[i].id);if(!running)$('status').textContent=(i+1)+' / '+liste.length+' salles prêtes';break;}catch(error){console.warn('Salle du Creuset : nouvel essai',liste[i].id,error);await new Promise(r=>setTimeout(r,attente));}})();
}
const settingsView={getView:()=>view,onSelect:v=>{view=v;savePreferredView(v);},canChange:v=>!xr?.active&&(v==='fps'||!!rig)};
const dialogueVoice=createCampaignVoicePlayer({getContext:()=>sounds.audio,enabled:()=>settings.sound!==false&&running&&!paused&&!document.hidden});
window.addEventListener('pagehide',()=>dialogueVoice.dispose());
const showRadio=(who,msg,seconds)=>{dialogueVoice.play({speaker:who,text:msg});$('comms').textContent=who+' : '+msg;$('comms').hidden=false;noticeEnd=(game?.time||0)+seconds;};
const radio=createCreusetRadio(hero,showRadio,mood=>companion.say(mood,{audio:sounds.audio,sound:settings.sound!==false&&sounds.audio?.state==='running'}));
const textNotice=(msg,seconds=4,urgent=false)=>{
 if(urgent)radio.interrupt();
 if(!radio.protecting(game?.time||0))showRadio(speaker,msg,seconds);
};
function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,w,h));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
addEventListener('resize',resize);resize();
function audioReady(){
 if(settings.sound===false)return;
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  if(!sounds.audio){sounds.audio=new C();void loadCombatSamples(sounds.audio);void loadRealLaserSample(sounds.audio);}
  footfalls.unlock(sounds.audio);
  if(sounds.audio.state==='suspended')void sounds.audio.resume();
 }catch{}
}
function syncGateCollision(force=false){
 const all=(1<<world.gateBoxes.length)-1,next=gateDone>0?(1<<gateDone)-1:0;
 const mask=all&~(next&world.gateOpenMask()&~(bossGate>=0?1<<bossGate:0)),signature=mask|(world.archiveLiftOpenness()<.82?all+1:0);
 if(!force&&signature===gateSignature)return;
 gateSignature=signature;
 colliders=[...world.collisionSolids,...creusetDefenseObstacles(),...world.fermetures(mask)].map(o=>({...o,y:o.y??o.baseY??0}));
 game.replaceObstacles(colliders);colliders=game.obstacles;cameraColliders=colliders.map(b=>({...b,hx:b.hx+.14,hz:b.hz+.14}));guide.setCollision(colliders,mask);
}
function completeGate(count){
 gateDone=count;world.setGates(count,bossGate);syncGateCollision(true);
}

function reset(mode='saved'){
 footfalls.reset();
 const saved=mode==='fresh'?{checkpoint:false,completed:false}:readCreusetSave(hero,store);
 if(mode==='fresh')writeCreusetSave(hero,saved,store);
 if(mode==='fresh')sessionCheckpoint=false;
 const use={...saved,checkpoint:saved.checkpoint||sessionCheckpoint,completed:false};
 seq=createCreusetSequence(use);
 for(const o of hostiles.values())o.removeFromParent();hostiles.clear();
 bossActor=null;bossGate=-1;bossRetryAt=0;bossRequestAt=null;bossModel?.root.removeFromParent();bossModel?.reset();
 game=new ArenaGame([],Math.random,traversal,hero);game.acousticRoomAt=eye=>creusetAcousticRoom(world.stageAt(eye.x,eye.z));game.configureWeaponAccess({mode:'campaign',level:1});
 game.enableArmorShield();game.enableProjectedShields();game.helmetRequired=true;helmetAir.reset();game.playerCeiling=createSceneCeilingProbe(T,scene);
 game.nextWave=Infinity;game.toSpawn=0;game.spawned=0;game.ordreTroopers=false;game.campaignArrivalPolicy=true;
 portails??=createCampaignArrivalPresentation(T,scene,{renderer,low,getContext:()=>settings.sound!==false&&!document.hidden?sounds.audio:null,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>settings.sound!==false&&running&&!paused});portails.reset();
 game.campaignPropTarget=(a,b,max)=>{const hit=world.impactRoche(a,b,max);return hit&&hit.t<max?{t:hit.t,normal:hit.normal,surface:hit.surface}:null;};
 defenses??=createM01Defenses(T,scene,{notice:(m,s)=>textNotice(m,s),nets:CREUSET_DEFENSES});defenses.reset();defenses.lier(game);lightTime=0;
 game.wave=2+Math.floor(seq.snapshot().stage/2);
 const p=use.checkpoint?world.checkpoint:world.start;
 Object.assign(game.player,{x:p.x,z:p.z,elevation:p.y,grounded:true,verticalSpeed:0,worldBounds:world.bounds});
 yaw=p.yaw??Math.PI;pitch=0;lampOn=false;lookAim=0;noticeEnd=0;lastSign='';last=0;exitReady=false;nextHeat=0;
 completeGate(seq.snapshot().stage);pausesafe();cover.reset?.();
 weapon.userData.setVariant(game.weaponIndex);syncSuit();outfitArms?.fit();
 for(const id of ['shade','comms'])$(id).hidden=true;
 for(const id of ['failure','finish'])if($(id).open)$(id).close();
 $('creuset-meta').hidden=false;$('creuset-crosshair').hidden=false;
 running=true;paused=false;document.body.classList.remove('pw-shaded');recovery.ouvrir(world.stats.zone);
 hud.setVisible(true);hud.setCompanionAvailable(true);pause.setVisible(true);
 radio.reset();companion.stopSpeaking();radio.launch('descente',game.time);ui();
}
function isNear(a,p,dist=2.3){return a&&Math.abs((a.y??p.elevation)-p.elevation)<1.35&&Math.hypot(p.x-a.x,p.z-a.z)<(a.radius??dist);}
function objectivePoint(snap){
 const station=world.stations[snap.stage];if(!station)return null;
 return station.controls[snap.commands]??station;
}
const currentSector=(stage,p)=>stage<CREUSET_STAGES.length&&
 (world.stageContains?.(stage,p.x,p.z)??(p.z>=(world.gateBoxes[stage-1]?.z??world.bounds.minZ)-.38&&
 p.z<=(world.gateBoxes[stage]?.z??world.bounds.maxZ)+.38));
function approach(snap=seq.snapshot()){
 const station=world.stations[snap.stage],p=game.player;
 if(exitReady)return world.archiveLiftOpenness()>=.82&&isNear(world.exit,p,1.9)?['exit','Prendre le monte-charge des Archives']:null;
 if(!station)return null;
 const near=a=>isNear(a,p);
 if(snap.stage===1&&snap.commands===0&&snap.readyCommand&&near(station.alternate))return ['stealth','Dériver le sas par le passage latéral'];
 if(snap.readyCommand&&near(objectivePoint(snap))){if(snap.stage===2&&snap.commands===2&&!world.machineryStopped())return null;return ['control',snap.nextCommand];}
 return null;
}
function interact(){
 if(!running||paused||!game)return;
 const use=approach();if(!use)return;
 if(use[0]==='exit'){completeMission();return;}
 if(use[0]==='control'||use[0]==='stealth'){
  const prior=seq.snapshot();
  if(seq.command(use[0]==='stealth'?'stealth':'bridge')){
   const after=seq.snapshot();
   textNotice(prior.stage===1&&prior.commands===0
    ?after.route==='stealth'?'Dérivation passive engagée. Une patrouille ne sera pas alertée.':'Relance du sas. Les capteurs ont repéré le mouvement.'
    :prior.stage===2&&prior.commands===0?'Premier convoyeur isolé.':
     prior.stage===2&&prior.commands===1?'Portique des vérins arrêté.':
     prior.stage===4?'Alimentation coupée. Attends le refroidissement, le sas se déverrouillera automatiquement.':
     prior.stage===5?'Circuit du palier alimenté. Sécurise la passerelle avant de monter.':
     prior.stage===6?'Le réacteur relance le gardien. Prépare-toi.':'Commande validée.',3.2);
  }
 }
}
function action(kind,v){
 if(kind==='sprint'){touchSprint=Boolean(v);return;}
 if(!running||paused)return;
 if(kind==='interact')interact();else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();
 else if(kind==='crouch')crouch=true;else if(kind==='melee')melee=true;else if(kind==='charge')charge=true;
 else if(kind==='lamp')lampOn=!lampOn;
}
const armorFx=createArmorFeedback({T,scene,camera:cam,renderer,getGame:()=>game,getModel:()=>rig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!xr?.active,low,accent:blue?0x80baff:0xef91b4,listener:()=>game?.player,
 audio:()=>settings.sound!==false&&sounds.audio?.state==='running'?sounds.audio:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
const helmetAir=createHelmetAir();
const hud=mountCombatHud({characterId:hero,aimView:()=>({camera:cam,view,active:running&&!paused&&!xr?.active}),onAction:action});
const pause=createPauseMenu({title:'LE CREUSET DES CENDRES',canOpen:()=>running,
 onPause(){paused=true;pausesafe();},onResume(){paused=false;last=0;},onRestart(){pause.hide(false);reset('fresh');},onCheckpoint(){reset();},
 onVR(){return xr?.enter();},onHome:async()=>{await xr?.exit();location.assign('./index.html');},view:settingsView});
pause.setVisible(false);hud.setVisible(false);
touch=createPinkWarsTouch(canvas,{onFire(v){audioReady();held=v;if(v)fire.press(game?.time||0);},onJump:()=>{jumpEdge=true;},onInteract:interact,
 onNext:()=>action('next'),onReload:()=>action('reload'),onCrouch:()=>action('crouch'),onPause:()=>pause.show(),swipeLook:true,
 onAimView:a=>{const to=a==='enter'?'fps':'third';if(view===to||!settingsView.canChange(to))return false;settingsView.onSelect(to);return true;}});
function setCamera(dt,aiming){
 const p=game.player,eye=p.elevation+(blue?1.71:1.61)-.53*visualStance(cam,p,game.time,{obstacles:game.obstacles,standing:blue?1.71:1.61,drop:.53,tracked:!!xr?.active}),third=view==='third'&&rig&&!xr?.active;
 cam.position.set(p.x,eye,p.z);cam.rotation.set(pitch,yaw,0,'YXZ');
 lookAim+=(Number(aiming)-lookAim)*(1-Math.exp(-dt*13));
 const optic=weaponOptic(game.weapon),fov=third?64:67;cam.fov=optic?fov+(magnifiedFov(fov,optic.magnification)-fov)*lookAim:fov;
 if(third){
  const a={x:p.x,y:eye-.11,z:p.z},b={x:p.x+Math.sin(yaw)*3.1+Math.cos(yaw)*.50,y:eye-Math.sin(pitch)*3.1,z:p.z+Math.cos(yaw)*3.1-Math.sin(yaw)*.50};cover.cameraEnd(b);
  let u=1;for(const bx of cameraColliders){const t=shotIntersection(a,b,bx);if(t!==null)u=Math.min(u,Math.max(0,t-.05));}
  u=smoothShoulderBoom(cam,u,game.time,a);
  cam.position.set(a.x+(b.x-a.x)*u,a.y+(b.y-a.y)*u,a.z+(b.z-a.z)*u);
 }
 if(!third)resetShoulderBoom(cam);
 if(!third)applyFPSCameraMotion(cam,game,{yaw,active:running&&!paused,tracked:!!xr?.active});
 lamp.intensity=lampOn?37:0;cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
 const ads=flatSightPose(optic,lookAim);weapon.position.set(ads.x,ads.y,ads.z);weapon.rotation.set(0,ads.yaw,ads.roll);MELEE_POSE.apply(weapon,game);weapon.visible=!third;cover.show(Boolean(third));
}
function aimRay(){
 if(xr?.active)return xr.aim();
 const f=new T.Vector3();cam.getWorldDirection(f);
 const from=cam.position.clone(),to=from.clone().addScaledVector(f,125);let t=1;
 for(const o of colliders){const h=shotIntersection(from,to,o);if(h!==null)t=Math.min(t,h);}
 for(const e of activeCampaignEnemies(game)){const h=traceEnemyHit(from,to,e);if(h)t=Math.min(t,h.t);}
 const origin=new T.Vector3();
 if(!(view==='third'&&readTpsMuzzle(T,rig?.model,game.nextDualHand,origin))){
  const muzzle=weapon.userData.flashFor?.(game.nextDualHand)||weapon.userData.flash;
  if(muzzle)muzzle.getWorldPosition(origin);else origin.copy(from).addScaledVector(f,.23);
 }
 const direction=from.lerp(to,t).sub(origin);return {origin,direction:direction.dot(f)>.025?direction.normalize():f};
}
function wave(stage,round,route){
 if(isCreusetCerbereWave(stage,round)){
  if(bossActor)return true;
  if(game.enemies.length||!currentSector(stage,game.player))return false;
  if(!bossModel){
   bossRequestAt??=game.time;loadBoss();
   if(game.time-bossRequestAt<9)return false;
  }
  bossActor=spawnCreusetCerbere(game,world);bossGate=stage-1;completeGate(gateDone);
  if(bossModel)scene.add(bossModel.root);
  radio.launch('cerbere',game.time);
  return true;
 }
 const p=game.player,available=selectWavePads(stage,round,p,game.enemies);
 const cap=low?5:7;if(game.enemies.length>=cap||!available.length)return false;
 const quantity=Math.min(cap-game.enemies.length,Math.max(1,(stage===2?3:2)+(round%2&&!low?1:0)-(route==='stealth'?1:0)),available.length);
 game.wave=stage<2?2:stage===2?4:5;
 for(let j=0;j<quantity;j++){
  const k=(round*2+j)%available.length,a=available[k],site={x:a.x,z:a.z,id:2500+game.spawned,openedAt:game.time};
  game.activePortals=[site];game.toSpawn=1;game.spawnEnemy();
  const e=game.enemies.at(-1),heavy=stage===2&&round>=1&&j===0;
  const form=heavy?(round%2?'bulwark':'brute'):stage>=2&&(j+round)%3!==0?'synth':'stalker',hp=heavy?272:form==='synth'?124:96;
  const elevation=a.y??world.height(a.x,a.z);
  Object.assign(e,{x:a.x,z:a.z,elevation,homeHeight:elevation,grounded:true,verticalSpeed:0,form,ranged:form!=='stalker'||stage>1,aimHeight:heavy?1.64:1.28,radius:heavy?.89:.53,hitRadius:heavy?.96:.57,speed:heavy?1.95:2.55,
   elite:heavy,hp,maxHp:hp,homeX:a.x,homeZ:a.z,lastKnownX:p.x,lastKnownZ:p.z,lastKnownHeight:p.elevation,awareness:'search',
   alertedUntil:game.time+6,attackTimer:.9+j*.46,yaw:Math.atan2(p.x-a.x,p.z-a.z)+Math.PI,worldBounds:world.bounds});
  // Une unité poursuit le joueur partout où une porte est ouverte : seuls les vantaux fermés l'arrêtent.
  e.worldBounds=world.bounds;e.worldCanWalk=world.canWalk;
  delete e.rotorHp;delete e.rotorDestroyed;
  // Hors de vue, l'unité était déjà en patrouille sur ce palier ; en vue, elle franchit un portail électrique.
  preferCampaignPatrol(game,e);
 }
 game.toSpawn=0;game.activePortals=[];game.nextWave=Infinity;
 if(round%3===0)textNotice(stage===1?'Patrouille de sécurité en approche.':stage===2?'Les châssis sortent de la ligne.':'Des unités prennent ce palier.',2.7);
 return true;
}
function syncSuit(){
 const level=game?.suitStats?.level??1;
 if(level===visualSuit)return;
 visualSuit=level;
 rig?.model.setLevel(level);
 weapon.userData.setLevel?.(level);
 outfitArms?.setStage(level);
}
function syncActors(dt,moving,sprint,firing){
 syncSuit();
 const p=game.player,model=rig?.model;
 if(model){
  model.root.visible=view==='third'&&!xr?.active;
  model.root.position.set(p.x,p.elevation,p.z);cover.place(model.root);model.root.rotation.y=cover.yaw(yaw);
  if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
  const visible=model.root.visible,reveal=visible&&!model.root.userData.pwPosePresented;model.root.userData.pwPosePresented=visible;const travel=campaignHeroMotion(game,{dt,ground:visible,sprintHint:sprint,suppressed:!visible});
  if(visible)model.animate(game.time,travel.moving,0,0,Number(firing),dt,{...heroFlightFlags(p),...travel,presentationSnap:travel.presentationSnap||reveal,firing:!!firing,...tpsAimFrame(T,{camera:cam,enabled:true,aiming:lookAim>.2||firing,game,enemies:activeCampaignEnemies(game)})});
 }
 const found=new Set();
 for(const e of visibleCampaignEnemies(game)){
  if(e.cerbere01&&bossModel){if(!bossModel.root.parent)scene.add(bossModel.root);trackArmorTarget(scene,e,bossModel.root);bossGlow?.();bossModel.update(e,dt);continue;}
  found.add(e.id);let obj=hostiles.get(e.id);
  if(!obj){obj=factory.create(e.elite,e.ranged,e.form);if(e.cerbere01)obj.scale.setScalar(1.75*CREUSET_CERBERE_SCALE_FACTOR);scene.add(obj);hostiles.set(e.id,obj);}
  obj.visible=!!e.cerbere01||Math.hypot(p.x-e.x,p.z-e.z)<43;obj.position.set(e.x,e.elevation,e.z);obj.rotation.y=e.yaw||0;
  if(obj.visible)obj.userData.animate?.(game.time,e.phase,true,e,game.time);
 }
 for(const [id,obj] of hostiles)if(!found.has(id)){obj.removeFromParent();hostiles.delete(id);}
 companion.update(dt,{game,camera:cam,escort:true,reloadGun:view==='third'?model?.gun:weapon});
}
function saveDescentCheckpoint(){
 sessionCheckpoint=true;
 const stored=writeCreusetSave(hero,seq.snapshot(),store);
 textNotice(stored?'Point de contrôle : la Descente.':'Point de contrôle actif pour cette session seulement.',4.5);
}
function finishStep(change){
 if(!change)return;
 completeGate(change.stage);
 if(change.saved){
  saveDescentCheckpoint();
 }else if(change.completed){
  exitReady=true;textNotice('Le monte-charge répond. Entre dans la cabine des Archives.',5);
 }else{
  const exchange={3:'fonderie',5:'passerelles'}[change.stage];
  if(change.previous!==CREUSET_CERBERE_STAGE&&(!exchange||!radio.launch(exchange,game.time)))textNotice(CREUSET_STAGES[change.stage].hint,4);
 }
}
function completeMission(){
 if(!exitReady)return;
 writeCreusetSave(hero,seq.snapshot(),store);running=false;recovery.fermer();pausesafe();document.exitPointerLock?.();hud.setVisible(false);pause.setVisible(false);
 // Le Creuset ferme le niveau 1 : échange de messages avec Tony en mode Histoire, fiche écrite en rejouant.
 const mandatory=missionReturnURL(hero,{level:1,beat:'creuset',suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex});if(mandatory){$('next').href=mandatory;$('next').textContent='Retour au refuge';}
 $('finish').classList.toggle('creuset-debrief',!!addHideoutDebrief($('finish-debrief'),{level:1,characterId:hero,game}));$('finish').showModal();mountDebriefGamepad($('finish'));
}
function ui(){
 const state=seq.snapshot(),stage=CREUSET_STAGES[state.stage];
 world.setStationState(state);
 const goal=creusetGuideGoal(world,state,game.player,objectivePoint(state),{exitReady});
 const guidance=guide.update(game.time,game.player,goal,yaw);
 document.body.classList.toggle('creuset-guided',!!guidance);
 const setObjective=(label,detail)=>hud.setObjective({label,detail,guided:!!guidance,guidance});
 const bossHp=Math.max(0,Math.ceil(bossActor?.hp||0)),bossHud=$('creuset-boss');
 if(bossHud.hidden!==!bossHp)bossHud.hidden=!bossHp;
 if(bossHp){
  const meter=$('creuset-boss-hp'),name=$('creuset-boss-name'),label=bossActor.bossMotion==='tell'?'CERBÈRE-Ω · ÉCARTE-TOI':'CERBÈRE-Ω';
  if(meter.max!==bossActor.maxHp)meter.max=bossActor.maxHp;
  if(meter.value!==bossHp)meter.value=bossHp;
  if(name.textContent!==label)name.textContent=label;
 }
 if(exitReady){const line=world.archiveLiftOpenness()>=.82?'Prendre le monte-charge des Archives':'Ouverture du monte-charge',label='SORTIE · ARCHIVES',sign=label+'|'+line;
  if(lastSign!==sign){$('objective').textContent=line;$('sector').textContent=label;$('cycle').value=1;
   lastSign=sign;}
   setObjective(label,line+' pour rejoindre le niveau 2.');
  hud.setContext(approach(state)?.[1]);hud.update(game);return;}
 if(!stage)return;
 const transition=(state.stage===4||state.stage===5&&state.commands===0)
  ?creusetHandoffPrompt(state,{inControl:currentSector(4,game.player),inFoundry:currentSector(3,game.player),bridgeOpen:world.gatePassable(4)}):null;
 const msg=transition??(bossHp?'Vise l’optique de Cerbère-Ω et écarte-toi quand il prend son élan':
  state.readyCommand?(state.stage===1&&state.commands===0?'Choisis CENTRAL ou DÉRIV. pour ouvrir le sas':state.nextCommand):
  state.stage===CREUSET_CERBERE_STAGE?'Le gardien s’éveille':
  state.active>0?'Neutralise les unités restantes':state.nextCommand?'Avance vers le prochain poste':'Sécurise le passage');
 const key=stage.title+'|'+msg;
 if(key!==lastSign){$('sector').textContent=stage.title;$('objective').textContent=msg;lastSign=key;}
 setObjective(stage.title,msg+' · '+stage.hint);
 const cycle=$('cycle');if(cycle.value!==state.progress)cycle.value=state.progress;
 if(game.time>noticeEnd&&!$('comms').hidden)$('comms').hidden=true;
 hud.setContext(approach(state)?.[1]);hud.update(game,{journalPosition:{x:game.player.x,z:game.player.z}});
}
function consumeGameEvents(){
 for(const e of game.drainEvents()){
  fx.event(e);armorFx.handle(e);
  if(e.type==='kill'&&e.id===bossActor?.id){
   bossModel?.root.removeFromParent();bossGate=-1;completeGate(gateDone);
   textNotice('Cerbère-Ω neutralisé. La voie du monte-charge est libre.',4);
  }
  if(e.type==='nano-secured'&&e.bossReward)textNotice('Prime de boss : +'+e.value+' nanoparticules.',6,true);
  if(sounds.audio?.state==='running'){
   if(e.type==='shot')playLaserShot(sounds.audio,e,e.power||1,game.weapon.id);else playEnemyEvent(sounds.audio,e,{game,yaw});
  }
  if(e.type==='over'){running=false;recovery.fermer();document.exitPointerLock?.();showMissionResult({kind:'failure',mission:1,characterId:hero,title:'Hors de combat',description:'Reprends le dernier point de contrôle.',actions:[{label:'Reprendre au checkpoint',action:()=>reset()},{label:'Retour à l’accueil',href:'./index.html?screen=chapters'}]});break;}
 }
}
function tick(dt,frame){
 const xc=xr?.active?xr.controls:null,c=xc?{moveX:xc.x,moveZ:xc.z,jump:xc.jump,jumpPressed:xc.jumpPressed,interact:xc.interact,aim:xc.aim,fire:xc.fire,sprint:xc.sprint,melee:xc.melee,charge:xc.charge}:pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden}),t=touch.state;
 if(hud.isOpen){footfalls.reset();pausesafe();return;}
 if(c.pause){footfalls.reset();pause.show();return;}
 // Manette : sans rien à actionner, le bouton d'interaction remet le casque.
 if(c.interact){if(helmetRemoved()&&!approach())hud.helmet?.toggle();else interact();}if(c.reload)game.reload();if(c.next)game.cycleWeapon();
 const sens=Number(settings.sensitivity)||1;
 yaw-=((c.lookX||0)*1.8*dt+(t.lookDX||0)*TOUCH_LOOK_YAW+touch.step(dt)*TOUCH_LOOK_HOLD)*sens;
 yaw=meleeCameraYaw(game,yaw,dt);
 pitch=Math.max(-1.29,Math.min(1.25,pitch-((c.lookY||0)*1.35*dt+(t.lookDY||0)*TOUCH_LOOK_PITCH)*sens));t.lookDX=t.lookDY=0;
 const x=(c.moveX||0)+t.x,z=(c.moveZ||0)+t.z,aiming=!!(aimHeld||c.aim||t.aim),sprint=!aiming&&!!(c.sprint||t.sprint||touchSprint);
 const jump=jumpEdge||c.jump||t.jump,coverMove=cover.step(game.player,colliders,{dt,x,z,yaw,allow:view==='third'&&!!rig&&!xr?.active,jump,aim:aiming||held||c.fire||t.fire});
 if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
 game.step(dt,{x,z,yaw,moveYaw:xc?.moveYaw??yaw,coverMove,sprint:!coverMove&&sprint,jump,jumpPressed:jumpEdge||c.jumpPressed,crouchToggle:crouch||c.crouchToggle,
  gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:t.x!==0||t.z!==0});
 if((seq.snapshot().foundryActive||world.foundryHeat()>.27)&&game.time>=nextHeat&&world.hazardAt?.(game.player.x,game.player.z,game.time,game.player.elevation)&&
    game.player.elevation<world.height(game.player.x,game.player.z)+.55){
   nextHeat=game.time+.9;game.damage(Math.max(4,Math.round(14*world.foundryHeat())));textNotice(seq.snapshot().foundryActive?'Dégage de la coulée !':'Métal encore brûlant · laisse refroidir !',1.3,true);
 }
 jumpEdge=crouch=false;setCamera(dt,aiming);
 if(melee||c.melee){const {direction}=aimRay();game.melee(direction);}if(charge||c.charge){const {origin,direction}=aimRay();game.throwCharge(origin,direction);}melee=charge=false;
 const firing=fire.requested(held||t.fire||c.fire,game.weapon,game.time),ammo=game.ammo[game.weaponIndex];
 if(!xr?.active&&game.suitStats?.level>=6){
  const a=aimRay();suitLock.update({game,camera:cam,origin:a.origin,direction:a.direction,viewport:canvas,enemies:activeCampaignEnemies(game)});
 }else suitLock.clear();
 if(firing||game.charge){const {origin,direction}=aimRay();suitLock.fire(game,firing,dt,origin,direction);}else{game.triggerHeld=false;game.semiPending=false;}
 if(game.ammo[game.weaponIndex]<ammo)fire.consume();
 if(!xr?.active){const air=helmetAir.tick(game,helmetRemoved());
  if(air)textNotice(air==='alerte'?'Air irrespirable : remets ton casque !':'Tu t’étouffes ! Remets ton casque.',2.2,true);}
 footfalls.update(dt,game.player,{active:settings.sound!==false&&!document.hidden&&running&&!paused,moving:Math.abs(x)+Math.abs(z)>.01,
  surface:()=>walkingSurface(game,{ground:p=>creusetFootfallMaterial(world.stageAt(p.x,p.z),p)}),room:game.acousticRoomAt});
 consumeGameEvents();
 if(!running)return;
 if(isNear(world.checkpoint,game.player,1.65)&&seq.reachCheckpoint())saveDescentCheckpoint();
 if(seq.snapshot().stage===CREUSET_CERBERE_STAGE-1&&!bossModel)loadBoss();
 finishStep(seq.tick(dt,{inside:currentSector(seq.snapshot().stage,game.player),active:game.enemies.length,onWave:wave}));
 if(!running)return;
 if(weapon.userData.index!==game.weaponIndex){weapon.userData.setVariant(game.weaponIndex);outfitArms?.fit();}
 weapon.userData.setMovementState?.({time:game.time,dt,velocity:game.playerVelocity,yaw,pitch,grounded:game.player.grounded&&!game.player.jetpackActive,verticalSpeed:game.player.verticalSpeed,crouched:game.player.crouched,aiming:lookAim,sprinting:sprint,tracked:xr?.active||view==='third'});
 weapon.userData.setCombatState?.({weaponSpec:game.weapon,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0});
 weapon.userData.setFlash?.(running,game.time);weapon.userData.animateHands?.(Number(firing),firing?.34:.18,game.reloadRemaining>0?.8:0,dt);
 if(seq.snapshot().stage===7&&game.player.z>354&&game.time>noticeEnd)radio.launch('sortie',game.time);
 if(paused||settings.sound===false||document.hidden)dialogueVoice.stop();
 radio.tick(game.time);portails.sync(game,performance.now()*.001,true);syncActors(dt,Math.abs(x)+Math.abs(z)>.17,sprint,firing);fx.update(game,dt,cam);armorFx.update(game,dt);updateWorld(game.time);syncGateCollision();ui();
}
function updateWorld(time){
 const s=seq.snapshot();
 world.setArchiveLiftOpen(exitReady);
 world.update(time,s.stage,{assemblyEnabled:s.stage<2||s.stage===2&&s.commands<2,conveyorEnabled:s.stage<2||s.stage===2&&s.commands<1,bridgePowerSteps:s.stage>5?3:s.stage===5?s.commands:0,thermalVentOpen:s.stage>3||(s.stage===3&&s.commands>0),foundryActive:s.foundryActive,reactorOn:s.stage>CREUSET_CERBERE_STAGE||s.stage===CREUSET_CERBERE_STAGE&&s.commands>0});
 const p=game.player,light=world.suivre(p.x,p.z,Math.min(.1,Math.max(.001,time-lightTime)));lightTime=time;
 skyDirection.copy(light.direction);sky.color.copy(light.color);sky.intensity=light.intensity;
 defenses?.update(game,{stage:s.stage,secured:i=>s.stage>i,fighting:running});
}
let lightTime=0;
function updateShadows(){
 const p=game.player;
 shadowScene.player={x:p.x,z:p.z,elevation:p.elevation,crouched:p.crouched};shadowScene.enemies=visibleCampaignEnemies(game);shadowScene.obstacles=game.obstacles;shadowScene.time=performance.now()*.001;
 shadowCoverage.update(shadowScene);
 shadowWorld.update(shadowScene.time,shadowScene.player,{maps:!profile.phone&&!profile.headset&&!profile.economy&&profile.artQuality!=='low'||localShadowMapsAllowed(profile,params.get('quality')||'auto')});
}
function render(t,frame){
 if(!last)last=t;/* Temps réel conservé jusqu’à 8 images/s (game-logic découpe le pas) : sinon la course est bridée quand l’affichage baisse. */const dt=frameDelta((t-last)/1000,!!xr?.active);last=t;
 if(document.hidden||!running||paused){footfalls.reset();suitLock.clear();return;}
 if(frame&&xr?.active)xr.input(frame,dt);
 tick(dt,frame);
 if(xr?.active){xr.update(dt,{kick:0,yaw:0,pitch:0},0);xr.renderScope();}
 updateShadows();lampes.tenir();world.chauffer({renderer,camera:cam});updateCampaignOptics(T,renderer,scene,cam,{enabled:running&&!paused&&!xr?.active,walls:game?.obstacles||[],floor:game?.player?.elevation,mobile:profile.phone||profile.economy});try{renderer.render(scene,cam);recovery.battre(world.stats.zone);}catch(error){renderInterruption(error);}
}
xr=createMissionXR({getWorld:()=>({T,scene,camera:cam,renderer,game,weapon,soldier:rig?.model.root,obstacles:colliders,accent:blue?'#80baff':'#ef91b4',
 createGun,createHand:()=>createGlove(gloves,{sleeve:false})}),getYaw:()=>yaw,setYaw:v=>{yaw=v},onFrame:render,isPaused:()=>paused||!running,
 onPause:()=>pause.show(),onResume:()=>{paused=false;pause.hide(false);},onHome:()=>location.assign('./index.html'),onExit:()=>{resize();last=0;if(!(queries&&params.has('qaFrozen')))renderer.setAnimationLoop(render);}});
if(!(queries&&params.has('qaFrozen')))renderer.setAnimationLoop(render);
document.addEventListener('pointerdown',audioReady,{passive:true,capture:true});
document.addEventListener('touchend',audioReady,{passive:true,capture:true});
document.addEventListener('keydown',audioReady,{passive:true});
document.addEventListener('keydown',e=>{
 if(!running||paused||e.target?.matches?.('button,input,textarea,select'))return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 if(!e.repeat){if(e.code==='KeyF')interact();else if(e.code==='KeyL')lampOn=!lampOn;else if(e.code==='KeyC')action('crouch');
 else if(e.code==='KeyR')action('reload');else if(e.code==='KeyE')action('next');else if(e.code==='KeyX')action('melee');else if(e.code==='KeyB')action('charge');
 else if(e.code==='Space'||e.code==='KeyJ')jumpEdge=true;}
 keys.add(e.code);
});
addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',pausesafe);
canvas.addEventListener('pointerdown',e=>{
 if(!running||paused||e.pointerType!=='mouse')return;audioReady();
 if(e.button===2){aimHeld=true;return;}if(e.button!==0)return;
 if(document.pointerLockElement!==canvas){try{canvas.requestPointerLock()?.catch?.(()=>{});}catch{}return;}
 held=true;fire.press(game.time);
});
canvas.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pointerup',e=>{if(e.button===2)aimHeld=false;else if(e.button===0)held=false;});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==canvas){held=aimHeld=false;keys.clear();}});
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!paused){
 const s=Number(settings.sensitivity)||1;yaw-=e.movementX*.00235*s;pitch=Math.max(-1.29,Math.min(1.25,pitch-e.movementY*.00235*s));
}});
await chargerCreuset();$('pw-native-load').value=.84;
// Les deux premières salles et les reflets sont prêts avant le départ.
world.suivre(world.start.x,world.start.z);lampes.tenir();for(let i=0;i<2;i++){world.chauffer({renderer,camera:cam});await new Promise(r=>setTimeout(r));}
$('pw-native-load').value=1;$('start').disabled=false;
const prior=readCreusetSave(hero,store);
$('start').textContent=prior.completed?'Rejouer le Creuset':prior.checkpoint?'Reprendre à la Descente':'Descendre dans le Creuset';
$('status').textContent='Prêt à jouer'+(low?' · profil léger':'');
$('start').onclick=()=>{audioReady();reset(prior.completed?'fresh':'saved');};
$('retry').onclick=()=>reset();
if(params.get('autostart')==='1'&&!prior.completed)reset();
void installPinkWarsSoldier(T,scene,hero,mats,{loadHeroTexture:compact?createRefugeHeroTextureLoader(T,512):undefined}).then(value=>{rig=value;rig.model.root.visible=false;visualSuit=0;syncSuit();}).catch(()=>{view='fps';});
if(queries)window.__PINK_CREUSET={
 heroMotion:()=>{const p=game?.player,m=rig?.model;return p&&{time:game.time,player:{x:p.x,y:p.elevation,z:p.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,motion:m?.nativeMotion||null,speed:m?.locomotion?.speed??null,distance:m?.locomotion?.gait?.distance??null,crouched:p.crouched,grounded:p.grounded};},
 audioState:()=>footfalls.stats(),
 status:()=>({running,phase:seq?.snapshot(),position:game?.player,obstacles:colliders.length,suit:game?.suitStats?.level,rigSuit:rig?.model.equipmentLevel,armsSuit:outfitArms?.stage,armsPieces:outfitArms?.snapshot().pieces,guidance:hud.root.querySelector('.pw-hud-guide')?.getAttribute('aria-label'),backend:rendererLabel(renderer),world:world.stats,triangles:renderer.info.render.triangles,calls:renderer.info.render.calls}),
 station:i=>world.stations[i],
 snapshot:()=>seq?.snapshot(),cover:()=>cover.snapshot(),vague:(...a)=>wave(...a),
 game:()=>game,world,sequence:()=>seq,defenses:()=>defenses?.snapshot(),boss:()=>({acteur:bossActor,modele:!!bossModel}),
 placer(x,z,cap=yaw,site=0){Object.assign(game.player,{x,z,elevation:world.height(x,z),verticalSpeed:0,grounded:true});yaw=cap;pitch=site;},
 avancer(n=1,dt=1/30){for(let i=0;i<n&&running&&!paused;i++)tick(dt);},
 dessiner(){updateShadows();lampes.tenir();world.chauffer({renderer,camera:cam});renderer.render(scene,cam);return {triangles:renderer.info.render.triangles,appels:renderer.info.render.calls};},
 sample(camera){if(!game)reset();weapon.visible=false;cam.position.set(...camera[0]);cam.lookAt(...camera[1]);cam.updateMatrixWorld(true);updateWorld(game.time+1);renderer.render(scene,cam);
 return {triangles:renderer.info.render.triangles,calls:renderer.info.render.calls};},
};
