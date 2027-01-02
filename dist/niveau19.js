import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {mountOrdreAnimatic,ORDRE_ANIMATIC_SECONDS} from './m19-ordre-animatic.js?v=1';
import {applyOrdreFilmFrame,mountOrdreFilmOverlay} from './m19-ordre-film-actors.js';
import {readNanoProfile} from './nano-forge.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {menuPadRegister} from './menu-pad-navigation.js';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(19);
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {createM19PatrolModelPool} from './m19-patrol-model-pool.js?v=1';
import {createArrivalShaderWarmup} from './campaign-encounter-performance.js';
import {frameDelta} from './frame-timing.js';
import {createEnemyFactory} from './enemies.js';
import {createM19Patrols} from './m19bis-interior-patrols.js?v=1';
import {applyFPSCameraMotion,resetFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {loadN19ConsoleModels} from './m19-console-models.js?v=2';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {tpsShotRay,tpsAimFrame} from './third-person-aim.js?v=1';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {mountCampaignGuards} from './campaign-human-guards-nano.js?v=nano-v2-2';
import {createCampaignDamageNano} from './campaign-damage-nano.js?v=nano-v2-1';
import {publishGuide} from './guide-point.js';
import {m19HudGuide} from './m19bis-hud-guide.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-fx.js';
import {trackArmorTarget} from './armor-contact.js';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {showMissionFailure} from './mission-failure.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {readM19Checkpoint,saveM19Checkpoint} from './m19-checkpoint-index.js';
import {addHideoutDebrief,clearHideoutDebrief} from './hideout-links.js';
import {playWorldControl,preloadWorldControls} from './world-controls-audio.js';
import {createMissionLoading} from './mission-loading.js';
import {readMissionQuality,compactAutoCanvas} from './mission-quality.js';
import {creatorMode} from './creator-mode.js';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createMissionXR,immersiveRendererPreferred} from './mission-xr.js';
import {readPreferredView,savePreferredView} from './view-options.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {createGlove} from './hands.js';
import {setScreenMusic} from './menu-music.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {createArmorFeedback,MELEE_POSE} from './armor-feedback.js';
import {ORDRE_INSPECTION} from './m19-ordre-chamber.js';
import {ORDRE_ROOM,createOrdreVisit,ordreEntryReady,ordreNear,ordreWalk} from './m19bis-ordre-plan.js?v=animatic-1';
import {createCampaignOrdreDefenses} from './campaign-ordre-defenses.js';
import {HALL_DEFENSES,SENTINEL_HALL,createSentinelHall,sentinelNear,sentinelWalk} from './m19bis-sentinel-plan.js';
import {THRESHOLD,createThresholdGate,thresholdNear,thresholdWalk} from './m19bis-threshold-plan.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,segmentBox,traceEnemyHit} from './game-logic.js';
import {graphicsProfile,rendererBackend,renderPixelRatio,createCompatibleRenderer} from './renderer-policy.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {FRONT_ENTRY_Z,FRONT_PATH,FRONT_EXIT,isNearFrontExit} from './m19bis-front-plan.js';
import {createFrontCombat} from './m19bis-front-combat.js?v=rondes-4';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {aimSensitivity,magnifiedFov,flatSightPose} from './optics.js';
import {weaponOptic,buildGun,attachViewmodelLight} from './weapons.js';
import {loadCombatSamples,playEnemyEvent,playLaserShot,playLaserImpact,playWeaponAction,footfallReflection,disposeLaserAudio,laserRoomState} from './laser-sound.js';
import {makeRailGate,railNear,RAIL_GATE,RAIL_PANEL,RAIL_END} from './m19bis-rail-plan.js';
import {loadDoorSamples,createDoorAudioController} from './door-audio.js';
import {createForgeCycle,forgeNear,forgeWalkSurface,FORGE_CONSOLE,FORGE_EXIT} from './m19bis-forge-plan.js';
import {makeBasinHydraulics,basinNear,basinWalkSurface,BASIN_VALVE,BASIN_OUT,BASIN_DECK_Y,BASIN_GATE} from './m19bis-basin-plan.js';
import {makeTunnelVentilation,tunnelNear,tunnelWalk,TUNNEL_PANEL,TUNNEL_END,TUNNEL_GATE} from './m19bis-tunnel-plan.js';
import {createN19Acoustics,n19ReflectionRoom} from './m19bis-acoustics.js?v=hf-machinery-1';
import {makeAscentLift,liftDeckSurface,liftNear,LIFT_CAR,LIFT_CONTROL,LIFT_END,LIFT_LOW,LIFT_HIGH} from './m19bis-lift-plan.js';
import {createEnemyFoley} from './enemy-foley.js';
import {enemyListener} from './enemy-audio-profiles.js';
import {walkingSurface,createSurfaceSteps} from './surface-steps.js';
import {createFootfallCadence} from './player-footfall-cadence.js?v=allure-1';
import {createMotorAudio} from './motor-sample-audio.js';
import {createDataArchive,dataNear,dataWalkSurface,DATA_CONTROL,DATA_END} from './m19bis-data-plan.js';
import {createFactoryEncounter,factoryNear,factoryWalk,FACTORY_CONSOLE,FACTORY_EXIT,FACTORY_GATE} from './m19bis-factory-plan.js';
import {createCitadelleDecor,citadelleSeule,CITADELLE_SAS} from './m19-citadelle-decor.js?v=optique-1';
import {createLevelFluidity,writeText,writeHidden} from './level-fluidity.js';
import {createLightBudget} from './light-budget.js';
import {FRANCHI,SANS_OBJET,limitesCitadelle,messageLimite} from './m19-passages.js';
import {preloadM01Route} from './m01bis-preload.js?v=desserte-v73';
import {START,END,COLLISIONS,createTraversal,height,isNearEnd} from './m19bis-layout.js?v=cretes-1';
const $=id=>document.getElementById(id),q=new URLSearchParams(location.search);
const characterId=q.get('character')==='lylu'?'lylu':'ghju',quality=readMissionQuality(q);
let renderFailed=false;
const loading=createMissionLoading({mission:19,characterId});
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
async function boot(){
 let audioEnabled=true;try{audioEnabled=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
 // Le décor cuit dans Blender demande le rendu WebGL, comme les autres niveaux refaits.
 const p={...compactAutoCanvas(graphicsProfile({userAgent:navigator.userAgent,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,platform:navigator.platform},quality,true),quality),preferWebGL:true};
 loading.set(.12,'Préparation du moteur');
 const fluide=await createLevelFluidity({canvas:$('world'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:p}),renderer=fluide.renderer,canvas=fluide.canvas||$('world');
 renderer.onDeviceLost=info=>fail(Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
 canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();fail(Error('Contexte WebGL perdu'));});
 loading.set(.27,'Construction de la citadelle');
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.1;
 const camera=new T.PerspectiveCamera(59,innerWidth/innerHeight,.065,850),scene=new T.Scene(),leger=p.phone||p.headset||p.artQuality==='low';
 // L'extérieur ne sert plus qu'au casque lancé depuis le menu, aux outils de création et aux reprises d'avant la porte.
 const exterieur=q.get('vr')==='1'||creatorMode(q)==='control'||q.has('aerial')||(q.get('resume')==='0'?0:readM19Checkpoint(characterId)?.stage??0)<3;
 const citadelle=createCitadelleDecor(T,scene,{low:leger,renderer,sas:!exterieur}),art=exterieur?(await import('./m19bis-approach.js?v=eboulis-1-nano-v2-blender-console-1')).createApproach(T,scene,{low:leger,interieur:citadelle,consoles:await loadN19ConsoleModels(T,leger)}):citadelleSeule(citadelle);
 if(!exterieur){scene.background=new T.Color(0x0d0f16);scene.fog=new T.FogExp2(0x1b1c28,.0026);}
 const suivreDecor=point=>{if(!exterieur||point.z<-179.2||point.x>37.4)citadelle.suivre(point);else citadelle.sortir();};
 async function chargerDecor(){
  let fait=0;const total=citadelle.travaux.length;
  await Promise.all([art.ready,preloadM01Route(citadelle.travaux.map(z=>({label:z.nom,load:()=>citadelle.charger(z.id),isReady:()=>citadelle.pret(z.id)})),{limit:leger?2:3,onProgress:({ready})=>{fait=ready;loading.set(.30+.45*fait/total,'Salles de la citadelle · '+fait+' / '+total);}})]);
  await citadelle.finir();
  try{
   const {prepareN19Residual}=await import('./m19-residual-authored.js?v=2');
   const residual=await prepareN19Residual(T,scene,{low:leger,exterieur});
   if(residual?.apply())scene.userData.blenderResidualN19=residual.report;
   else if(residual){console.warn('N19 géométrie originale conservée',residual.report.error);residual.dispose();}
  }catch(error){console.warn('N19 décor original conservé',error.message);}
 }
 const gate=makeRailGate(height),forge=createForgeCycle(),basin=makeBasinHydraulics(),tunnel=makeTunnelVentilation(),ascent=makeAscentLift(),cathedral=createDataArchive({pweis:true}),factory=createFactoryEncounter(),threshold=createThresholdGate(),sentinel=createSentinelHall(),ordre=createOrdreVisit();
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(p,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 const sunShadows=createWorldShadows(T,{scene,renderer,light:art.sun,profile:{...p,localOnly:p.phone||p.economy,shadowMoveThreshold:2},direction:art.sun.position.clone()});
 const draw=()=>renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
 if(creatorMode(q)==='control'||q.has('aerial')){
  camera.fov=70;camera.updateProjectionMatrix();
  const {startCreatorInspection,inspectionWaypoints}=await import('./creator-inspection.js');
  const sites=[END,FRONT_EXIT,RAIL_PANEL,FORGE_CONSOLE,BASIN_VALVE,TUNNEL_PANEL,LIFT_CONTROL,DATA_CONTROL,FACTORY_CONSOLE,THRESHOLD.control,SENTINEL_HALL.console,ORDRE_ROOM.relay];
  const labels=['Approche','Ligne de défense','Poste ferroviaire','Forge','Bassin','Galeries techniques','Ascension','Cathédrale numérique','Assemblage','Dernier seuil','Hall des sentinelles','Salle d’ORDRE'];
  const layout={START:{...START,y:height(START.x,START.z)},INTERACTIONS:sites.map((site,i)=>({...site,label:labels[i],y:i===6?LIFT_LOW:i===7||i===8?LIFT_HIGH:i>=9?ORDRE_ROOM.y:height(site.x,site.z)}))};
  const anchor=ORDRE_ROOM.projection,localToWorld=([dx,dy,dz])=>[anchor.x-dz,ORDRE_ROOM.y+dy,anchor.z+dx];
  const waypoints=[...inspectionWaypoints(layout),['Visage d’ORDRE',localToWorld(ORDRE_INSPECTION.eye),localToWorld(ORDRE_INSPECTION.target)]];
  const empty={enemies:[]};
  await chargerDecor();
  startCreatorInspection({T,scene,camera,renderer,chapter:19,characterId,waypoints,art:{
   update(time,_dt,camera){
    const {x,y,z}=camera.position;
    sunShadows.update(time,{x,z,elevation:y},{maps:(!p.phone&&!p.headset&&p.shadows&&quality!=="low")||localShadowMapsAllowed(p,quality)});
    art.showSkyline(!(x>32.6&&z<-326));suivreDecor(camera.position);
    art.update(time,time);
    art.rail.sync(gate);art.reconSas.sync(false);art.forge.update(time,forge.snapshot());art.basin.update(time,basin.snapshot(),z<-220);
    art.tunnel.update(time,tunnel.snapshot(),{near:z<-275});
    art.ascent.update(time,ascent.snapshot(),z<-312);
    art.cathedral.update(time,cathedral.snapshot(),{near:x>65&&z<-320});
    art.factory.update(time,factory.snapshot(empty),{near:x>128&&x<255&&z<-320});
    art.threshold.update(time,threshold,x>177&&z<-265);
    art.sentinel.update(time,sentinel.snapshot(empty),{near:x>269&&x<370&&z<-290&&z>-400});
    art.ordre.update(time,ordre.snapshot(),{near:x>326&&z<-290&&z>-400});
   }
  },onError:fail});
  $('load').hidden=true;await loading.finish();return;
 }
 const game=new ArenaGame([...COLLISIONS.filter(b=>exterieur||!SANS_OBJET.test(b.id||'')).map(b=>({...b})),...gate.leaves,...(exterieur?[]:CITADELLE_SAS.map(b=>({...b}))),basin.barrier,tunnel.leaf,...ascent.parts,threshold.panel,sentinel.door,ordre.gate],Math.random,createTraversal(),characterId);game.playerCeiling=createSceneCeilingProbe(T,scene);game.acousticRoomAt=n19ReflectionRoom;
 const suitLock=createSuit6TargetLock(T,{traceEnemyHit}),suitLockRay=new T.Vector3();
 const basinDoor={id:'basin-19bis',style:'gate',axis:'x',centre:BASIN_GATE.x,fixed:BASIN_GATE.z};
 const tunnelDoor={id:'tunnel-19bis',style:'sectional',axis:'x',centre:TUNNEL_GATE.x,fixed:TUNNEL_GATE.z};
 const factoryDoor={id:'factory-19bis',style:'sectional',axis:'x',centre:FACTORY_GATE.x,fixed:FACTORY_GATE.z};
 const ordreDoor={id:'ordre-19bis',style:'sectional',axis:'x',centre:ordre.gate.x,fixed:ORDRE_ROOM.z};
 const sentinelDoor={id:'sentinel-19bis',style:'sectional',axis:'x',centre:SENTINEL_HALL.door,fixed:SENTINEL_HALL.z};
 const thresholdDoor={id:'threshold-19bis',style:'sectional',axis:'x',centre:THRESHOLD.gate,fixed:THRESHOLD.z};
 const doorSpec={id:'rail-19bis',style:'gate',axis:'x',centre:RAIL_GATE.x,fixed:RAIL_GATE.z};
 const doorAudio=createDoorAudioController({getContext:()=>audio,getListener:()=>game.player,getYaw:()=>yaw,enabled:()=>!paused&&audio?.state==='running'});
 const combat=createFrontCombat({onHit:(id,time,dead)=>art.actors.hit(id,time,dead)});
 for(const {id} of combat.snapshot().units){
  const mesh=art.actors.mesh(id);
  if(mesh)trackArmorTarget(scene,{id},mesh);
 }
 const patrols=createM19Patrols({compact:leger||p.economy});
 let patrolFactory;
 const patrolModelPool=createM19PatrolModelPool({scene,prepare:createArrivalShaderWarmup(renderer,scene,camera),build:form=>{
  if(!patrolFactory){const metal=new T.MeshStandardMaterial({color:0x515963,roughness:.65,metalness:.51});
   const glow=color=>new T.MeshBasicMaterial({color,toneMapped:false});
   patrolFactory=createEnemyFactory({monster:metal,monsterFace:metal,cyan:glow(0x54cdd9),rose:glow(0xf54b82),violet:glow(0x7f6fe0),pale:glow(0xc9dce1)},{detail:'low'});
  }
  return patrolFactory.create(false,form==='synth',form);
 }});
 function syncPatrolModels(){
  patrolModelPool.sync(game.enemies.filter(e=>e.n19Patrol&&e.hp>0),(m,e)=>{
   m.position.set(e.x,e.elevation,e.z);m.rotation.set(0,e.yaw||0,0);
   m.userData.animate(game.time,e.phase,true,e,game.time);
  });
 }
 const sentry=createCampaignOrdreDefenses(T,scene,HALL_DEFENSES,{notice:(s,d)=>{notice=s;noticeUntil=t+d;}});
 game.campaignPropTarget=(from,to,near,bullet)=>{
  if(bullet?.hostile)return null;
  const front=combat.hitbox(from,to,near),target=sentry.findHit(from,to,front?.t??near);
  if(target)return {...target,hall:true};
  return front?{...front,visualTargetId:front.id}:null;
 };
 game.onCampaignPropImpact=target=>target.hall?sentry.impact(target,game):combat.impact(target,game);
 // Use exactly the existing destructible hitboxes, never a parallel damage path.
 const networkProbe={hostile:false,identification:true};
 const hallLockTargets=HALL_DEFENSES.map(spec=>{
  const active=()=>thresholdDone&&!hallDone&&!!sentry.snapshot()[spec.id]?.active;
  return {id:'m19-'+spec.id,x:spec.x,z:spec.z,elevation:spec.y,aimHeight:spec.height*.59,
   radius:Math.max(spec.halfX,spec.halfZ),get hp(){return active()?1:0;},suit6Exists:active,
   suit6Trace:(a,b)=>{const hit=game.campaignPropTarget(a,b,1.001,networkProbe);return hit?.hall&&hit.id===spec.id?hit:null;}};
 });
 function aimTargets(){return [...game.enemies,...combat.lockTargets(),...hallLockTargets];}

 const fx=createCampaignCombatEffects(T,scene,characterId,{low:p.phone||p.artQuality==='low'}),companion=createCampaignPlayerCompanion(T,scene,characterId);
 scene.add(camera);
 let rig=null,gloveMaterials=null,view=readPreferredView(),gun=null,audio=null,ventAudio=null,ascentAudio=null,enemyFoley=null,playerSteps=null,lastShot=-99,notice='',noticeUntil=0,mouseFire=false,mouseAim=false,pending=false,aimBlend=0;
 const playerFootfalls=createFootfallCadence();let playerContacts=0,playerLandings=0;
 let viewReady=null,loadRig=null,ordreMaterials=null;
 function arm(){
  if(gun)return;
  const mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
  const lylu=characterId==='lylu',rose=glow(lylu?0x4da8ff:0xff4fa1);
  const mats={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),
   white:glow(0xc2e5eb),armor:mat(lylu?0x356fa6:0xb64472),armorLight:mat(lylu?0xb6d9e8:0xdec3cf),steel:mat(0x3b4752,.45,.76),
   rose,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
  ordreMaterials=mats;
  const gloves=gloveMaterials={fabric:mat(0x222736,.9,.08),plate:mats.armor,trim:mats.armorLight,glow:rose,accent:mats.cyan,metal:mats.iron};
  gun=buildGun({mats,gloves,sleeve:false,makeFlash:()=>new T.Mesh(new T.SphereGeometry(.055,8,6),rose)});
  camera.add(gun);gun.position.set(.19,-.25,-.56);attachViewmodelLight(camera,{rim:lylu?0x5fb0ff:0xff6fb8});
  loadRig=()=>viewReady??=installPinkWarsSoldier(T,scene,characterId,mats).then(value=>{rig=value;}).catch(error=>{
   viewReady=null;console.warn('N19 / rig Shadow Unit',error);
  });
  if(view==='third')void loadRig();
 }
 function sound(){
  if(!audioEnabled)return;
  if(!audio){const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;try{audio=new Audio();playerSteps=createSurfaceSteps(audio,{surfaces:['metal','concrete','tarmac','gravel','stone']});void playerSteps.load();
   loadCombatSamples(audio).catch(()=>{});loadDoorSamples(audio).catch(()=>{});void preloadWorldControls(audio);
   enemyFoley=createEnemyFoley(audio,{stepBank:playerSteps});
   ascentAudio=createMotorAudio(audio,{rotor:false,servo:true});
   ventAudio=createN19Acoustics(audio);
   }catch{return;}}
  if(audio.state==='suspended')audio.resume().catch(()=>{});
 }
 // Le compteur de défenses n'a de sens que dans les trois combats de zone.
 function zoneDefendue(){return recon&&!cleared&&game.player.z<=-93||cathedralDone&&!factoryDone&&game.player.x>136||thresholdDone&&!hallDone&&game.player.x>=SENTINEL_HALL.start;}
 function combatHud(on){
  writeHidden($('combat-hud'),!on||!zoneDefendue());writeHidden($('reticle'),!on);
  if(gun)gun.visible=on&&view==='fps'&&!xr.active;
  for(const light of Object.values(camera.userData.viewmodelLight||{}))light.visible=!!gun?.visible;
 }

 const shutdownAudio=createRobotShutdownAudio({getContext:()=>audioEnabled&&!document.hidden?audio:null,getListener:()=>game.player,getYaw:()=>yaw});
 let destruction=null;
 const nano=createCampaignDamageNano(T,scene,{camera,low:p.phone||p.headset||p.artQuality==='low'}),nanoFront=new Map();
 const shutdown=e=>{
  destruction??=createEnemyDestructionFX(T,scene,{camera,low:p.phone||p.headset||p.artQuality==='low',onSound:shutdownAudio.play});
  destruction.burstAt(e,robotFallGround(game,e.x,e.y,e.z));
 };
 const keys=new Set(),pad=createPinkWarsInput();
 let yaw=START.yaw,pitch=.17,jumpPressed=false,crouch=false,paused=false,ready=false,cleared=false,recon=false,railDone=false,forgeDone=false,basinDone=false,tunnelDone=false,ascentDone=false,cathedralDone=false,factoryDone=false,thresholdDone=false,hallDone=false,ordreDone=false,cutaway=false,busy=false,lastTime=0,t=0,mode='walk',frames=0;
 let thumb=null,finished=false,touchSprint=false,meleeQueued=false,chargeQueued=false,hudVisible=false;
 let filmCast=null,filmCastTask=null,filmEpoch=0,filmWait=0,filmWasOn=false,filmTouchHidden=false,filmFrame=null;
 const filmOn=()=>{const v=ordre.snapshot();return mode==='walk'&&!xr?.active&&v.active&&!v.finished&&!ordreDone;};
 const skipOrdreFilm=()=>{if(filmOn()){ordre.skip();endOrdreFilm();}};
 const filmOverlay=mountOrdreFilmOverlay(document,{onSkip:skipOrdreFilm});
 const animatic=mountOrdreAnimatic(document,{onFinish:()=>{if(filmOn()){ordre.finishViewing();endOrdreFilm();}},onSkip:skipOrdreFilm,onPause:()=>togglePause()});
 menuPadRegister(filmOverlay.root,{back:skipOrdreFilm,options:()=>togglePause()});
 menuPadRegister(animatic.root,{back:skipOrdreFilm,options:()=>togglePause()});
 function prepareOrdreFilm(){
  if(filmCastTask)return filmCastTask;const epoch=++filmEpoch,other=characterId==='ghju'?'lylu':'ghju';filmWait=0;
  const actors={};filmCast={actors,ready:false};
  filmCastTask=(async()=>{try{
   arm();await loadRig?.();if(epoch!==filmEpoch)return;
   if(rig?.model){rig.model.setLevel(game.suitStage||1);rig.model.setWeapon(game.weaponIndex);actors[characterId]=rig;}
   if(!ordreMaterials)return;
   const partner=await installPinkWarsSoldier(T,scene,other,ordreMaterials,{loadHeroTexture:createRefugeHeroTextureLoader(T,640)});
   if(epoch!==filmEpoch||filmCast?.frozen){partner.dispose();return;}
   partner.model.setLevel(readNanoProfile(other).equippedSuit||game.suitStage||1);actors[other]=partner;
   const pieces=Object.values(actors).flatMap(a=>{const sh=a.model.shadowUnit;return [sh?.gear?.ready,sh?.astra?.ready,sh?.suit?.ready,sh?.helmet?.ready,sh?.ultimate?.ready,sh?.airBoots?.ready].filter(Boolean);});
   await Promise.race([Promise.allSettled(pieces),new Promise(resolve=>setTimeout(resolve,3500))]);
  }catch(e){console.warn('ORDRE / préparation des deux acteurs',e);}
  finally{if(epoch===filmEpoch&&filmCast)filmCast.ready=true;}})();return filmCastTask;
 }
 function enterOrdreFilm(){
  resetFPSCameraMotion(camera);resetCampaignHeroMotion(game);playerFootfalls.reset();filmWasOn=true;filmWait=0;filmTouchHidden=!!touch.root?.hidden;if(touch.root)touch.root.hidden=true;
  // Suspend the world immediately. No partner model or second WebGL pass is
  // needed for a pre-rendered animatic. The existing 3D film is a silent fallback.
  setScreenMusic('paused',19);enemyFoley?.mute();playerSteps?.pause();ventAudio?.mute();ascentAudio?.mute();shutdownAudio.stop();
  hudVisible=false;hud.setVisible(false);document.body.classList.remove('pw-m19-campaign-hud');combatHud(false);
  for(const b of combatButtons)writeHidden(b,true);
  animatic.start({sound:audioEnabled});
  keys.clear();pad.reset();touch.reset();mouseFire=mouseAim=pending=touchSprint=meleeQueued=chargeQueued=jumpPressed=crouch=false;
  game.planarVelocity.x=game.planarVelocity.z=0;game.charge=0;game.triggerHeld=false;game.semiPending=false;document.exitPointerLock?.();playerCover.show(false);
 }
 function endOrdreFilm(){
  if(!filmWasOn&&!filmCast)return;const was=filmWasOn;filmWasOn=false;filmFrame=null;animatic.hide();filmOverlay.hide();if(was&&touch.root)touch.root.hidden=filmTouchHidden;
  ++filmEpoch;const other=characterId==='ghju'?'lylu':'ghju';filmCast?.actors?.[other]?.dispose?.();filmCast=null;filmCastTask=null;
  keys.clear();pad.reset();touch.reset();mouseFire=mouseAim=pending=touchSprint=meleeQueued=chargeQueued=jumpPressed=crouch=false;
  resetFPSCameraMotion(camera);resetCampaignHeroMotion(game);playerFootfalls.reset();syncHeroRoot();updateCamera();
 }
 window.addEventListener('pagehide',e=>{animatic.update({advance:false,sound:audioEnabled});if(!e.persisted){endOrdreFilm();filmOverlay.dispose();animatic.dispose();}});

 const vec=new T.Vector3(),target=new T.Vector3(),dir=new T.Vector3();
 function setPaused(on){paused=on;pad.reset();if(on){resetFPSCameraMotion(camera);animatic.update({advance:false,sound:audioEnabled});enemyFoley?.mute();playerSteps?.pause();playerFootfalls.reset();}keys.clear();touch?.reset();mouseFire=mouseAim=pending=touchSprint=meleeQueued=chargeQueued=false;}
 const xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon:gun,soldier:rig?.model.root,obstacles:game.obstacles,
  accent:characterId==='lylu'?'#78baff':'#ff4fa1',createGun:()=>rig.createGun({sleeve:false}),createHand:()=>createGlove(rig?.kit.gloves??gloveMaterials,{sleeve:false})}),
  canEnter:()=>ready&&!finished&&!!rig,getYaw:()=>yaw,setYaw:value=>{yaw=value;},onFrame:tick,isPaused:()=>paused||finished||game.state!=='playing',
  onPause:()=>{setPaused(true);pause.show();},onResume:()=>{setPaused(false);pause.hide(false);},
  onHome:()=>location.assign('./index.html?screen=chapters'),onExit:()=>{lastTime=0;updateCamera();requestAnimationFrame(tick);}});
 function syncHeroRoot(){const model=rig?.model,p=game.player;if(!model)return;model.root.position.set(p.x,p.elevation,p.z);playerCover.place(model.root);model.root.rotation.y=playerCover.yaw(yaw);}
 function chooseView(next){if(xr.active||filmOn())return false;if(view!==next){resetCampaignHeroMotion(game);if(next==='third')syncHeroRoot();}view=next;savePreferredView(view);updateCamera();return true;}
 const pause=createPauseMenu({title:'19 — Débrancher un dieu',canOpen:()=>ready&&!finished,
  view:{getView:()=>xr.active?'fps':view,onSelect:chooseView,canChange:next=>!xr.active&&!filmOn()&&(next==='fps'||!!rig)},
  onPause:()=>setPaused(true),onResume:()=>setPaused(false),onCheckpoint:()=>{playerCover.show(false);setPaused(false);begin(true);},onVR:async()=>{
   if(filmOn())throw Error('Termine ou passe la cinématique avant de rejoindre la VR.');arm();if(!rig){void loadRig();throw Error('Équipement VR en préparation. Réessayez dans un instant.');}return xr.enter();
  },onHome:()=>location.assign('./index.html?screen=chapters')});
 pause.setVisible(false);
 const ordreHumains=mountCampaignGuards(T,scene,game,{level:19,characterId,stage:()=>!ascentDone?null:!cathedralDone?'archive':'factory',
  stages:['archive','factory'],low:p.phone||p.artQuality==='low',canAct:()=>ready&&!paused&&!finished&&mode==='walk',
  notice:(message,seconds)=>{notice=message;noticeUntil=t+seconds;}});
 await ordreHumains.ready;
 const armor=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>rig?.model,getWeapon:()=>gun,
  getLeftController:()=>xr.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,
  canControl:()=>ready&&!paused&&!finished,low:p.phone||p.artQuality==='low',listener:()=>game.player,
  accent:characterId==='lylu'?0x80baff:0xef91b4,audio:()=>audioEnabled&&audio?.state==='running'?audio:null,haptic:kind=>xr.haptic(kind)});
 function begin(resume=false){endOrdreFilm();
  resetCampaignHeroMotion(game);playerFootfalls.reset();playerSteps?.pause();
  game.mode='campaign';game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:19});game.enableProjectedShields();
  if(!resume)saveM19Checkpoint(characterId,{});
  patrols.reset(game);syncPatrolModels();suitLock.clear();aimBlend=0;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;game.enemies=[];
  const stage=(resume?readM19Checkpoint(characterId):null)?.stage??0;
  recon=stage>=1;cleared=stage>=2;railDone=stage>=3;forgeDone=stage>=4;basinDone=stage>=5;tunnelDone=stage>=6;
  ascentDone=stage>=7;cathedralDone=stage>=8;factoryDone=stage>=9;thresholdDone=stage>=10;
  threshold.sync(thresholdDone);hallDone=stage>=11;sentinel.reset(hallDone);ordreDone=stage>=12;ordre.reset(ordreDone,hallDone);sentry.reset();factory.reset(factoryDone);cathedral.reset(cathedralDone);ascent.reset(ascentDone);tunnel.reset(tunnelDone);basin.reset(basinDone);forge.reset(forgeDone);gate.reset(railDone);doorAudio.reset();art.rail.sync(gate);art.reconSas.sync(recon);
  const [x,z]=ordreDone?[ORDRE_ROOM.checkpoint.x,ORDRE_ROOM.checkpoint.z]:hallDone?[SENTINEL_HALL.landing.x,SENTINEL_HALL.z]:thresholdDone?[THRESHOLD.landing.x,THRESHOLD.landing.z]:factoryDone?[FACTORY_EXIT.x-1.10,FACTORY_EXIT.z]:cathedralDone?[DATA_END.x-1.10,DATA_END.z]:ascentDone?[LIFT_END.x-.74,LIFT_END.z]:tunnelDone?[TUNNEL_END.x,TUNNEL_END.z+1.10]:basinDone?[BASIN_OUT.x,BASIN_OUT.z+1.25]:forgeDone?[FORGE_EXIT.x,FORGE_EXIT.z+1.32]:railDone?[RAIL_END.x,RAIL_END.z+1.35]:cleared?[FRONT_EXIT.x,FRONT_EXIT.z+1.4]:recon?FRONT_PATH[0]:[START.x,START.z];
  combat.reset(cleared);art.actors.reset(cleared);fx.reset();destruction?.reset();nano.reset();nanoFront.clear();shutdownAudio.stop();companion.reset();mouseFire=mouseAim=pending=touchSprint=meleeQueued=chargeQueued=false;lastShot=-99;noticeUntil=0;
  game.player.x=x;game.player.z=z;game.player.elevation=thresholdDone?THRESHOLD.y:ascentDone?LIFT_HIGH:forgeWalkSurface(x,z)?.height??basinWalkSurface(x,z)?.height??tunnelWalk(x,z)?.height??liftDeckSurface(x,z)?.height??height(x,z);
  game.player.grounded=true;game.player.verticalSpeed=0;game.player.airJumps=0;
  game.playerVelocity.x=game.playerVelocity.z=0;game.planarVelocity.x=game.planarVelocity.z=0;
  yaw=tunnelDone?-Math.PI/2:START.yaw;pitch=.06;mode='walk';paused=false;finished=false;
  $('restart').hidden=true;
  if($('result').open)$('result').close();clearHideoutDebrief($('result'));
  if(ordreDone)finishMission(false);else pause.setVisible(ready);
  playerCover.show(false);syncHeroRoot();updateCamera();
 }
 function finishMission(record=true){
  finished=true;pause.setVisible(false);setPaused(true);document.exitPointerLock?.();
  if(xr.active)void xr.exit();
  addHideoutDebrief($('result'),{level:19,characterId,game,record});
  if(!$('result').open)$('result').showModal();
 }
 function saveProgress(){
  saveM19Checkpoint(characterId,{recon,front:cleared,rail:railDone,forge:forgeDone,basin:basinDone,tunnel:tunnelDone,ascent:ascentDone,cathedral:cathedralDone,factory:factoryDone,threshold:thresholdDone,hall:hallDone,ordre:ordreDone});
 }
 function arrive(){
  const p=game.player;
  if(!recon&&isNearEnd(p)){recon=true;arm();}
  else if(recon&&!cleared&&combat.remaining()===0&&isNearFrontExit(p))cleared=true;
  else if(cleared&&!railDone&&gate.snapshot().open&&FRANCHI.rail(p))railDone=true;
  else if(railDone&&!forgeDone&&forge.snapshot().safe&&FRANCHI.forge(p))forgeDone=true;
  else if(forgeDone&&!basinDone&&basin.snapshot().open&&FRANCHI.bassin(p))basinDone=true;
  else if(basinDone&&!tunnelDone&&tunnel.snapshot().open&&FRANCHI.galeries(p))tunnelDone=true;
  else if(tunnelDone&&!ascentDone&&ascent.snapshot().complete&&FRANCHI.ascension(p))ascentDone=true;
  else if(ascentDone&&!cathedralDone&&cathedral.snapshot().readable&&FRANCHI.cathedrale(p))cathedralDone=true;
  else if(cathedralDone&&!factoryDone&&factory.snapshot(game).open&&FRANCHI.usine(p))factoryDone=true;
  else if(factoryDone&&!thresholdDone&&threshold.clear&&FRANCHI.seuil(p))thresholdDone=true;
  else if(thresholdDone&&!hallDone&&sentinel.snapshot(game).open&&FRANCHI.hall(p))hallDone=true;
  else return false;
  saveProgress();return true;
 }
 function interact(){
  sound();
  if(paused||filmOn()||mode!=='walk'||game.state!=='playing')return false;

  if(arrive())return true;
  let control=null;
  if(cleared&&!railDone&&railNear(game.player,RAIL_PANEL)&&gate.start()){
   control={...RAIL_PANEL,kind:'breaker'};notice='Moteurs enclenchés. Laisser les vantaux se dégager.';noticeUntil=t+2.7;
  }else if(railDone&&!forgeDone&&forgeNear(game.player,FORGE_CONSOLE)&&forge.start()){
   control={...FORGE_CONSOLE,kind:'breaker'};notice='Dérivation en cours : les bras adaptent leur cycle de coulée.';noticeUntil=t+2.7;
  }else if(forgeDone&&!basinDone&&basinNear(game.player,BASIN_VALVE)&&basin.start()){
   control={...BASIN_VALVE,kind:'valve'};notice='Équilibrage en cours. La herse se libère.';noticeUntil=t+2.7;
  }else if(basinDone&&!tunnelDone&&tunnelNear(game.player,TUNNEL_PANEL)&&tunnel.start()){
   control={...TUNNEL_PANEL,kind:'breaker'};notice='Purge activée. La porte blindée se déverrouille.';noticeUntil=t+2.7;
  }else if(tunnelDone&&!ascentDone&&ascent.start(game.player)){
   control={...LIFT_CONTROL,kind:'access'};notice='Plateforme en mouvement. Rester dans la cabine.';noticeUntil=t+2.7;
  }else if(ascentDone&&!cathedralDone&&cathedral.canStart(game.player)&&cathedral.start(game.player)){
   control={...cathedral.snapshot().goal,kind:'data'};notice=cathedral.snapshot().phase==='gab'?'GAB-1 : « J’ai retrouvé le nœud. »':'CAR-14 : « Je recoupe les flux. »';noticeUntil=t+3.1;
  }else if(cathedralDone&&!factoryDone&&factoryNear(game.player,FACTORY_CONSOLE)){
   if(!factory.activateConsole(game)){notice=factory.remaining(game)?'Chaîne verrouillée. Neutraliser les châssis actifs.':'Arrêt de la chaîne déjà engagé.';noticeUntil=t+2.25;return false;}
   control={...FACTORY_CONSOLE,kind:'breaker'};notice='Chaîne isolée. La herse se dégage.';noticeUntil=t+2.7;
  }else if(factoryDone&&!threshold.opening&&thresholdNear(game.player,THRESHOLD.control)){
   control={...THRESHOLD.control,kind:'access'};threshold.open();notice='Verrou libéré. Éloigne-toi de la herse.';noticeUntil=t+2;
  }else if(thresholdDone&&!hallDone&&sentinelNear(game.player,SENTINEL_HALL.console)){
   if(!sentinel.unlock(game,sentry.snapshot())){notice='Passage verrouillé tant que la défense est active.';noticeUntil=t+2.25;return false;}
   control={...SENTINEL_HALL.console,kind:'breaker'};notice='Défense isolée. Le sas s’ouvre.';noticeUntil=t+2.4;
  }else if(hallDone&&!ordreDone&&ordreNear(game.player,ORDRE_ROOM.relay)&&ordre.start()){
   control={...ORDRE_ROOM.relay,kind:'terminal'};notice='Canal d’ORDRE ouvert.';noticeUntil=t+1.6;if(!xr.active)enterOrdreFilm();
  }else if(hallDone&&!ordreDone&&ordreNear(game.player,ORDRE_ROOM.journal)&&ordre.close())ordreDone=true;
  else return false;
  if(control)playWorldControl(audio,{...control,y:game.player.elevation},{player:game.player,yaw});
  saveProgress();
  if(ordreDone)finishMission();
  return true;
 }
 function cameraMode(){if(filmOn())return;if(!rig){arm();void loadRig().then(()=>{if(rig)chooseView(view==='fps'?'third':'fps');});return;}chooseView(view==='fps'?'third':'fps');}
 function togglePause(){pause.isOpen?pause.hide():pause.show();}
 const touch=createPinkWarsTouch(canvas,{onAimView:a=>a==='enter'?view==='third'&&!!chooseView('fps'):view==='fps'&&!!rig&&!!chooseView('third'),onFire:value=>{if(value&&!filmOn()){sound();pending=true;}},onReload:()=>{if(!filmOn())game.reload();},
  onNext:()=>{if(!filmOn())game.cycleWeapon();},onJump:()=>{if(!filmOn())jumpPressed=true;},onInteract:interact,onCrouch:()=>crouch=true,onView:cameraMode,onPause:togglePause});
 const hud=mountCombatHud({aimView:()=>({camera,view,active:ready&&!paused&&!cutaway&&!xr?.active}),characterId,onAction:(kind,value)=>{
  if(kind==='sprint'){touchSprint=!!value;return;}
  if(paused||finished||filmOn()||game.state!=='playing')return;
  if(kind==='interact')interact();
  if(kind==='crouch')crouch=true;
  sound();
  if(kind==='reload')game.reload();
  if(kind==='next')game.cycleWeapon();
  if(kind==='melee')meleeQueued=true;
  if(kind==='charge')chargeQueued=true;
 }});
 hud.setVisible(false);
 const combatButtons=Array.from(touch.root?.querySelectorAll('[data-m02]')||[]).filter(n=>['aim','fire','next','reload'].includes(n.dataset.m02));
 window.addEventListener('keydown',e=>{
  if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
  if(filmOn()){if(e.code==='Escape'){e.preventDefault();togglePause();}return;}keys.add(e.code);if(e.repeat)return;if(ready&&!finished)sound();
  if(e.code==='KeyF')interact();if(e.code==='KeyC')crouch=true;
  if(e.code==='KeyR')game.reload();if(e.code==='KeyE')game.cycleWeapon();
  if(e.code==='KeyH'&&!paused)game.toggleProjectedShield();
  if(e.code==='KeyG'&&game.grappleEnabled&&!paused&&!finished&&!hud.isOpen&&mode==='walk')game.toggleGrapple(aimRay());
  if(e.code==='KeyB')chargeQueued=true;if(e.code==='KeyX')meleeQueued=true;
  if(e.code==='Space'||e.code==='KeyJ')jumpPressed=true;
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();touch.reset();mouseFire=mouseAim=pending=false;});
 function pressMouse(e){
  if(filmOn())return;
  if(e.button===0)mouseFire=pending=true;
  if(e.button===2&&e.altKey&&game.grappleEnabled&&!paused&&!finished&&!hud.isOpen&&mode==='walk')game.toggleGrapple(aimRay());
  else if(e.button===2)mouseAim=true;
 }
 window.addEventListener('pointerdown',e=>{
  if(ready&&!finished)sound();
  if(e.pointerType!=='mouse'||e.target!==canvas)return;pressMouse(e);thumb=e.pointerId;try{canvas.setPointerCapture?.(thumb);}catch{}sound();
 },true);
 // Pointer Events only report the first mouse button. Compatibility mousedown
 // can report a second button without toggling the initial input twice.
 canvas.addEventListener('mousedown',e=>{
  const mask=e.button===0?1:e.button===2?2:0;
  if(mask&&(e.buttons&~mask)!==0)pressMouse(e);
 });
 window.addEventListener('mouseup',e=>{if(e.button===0)mouseFire=false;if(e.button===2)mouseAim=false;});
 canvas.addEventListener('pointermove',e=>{
  if(filmOn()||thumb!==e.pointerId)return;const sens=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
  yaw-=e.movementX*.003*sens;pitch=clamp(pitch-e.movementY*.003*sens,-1.34,1.34);
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,()=>{thumb=null;mouseFire=mouseAim=false;});
 canvas.addEventListener('contextmenu',e=>e.preventDefault());
 document.addEventListener('visibilitychange',()=>{if(document.hidden){animatic.update({advance:false,sound:audioEnabled});enemyFoley?.mute();playerSteps?.pause();playerFootfalls.reset();}});
 window.addEventListener('pagehide',e=>{if(!e.persisted){enemyFoley?.dispose();playerSteps?.dispose();if(audio)disposeLaserAudio(audio);}});
 $('restart').onclick=()=>begin(true);$('use').onclick=interact;
 $('result').addEventListener('cancel',e=>e.preventDefault());
 function aimRay(){
  if(xr.active)return xr.aim();
  const pp=game.player;
  if(view==='third'&&rig)return tpsShotRay(T,{camera,model:rig.model,hand:game.nextDualHand,obstacles:game.obstacles,enemies:aimTargets(),
   fallback:new T.Vector3(pp.x,pp.elevation+(pp.crouched?.90:1.28),pp.z)});
  return {origin:{x:pp.x,y:pp.elevation+(pp.crouched?.98:1.67),z:pp.z},direction:camera.getWorldDirection(dir)};
 }
 function updateCamera(){
  if(view!=='third'||xr.active||mode!=='walk'){playerCover.show(false);resetShoulderBoom(camera);}
  if(mode!=='walk')return;
  if(xr.active){xr.syncPose();return;}
  const optic=weaponOptic(game.weapon),fov=59+(optic?(magnifiedFov(59,optic.magnification)-59)*aimBlend:0);
  if(Math.abs(camera.fov-fov)>.015){camera.fov=fov;camera.updateProjectionMatrix();}
  const pp=game.player,y=pp.elevation+1.67-.69*visualStance(camera,pp,game.time,{obstacles:game.obstacles,standing:1.67,drop:.69});
  camera.position.set(pp.x,y,pp.z);camera.rotation.set(pitch,yaw,0,'YXZ');
  const model=rig?.model;
  if(model)model.root.visible=view==='third'&&!finished;
  if(view==='third'&&model){
   const start={x:pp.x,y,z:pp.z},distance=3.55;
   const end={x:pp.x+Math.sin(yaw)*distance*Math.cos(pitch)+Math.cos(yaw)*.50,y:y-Math.sin(pitch)*distance+.25,z:pp.z+Math.cos(yaw)*distance*Math.cos(pitch)-Math.sin(yaw)*.50};
   playerCover.cameraEnd(end);
   const limit=smoothShoulderBoom(camera,shoulderClearance(start,end,game.obstacles,{padding:0,margin:.045}),game.time,start);
   camera.position.set(start.x,start.y,start.z).lerp(target.set(end.x,end.y,end.z),limit);
  }
  if(view==='fps')applyFPSCameraMotion(camera,game,{yaw,active:!paused&&!finished});
  camera.updateMatrixWorld(true);
 }
 arm();
 begin(q.get('resume')!=='0');
 updateCamera();await chargerDecor();
 // Neuf lampes dès le départ : 6 puis 7 puis 9 faisaient recompiler toutes les matières en pleine salle (gel, puis image pixellisée).
 const lampes=createLightBudget(T,scene,{point:exterieur?6:9,ignorer:[citadelle.root]});suivreDecor(camera.position);lampes.tenir();
 loading.set(.80,'Préparation de l’image');await citadelle.prechauffer({renderer,camera,etape:(i,n)=>loading.set(.80+.10*i/n,'Préparation de l’image · '+i+' / '+n)});
 if(!finished){loading.set(.90,'Préparation des patrouilles');await patrolModelPool.prewarm();}
 loading.set(.91,'Premier rendu');sunShadows.update(0,game.player,{maps:(!p.phone&&!p.headset&&p.shadows&&quality!=='low')||localShadowMapsAllowed(p,quality),force:true});await draw();$('load').hidden=true;ready=true;pause.setVisible(!finished);
 if(!finished)await loading.finish();else loading.root.hidden=true;
 if(!finished&&navigator.xr)void loadRig();
 function tick(now,frame){
  if(renderFailed)return;
  if(xr.active&&!frame)return;
  if(!xr.active)requestAnimationFrame(tick);
  if(busy)return;
  try{
  const elapsed=Math.max(.001,(now-(lastTime||now-16))/1000);
  const dt=frameDelta(elapsed,xr.active);lastTime=now;busy=true;
  const xrState=xr.active?xr.input(frame,dt):null;
  const c=xrState?{...xrState,moveX:xrState.x,moveZ:xrState.z,lookX:0,lookY:0}:pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
  setScreenMusic(paused||finished||filmOn()||game.state!=='playing'?'paused':'gameplay',19,undefined,{game,dialogue:!!ordre.snapshot().cue.beat});
  if(c.pause)togglePause();
  if(paused||finished||hud.isOpen||filmOn()||xr.active||mode!=='walk'||game.state!=='playing'){
   suitLock.clear();playerCover.show(false);game.aimingPrecision=false;
   aimBlend=0;document.body.classList.remove('aiming');
  }
  if(!paused&&!finished&&!hud.isOpen&&!filmOn()&&mode==='walk'&&game.state==='playing'){
   const st=touch.state,orbit=touch.step(dt);
   const sens=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
   yaw-=(c.lookX*dt+st.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD)*sens;
   pitch=clamp(pitch-(c.lookY*dt+st.lookDY*TOUCH_LOOK_PITCH)*sens,-1.34,1.34);st.lookDX=st.lookDY=0;
   yaw=meleeCameraYaw(game,yaw,dt);
   const player=game.player,px=player.x,pz=player.z,py=player.elevation;
   const coverMove=playerCover.step(player,game.obstacles,{dt,x:clamp(c.moveX+st.x,-1,1),z:clamp(c.moveZ+st.z,-1,1),yaw,
    allow:view==='third'&&!!rig&&!xrState&&game.grapple?.phase==='idle',jump:c.jump||st.jump||jumpPressed,aim:mouseAim||c.aim||st.aim||mouseFire||st.fire||c.fire});
   if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
   const frontEngaged=recon&&!cleared&&player.z<=-93,assemblerEngaged=cathedralDone&&!factoryDone&&player.x>=139.25;
   const hallEngaged=thresholdDone&&!hallDone;
   combat.tick(game,frontEngaged);factory.step(dt,game,assemblerEngaged);
   patrols.step(game,{railDone,forgeDone,basinDone,tunnelDone,ascentDone,cathedralDone,factoryDone,thresholdDone});
   if(factoryDone&&!hallDone&&(thresholdDone||threshold.opening))sentinel.garnison(game);
   sentinel.step(dt,game,hallEngaged&&player.x>=SENTINEL_HALL.reveal);
   sentry.setPhase({active:thresholdDone,neutralized:hallDone});sentry.update(game);
   updateCamera();
   const bodyAim=!!(mouseAim||c.aim||st.aim),bodyFire=!!(mouseFire||st.fire||c.fire||pending);
   const model=rig?.model;
   // Anchor the existing pose for the current aim ray; do not advance the
   // gait before the physics step, which used to render one frame behind.
   const alignHero=()=>{
    syncHeroRoot();
    if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
    if(model.equipmentLevel!==game.suitStage)model.setLevel(game.suitStage||1);
   };
   if(model&&view==='third'&&!xr.active)alignHero();
   {
    arm();if(c.reload)game.reload();if(c.next)game.cycleWeapon();
    game.aimingPrecision=!xr.active&&game.reloadRemaining<=0&&!!weaponOptic(game.weapon)&&!!(mouseAim||c.aim||st.aim);
    aimBlend+=(Number(game.aimingPrecision)-aimBlend)*(1-Math.exp(-dt*14));
    document.body.classList.toggle('aiming',game.aimingPrecision);
    updateCamera();
    if(!xr.active&&game.aimingPrecision&&game.suitStats?.level>=6){
     const lockAim=view==='third'?aimRay():null;
     if(!lockAim)camera.getWorldDirection(suitLockRay);
     suitLock.update({game,camera,origin:lockAim?.origin??camera.position,direction:lockAim?.direction??suitLockRay,
      viewport:canvas,enemies:aimTargets()});
    }else suitLock.clear();
    if(meleeQueued||c.melee||chargeQueued||c.charge){
     const {origin,direction}=aimRay();
     if(meleeQueued||c.melee)game.melee(direction);
     if(chargeQueued||c.charge)game.throwCharge({x:origin.x+direction.x*.45,y:origin.y-.18,z:origin.z+direction.z*.45},direction);
    }
    if(xrState&&game.weapon.dual){
     const left=xr.aim('left');
     const {origin,direction}=aimRay();
     game.triggerHand('left',c.leftFire,dt,left.origin,left.direction);
     game.triggerHand('right',c.fire,dt,origin,direction);
    }else{
     const firing=!!(mouseFire||st.fire||c.fire||pending);
     if(firing||game.charge>0){const {origin,direction}=aimRay();suitLock.fire(game,firing,dt,origin,direction);}
     else game.trigger(false,dt,null,null);
    }
   }
   pending=meleeQueued=chargeQueued=false;
   ascent.step(dt,player);
   game.step(dt,{coverMove,x:clamp(c.moveX+st.x,-1,1),z:clamp(c.moveZ+st.z,-1,1),yaw,moveYaw:c.moveYaw??yaw,xrRunBlend:xrState?.runBlend,xrSprintGrip:xrState?.sprintGrip,xrAim:xrState?.aim,gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:!xrState&&!!(st.x||st.z),sprint:!coverMove&&(c.sprint||st.sprint||touchSprint),jump:c.jump||st.jump||jumpPressed,jumpPressed:jumpPressed||c.jumpPressed,crouchToggle:crouch||c.crouchToggle});
   const leaf=gate.snapshot();
   const etapes={cleared,railDone,forgeDone,basinDone,tunnelDone,ascentDone,cathedralDone,factoryDone,thresholdDone,hallDone};
   const limites=limitesCitadelle(etapes,{portailOuvert:leaf.open,portailZ:RAIL_GATE.z+.13}),minZ=limites.minZ??(recon?-149:FRONT_ENTRY_Z+2),maxX=limites.maxX;
   if(player.x<-38||player.x>maxX||player.z<minZ||player.z>27){
    const arret=messageLimite(etapes,player);if(arret){notice=arret;noticeUntil=t+2.4;}
    player.x=clamp(px,-38,maxX);player.z=clamp(pz,minZ,27);player.elevation=factoryWalk(player.x,player.z)?.height??dataWalkSurface(player.x,player.z)?.height??liftDeckSurface(player.x,player.z)?.height??forgeWalkSurface(player.x,player.z)?.height??basinWalkSurface(player.x,player.z)?.height??tunnelWalk(player.x,player.z)?.height??thresholdWalk(player.x,player.z)?.height??sentinelWalk(player.x,player.z)?.height??ordreWalk(player.x,player.z)?.height??height(player.x,player.z);
   }
   arrive();
   if(c.interact)interact();
   gate.step(dt);forge.step(forgeNear(player,FORGE_CONSOLE)?dt:0);basin.step(basinNear(player,BASIN_VALVE)?dt:0);tunnel.step(tunnelNear(player,TUNNEL_PANEL)?dt:0);cathedral.step(dt,player);threshold.step(dt);

   if(factoryDone&&player.x>THRESHOLD.start&&player.elevation<THRESHOLD.y-11){
    Object.assign(player,{x:thresholdDone?THRESHOLD.landing.x:FACTORY_EXIT.x-1.10,z:THRESHOLD.z,elevation:THRESHOLD.y,verticalSpeed:0,grounded:true});
    game.planarVelocity.x=game.planarVelocity.z=0;
    notice='Retour au dernier poste franchi.';noticeUntil=t+2.4;
   }
   if(railDone&&player.z<-198&&player.elevation<-6.8){
    const basinFall=forgeDone&&player.z<-245;
    const shaftFall=tunnelDone&&player.x>34&&player.z<-341;
    if(shaftFall)ascent.reset(ascentDone);
    Object.assign(player,{x:shaftFall?(ascentDone?LIFT_END.x-.74:38.2):12.4,z:shaftFall?LIFT_CAR.z:basinFall?-246.3:-192,
     elevation:shaftFall?(ascentDone?LIFT_HIGH:LIFT_LOW):basinFall?BASIN_DECK_Y:height(12.4,-192),verticalSpeed:0,grounded:true});
    game.planarVelocity.x=game.planarVelocity.z=0;
    notice='Retour au poste : rester sur les passerelles.';noticeUntil=t+2.4;
   }
   // Render the visible body only after all movement, collision gates and
   // recovery have committed; the camera and companion share that same pose.
   updateCamera();
   if(model&&view==='third'&&!xr.active&&!finished){
    alignHero();
    const travel=campaignHeroMotion(game,{dt,previous:{x:px,z:pz,y:py},ground:true});
    model.animate(game.time,travel.moving,0,0,Number(bodyFire),dt,
     {...heroFlightFlags(player),...travel,aim:bodyAim,firing:bodyFire,...tpsAimFrame(T,{camera,enabled:true,aiming:bodyAim||bodyFire,game})});
   }
   for(const e of game.drainEvents()){
    let visualOrigin=null;
    if(e.type==='shot'&&!e.hostile&&!xr.active&&gun?.visible&&view==='fps'){
     const muzzle=gun.userData.flashFor?.(e.hand)||gun.userData.flash;
     const m=muzzle?.getWorldPosition(vec),o=e.origin;
     if(m&&o&&Math.hypot(m.x-o.x,m.y-o.y,m.z-o.z)<1.1)visualOrigin={x:m.x,y:m.y,z:m.z};
    }
    fx.event(visualOrigin?{...e,visualOrigin}:e);armor.handle(e);
    if(e.type==='shot'){lastShot=game.time;if(audio?.state==='running')playLaserShot(audio,e,e.power||1);}
    if(audio?.state==='running'&&!document.hidden)playEnemyEvent(audio,e,{game,yaw,head:xr.active?renderer.xr.getCamera(camera).position:null});
    if(e.type==='impact'&&!e.splash&&!e.launcher&&audio?.state==='running'&&!document.hidden)playLaserImpact(audio,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});
    if(e.type==='reload'&&audio?.state==='running')playWeaponAction(audio,game.weapon.id,'reload');
    if(e.type==='kill')shutdown(e);
    if(e.type==='front-hit'){
     armor.handle({...e,type:'hit',damage:1,playerSource:true});
     if(e.killed){shutdown({...e,form:e.form||'sentinel'});notice=e.label+' hors service.';noticeUntil=t+1.45;}
    }
   }
   fx.update(game,dt,camera);destruction?.update(dt);nano.update(dt);
   companion.update(dt,{game,camera,active:true,escort:true,assistance:true,torchEnabled:false,tracked:xr.active,reloadGun:view==='third'?rig?.model.gun:gun,audioContext:audio,sound:audioEnabled});
   armor.update(game,dt);
   jumpPressed=crouch=false;updateCamera();
  }
  const canAdvanceOrdre=!paused&&!finished&&!hud.isOpen&&!document.hidden&&mode==='walk'&&game.state==='playing';
  // Walking over the real room threshold starts the confrontation once.
  // Restoring checkpoint 12 never reopens it; XR retains the silent in-world
  // captions rather than trying to mount an HTML video in an immersive view.
  if(canAdvanceOrdre&&ordreEntryReady(game.player,{hallDone,ordreDone,mode,paused,active:ordre.snapshot().active}))ordre.start();
  if(filmOn()&&!filmWasOn)enterOrdreFilm();
  if(filmOn()&&animatic.state!=='fallback'){
   const playback=animatic.update({advance:canAdvanceOrdre,sound:audioEnabled,elapsed});
   if(playback.state!=='fallback'&&filmOn()){
    ordre.syncMedia(playback.time,ORDRE_ANIMATIC_SECONDS);
    ordre.step(0,hallDone); // gate may settle, the film clock may not.
    // The movie is the complete visible frame. Skip the expensive scene
    // renderer, optical flares, shadows, enemy animation and audio simulation.
    // PWM controls, pause and gamepad menu still get their RAF above.
    busy=false;return;
   }
  }
  if(filmOn()&&animatic.state==='fallback'&&!filmCastTask)void prepareOrdreFilm();
  if(canAdvanceOrdre){
   if(filmOn()&&!filmCast?.ready&&filmWait<7){filmWait+=Math.min(.25,elapsed);ordre.step(0,hallDone);}
   else {if(filmOn()&&filmCast&&!filmCast.ready)filmCast.frozen=true;ordre.step(Math.min(.25,elapsed),hallDone);}
  }
  if(filmOn()){
   const waiting=!filmCast?.ready&&filmWait<7;
   filmFrame=applyOrdreFilmFrame(T,camera,ORDRE_ROOM,ordre.snapshot().time,filmCast?.actors||{},paused?0:dt,{reduced:matchMedia('(prefers-reduced-motion: reduce)').matches});
   filmOverlay.show(filmFrame,{loading:waiting});
  }else if(filmWasOn)endOrdreFilm();
  if(!paused)t+=dt;
  const status=combat.snapshot(),leaf=gate.snapshot();
  const walkingAudio=audioEnabled&&audio?.state==='running'&&!filmOn()&&!paused&&!finished&&!hud.isOpen&&!document.hidden&&mode==='walk'&&game.state==='playing';
  const audioHead=xr.active?renderer.xr.getCamera(camera).position:null;
  const reflection=walkingAudio?footfallReflection(audio,game,audioHead):null;
  const onMovingLift=walkingAudio&&ascent.inside(game.player)&&ascent.snapshot().moving;
  const contact=playerFootfalls.step(dt,game.player,{active:walkingAudio,onLift:onMovingLift||game.player.onLift});
  if(contact&&playerSteps?.play(walkingSurface(game),{destination:audio.destination,reflection,speed:contact.speed,crouched:contact.crouched,foot:contact.foot,landing:contact.kind==='landing'})){
   playerContacts++;if(contact.kind==='landing')playerLandings++;
  }
  if(!walkingAudio)playerSteps?.pause();
  if(enemyFoley){
   const foley={
    listener:enemyListener(game.player,xr.active?renderer.xr.getCamera(camera).position:null),yaw,
    actors:game.enemies,extras:status.active?status.units.filter(u=>u.type==='rec04'&&u.hp>0)
      .map(u=>({id:u.id,form:'rec04',hp:u.hp,x:u.body.x,z:u.body.z,elevation:u.body.y})):[],
    enemyContext:{now:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor})}
   };
   if(walkingAudio){
    const {enemyContext,...actors}=foley;enemyFoley.update({...actors,...enemyContext,reflection});
   }else enemyFoley.mute();
  }
  suivreDecor(camera.position);lampes.tenir();
  syncPatrolModels();art.actors.sync(status,game.time);art.update(t,game.time);
  if(!paused&&mode==='walk'&&game.state==='playing'){
   for(const e of game.enemies)nano.mark(e,null);
   if(status.active)for(const u of status.units){
    if(!u.body||u.hp<=0)continue;
    let e=nanoFront.get(u.id);if(!e){e={form:u.type==='rec04'?'rec04':'turret'};nanoFront.set(u.id,e);}
    Object.assign(e,{hp:u.hp,maxHp:u.max,x:u.body.x,z:u.body.z,elevation:u.body.y,yaw:u.yaw});
    nano.mark(e,art.actors.mesh(u.id));
   }
  }art.rail.sync(gate);art.reconSas.sync(recon);doorAudio.update(doorSpec,leaf.progress);const cycle=forge.snapshot();art.forge.update(t,cycle);const hyd=basin.snapshot();art.basin.update(t,hyd,camera.position.z<-220);doorAudio.update(basinDoor,hyd.position);const vent=tunnel.snapshot();art.tunnel.update(t,vent,{near:camera.position.z<-275,cutaway:mode==='drone'&&cutaway});doorAudio.update(tunnelDoor,vent.position);const lift=ascent.snapshot();art.ascent.update(t,lift,camera.position.z<-312);art.showSkyline(!(camera.position.x>32.6&&camera.position.z<-326.0));const archive=cathedral.snapshot();art.cathedral.update(t,archive,{near:camera.position.x>65&&camera.position.z<-320,cutaway:mode==='drone'&&cutaway});
  ascentAudio?.update({active:!paused&&mode==='walk'&&lift.moving,listener:game.player,listenerY:game.player.elevation+1.55,yaw,lift:{x:LIFT_CAR.x,y:lift.y,z:LIFT_CAR.z,moving:lift.moving,speed:5.4}});
  ventAudio?.update(dt,{active:!paused&&!document.hidden&&mode==='walk'&&game.state==='playing',player:game.player,yaw,obstacles:game.obstacles,trace:segmentBox});
  const assembly=factory.snapshot(game);art.factory.update(t,assembly,{near:camera.position.x>128&&camera.position.x<255&&camera.position.z<-320,cutaway:mode==='drone'&&cutaway,gameTime:game.time});doorAudio.update(factoryDoor,assembly.progress);art.threshold.update(t,threshold,camera.position.x>177&&camera.position.z<-265);doorAudio.update(thresholdDoor,threshold.progress);
  const hall=sentinel.snapshot(game),network=sentry.snapshot();
  art.sentinel.update(t,hall,{near:camera.position.x>269&&camera.position.x<370&&camera.position.z<-290&&camera.position.z>-400,cutaway:mode==='drone'&&cutaway,gameTime:game.time});
  doorAudio.update(sentinelDoor,hall.progress);
  const audition=ordre.snapshot();
  // Both the animatic and in-world fallback are intentionally voice-free.
  art.ordre.update(t,{...audition,cue:{...audition.cue,lip:0}},{near:camera.position.x>326&&camera.position.z<-290&&camera.position.z>-400,cutaway:mode==='drone'&&cutaway});
  doorAudio.update(ordreDoor,audition.access);
  const armed=game.state==='playing'&&mode==='walk'&&!filmOn();
  combatHud(armed&&!paused&&!finished&&!xr.active);
  writeHidden($('restart'),true);
  if(game.state==='over'&&!document.getElementById('pw-mission-failure')){
   document.exitPointerLock?.();if(xr.active)void xr.exit().catch(()=>{});
   showMissionFailure({onResume:()=>begin(true)});
  }
  if(xr.active){xr.update(dt,{},game.time-lastShot<.075?.075:0);xr.renderScope();}
  for(const b of combatButtons)writeHidden(b,!armed||paused);
  if(gun&&armed){
   if(gun.userData.index!==game.weaponIndex)gun.userData.setVariant(game.weaponIndex);
   const kicking=Math.max(0,1-Math.max(0,game.time-lastShot)*9);
   const pose=flatSightPose(weaponOptic(game.weapon),aimBlend);
   gun.position.set(pose.x,pose.y,pose.z+.07*kicking*(1-aimBlend*.78));
   gun.rotation.set(0,pose.yaw,pose.roll);MELEE_POSE.apply(gun,game);
   gun.userData.setSight?.(aimBlend>.55,camera);
   const reloading=game.reloadRemaining>0;
   gun.userData.setFlash?.(kicking>.35,game.time);
   gun.userData.setMovementState?.({time:game.time,dt,velocity:game.playerVelocity,yaw,pitch,grounded:game.player.grounded&&!game.player.jetpackActive,verticalSpeed:game.player.verticalSpeed,crouched:game.player.crouched,aiming:Number(game.aimingPrecision),sprinting:!!game.movement?.sprint,tracked:xr.active||view!=='fps'});
   gun.userData.setCombatState({ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,charge:game.charge,reloading,reloadProgress:reloading?1-game.reloadRemaining/game.weapon.reload:0,weaponSpec:game.weapon,time:game.time,dualState:game.dual,impulse:kicking});
  }
  const patrolInfo=patrols.snapshot(game);
  const remainingLabel=patrolInfo.remaining&&!zoneDefendue()?patrolInfo.remaining+' robot'+(patrolInfo.remaining===1?'':'s'):thresholdDone&&game.player.x>=SENTINEL_HALL.start?(hall.remaining+Number(network.turret.active)+Number(network.camera.active))+' / 5 défenses':cathedralDone&&game.player.x>136?assembly.remaining+' / 3 châssis':combat.remaining()+' / 5 défenses';
  writeText($('remaining'),remainingLabel);
  const showRail=cleared&&game.player.z<-148.0,showFront=recon&&game.player.z<-93;
  const showForge=railDone&&game.player.z<-196,showBasin=forgeDone&&game.player.z<-246,showTunnel=basinDone&&game.player.z<-305.75,showAscent=tunnelDone&&game.player.x>34&&game.player.z<-342,showCathedral=ascentDone&&game.player.x>=71.4,showFactory=cathedralDone&&game.player.x>=137.65;
  writeText($('zone-title'),hallDone&&game.player.x>=ORDRE_ROOM.entrance.x?'10 · Salle d’ORDRE':thresholdDone&&game.player.x>=SENTINEL_HALL.start?'10 · Hall des sentinelles':factoryDone&&game.player.x>=THRESHOLD.start?'10 · Le Dernier seuil':showFactory?'09 · La Naissance des machines':showCathedral?'08 · La Cathédrale numérique':showAscent?'07 · L’Ascension':showTunnel?'06 · Les Entrailles':showBasin?'05 · Bassin de refroidissement':showForge?'04 · La Forge d’ORDRE':showRail?exterieur?'03 · Checkpoint ferroviaire':'04 · Sas de la citadelle':showFront?'02 · Première ligne de défense':'01 · Découverte de la citadelle');
  const nearRailPanel=cleared&&!leaf.open&&!leaf.moving&&railNear(game.player,RAIL_PANEL);
  const nearForgePanel=railDone&&!cycle.started&&forgeNear(game.player,FORGE_CONSOLE);
  const nearBasinValve=forgeDone&&!hyd.started&&basinNear(game.player,BASIN_VALVE);
  const nearTunnelPanel=basinDone&&!vent.started&&tunnelNear(game.player,TUNNEL_PANEL);
  const nearLift=tunnelDone&&!lift.started&&ascent.inside(game.player)&&liftNear(game.player,LIFT_CONTROL,LIFT_LOW);
  const nearDataControl=ascentDone&&!cathedralDone&&cathedral.canStart(game.player);
  const nearFactoryPanel=cathedralDone&&!factoryDone&&!assembly.open&&!assembly.moving&&factoryNear(game.player,FACTORY_CONSOLE);
  const nearThreshold=factoryDone&&!threshold.opening&&thresholdNear(game.player,THRESHOLD.control);
  const nearHall=thresholdDone&&!hallDone&&!hall.opening&&sentinelNear(game.player,SENTINEL_HALL.console);
  const nearOrdre=hallDone&&!ordreDone&&!audition.active&&!audition.finished&&ordreNear(game.player,ORDRE_ROOM.relay);
  const nearJournal=hallDone&&!ordreDone&&audition.finished&&ordreNear(game.player,ORDRE_ROOM.journal);
  const close=game.state==='playing'&&(nearOrdre||nearJournal||nearHall||nearThreshold||nearFactoryPanel||nearDataControl||nearLift||nearTunnelPanel||nearBasinValve||nearForgePanel||nearRailPanel);
  writeHidden($('use'),!close||paused||mode!=='walk');
  writeText($('use'),nearOrdre?'F · Ouvrir le canal':nearJournal?'F · Consigner la rencontre':nearHall?'F · Isoler la défense':nearThreshold?'F · Déverrouiller la herse':nearFactoryPanel?'F · Isoler la chaîne':nearDataControl?(archive.phase==='gab'?'F · Synchroniser GAB-1':'F · Synchroniser CAR-14'):nearLift?'F · Démarrer l’ascension':nearTunnelPanel?'F · Purger la ventilation':nearBasinValve?'F · Équilibrer le bassin':nearForgePanel?'F · Dévier la coulée':nearRailPanel?'F · Ouvrir le portail ferroviaire':'');
  const text=game.state!=='playing'?'Armure hors service. Reprendre au poste de reconnaissance.':paused?'En pause':ordreDone?'Rencontre consignée. Accès intérieur à CONVERGENCE confirmé.':hallDone?(audition.cue.beat?audition.cue.beat.speaker+' : « '+audition.cue.beat.text+' »':audition.finished?'L’accès à CONVERGENCE passe par l’intérieur. Consigner la rencontre au registre.':audition.active?'Canal ouvert.':audition.access<.88?'Le dernier sas s’ouvre.':'Entrer dans la salle d’ORDRE.'): thresholdDone?(t<noticeUntil?notice:hall.open?'Rejoindre le poste du sas.':hall.opening?'Le sas s’ouvre.':!hall.active?'Entrer dans le hall des sentinelles.':hall.remaining||network.turret.active||network.camera.active?'Neutraliser la sentinelle, son escorte et les défenses du hall.':'Défenses hors service. Isoler le hall au pupitre.'): factoryDone?(t<noticeUntil?notice:threshold.clear?'Franchir la herse et atteindre le poste.':threshold.opening?'La herse se lève.':'Traverser le gouffre et libérer la herse au pupitre.'):
   t<noticeUntil?notice:cathedralDone?assembly.open?'Chaîne isolée. Franchir la herse.':assembly.moving?'La herse s’ouvre.':assembly.remaining?'Des châssis s’éveillent. Rejoindre la console après leur neutralisation.':'Châssis hors service. Isoler la chaîne au pupitre.':ascentDone?archive.readable?'CAR-14 : « Flux recoupés. Le trajet vers l’atelier est confirmé. »':archive.paused?'Revenir près de la sphère pour poursuivre la lecture.':archive.working?'Rester près de la sphère pendant la lecture.':archive.phase==='car'?'GAB-1 a lu le nœud rose. Rejoindre CAR-14 de l’autre côté du poste.':'Rejoindre GAB-1 au côté rose du poste d’archives.':tunnelDone?lift.complete?'La plateforme est arrimée. Rejoindre le poste du palier.':lift.moving?'Ascension : '+Math.round(lift.delta)+' / 50 m.':'Embarquer sur la plateforme et actionner la commande.':basinDone?vent.open?'Porte ouverte. Rejoindre le seuil de l’ascenseur.':vent.started?(tunnelNear(game.player,TUNNEL_PANEL)?'Ventilation en cours de purge.':'Revenir à la commande pour terminer la purge.'):'Traverser les galeries et purger la ventilation.':forgeDone?hyd.open?'Herse dégagée. Suivre la passerelle côté turbines.':hyd.started?(basinNear(game.player,BASIN_VALVE)?'Équilibrage du bassin en cours.':'Revenir à la vanne pour terminer l’équilibrage.'):'Suivre la passerelle et actionner la vanne du bassin.':railDone?cycle.safe?'Coulée dérivée. Rejoindre le poste de sortie.':cycle.started?(forgeNear(game.player,FORGE_CONSOLE)?'Rester au poste pendant la dérivation.':'Revenir au poste pour terminer la dérivation.'):'Entrer dans la forge et dévier la coulée depuis la passerelle.':cleared?leaf.open?'Traverser le portail et rejoindre le poste.':leaf.moving?'Ouverture du portail ferroviaire…':'Suivre les wagons jusqu’à la console du portail.':
   recon?combat.remaining()>0?'Neutraliser les REC-04 et les deux Bastions. Le relief et les bunkers bloquent leurs tirs.':'Défenses hors service. Franchir le poste.':'Avancer vers le poste de reconnaissance.';
  if($('state').value!==text)$('state').value=text;
  const showHud=!finished&&!paused&&!xr.active&&mode==='walk'&&!filmOn();
  document.body.classList.toggle('pw-m19-campaign-hud',showHud);
  $('state').classList.toggle('pw-m19-dialogue',text.includes(' : «'));
  if(hudVisible!==showHud){hudVisible=showHud;hud.setVisible(showHud);}
  if(showHud||xr.active&&!finished&&!paused){
   const phase=ordreDone?'done':hallDone?'ordre':thresholdDone?'hall':factoryDone?'threshold':cathedralDone?'factory':
    ascentDone?'data':tunnelDone?'lift':basinDone?'tunnel':forgeDone?'basin':railDone?'forge':cleared?'rail':recon?'front':'recon';
   const guidance=m19HudGuide(game.player,yaw,{phase,rail:leaf,forge:{...cycle,paused:!forgeNear(game.player,FORGE_CONSOLE)},basin:{...hyd,paused:!basinNear(game.player,BASIN_VALVE)},tunnel:{...vent,paused:!tunnelNear(game.player,TUNNEL_PANEL)},lift,archive,factory:assembly,
    hall,ordre:audition,threshold,remaining:combat.remaining(),network:network.turret.active||network.camera.active});
   if(xr.active)publishGuide(guidance);else hud.update(game);
   if(!xr.active)hud.setObjective({label:'CHAPITRE 19 · '+$('zone-title').textContent,detail:zoneDefendue()||patrolInfo.remaining?text+' · '+$('remaining').textContent:text,guided:!!guidance,guidance});
   if(!xr.active)hud.setContext(close?$('use').textContent.replace(/^F · /,''):'');
  }
  sunShadows.update(t,game.player,{maps:(!p.phone&&!p.headset&&p.shadows&&quality!=="low")||localShadowMapsAllowed(p,quality)});
  updateCampaignOptics(T,renderer,scene,camera,{enabled:ready&&!paused&&!finished&&!filmOn()&&!xr?.active&&mode==='walk',walls:game.obstacles,floor:game.player.elevation,mobile:p.phone||p.economy});Promise.resolve().then(draw).then(()=>frames++).catch(fail).finally(()=>busy=false);
  }catch(error){fail(error);}
 }
 window.__M19=Object.freeze({
  snapshot:()=>({ready,fov:camera.fov,aiming:game.aimingPrecision,suitLevel:game.suitStats?.level,lock:suitLock.target?.id??null,patrols:patrols.snapshot(game),visiblePatrols:patrolModelPool.stats().live,patrolModelBudget:patrolModelPool.stats(),cleared,recon,railDone,forgeDone,basinDone,tunnelDone,ascentDone,cathedralDone,factoryDone,thresholdDone,hallDone,ordreDone,ordre:ordre.snapshot(),animatic:{state:animatic.state,time:animatic.video.currentTime,visible:!animatic.root.hidden},hall:{...sentinel.snapshot(game),network:sentry.snapshot(),actors:sentinel.snapshot(game).actors.map(a=>({id:a.id,released:a.released,body:a.body?{id:a.body.id,x:a.body.x,y:a.body.elevation,z:a.body.z,hp:a.body.hp,yaw:a.body.yaw}:null}))},threshold:{progress:threshold.progress,clear:threshold.clear,opening:threshold.opening},factory:{...factory.snapshot(game),units:factory.snapshot(game).units.map(u=>({id:u.id,released:u.released,charge:u.charge,body:u.body?{id:u.body.id,x:u.body.x,y:u.body.elevation,z:u.body.z,hp:u.body.hp}:null}))},cathedral:cathedral.snapshot(),ascent:ascent.snapshot(),tunnel:tunnel.snapshot(),basin:basin.snapshot(),forge:forge.snapshot(),gate:gate.snapshot(),chapter:19,characterId,zone:factoryDone&&game.player.x>=THRESHOLD.start?10:cathedralDone&&game.player.x>=137.65?9:ascentDone&&game.player.x>=71.4?8:tunnelDone&&game.player.x>34&&game.player.z<-342?7:basinDone&&game.player.z<-305.75?6:forgeDone&&game.player.z<-246?5:railDone&&game.player.z<-196?4:cleared&&game.player.z<-148?3:recon&&game.player.z<-93?2:1,backend:rendererBackend(renderer),frames,position:{...game.player},architecture:art.stats(),combat:combat.snapshot(),ammo:game.ammo[game.weaponIndex],lifeState:game.state}),
  debug:q.has('debug')?{audioState:()=>({state:audio?.state??'locked',contacts:playerContacts,landings:playerLandings,bank:playerSteps?.stats(),room:n19ReflectionRoom(game.player),reflection:laserRoomState(audio),surface:walkingSurface(game)}),cameraState:()=>({eye:camera.position.toArray(),view,rig:!!rig,time:game.time}),heroMotion:()=>{const m=rig?.model,loc=m?.locomotion,feet=m?.jointPositions?.();return {time:game.time,player:{x:game.player.x,y:game.player.elevation,z:game.player.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,view,motion:m?.nativeMotion||null,speed:loc?.speed??null,phase:loc?.gait?.phase??null,distance:loc?.gait?.distance??null,planted:loc?.planted??null,sprinting:!!game.movement?.sprint,velocity:{...game.playerVelocity},grounded:game.player.grounded,crouched:game.player.crouched,feet:feet?[feet.leftAnkle?.toArray(),feet.rightAnkle?.toArray()]:null};},view:chooseView,pose(eye,look){mode='drone';cutaway=false;camera.position.copy(vec.fromArray(eye));camera.lookAt(target.fromArray(look));},setCutaway(value){cutaway=Boolean(value);},walk(){resetCampaignHeroMotion(game);mode='walk';cutaway=false;updateCamera();},jumpTo(x,z){resetCampaignHeroMotion(game);Object.assign(game.player,{x,z,elevation:factoryWalk(x,z)?.height??dataWalkSurface(x,z)?.height??forgeWalkSurface(x,z)?.height??basinWalkSurface(x,z)?.height??tunnelWalk(x,z)?.height??liftDeckSurface(x,z)?.height??thresholdWalk(x,z)?.height??sentinelWalk(x,z)?.height??ordreWalk(x,z)?.height??height(x,z),grounded:true,verticalSpeed:0});updateCamera();},aimAt(x,y,z){const p=game.player,h=p.elevation+(p.crouched?.98:1.67);yaw=Math.atan2(p.x-x,p.z-z);pitch=Math.atan2(y-h,Math.hypot(x-p.x,z-p.z));updateCamera();},interact,begin}:null
 });
 window.__M19BIS=window.__M19;
 requestAnimationFrame(tick);
}
function fail(error){
 if(renderFailed)return;renderFailed=true;
 console.error(error);
 const retry=new URL(location.href);
 retry.searchParams.set('renderer','webgl');
 retry.searchParams.set('quality','low');
 if(window.__M19?.snapshot().ready)retry.searchParams.set('resume','1');
 showMissionInterruption({error:error,mission:19,characterId:characterId,checkpoint:!!window.__M19?.snapshot().ready,onReload:()=>location.replace(retry.href)});
}
boot().catch(fail);
