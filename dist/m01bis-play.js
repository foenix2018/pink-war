import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {nextM01Transition} from './m01-transition-work.js';
import {stepM01Trigger} from './m01-frame-work.js';
import {fitM01HangarSteel} from './m01bis-caserne-poutres.js?v=1';
import {findPlayerMantle,stepPlayerMantle,wantsPlayerMantle} from './player-mantle.js?v=nox-3-escalade-1';
import {STATION_ROOM_ITEMS} from './m01bis-station-rooms-plan.js?v=remise-v67';
import {clipAscent,createSceneCeilingProbe,stopAtCeiling} from './player-ceiling.js?v=1';
import {isM01StationSafe} from './m01bis-station-safety.js?v=1';
import {addMissionRestartActions,navigateMissionRestart,finishMissionRestart} from './mission-restart.js?v=1';
import {m01PauseCheckpoint,m01CheckpointFlags} from './m01bis-pause-checkpoint.js?v=1';
import {applyExteriorMetal} from './m01bis-exterior-metal.js?v=seuil-v76';
import {createStationEscape} from './m01bis-unstuck.js?v=1';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {tpsShotRay,tpsAimFrame} from './third-person-aim.js?v=1';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {mountCampaignGuards} from './campaign-human-guards-nano.js?v=nano-v2-1';
import {M01_ORDRE_STAGE,M01_ORDRE_STATIONS} from './m01-ordre-post.js?v=1';
import {createHeldCross,DESKTOP_BUTTONS,normalizeDesktopGamepad,desktopActionPressed} from './desktop-input.js';
import {routeControllerEdges} from './controller-journal.js';
import {xrTravelSpeed} from './xr-stick-motion.js';
import {createPauseGraphics} from './pause-graphics.js?v=1';
import {mountMissionPause} from './mission-pause.js';
import {readMissionQuality} from './mission-quality.js';
import {attachGreenhouseLiftDetails} from './m01bis-greenhouse-lift.js?v=1';
import {attachGreenhouseEntrance} from './m01bis-greenhouse-entry.js?v=1';
import {removeOldArchiveCanopy} from './m01bis-archives-porch.js?v=1';
import {m01LoadDeadline,fetchM01Model,preloadM01Route,m01SceneryVisibility,IncompleteM01RouteError} from './m01bis-preload.js?v=desserte-v73';
import {attachM01Edges} from './m01bis-edge.js?v=arche-v74';
import {makeM01Guide,guidanceGoal} from './m01bis-guide.js?v=portes-v77';
import {splitStationSkyline} from './m01bis-collision-repair.js';
import {attachArchiveApproach} from './m01bis-archives-approach.js?v=porche-2';
import {makeA3Mist,MIST_FOG} from './m01bis-a3-mist.js?v=porche-2';
import {attachA3Fitout} from './m01bis-a3-fitout.js?v=facade-1';
import {attachViaductService} from './m01bis-viaduc-service.js?v=viaduc-service-1';
import {makeVesper01District} from './m01bis-vesper-hd.js?v=quartier-1';
import {attachWestPerimeter,attachGroundedHorizon} from './m01bis-perimeter.js?v=enceinte-1';
import {attachWestRoad} from './m01bis-road-wear.js?v=parcours-complet-1';
import {attachCollapsedIsland} from './m01bis-collapse.js?v=chaussee-1';
import {attachShopFitout} from './m01bis-shop-fitout.js?v=boutique-usage-1';
import {attachAnnexCare} from './m01bis-annex-care.js?v=accueil-v78';
import {attachM01StationRooms} from './m01bis-station-rooms.js?v=seuil-v72';
import {makeM01GuardServiceLink} from './m01bis-guard-service-link.js?v=69';
import {makeM01TechnicalBayV69} from './m01bis-technical-bay-v69.js?v=70';
import {makeM01GeneratorV70} from './m01bis-generator-v70.js?v=70';
import {attachM01CivilInfra} from './m01bis-civil-infra.js?v=desserte-v73';
import {attachM01LivedIn} from './m01bis-lived-in.js?v=reserve-v71';
import {removeAnnexRadioV77,makeM01AnnexEntryV76} from './m01bis-annex-entry-v76.js?v=77';
import {makeM01AnnexReceptionV78} from './m01bis-annex-reception-v78.js?v=78';
import {mountAnnexPortalV75} from './m01bis-annex-portal-v75.js?v=77';
import {makeM01RescueArchV74} from './m01bis-rescue-arch-v74.js?v=74';
import {makeM01ServicePassageV73} from './m01bis-service-passage-v73.js?v=73';
import {makeM01ShutterFinishV72} from './m01bis-shutter-finish-v72.js?v=72';
import {indexStationGeometry} from './m01bis-index-static.js';
import {makeM01StockV71} from './m01bis-stock-v71.js?v=71';
import {createProjectedShieldFX} from './projected-shield-fx.js';
import {createShadowControl} from './shadow-options.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {createSoftShadowCoverage} from './soft-shadow-coverage.js';
import {tryJump as armorJump,updateJetpack,playerTravelSpeed,travelScale,autoCoverCrouch} from './locomotion.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {createM01SaveQueue} from './m01bis-save.js?v=revision-1';
import {createFireBuffer} from './fire-input.js';
import {createHitFeedback} from './hit-feedback.js';
import {mountRebuiltViewmodel} from './rebuilt-fps-viewmodel.js?v=n1-tenue-1';
import {createPinkWarsTouch} from './level2-input.js?v=feel-1-visee-1';
import {createStationRange} from './m01bis-relay-range.js?v=relais-impact-2-recup-1';
import {attachRelayCables,normalizeRelayCuts,RELAY_CABLES,RELAY_CABLE_TAG} from './m01bis-relay-cables.js?v=cordons-sparks-v2';
import {attachRelayShell} from './m01bis-relay-shell.js?v=habillage-1';
import {createRebuiltCombatFeedback} from './rebuilt-combat-feedback-nano.js?v=nano-v2-1';
import {createM01NanoLoot} from './m01bis-nano-loot.js?v=butin-garanti';
import {createNanoForgeFX} from './nano-forge-fx.js?v=recherche-1';
import {wakeChapterAudio,consumeChapterAudio} from './m01bis-combat-audio.js?v=feel-1';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {ArenaGame,starterWeaponIndex,traceEnemyHit} from './game-logic.js';
import {bindViewButton} from './view-options.js';
import {resolveM01View,keepM01View,m01Shoulder} from './m01bis-view.js';
import {missionVRRequested} from './mission-view-continuity.js';
import {applyHideoutPreparation,readHideoutProfile,recordHideoutArrival} from './hideout-state.js';
import {m01StickMotion,createM01PadSprint,M01_GAMEPAD} from './m01-gamepad.js';
import {readM01Checkpoint,readM01ExtensionCheckpoint} from './checkpoint-index.js';
import {migrateM01ToRebuilt,chapterOneNext,planM01Entry} from './m01bis-integration.js?v=creuset-1';
import {finishGreenhouse} from "./m01bis-greenhouse-finish.js?v=serre-hd-2";
import {attachGreenhouseSun,M01_MORNING_LIGHT} from './m01bis-greenhouse-sun.js?v=diffusion';
import {finishArchives} from './m01bis-archives-finish.js?v=surface-1';
import {createMissionCountdown,missionCountdown} from './mission-countdown.js';
import {attachA3Floor,attachArchiveRampFloor} from './m01bis-a3-floor.js?v=porche-2';
import {makeViaductWear} from './m01bis-viaduct-wear.js?v=grains-viaduc-v5';
import {attachViaductJunction,prepareViaductTrim} from './m01bis-viaduct-junction.js?v=raccords-v2';
import {makeWestWeather,attachWestPatina} from './m01bis-west-weather.js?v=sky-continu-1';
import {makeM01Sky} from './m01bis-sky.js?v=sky-continu-1';
import {makeAnnexFloorWear,finishAnnexMaterials} from './m01bis-annex-wear.js?v=annexe-soins-hd-1';
import {makeRescueWallWear} from './m01bis-rescue-walls.js?v=surface-1';
import {CC0_VEHICLES,mountLicensedVehicle} from './m01bis-rescue-vehicles.js?v=fptl-rlh-v66';
import {makeRescueWeather} from './m01bis-rescue-weather.js?v=pw-water-2';
import {joinM01StationSlabs,closeM01HangarTransom} from './m01bis-station-seams.js?v=cloison-haute-1';
import {makeM01HangarWear} from './m01bis-hangar-wear.js?v=surface-1';
import {attachM01bisMaterials} from './m01bis-materials.js?v=facades-1';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {vesperGraphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {greenhouseWalkable,greenhouseGateShouldOpen,START,OPENING,FIELD_SECTORS,SHUTTER_STAGE,ANNEX_STAGE,ANNEX_LOG,WEST_STAGE,VIADUCT_STAGE,VIADUCT_WRECK,A3_STAGE,terraceHeight,ARCHIVE_STAGE,ARCHIVE_COPY_STAGE,ARCHIVE_COPY_DURATION,archiveGround,archiveSeconds,GREENHOUSE_STAGE,GREENHOUSE_END,greenhouseLiftY,canOccupy,recoverStationPosition,moveStation,stepStation} from './m01bis-world.js?v=continuite-1-guide-collisions-1-fptl-v66-remise-v67-portes-v77-boss-1';
import {CERBERE_STAGE,CERBERE_CHECKPOINT,CERBERE_GATE_FACE,CERBERE_ASSET,cerbereBegins} from './m01bis-cerbere-config.js';
import {logFor,linesFor,ENDING} from './m01-extension-story.js';

const $=id=>document.getElementById(id);
const writeText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
const fireBuffer=createFireBuffer(.20),missionNano=createM01NanoLoot();
let missionNanoDrop=null;
const query=new URLSearchParams(location.search);
const official=query.get('official')==='1';
// The standalone N1-bis greenhouse keeps its boss. In the campaign, the
// Cerbère encounter is below the lift, in the Creuset des Cendres.
const greenhouseBossEnabled=!official;
const campaignGreenhouseStage=n=>!greenhouseBossEnabled&&n===CERBERE_STAGE?CERBERE_STAGE+1:n;
const advanceStation=(n,point,interact=false)=>campaignGreenhouseStage(stepStation(n,point,interact));
const pauseRestart=query.get('pause-restart');let leavingForRestart=false;
const hero=query.get('character')==='lylu'?'lylu':'ghju';
const key='pink-wars-edition-1bis-reconstruction-1-'+hero;
const player={...START,pitch:0,crouched:false,jumpY:0};
const armorFlight={grounded:true,verticalSpeed:0,mantle:null};
const stationVaultHeights={waiting:.91,rolling:1.04};
const stationVaultBoxes=Object.freeze(STATION_ROOM_ITEMS.filter(o=>Object.hasOwn(stationVaultHeights,o.id)).map(o=>Object.freeze({
 x:o.x,z:o.z,y:0,hx:o.w/2,hz:o.d/2,collisionYaw:o.a,height:stationVaultHeights[o.id],kind:'obstacle de la caserne',mantle:true
})));
let rising=0,touchControls=null,screenPaused=false,fireEdge=false;
let chapterHud=null,hudIdle=null,appliedKit=null,hudClock=0,lastHudGame=null,routeGuidance=null;
let screenView=resolveM01View(location.search),xr=null,xrPaused=false;
let changeScreenView=()=>{},exitingForEnding=false;
const clearedFields=new Set(),armedFields=new Set();
const fieldControls={
 10:{at:[33.40,-57.2],anchor:[33.93,1.35,-57.2],title:'Réarmer l’annexe',hint:'Réarme le tableau de l’annexe, sur le mur droit.'},
 12:{at:[33.64,-70.2],anchor:[34.37,1.40,-70.2],title:'Rétablir la liaison locale',hint:'Rétablis la liaison locale de l’atelier avant de sortir.'}
};
const fieldControl=()=>fieldControls[stage]&&!armedFields.has(stage)?fieldControls[stage]:null;
const controlNear=o=>Math.hypot(player.x-o.at[0],player.z-o.at[1])<1.38;
const controlModels=new Map();
const RELAY_FIELD=15;
let relayCables=null,relayWear=null,relayCuts=[];
const relayPending=()=>stage===RELAY_FIELD&&!armedFields.has(RELAY_FIELD)&&!clearedFields.has(RELAY_FIELD);
const relayPowered=()=>stage<=RELAY_FIELD&&!armedFields.has(RELAY_FIELD)&&!clearedFields.has(RELAY_FIELD);
function noteRelayHit(hit){
 if(!relayPending()||hit?.hostile||hit?.companion||!relayCables?.sever(hit))return false;
 const {stationChannel,x,y,z}=hit;
 relayCuts.push({stationTag:RELAY_CABLE_TAG,stationChannel,x,y,z});
 const complete=relayCuts.length===RELAY_CABLES.length;
 if(complete){
  armedFields.add(RELAY_FIELD);relayWear?.setRelayPower(false);bridgePink.visible=false;
 }
 save();ui();if(complete)void enterField();return true;
}

let fieldBattle=null,fieldBattleStage=null,fieldTask=null,fieldBroken=false,carried=null,ordreField=null,ordreLow=false;
let ordreNoticeTimer=0,ordreStatusBase=null;
function ordreFieldNotice(message,seconds=2){
 const elt=$('status');
 if(!ordreNoticeTimer)ordreStatusBase=elt.textContent;
 clearTimeout(ordreNoticeTimer);elt.textContent=message;
 ordreNoticeTimer=setTimeout(()=>{if(elt.textContent===message)elt.textContent=ordreStatusBase;ordreNoticeTimer=0;},seconds*1000);
}
function clearOrdreField(){
 ordreField?.dispose();ordreField=null;
}
const isOrdreField=()=>!!ordreField&&stage===M01_ORDRE_STAGE&&fieldBattleStage===stage;
const padSprint=createM01PadSprint(),padButtons=new Set();
let padMoving={x:0,z:0,runBlend:0},padFiring=false,padBoost=false,padAim=false;
let getCerbereAsset=null;
const bossLocked=()=>greenhouseBossEnabled&&stage===CERBERE_STAGE&&!clearedFields.has(CERBERE_STAGE)&&fieldBattleStage===CERBERE_STAGE&&!!fieldBattle;
const bossEnemy=()=>greenhouseBossEnabled&&stage===CERBERE_STAGE&&fieldBattleStage===CERBERE_STAGE?fieldBattle?.game.enemies.find(e=>e.cerbere01):null;
function groundAt(x,z){
 return x>106.2&&z>-86.22?archiveGround(z)+(stage>=28&&greenhouseReady?greenhouseLiftY(ride):0):x>85.08&&z<-75?terraceHeight(x):0;
}
function walkInStation(dx,dz,flags){
 const x=player.x,z=player.z;
 moveStation(player,dx,dz,...flags);
 if(player.jumpY>.04&&(x!==player.x||z!==player.z)){
  const feet=groundAt(player.x,player.z)+player.jumpY,top=feet+(player.crouched?1.24:1.8)-.024;
  if(Number.isFinite(stationCeiling(player.x,player.z,feet+.07,top,.26))){
   player.x=x;player.z=z;
  }
 }
 if(bossLocked()&&player.z<CERBERE_GATE_FACE)player.z=CERBERE_GATE_FACE;
}
async function enterField(){
 const n=stage,spec=FIELD_SECTORS[n];
 if(!spec||isM01StationSafe(player)||fieldControl()||relayPending()||clearedFields.has(n)||fieldTask||fieldBroken||fieldBattleStage===n)return;
 if(n===CERBERE_STAGE&&(!greenhouseBossEnabled||!greenhouseReady||!cerbereBegins(player)||!getCerbereAsset))return;
 if(n===18&&(player.x<117.55||player.z< -85.65))return;
 if(fieldBattle){clearOrdreField();fieldBattle.reset();fieldBattle=null;}
 fieldBattleStage=n;
 fieldTask=Promise.all([import('./m01bis-defense-play.js?v=renforts-fluides-1-calcul-visee-1-seuils-prepares-1'),n===CERBERE_STAGE?getCerbereAsset():null]).then(([m,bossAsset])=>{
  if(stage!==n||isM01StationSafe(player)||n===CERBERE_STAGE&&!cerbereBegins(player)){fieldBattleStage=null;return;}
  const options={T,hero,scene,official,bossAsset,prewarm:!query.has('debug')||query.get('prewarm')!=='0',feedback,onNanoDrop:missionNanoDrop,stationFlags:()=>space(),done(){clearedFields.add(n);carried=exposedKit(fieldBattle.game);save();ui();},failed(){defenseFailed=true;firing=false;ui();}};
  fieldBattle=n===CERBERE_STAGE?m.createCerbereEncounter(options):m.createFieldEncounter(n,options);
  fieldBattle.start();restoreKit(fieldBattle.game,carried);
  if(official&&n===M01_ORDRE_STAGE){
   ordreField=mountCampaignGuards(T,scene,fieldBattle.game,{level:1,characterId:hero,stage:()=>stage,stations:M01_ORDRE_STATIONS,low:ordreLow,wrapStep:false,
    canAct:()=>isOrdreField()&&!defenseFailed&&!screenPaused&&!xrPaused&&!xr?.reading&&!$('journal').open&&!chapterHud?.isOpen,
    notice:ordreFieldNotice});
  }
 }).catch(error=>{fieldBroken=true;console.error('Patrouille indisponible',error);$('status').textContent='Patrouille indisponible. Recharge la page.';}).finally(()=>{fieldTask=null;});
}
let gestureAudio=null,feedback=null;
let gameSound=true;try{gameSound=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
function unlockAudio(){
 if(!gameSound)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!gestureAudio&&Context)gestureAudio=new Context();
  if(gestureAudio?.state==='suspended')void gestureAudio.resume().catch(()=>{});
 }catch{}
 wakeChapterAudio(gestureAudio);
}
// Capture before HUD buttons stop propagation. iOS also gates touch audio on release.
window.addEventListener('pointerdown',unlockAudio,{passive:true,capture:true});
window.addEventListener('touchend',unlockAudio,{passive:true,capture:true});
window.addEventListener('keydown',unlockAudio,{passive:true});
function exposedKit(g){return {ammo:[...g.ammo],health:g.player.hp,shield:g.player.shield,charges:g.charges,weaponIndex:g.weaponIndex,owned:[...g.ownedWeapons],slots:g.carriedWeapons?.slice(),dualAmmo:{...g.dual.ammo}};}
function restoreKit(g,kit){
 if(!kit)return;
 for(let i=0;i<g.ammo.length;i++)if(Number.isFinite(kit.ammo?.[i]))g.ammo[i]=Math.max(0,Math.min(g.ammo[i],kit.ammo[i]));
 if(Array.isArray(kit.owned))for(const id of kit.owned)if(Number.isInteger(id)&&id>=0&&id<g.ammo.length&&g.isWeaponAvailable(id))g.ownedWeapons.add(id);
 if(Array.isArray(kit.slots)&&kit.slots.length)g.setCarriedWeapons(kit.slots);
 if(g.canEquipWeapon(kit.weaponIndex))g.selectWeapon(kit.weaponIndex);
 if(kit.dualAmmo)g.restoreDualAmmo(kit.dualAmmo);
 if(Number.isFinite(kit.health))g.player.hp=Math.max(1,Math.min(100,kit.health));
 if(Number.isFinite(kit.shield))g.player.shield=Math.max(0,Math.min(g.shieldCapacity||60,kit.shield));
 if(Number.isFinite(kit.charges))g.charges=Math.max(0,Math.min(4,kit.charges));
}
const gateField=()=>!!FIELD_SECTORS[stage]&&(stage!==CERBERE_STAGE||greenhouseBossEnabled)&&!clearedFields.has(stage);
const m01Cross=createHeldCross();
function pollPad(dt,blocked){
 let pad;try{pad=Array.from(navigator.getGamepads?.()||[]).map(normalizeDesktopGamepad).find(Boolean);}catch{}
 if(!pad){m01Cross(false,0);padButtons.clear();padMoving={x:0,z:0,runBlend:0};padFiring=padBoost=padAim=false;padSprint.reset();return;}
 function tap(id,a){const pressed=desktopActionPressed(pad,a),edge=pressed&&!padButtons.has(id);if(pressed)padButtons.add(id);else padButtons.delete(id);return edge;}
 const edges=new Set(Object.entries(DESKTOP_BUTTONS).filter(([a,n])=>tap(n,a)).map(([a])=>a));
 const consumed=routeControllerEdges(edges);
 if(edges.has('pause')){togglePause();blocked=true;}
 const action=!consumed&&edges.has('interact'),sprint=edges.has('sprint'),reload=edges.has('reload'),crouch=edges.has('crouch');
 const hold=m01Cross(!blocked&&!consumed&&!!pad.buttons[M01_GAMEPAD.jump]?.pressed,dt);
 const jump=edges.has('jump')||hold;
 if(consumed){padMoving={x:0,z:0,runBlend:0};padFiring=padBoost=padAim=false;return;}
 if(!blocked&&edges.has('charge'))hudCommand('charge');
 padMoving=m01StickMotion(pad.axes[0]||0,pad.axes[1]||0);
 padBoost=padSprint.update(padMoving,sprint,blocked);
 padFiring=!blocked&&(pad.buttons[7]?.value||0)>.45;padAim=!blocked&&(pad.buttons[6]?.value||0)>.40;
 if(action){
  if($('journal').open){const close=$('journal').querySelector('button');close?.click();}
  else interact();
 }
 if(blocked)return;
 const look=m01StickMotion(pad.axes[2]||0,pad.axes[3]||0);
 player.yaw-=look.x*2.7*dt;player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-look.z*2.15*dt));
 if(edges.has('next'))hudCommand('next');else if(reload)hudCommand('reload');if(jump)tryJump();if(crouch)hudCommand('crouch');
}

let stage=0,pending=false,backend=null,ready=false,renderError=null,rescueReady=false,annexReady=false,annexDoor=0,annexFailed=false,westReady=false,westDoor=0,westFailed=false,bridgeReady=false,bridgeLift=0,bridgeFailed=false,a3Ready=false,a3Lift=0,a3Failed=false,archiveReady=false,archiveGrille=0,archiveDoor=0,archiveFailed=false;
let liftDetails=null;
let greenhouseReady=false,greenhouseFailed=false,preserveUnavailableSave=false,greenhouseGate=0,liftGate=0,ride=0,greenhouseModel=null;
const greenhouseLeaves=[],liftLeaves=[],liftDeck=[];
let copyTime=ARCHIVE_COPY_DURATION,nextCopySave=0;
let archiveDefense=null,archiveCombatTask=null,archiveLoadProblem=false,archiveComplete=false;
let defenseFailed=false,groupeComplete=false,firing=false;
const shotOrigin=new T.Vector3(),shotDirection=new T.Vector3(),lockForward=new T.Vector3();
const suitLock=createSuit6TargetLock(T,{traceEnemyHit});
window.addEventListener('blur',()=>suitLock.clear());
function loadArchiveDefense(){
 return archiveCombatTask??=import('./m01bis-defense-play.js?v=renforts-fluides-1-calcul-visee-1-seuils-prepares-1').then(m=>{
  archiveDefense=m.createArchivesDefense({T,hero,scene,official,prewarm:!query.has('debug')||query.get('prewarm')!=='0',feedback,onNanoDrop:missionNanoDrop,stationFlags:()=>space(),done(){copyTime=0;stage=23;carried=exposedKit(archiveDefense.game);save();ui();},failed(){defenseFailed=true;firing=false;ui();}});
  return archiveDefense;
 }).catch(error=>{archiveCombatTask=null;archiveLoadProblem=true;console.error('Défense des Archives indisponible',error);$('status').textContent='Défense des Archives indisponible. Recharge la page.';return null;});
}
const fightRuntime=()=>fieldBattleStage===stage?fieldBattle:stage>=ARCHIVE_COPY_STAGE&&stage<=23?archiveDefense:null;
const activeFight=()=>{const battle=fightRuntime();return !isM01StationSafe(player)&&!defenseFailed&&!!battle&&(isOrdreField()||(battle.running||battle.game.enemies.length>0)&&((stage===22||stage===23)||gateField()));};
// The same engine inventory backs the HUD between fights; the 3P/VR rig is not needed to read it.
function idleGame(){
 if(!hudIdle){hudIdle=new ArenaGame([],Math.random,null,hero);hudIdle.configureWeaponAccess({mode:'campaign',level:1});
  hudIdle.enableArmorShield();hudIdle.enableProjectedShields();
  if(official)applyHideoutPreparation(hudIdle);}
 if(appliedKit!==carried){
  // Reset magazine baselines when changing to a new checkpoint snapshot.
  for(let i=0;i<hudIdle.ammo.length;i++)if(Number.isFinite(carried?.ammo?.[i]))hudIdle.ammo[i]=carried.ammo[i];
  hudIdle.reloadRemaining=0;restoreKit(hudIdle,carried);appliedKit=carried;
 }
 Object.assign(hudIdle.player,{x:player.x,z:player.z,yaw:player.yaw,crouched:player.crouched});
 return hudIdle;
}
function liveHudGame(){return activeFight()||defenseFailed?fightRuntime()?.game||idleGame():idleGame();}
function hudCommand(kind){
 if(!ready||$('journal').open||xr?.reading||xrPaused||screenPaused)return;
 if(kind==='interact'){interact();return;}
 if(defenseFailed)return;
 const combat=activeFight(),g=liveHudGame();
 if(kind==='reload')g.reload();
 else if(kind==='next')g.cycleWeapon();
 else if(kind==='crouch'){player.crouched=!player.crouched;g.player.crouched=player.crouched;}
 else if(combat&&kind==='melee')g.melee();
 else if(combat&&kind==='charge'){
   const q=new T.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));
   const origin=new T.Vector3(player.x,(g.player.elevation||0)+(player.crouched?1.18:1.55),player.z).addScaledVector(q,.22);
   g.throwCharge(origin,q);
 }
}
function tickMissionHud(dt,immediate=false){
 if(!chapterHud)return;
 const g=liveHudGame();
 if(g===hudIdle){
  g.time+=dt;
  if(g.reloadRemaining>0){
   g.reloadRemaining=Math.max(0,g.reloadRemaining-dt);
   if(!g.reloadRemaining)g.refillWeapon();
  }
  if((carried&&g.weaponIndex!==carried.weaponIndex)||(!carried&&g.weaponIndex!==defaultWeaponIndex)||(!g.reloadRemaining&&carried?.ammo?.[g.weaponIndex]!==undefined&&g.ammo[g.weaponIndex]!==carried.ammo[g.weaponIndex])){
   carried=appliedKit=exposedKit(g);saveQueue.queue();
  }
 }
 hudClock+=dt;
 if(immediate||lastHudGame!==g||hudClock>=1/18){chapterHud.update(g,{journalPosition:player,capabilities:{grapple:false,arc:false,lock:activeFight()}});lastHudGame=g;hudClock=0;}
}
const defaultWeaponIndex=starterWeaponIndex(hero);
const countdown=createMissionCountdown(document);
const keys=new Set(),joystick={x:0,z:0,pointer:null};
function restore(){
  if(query.get('resume')==='0')return;
  try{
    const rebuilt=JSON.parse(localStorage.getItem(key)||'null');
    const entry=planM01Entry({resume:query.get('resume'),rebuilt,legacy:()=>{
      if(!official)return null;
      const extension=readM01ExtensionCheckpoint(hero);
      return {extension,checkpoint:migrateM01ToRebuilt(extension,readM01Checkpoint(hero),hero)};
    },legacyFinished:()=>readHideoutProfile(hero).completed.includes(1)});
    if(entry.completedRun){
      // A stage-29 checkpoint can have reached disk before writing the completion.
      if(official)commitOfficialChapterOne();
      return true;
    }
    const s=entry.checkpoint;
    if(Number.isInteger(s?.stage)&&s.stage>=0&&s.stage<OPENING.length&&Number.isFinite(s.x)&&Number.isFinite(s.z)){
      const flags=m01CheckpointFlags(s.stage);
      let position=recoverStationPosition(s.x,s.z,...flags);
      // A retry never reuses a saved position against a wall or in a closed lift.
      const blocked=!position||position.x!==s.x||position.z!==s.z;
      const authored=pauseRestart==='checkpoint'||blocked||s.stage===28?m01PauseCheckpoint(s.stage,s):null;
      position=authored??position;
      if(!position){preserveUnavailableSave=true;return;}
      stage=campaignGreenhouseStage(authored?.stage??(s.stage===28?27:s.stage));
      for(const field of Object.keys(FIELD_SECTORS).map(Number))if(field<stage||s.clearedFields?.includes?.(field))clearedFields.add(field);
      for(const a of [10,12,15])if(a<stage||s.armedFields?.includes?.(a))armedFields.add(a);
      relayCuts=stage>=RELAY_FIELD?normalizeRelayCuts(s.relayCuts):[];
      if(stage===RELAY_FIELD&&relayCuts.length===RELAY_CABLES.length)armedFields.add(RELAY_FIELD);
      carried=s.carried??null;missionNano.restore(s.nanoLoot);
      groupeComplete=stage>=5||Boolean(s.groupeComplete);archiveComplete=stage>=24||Boolean(s.archiveComplete);copyTime=Number.isFinite(s.copyTime)?archiveSeconds(s.copyTime,0):ARCHIVE_COPY_DURATION;player.x=position.x;player.z=position.z;player.yaw=authored?.yaw??(Number.isFinite(s.yaw)?s.yaw:START.yaw);
      if(stage===CERBERE_STAGE&&!clearedFields.has(stage)&&!cerbereBegins(player))Object.assign(player,CERBERE_CHECKPOINT);
    }
  }catch{}
}
function writeCheckpoint(){if(preserveUnavailableSave||leavingForRestart)return;try{localStorage.setItem(key,JSON.stringify({stage,x:player.x,z:player.z,yaw:player.yaw,copyTime,groupeComplete,archiveComplete,clearedFields:[...clearedFields],armedFields:[...armedFields],carried,relayCuts,nanoLoot:missionNano.save()}));}catch{}}
const saveQueue=createM01SaveQueue(writeCheckpoint);
function save(){saveQueue.flush();}
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveQueue.flushPending();});
window.addEventListener('pagehide',()=>{
 if(ready&&(stage===ARCHIVE_COPY_STAGE||stage>=GREENHOUSE_STAGE))save();
 else saveQueue.flushPending();
});
function interact(){
  if(!ready||$('journal').open||xr?.reading||chapterHud?.isOpen||screenPaused)return false;
  if(defenseFailed){
   defenseFailed=false;
   if(stage===CERBERE_STAGE&&fieldBattleStage===stage){
    fieldBattle?.reset();fieldBattle=null;fieldBattleStage=null;
    if(carried)carried={...carried,health:100};
    Object.assign(player,CERBERE_CHECKPOINT);void enterField();save();ui();return true;
   }
   if(fieldBattleStage===stage&&FIELD_SECTORS[stage]){
    clearOrdreField();fieldBattle?.reset();fieldBattle=null;fieldBattleStage=null;if(carried)carried={...carried,health:100};
    const [x,z]=FIELD_SECTORS[stage].start;Object.assign(player,{x,z,yaw:0,pitch:0});
    void enterField();save();ui();return true;
   }
   if(stage>=ARCHIVE_COPY_STAGE){
    archiveDefense.reset();if(carried)carried={...carried,health:100};archiveComplete=false;stage=21;copyTime=ARCHIVE_COPY_DURATION;
    Object.assign(player,{x:118.10,z:-46.8,yaw:Math.PI*.5,pitch:0});save();ui();return true;
   }
   return false;
  }
  if(isOrdreField()&&ordreField.collectNearby())return true;
  const panel=fieldControl();
  if(panel&&controlNear(panel)){
   armedFields.add(stage);save();void enterField();ui();return true;
  }
  if(gateField()||stage===23&&!archiveComplete)return false;
  if(stage===21&&!archiveDefense&&archiveLoadProblem){void loadArchiveDefense();return false;}
  if(stage===GREENHOUSE_END){showEnding();return true;}
  if(stage>=25&&!greenhouseReady)return false;
  const next=advanceStation(stage,player,true);
  if(next===stage)return false;
  const task=OPENING[stage], spoken=task.dialogue?linesFor(task.dialogue,hero):[];
  const known=task.id==='registre-annexe'?ANNEX_LOG:logFor(task.id,hero);
 const dialogLines=spoken.map(line=>line.speaker.name+' : '+line.text);
 const log=(spoken.length&&known?{...known,lines:[...known.lines,...dialogLines]}:known)||(spoken.length?{
    title:task.dialogue==='parvis'?'ENTRÉE DES ARCHIVES':task.dialogue==='relais'?'TRANSMISSION A3':'LOCAL TECHNIQUE',stamp:task.dialogue==='parvis'?'DÉVERROUILLAGE MANUEL':task.dialogue==='relais'?'RELAIS DES ARCHIVES · ÉPARS-12':'AEGIS 07 · GROUPE ÉLECTROGÈNE',
    lines:dialogLines
  }:null);
  if(log&&xr?.active){
    xr.showJournal(log);
  }else if(log){
    const dialog=$('journal');dialog.replaceChildren();
    const title=document.createElement('h2'),stamp=document.createElement('p');
    title.textContent=log.title;stamp.textContent=log.stamp;stamp.className='stamp';dialog.append(title,stamp);
    for(const text of [...log.lines,log.footer].filter(Boolean)){
      const p=document.createElement('p');p.textContent=text;dialog.append(p);
    }
    const close=document.createElement('button');close.type='button';close.textContent='Fermer';close.onclick=()=>dialog.close();dialog.append(close);dialog.showModal();
  }
  stage=next;if(stage===5)groupeComplete=true;if(stage===ARCHIVE_COPY_STAGE){copyTime=ARCHIVE_COPY_DURATION;nextCopySave=0;void loadArchiveDefense();}if(stage===SHUTTER_STAGE)liftStarted=performance.now();save();ui();return true;
}
function commitOfficialChapterOne(){
 try{
  if(!readHideoutProfile(hero).completed.includes(1))recordHideoutArrival({level:1,characterId:hero,completed:true});
  const prev=Number(localStorage.getItem('pink-wars-last-cleared'))||0;
  if(prev<1)localStorage.setItem('pink-wars-last-cleared','1');
 }catch{}
}
function showEnding(){
 const end=$('m01-ending');
 if(end.hidden){
  if(official)commitOfficialChapterOne();
  $('journal').close();
  $('m01-pause-panel').close();
  document.exitPointerLock?.();
  const lines=$('m01-ending-lines');
  for(const line of linesFor('depart',hero)){
   const p=document.createElement('p');p.textContent=line.speaker.name+' : '+line.text;lines.append(p);
  }
  $('m01-ending-title').textContent=ENDING.title;
  $('m01-ending-recap').textContent=ENDING.text[hero];
  const next=$('m01-ending-next');
  next.textContent=official?'Entrer dans le Creuset des Cendres':'Continuer au niveau 2';
  next.href=chapterOneNext({hero,official,search:query});
  const replay=new URL(location.href);replay.searchParams.delete('resume');
  $('m01-ending-replay').href=replay.href;
  $('m01-lift-status').hidden=true;
  end.hidden=false;
  document.body.classList.add('pw-m01-finished','pw-m01-input-locked');
  $('m01-ending-next').focus({preventScroll:true});
 }
 // Publish the exit on the flat screen even if closing an XR session fails.
 if(xr?.active&&!exitingForEnding){
  exitingForEnding=true;
  void Promise.resolve().then(()=>xr.exit()).catch(console.error).finally(()=>{exitingForEnding=false;});
 }
}
function ui(){
  const o=OPENING[stage],panel=fieldControl();
  const boss=bossEnemy();
  const arena=greenhouseBossEnabled&&stage===CERBERE_STAGE&&!clearedFields.has(CERBERE_STAGE);
  $('boss-hud').hidden=!boss||defenseFailed;
  if(boss){const hp=Math.ceil(Math.max(0,boss.hp));if($('boss-hp').value!==hp)$('boss-hp').value=hp;}
  writeText($('objective'),defenseFailed?'Hors de combat':panel?panel.hint:relayPending()?`Sectionne les trois cordons roses du relais d’ORDRE (${relayCuts.length}/${RELAY_CABLES.length}).`:arena?(boss?'Neutralise Cerbère-Ω pour déverrouiller le monte-charge.':fieldBroken?'Cerbère indisponible. Recharge la page.':fieldTask?'Cerbère-Ω approche…':'Avance dans la grande serre.') :gateField()?FIELD_SECTORS[stage].label:stage===23&&!archiveComplete?'Sécurise les Archives avant de lire VEILLE-4.':o.label);
  const fight=activeFight(),battle=fightRuntime();
  $('combat').hidden=!fight;
  writeText($('combat'),fight?`INTÉGRITÉ ${Math.ceil(battle.game.player.hp)} · ${battle.game.ammo[battle.game.weaponIndex]}`:'');
  $('fire').hidden=!!touchControls?.root||!ready||defenseFailed||stage>=28;
  const action=$('action'),near=!!o.at&&Math.hypot(o.at[0]-player.x,o.at[1]-player.z)<o.radius;
  action.hidden=panel&&!defenseFailed?!controlNear(panel):!defenseFailed&&(!near||stage===23&&!archiveComplete||gateField());
  writeText(action,defenseFailed?'Reprendre au checkpoint':panel?.title||o.button||'Interagir');
  if(chapterHud){
   chapterHud.setContext(ready&&!action.hidden&&!defenseFailed&&!$('journal').open?action.textContent:'');
   chapterHud.setObjective({label:'MISSION 01',detail:$('objective').textContent,guided:!!routeGuidance,guidance:routeGuidance});
   chapterHud.root.classList.toggle('pw-m01-in-fight',fight);
   chapterHud.root.hidden=!!(xr?.active||$('journal').open||screenPaused);
   document.body.classList.toggle('pw-m01-ko',defenseFailed);
  }
}
$('action').onclick=interact;
window.addEventListener('keydown',e=>{
  if(e.code==='KeyR'&&!e.repeat){hudCommand('reload');return;}
  if(e.code==='KeyC'&&!e.repeat){hudCommand('crouch');return;}
  if(e.code==='KeyE'&&!e.repeat){interact();return;}
  if(e.code==='KeyF'&&!e.repeat){interact();return;}
  if(e.code==='KeyB'&&!e.repeat){hudCommand('charge');return;}
  if(e.code==='KeyX'&&!e.repeat){hudCommand('melee');return;}
  if(e.code==='Tab'&&!e.repeat&&ready&&!$('journal').open&&!screenPaused){e.preventDefault();hudCommand('next');return;}
  if(e.code==='Space'||e.code==='KeyJ'){keys.add(e.code);if(!e.repeat)tryJump();e.preventDefault();return;}
  if(e.code==='Escape'&&ready&&!$('journal').open&&!xr?.active){togglePause();return;}
  if(/^(Key[WAZSDQ]|Arrow(?:Up|Down|Left|Right)|Shift(?:Left|Right)|Control(?:Left|Right))$/.test(e.code)){keys.add(e.code);e.preventDefault();}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();firing=fireEdge=false;fireBuffer.reset();});
function tryJump(fromXR=false){
 if(armorFlight.mantle)return;
 if(!ready||screenPaused||xr?.active&&fromXR!==true||defenseFailed||$('journal').open||chapterHud?.isOpen||player.crouched||stage>=27)return;
 const p=liveHudGame().player;
 Object.assign(armorFlight,{grounded:!rising&&!player.jumpY,doubleJumpEnabled:p.doubleJumpEnabled,jetpackEnabled:p.jetpackEnabled,jetpackDuration:p.jetpackDuration});
 const jump=armorJump(armorFlight,[],0);
 // Keep the rebuilt ground jump at its original height; the second impulse belongs to the equipped suit.
 if(jump)rising=armorFlight.verticalSpeed=jump==='ground'?3.35:armorFlight.verticalSpeed;
}
let requestStationEscape=()=>{};
function togglePause(){
 if(!ready||stage>=GREENHOUSE_END||xr?.active||$('journal').open)return;
 screenPaused=!screenPaused;
 keys.clear();firing=fireEdge=false;fireBuffer.reset();touchControls?.reset();chapterHud?.reset();
 if(screenPaused){
  const g=liveHudGame(),s=g.suitStats;
  suitPanel.hidden=!s;
  if(s){
   writeText(suitName,'Tenue '+s.level+' · '+s.name);
   writeText(suitDetail,s.description);
  }
  document.exitPointerLock?.();pauseGraphics.refresh();$('m01-pause-panel').showModal();
 }else $('m01-pause-panel').close();
}
$('m01-pause').onclick=togglePause;$('m01-resume').onclick=togglePause;
const missionPause=mountMissionPause($('m01-pause-panel'),{resumeId:'m01-resume'});
const pauseGraphics=createPauseGraphics();missionPause.add(pauseGraphics,createShadowControl());
const escapeButton=document.createElement('button');
escapeButton.type='button';escapeButton.textContent='Se dégager';
escapeButton.onclick=()=>{if(screenPaused&&requestStationEscape())togglePause();};
$('m01-pause-panel').querySelector('.mission-pause-main').append(escapeButton);
function restartM01(kind){leavingForRestart=true;navigateMissionRestart(kind);}
addMissionRestartActions($('m01-pause-panel').querySelector('.mission-pause-main'),{onRestart:()=>restartM01('level'),onCheckpoint:()=>restartM01('checkpoint')});
const suitPanel=document.createElement('section'),suitName=document.createElement('h3'),suitDetail=document.createElement('p');
suitPanel.hidden=true;suitPanel.append(suitName,suitDetail);missionPause.add(suitPanel);
$('m01-pause-panel').addEventListener('cancel',e=>{e.preventDefault();togglePause();});
const fireBtn=$('fire');
fireBtn.onpointerdown=e=>{e.preventDefault();fireBtn.setPointerCapture(e.pointerId);firing=fireEdge=true;};
fireBtn.onlostpointercapture=()=>{firing=false;};
for(const event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(e.pointerType==='mouse'&&e.button!==2)firing=false;});
function touchStick(e){
  const r=$('stick').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/34,z=(e.clientY-r.top-r.height/2)/34,n=Math.max(1,Math.hypot(x,z));
  joystick.x=x/n;joystick.z=z/n;$('stick').firstElementChild.style.transform='translate('+joystick.x*25+'px,'+joystick.z*25+'px)';
}
$('stick').onpointerdown=e=>{joystick.pointer=e.pointerId;$('stick').setPointerCapture(e.pointerId);touchStick(e);};
$('stick').onpointermove=e=>{if(joystick.pointer===e.pointerId)touchStick(e);};
$('stick').onlostpointercapture=()=>{joystick.pointer=null;joystick.x=joystick.z=0;$('stick').firstElementChild.style.transform='';};
const scene=new T.Scene(),stationCeiling=createSceneCeilingProbe(T,scene);
const companion=createCampaignPlayerCompanion(T,scene,hero);scene.background=new T.Color(0x505568);scene.fog=new T.FogExp2(0x464d60,.018);
const a3MistColor=new T.Color(MIST_FOG.color);let a3Mist;
const camera=new T.PerspectiveCamera(64,1,.065,130);
const hemi=new T.HemisphereLight(0xb2c5e0,0x574b4a,1.06);
const sky=new T.DirectionalLight(0xa6b1db,1.55);sky.position.set(...M01_MORNING_LIGHT);
const portal=new T.PointLight(0xffdcc2,65,11,2);portal.position.set(0,3.01,4.59);
const watch=new T.PointLight(0xffdec1,43,11,2);watch.position.set(-8.1,2.89,-11.4);
const lockers=new T.PointLight(0xffdec0,38,10,2);lockers.position.set(8.75,2.70,-11.84);
const yard=new T.PointLight(0xf4789b,32,18,2);yard.position.set(-10.2,4.39,4.1);
scene.add(hemi,sky,portal,watch,lockers,yard);
// The steel curtain consists of linked profiled slats with a continuous
// rubber weather seal. Only the part beneath the fixed lintel is submitted.
const pitch=.235, maxLift=5.48, gateWidth=5.72, jamb=2.15;
const curtainPaint=document.createElement('canvas');curtainPaint.width=256;curtainPaint.height=64;
const gc=curtainPaint.getContext('2d');gc.fillStyle='#61696c';gc.fillRect(0,0,256,64);
let stripeSeed=733;
const gateRandom=()=>((stripeSeed=(Math.imul(stripeSeed,1664525)+1013904223)>>>0)/4294967296);
for(let i=0;i<240;i++){
 const y=gateRandom()*64,x=gateRandom()*256,shade=gateRandom()<.49?'16,18,19':'190,185,173';
 gc.fillStyle='rgba('+shade+','+(.03+gateRandom()*.085)+')';gc.fillRect(x,y,1+gateRandom()*47,.35+gateRandom()*1.7);
}
for(const [x,w] of [[5,17],[118,22],[230,19]]){
 const stain=gc.createLinearGradient(x,0,x+w,0);stain.addColorStop(0,'rgba(161,99,68,0)');stain.addColorStop(.4,'rgba(119,75,60,.49)');stain.addColorStop(1,'rgba(116,73,53,0)');
 gc.fillStyle=stain;gc.fillRect(x,0,w,64);
}
const curtainMap=new T.CanvasTexture(curtainPaint);curtainMap.colorSpace=T.SRGBColorSpace;curtainMap.anisotropy=4;
const steelSlat=new T.MeshStandardMaterial({color:0xbfc4c8,map:curtainMap,roughness:.73,metalness:.37});
// Extrude the folded cross-section along the full horizontal width.
const profileSlat=new T.Shape();
const fold=[[-.117,-.056],[.117,-.056],[.117,.027],[.083,.062],[.035,.069],[-.046,.043],[-.101,.051],[-.117,.023]];
for(let i=0;i<fold.length;i++)i?profileSlat.lineTo(...fold[i]):profileSlat.moveTo(...fold[i]);
profileSlat.closePath();
const slatGeo=new T.ExtrudeGeometry(profileSlat,{depth:gateWidth,steps:1,bevelEnabled:false});
slatGeo.rotateY(Math.PI/2);slatGeo.rotateX(Math.PI/2);
slatGeo.translate(-gateWidth/2,0,0);
const gateUV=slatGeo.attributes.uv,gatePos=slatGeo.attributes.position;
for(let i=0;i<gateUV.count;i++)gateUV.setXY(i,gatePos.getX(i)/gateWidth+.5,gatePos.getY(i)/pitch+.5);
const shutterPacking=indexStationGeometry(T,slatGeo);
const shutter=new T.InstancedMesh(slatGeo,steelSlat,23);
const matrix=new T.Matrix4(), slatTint=new T.Color(), frameTint=new T.Color();
for(let i=0;i<23;i++){
 shutter.setMatrixAt(i,matrix.makeTranslation(0,.122+i*pitch,0));
 slatTint.setScalar(.90+gateRandom()*.08);shutter.setColorAt(i,slatTint);
}
shutter.position.set(jamb,0,-37.15);scene.add(shutter);
const gateFoot=new T.Group();gateFoot.position.set(jamb,0,-37.15);
const gateBase=new T.Mesh(new T.BoxGeometry(gateWidth,.12,.19),new T.MeshStandardMaterial({color:0x303335,roughness:.70,metalness:.35}));
gateBase.position.y=.093;gateFoot.add(gateBase);
const rubberSeal=new T.Mesh(new T.BoxGeometry(gateWidth,.054,.15),new T.MeshStandardMaterial({color:0x171719,roughness:.96}));
rubberSeal.position.y=.028;gateFoot.add(rubberSeal);
const caution=new T.InstancedMesh(new T.BoxGeometry(.145,.065,.016),new T.MeshStandardMaterial({color:0xd9ab45,roughness:.82}),17);
for(let i=0;i<17;i++){
 const transform=new T.Matrix4().makeRotationZ(.24);transform.setPosition(-2.66+i*.328,.109,.10);
 caution.setMatrixAt(i,transform);frameTint.setScalar(.68+gateRandom()*.3);caution.setColorAt(i,frameTint);
}
gateFoot.add(caution);scene.add(gateFoot);

let lift=0,liftStarted=0;
const workshopMeshes=[],apronDressing=[],annexLeaves=[],westLeaves=[],bridgeGate=[],a3Gate=[],archiveGate=[],archiveLeaves=[];
let districtVesper=null;
let hangarWear,baseModel,rescueModel,rescueWeather,annexModel,westModel,westWeather,bridgeModel,bridgeWreck,a3Model,archiveModel;
const greenhouseWhite=new T.PointLight(0xdce9d3,124,19,2);greenhouseWhite.position.set(119.5,6.9,-34);scene.add(greenhouseWhite);
const greenhousePink=new T.PointLight(0xda95ae,29,10,2);greenhousePink.position.set(117.6,3.0,-20.4);scene.add(greenhousePink);
const cabinLight=new T.PointLight(0xece4c5,14,5,2);cabinLight.position.set(116.38,1.94,-16.2);scene.add(cabinLight);
greenhouseWhite.visible=greenhousePink.visible=cabinLight.visible=false;
const archiveAmber=new T.PointLight(0xffcf95,25,8.25,2);archiveAmber.position.set(123.42,1.57,-59.75);archiveAmber.visible=false;scene.add(archiveAmber);
const archiveSky=new T.PointLight(0xe4f0ce,134,19,2);archiveSky.position.set(119.3,6.75,-54.4);archiveSky.visible=false;scene.add(archiveSky);
const archiveTerminal=new T.PointLight(0xf4a7c7,25,7,2);archiveTerminal.position.set(115.40,1.83,-44.32);archiveTerminal.visible=false;scene.add(archiveTerminal);
const a3Pink=new T.PointLight(0xe395a5,28,14,2);a3Pink.position.set(110.5,7.23,-94.86);a3Pink.visible=false;scene.add(a3Pink);
const a3White=new T.PointLight(0xebeddf,48,9,2);a3White.position.set(115.89,7.26,-97.08);a3White.visible=false;scene.add(a3White);
const bridgePink=new T.PointLight(0xff67ac,102,20,2);bridgePink.position.set(71.37,3.61,-86.12);bridgePink.visible=false;scene.add(bridgePink);
const bridgeLantern=new T.PointLight(0xe4ddf0,64,16,2);bridgeLantern.position.set(58.19,4.47,-88.75);bridgeLantern.visible=false;scene.add(bridgeLantern);
const westPink=new T.PointLight(0xd9869e,16,11.0,2);westPink.position.set(24.6,2.88,-73.6);westPink.visible=false;scene.add(westPink);
const westAmber=new T.PointLight(0xffc694,9,4.7,2);westAmber.position.set(25.86,1.42,-72.32);westAmber.visible=false;scene.add(westAmber);
const westStreetLight=new T.PointLight(0xe0c7ef,390,40,2);westStreetLight.position.set(34.1,10.5,-87.5);westStreetLight.visible=false;scene.add(westStreetLight);
const annexCold=new T.PointLight(0xf4f2e9,52,11,2);annexCold.position.set(30.9,2.88,-57.3);annexCold.visible=false;scene.add(annexCold);
const annexRose=new T.PointLight(0xe88aa2,8,9,2);annexRose.position.set(24.67,2.64,-56.0);annexRose.visible=false;scene.add(annexRose);
const licensedProps={};
const rescueLight=new T.PointLight(0xffc98e,92,16,2);
rescueLight.position.set(21.9,5.86,-36.05);rescueLight.visible=false;scene.add(rescueLight);
const porchLight=new T.PointLight(0xf3b695,52,14,2);
porchLight.position.set(27.93,3.71,-47.6);porchLight.visible=false;scene.add(porchLight);
const workLight=new T.PointLight(0xdce9f5,145,20,2);workLight.position.set(-5.6,4.7,-22);
const bayLight=new T.PointLight(0xd3869c,43,22,2);bayLight.position.set(5.42,4.38,-35.28);
const fillLight=new T.PointLight(0xdce9f5,148,19,2);fillLight.position.set(.9,5.63,-29.2);
const engineLamp=new T.Mesh(new T.BoxGeometry(.091,.061,.03),
 new T.MeshStandardMaterial({color:0x71a883,emissive:0x72ffa3,emissiveIntensity:2.4}));
engineLamp.position.set(-4.54,1.61,-22.274);engineLamp.visible=false;
scene.add(workLight,bayLight,fillLight,engineLamp);
const apronLight=new T.PointLight(0xc4d8eb,110,14,2);
apronLight.position.set(1.2,2.77,-43.92);apronLight.visible=false;scene.add(apronLight);
const benchLight=new T.PointLight(0xffebce,100,10.5,2);
benchLight.position.set(7.47,3.02,-20.40);benchLight.visible=false;scene.add(benchLight);
// Paper sheets on the wall fixtures use ordinary reflected light.
async function mountPrintedSheet(parent, file, x, y, z, width, loader) {
 const map = await loader.loadAsync('./assets/m01bis/'+file).catch(()=>null);
 if(!map)return;
 map.colorSpace = T.SRGBColorSpace;
 map.anisotropy = 4;
 const paper = new T.MeshStandardMaterial({map, roughness:.93});
 const sheet = new T.Mesh(new T.PlaneGeometry(width, width/2), paper);
 sheet.name = file;
 sheet.position.set(x,y,z);
 parent.add(sheet);
}
let livedInStation,yardGallery,hangarBay,stationRooms,guardLink,technical69,generator70,stock71,shutter72,service73,arch74,portal75,entry76,removedRadio77,rescueMetal76,reception78,annexCare,stationSkyline;
function sectorLighting(z,x,lookingBack=false,lookingWest=false){
 livedInStation?.userData.stage(z);stationSkyline?.update(x,z);
 stationRooms?.update(x,z,stage>=5);guardLink?.update(x,z);technical69?.update(x,z,stage>=5);generator70?.update(x,z);stock71?.update(x,z);shutter72?.update(x,z);service73?.update(x,z);arch74?.update(x,z);entry76?.update(x,z);reception78?.update(x,z);portal75?.update({x,z,stage,ready:annexReady,failed:annexFailed,door:annexDoor,blocked:stage===8&&gateField()});
 if(yardGallery)yardGallery.visible=z>-9;
 if(hangarBay)hangarBay.visible=z<-13;
 const street=x>16.2&&z<-31;
 const west=z<-64.4;
 const greenhouse=greenhouseReady&&x>110.3&&z>-41.77;
 const archive=archiveReady&&x>110.3&&z>-66.4&&!greenhouse;
 const terrace=x>89.5&&z<-75;
 const bridge=west&&x>53.88;
 const shop=west&&!bridge&&z>-76.31;
 const interior=street&&!west&&x>21.6&&x<34.4&&z<-50.68;
 const oldStreet=street&&!west;
 const visibleSet=m01SceneryVisibility(x,z,{ride,serviceOpen:lift>=2.20});
 const bay=z<-13.2&&!street&&!west;
 districtVesper?.setRoofVisibility(!bay&&!interior&&!shop);
 scene.environmentIntensity=greenhouse?.47:archive?.29:bay?.23:interior||shop?.24:street||z>2?.55:.22;
 if(baseModel)baseModel.visible=(!street&&!west)||(x<29&&z>-54);
 if(licensedProps.yard)licensedProps.yard.visible=!bay&&!street&&z>-8;
 if(licensedProps.apron)licensedProps.apron.visible=bay&&z<-22&&lift>.55;
 for(const k of ['ambulance','wreck'])if(licensedProps[k])licensedProps[k].visible=oldStreet;
 if(rescueModel)rescueModel.visible=visibleSet.street;
 if(annexModel)annexModel.visible=annexReady&&visibleSet.annex;
 annexCold.visible=annexRose.visible=interior&&annexReady;
 if(interior)annexCare?.update(armedFields.has(10)||stage>10);
 const westInView=westReady&&visibleSet.west;
 if(westModel){
   westModel.visible=westInView;
   for(const chunk of westModel.children){
    if(chunk.name.startsWith('Boutique06_'))chunk.visible=visibleSet.shop;
   }
 }
 if(westWeather)westWeather.group.visible=westInView||archive||greenhouse;
 if(bridgeModel){
  bridgeModel.visible=bridgeReady&&visibleSet.viaduct;
  for(const chunk of bridgeModel.children){
   if(chunk.name.startsWith('Horizon07_'))chunk.visible=x<82.4||!a3Ready;
  }
 }
 if(a3Model)a3Model.visible=a3Ready&&visibleSet.terrace;
 if(archiveModel)archiveModel.visible=archiveReady&&visibleSet.archives;
 if(greenhouseModel)greenhouseModel.visible=greenhouseReady&&visibleSet.greenhouse;
 greenhouseWhite.visible=greenhouse&&ride<.88;
 greenhousePink.visible=greenhouse&&ride<.75;
 cabinLight.visible=greenhouse&&z>-18.3;
 cabinLight.position.y=1.94+greenhouseLiftY(ride);
 archiveAmber.visible=archive&&z<-51.2;
 archiveSky.visible=archive;
 archiveTerminal.visible=archive&&z>-50.5;
 a3Pink.visible=a3Ready&&terrace&&x>103;
 a3White.visible=a3Pink.visible&&x>109;
 if(bridgeWreck)bridgeWreck.visible=bridgeReady&&x>51.4&&x<93&&z<-75.0;
 bridgePink.visible=bridgeReady&&relayPowered()&&x>53.1&&x<93&&z<-74;
 bridgeLantern.visible=bridgeReady&&x>50.2&&x<74.3&&z<-74;
 westPink.visible=westInView&&!bridge&&z>-81.1;
 westAmber.visible=westPink.visible&&z>-78.0;
 westStreetLight.visible=westInView&&(!bridge||lookingWest)&&z<-68.0;
 rescueLight.visible=oldStreet&&!interior;porchLight.visible=oldStreet&&z>-53.3;if(rescueWeather)rescueWeather.group.visible=oldStreet&&!interior&&rescueReady;
 if(street){
   const block=[21.9,38.2,54.2].reduce((a,b)=>Math.abs(a-x)<Math.abs(b-x)?a:b);
   rescueLight.position.x=block;
 }
 hemi.color.setHex(greenhouse?0xd9e7d5:archive?0xe1e8cf:west?0xdbd2e8:street?0xcad3ec:0xb2c5e0);
 scene.fog.color.setHex(greenhouse?0x4a5852:archive?0x566052:terrace?0x626071:bridge?0x4d4b5c:west?0x52475e:street?0x4b5164:0x464d60);
 scene.fog.density=greenhouse?.008:archive?.011:terrace?.018:bridge?.018:west?.016:interior?.011:street?.025:.018;
 const mistMix=a3Mist?.update(x,z,a3Ready&&!archive&&!greenhouse)??0;
 if(mistMix>.012){scene.fog.color.lerp(a3MistColor,mistMix);scene.fog.density+=(MIST_FOG.density-scene.fog.density)*mistMix;}
 if(hangarWear)hangarWear.visible=bay;
 hemi.groundColor.setHex(archive?0x413f33:bay?0x34383f:0x574b4a);
 hemi.intensity=greenhouse?(1.45-ride*.96):archive?1.32:west?(shop?1.62:2.41):interior?1.01:street?1.90:bay?.83:1.06;
 sky.intensity=greenhouse?(1.65-ride*1.49):archive?1.16:terrace?1.54:west?(shop?.72:1.82):interior?.28:street?1.42:bay?.76:1.55;
 workLight.visible=bay;bayLight.visible=bay;fillLight.visible=bay;
 apronLight.visible=bay&&z<-22&&lift>1.3;
 apronLight.intensity=110*T.MathUtils.smoothstep(lift,1.3,3.2);
 benchLight.visible=bay&&!apronLight.visible&&z>-32;
 portal.visible=!bay&&!street&&z>-5;
 watch.visible=!bay&&!street&&z<2&&x<2;
 lockers.visible=!bay&&!street&&z<2&&x>-2;
 yard.visible=!bay&&!street&&z>0;
 workLight.intensity=stage>=5?174:145;
 engineLamp.visible=bay&&stage>=5;
 // The yard door, corridor and bay threshold align on the same sightline.
 // Keep the bay behind this opening even when the camera is still in the yard.
 const throughStation = z <= 26 && Math.abs(x) < 3.2;
 const visible = !street && !west && (z < -13 || throughStation || (z < -8 && Math.abs(x) < 3.2));
 shutter.visible=visible;gateFoot.visible=visible&&lift<5.24;
 for(const mesh of workshopMeshes)mesh.visible=visible;
 for(const mesh of apronDressing)mesh.visible=z<-22&&lift>.55;
}
function setLift(amount){lift=amount;shutter.position.y=lift;gateFoot.position.y=lift;shutter.count=Math.min(23,Math.max(0,Math.floor((maxLift-lift)/pitch)));}
const clearShutter=()=>lift>=2.20;
const space=()=>[clearShutter(),rescueReady,annexReady&&annexDoor>=.97,westReady&&westDoor>=.97,bridgeReady&&bridgeLift>=.86,a3Ready&&a3Lift>=.86,archiveReady&&archiveGrille>=.97,archiveReady&&archiveDoor>=.97,greenhouseWalkable({ready:greenhouseReady,gate:greenhouseGate,locked:bossLocked(),cleared:clearedFields.has(CERBERE_STAGE)}),greenhouseReady&&liftGate>=.97];
function showFieldPanel(stage){
 const info=fieldControls[stage];if(!info)return;
 let model=controlModels.get(stage);
 if(!model){
  const [x,y,z]=info.anchor,g=new T.Group();g.position.set(x,y,z);
  const dark=new T.MeshStandardMaterial({color:0x303b43,roughness:.65,metalness:.51});
  const rim=new T.MeshStandardMaterial({color:0x788786,roughness:.62,metalness:.44});
  const amber=new T.MeshStandardMaterial({color:0xd68153,emissive:0xd16f3f,emissiveIntensity:1.55});
  const green=new T.MeshStandardMaterial({color:0x8ed4c1,emissive:0x68b4af,emissiveIntensity:1.3});
  const box=(w,h,d,x,y,z,mat)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);g.add(mesh);return mesh;};
  box(.095,.58,.47,0,0,0,rim);box(.015,.51,.365,-.051,0,0,dark);
  box(.034,.32,.022,-.067,0,.180,rim);
  box(.068,.11,.075,-.076,-.073,-.075,rim);
  for(const z of [-.204,.204])for(const y of [-.243,.243])box(.027,.027,.027,-.058,y,z,rim);
  const led=box(.012,.036,.105,-.063,.127,-.02,amber);
  box(.054,.70,.052,0,-.64,0,dark);
  scene.add(g);model={g,led,amber,green};controlModels.set(stage,model);
 }
 model.g.visible=true;model.led.material=armedFields.has(stage)?model.green:model.amber;
}
function loadingRoute(part,readyCount=0,max=8){
 const meter=$('m01-route-progress');
 meter.max=max;meter.value=readyCount;
 $('m01-load-detail').textContent=part;
 $('m01-load-count').textContent=readyCount+' / '+max+' zones';
}
async function boot(){
 const restartingCompletedRun=restore();
 if(stage>=SHUTTER_STAGE)setLift(5.48);
 const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:query.get('renderer')};
 const xrModule=navigator.xr?await import('./mission-xr.js'):null;
 const immersive=!!xrModule&&await xrModule.immersiveRendererPreferred();
 const profile=vesperGraphicsProfile(environment,readMissionQuality(query,undefined,/Win/i.test(navigator.platform)&&navigator.maxTouchPoints>1?'auto':'low'),{renderer:query.get('renderer'),immersive});
 ordreLow=profile.artQuality==='low'||profile.phone;
 // The horizon is shared by all sectors; the photographed environment is only for reflections.
 scene.background=makeM01Sky(T);
 scene.backgroundIntensity=1;
 scene.backgroundRotation.y=.48;
 const imageLoader=new T.TextureLoader();
 const images={loadAsync:url=>m01LoadDeadline(()=>imageLoader.loadAsync(url),{ms:7000,label:url,disposeLate:tex=>tex.dispose()})};
 const dawn=profile.artQuality==='low'?'./assets/m01bis/aube-256.webp':'./assets/cc0-m01-env/vesper-wasteland-dawn.webp';
 const dawnReady=images.loadAsync(dawn).then(panorama => {
  panorama.colorSpace=T.SRGBColorSpace;
  panorama.mapping=T.EquirectangularReflectionMapping;
  scene.environment=panorama;
  scene.environmentRotation.y=.48;
 }).catch(()=>{});
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('view'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 hangarWear=makeM01HangarWear(T,{mobile:profile.artQuality==='low'});
 hangarWear.visible=false;scene.add(hangarWear);
 backend=rendererBackend(renderer);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.03;renderer.shadowMap.enabled=false;
 const gltf=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const loader={async loadAsync(url){
  if(!/\.glb(?:[?#]|$)/i.test(url))return m01LoadDeadline(()=>gltf.loadAsync(url),{label:url,ms:36000});
  const target=new URL(url,location.href);
  const bytes=await fetchM01Model(target.href,{ms:profile.phone?24000:19000,onRetry:()=>{
    if(!ready)$('status').textContent='Connexion lente : nouvel essai du chargement…';
  }});
  return m01LoadDeadline(()=>gltf.parseAsync(bytes,new URL('.',target).href),{label:url,ms:36000,disposeLate:late=>{
   late?.scene?.traverse(o=>{o.geometry?.dispose();for(const m of Array.isArray(o.material)?o.material:[o.material])m?.dispose();});
  }});
 }};
 let cerbereModelTask=null,cerberePreload=false;
 getCerbereAsset=()=>cerbereModelTask??=(loader.loadAsync(CERBERE_ASSET).catch(error=>{cerbereModelTask=null;throw error;}));
 const vehicleTasks={};
 function loadVehicle(key){
   return vehicleTasks[key]??=(mountLicensedVehicle(T,loader,CC0_VEHICLES[key]).then(prop=>{
    licensedProps[key]=prop;prop.visible=false;scene.add(prop);return prop;
   }).catch(error=>{console.error('Véhicule CC0 indisponible : '+key,error);return null;}));
 }
 const glb=await loader.loadAsync('./assets/m01bis/aegis07-initial.glb?v=caserne-facade-1-objets-hd-1');
 const model=glb.scene;model.name='AEGIS 07 / scène Blender reconstruite';
 const stationSheet=mountPrintedSheet(model,'plan-veille.webp',-8.10,2.23,-12.659,2.05,images);
 const surfaceOptions={loader:images,low:profile.artQuality==='low'};
 const surfaced=attachM01bisMaterials(T,model,surfaceOptions);
 const stationFinish=surfaced.ready.then(()=>applyExteriorMetal(T,model,'station',surfaceOptions));
 model.updateMatrixWorld(true);
 const bounds=new T.Box3();
 const isApron=o=>o.name.startsWith('Desserte03_');
 model.traverse(o=>{
   if(isApron(o)){apronDressing.push(o);o.visible=false;return;}
   if(o.isMesh&&bounds.setFromObject(o).max.z<-12.80)workshopMeshes.push(o);
 });
 const repairedSlabSeams=joinM01StationSlabs(T,model);closeM01HangarTransom(T,model);fitM01HangarSteel(T,model);stationSkyline=splitStationSkyline(T,model);attachM01Edges(T,model,'station');baseModel=model;scene.add(model);
 const liveOptions={low:surfaceOptions.low};
 livedInStation=attachM01LivedIn(T,model,'station',liveOptions);
 yardGallery=attachM01CivilInfra(T,model,'yard',liveOptions);
 hangarBay=attachM01CivilInfra(T,model,'hangar',liveOptions);
 stationRooms=attachM01StationRooms(T,model,{...liveOptions,technicalFloor:false});
 guardLink=makeM01GuardServiceLink(T,{loader:images,low:surfaceOptions.low});model.add(guardLink.root);guardLink.update(player.x,player.z);
 technical69=makeM01TechnicalBayV69(T,{source:guardLink,low:surfaceOptions.low});model.add(technical69.root);technical69.update(player.x,player.z,stage>=5);
 generator70=makeM01GeneratorV70(T,{source:guardLink,low:surfaceOptions.low});model.add(generator70.root);generator70.update(player.x,player.z);
 stock71=makeM01StockV71(T,{source:guardLink,low:surfaceOptions.low});model.add(stock71.root);stock71.update(player.x,player.z);
 shutter72=makeM01ShutterFinishV72(T,{source:guardLink,low:surfaceOptions.low});model.add(shutter72.root);shutter72.update(player.x,player.z);
 service73=makeM01ServicePassageV73(T,{source:guardLink,low:surfaceOptions.low});model.add(service73.root);service73.update(player.x,player.z);
 let rescueTask=null;
 function loadRescue(){
   return rescueTask??=(async()=>{
     const street=await loader.loadAsync('./assets/m01bis/quartier-secours.glb?v=annexe-facade-1');
     rescueModel=street.scene;rescueModel.name='Quartier des secours / Blender';
     rescueModel.visible=false;scene.add(rescueModel);
     removedRadio77=removeAnnexRadioV77(T,rescueModel);
     rescueModel.traverse(o=>{if(/^Quartier04_Porte_[GD]/.test(o.name))annexLeaves.push([o,o.position.x,o.name.startsWith('Quartier04_Porte_G')?-1:1]);});
     rescueWeather=makeRescueWeather(T,scene,{low:profile.artQuality==='low',webgpu:!!renderer.backend?.isWebGPUBackend});
     const materials=attachM01bisMaterials(T,rescueModel,surfaceOptions);
     await materials.ready;
     makeRescueWallWear(T,rescueModel);
     attachM01LivedIn(T,rescueModel,'street',liveOptions);
     attachM01CivilInfra(T,rescueModel,'street',liveOptions);
     rescueMetal76=applyExteriorMetal(T,rescueModel,'street',liveOptions);
     attachM01Edges(T,rescueModel,'street');
     arch74=makeM01RescueArchV74(T,{source:guardLink,low:surfaceOptions.low});
     rescueModel.add(arch74.root);arch74.update(player.x,player.z);
     portal75=mountAnnexPortalV75(T,{source:guardLink});rescueModel.add(portal75.root);
     portal75.update({x:player.x,z:player.z,stage,ready:annexReady,failed:annexFailed,door:annexDoor,blocked:stage===8&&gateField()});
     await Promise.all([arch74.ready,portal75.ready]);rescueReady=true;
   })().catch(error=>{
     console.error('Quartier des secours / chargement',error);
     $('status').textContent='Rue indisponible : recharge la page pour réessayer.';
   });
 }
 let annexTask=null;
 function openAnnex(amount){
   annexDoor=amount;
   for(const [leaf,x,side] of annexLeaves)leaf.position.x=x+side*2.75*amount;
 }
 function loadAnnex(){
   return annexTask??=(async()=>{
     const {scene:building}=await loader.loadAsync('./assets/m01bis/annexe-medicale.glb?v=revision-2-soins-hd-1');
     building.name='Annexe médicale / Blender';
     building.traverse(o=>{if(/^Annexe05_Ouest_[GD]/.test(o.name))westLeaves.push([o,o.position.x,o.name.startsWith('Annexe05_Ouest_G')?-1:1]);});building.visible=false;finishAnnexMaterials(T,building);building.add(makeAnnexFloorWear(T));scene.add(building);
     const materials=attachM01bisMaterials(T,building,surfaceOptions);
     await materials.ready;
     attachM01LivedIn(T,building,'annex',liveOptions);
     annexCare=attachAnnexCare(T,building,liveOptions);
     entry76=makeM01AnnexEntryV76(T,{source:guardLink,low:surfaceOptions.low});building.add(entry76.root);entry76.update(player.x,player.z);
     reception78=makeM01AnnexReceptionV78(T,{source:guardLink,low:surfaceOptions.low});building.add(reception78.root);reception78.update(player.x,player.z);
     await Promise.all([entry76.ready,reception78.ready]);
     annexModel=building;annexReady=true;
   })().catch(error=>{
     annexFailed=true;console.error('Annexe médicale / chargement',error);
     $('status').textContent='Annexe indisponible : recharge la page pour réessayer.';
   });
 }
 let westTask=null;
 function openWest(amount){
   westDoor=amount;
   for(const [leaf,x,side] of westLeaves)leaf.position.x=x+side*1.25*amount;
 }
 function loadWest(){
   return westTask??=(async()=>{
     const {scene:building}=await loader.loadAsync('./assets/m01bis/boutique-ouest.glb?v=ilot-2-boutique-hd-1');
     building.name='Boutique et îlot / Blender';
     building.traverse(o=>{if(/^Sas07_/.test(o.name))bridgeGate.push([o,o.position.y]);});building.visible=false;scene.add(building);
     const materials=attachM01bisMaterials(T,building,surfaceOptions);const patina=attachWestPatina(T,building,{loader:images});
     await Promise.all([materials.ready,patina]);
     prepareViaductTrim(T,building,'west')?.();
     attachM01LivedIn(T,building,'west',liveOptions);
     attachShopFitout(T,building,liveOptions).name='Boutique06_Usage';
     attachCollapsedIsland(T,building,liveOptions).name='Cour06_Ilot';
     const roadFinish=attachWestRoad(T,building,{...liveOptions,loader:images});await roadFinish.ready;
     attachGroundedHorizon(T,building,'west');attachWestPerimeter(T,building,liveOptions);
     applyExteriorMetal(T,building,'shop',liveOptions);
     attachM01Edges(T,building,'west');westModel=building;westWeather=makeWestWeather(T,scene,{low:profile.artQuality==='low',webgpu:!!renderer.backend?.isWebGPUBackend});westReady=true;
   })().catch(error=>{
     westFailed=true;console.error('Boutique ouest / chargement',error);
     $('status').textContent='Boutique indisponible : recharge la page pour réessayer.';
   });
 }
 let bridgeTask=null;
 function openBridge(amount){
   bridgeLift=amount;
   for(const [leaf,y] of bridgeGate)leaf.position.y=y+3.45*amount;
 }
 function loadBridge(){
   return bridgeTask??=(async()=>{
     const {scene:building}=await loader.loadAsync('./assets/m01bis/carrefour-viaduc.glb?v=facades-2-objets-hd-1');
     building.name='Carrefour sous viaduc / Blender';
     building.traverse(o=>{if(/^Sas08_/.test(o.name))a3Gate.push([o,o.position.y]);});building.visible=false;scene.add(building);
     const materials=attachM01bisMaterials(T,building,surfaceOptions);const patina=attachWestPatina(T,building,{loader:images});
     await Promise.all([materials.ready,patina]);
     relayWear=makeViaductWear(T,building,{powered:relayPowered()});
     relayCables=attachRelayCables(T,building,{low:profile.artQuality==='low'});
     for(const cut of relayCuts)relayCables.sever(cut,{spark:false});
     relayCables.power(relayPowered());
     prepareViaductTrim(T,building,'pavement')?.();
     // Optional dressing: the original asphalt and props stay intact on failure.
     void attachViaductJunction(T,building,{loader:gltf})
      .catch(error=>console.warn('Raccords Viaduc 07 indisponibles',error))
      .then(()=>attachRelayShell(T,building,{loader:gltf,low:profile.artQuality==='low'}))
      .catch(error=>console.warn('Habillage du relais indisponible',error));
     attachM01LivedIn(T,building,'viaduct',liveOptions);
     attachViaductService(T,building,liveOptions);
     attachM01CivilInfra(T,building,'viaduct',liveOptions);
     attachGroundedHorizon(T,building,'bridge');
     applyExteriorMetal(T,building,'viaduct',liveOptions);
     attachM01Edges(T,building,'bridge');bridgeModel=building;bridgeReady=true;
   })().catch(error=>{
     bridgeFailed=true;console.error('Carrefour / chargement',error);
     $('status').textContent='Carrefour indisponible : recharge la page pour réessayer.';
   });
 }
 let a3Task=null;
 function openA3(amount){
   a3Lift=amount;
   for(const [leaf,y] of a3Gate)leaf.position.y=y+3.45*amount;
 }
 function loadA3(){
   return a3Task??=(async()=>{
     const {scene:building}=await loader.loadAsync('./assets/m01bis/terrasse-a3.glb?v=revision-2-objets-hd-1');
     building.name='Terrasse A3 / Blender';
     const sheet=mountPrintedSheet(building,'schema-transmission.webp',115.63,6.61,-99.317,1.38,images);
     building.traverse(o=>{if(/^Sas09_/.test(o.name))archiveGate.push([o,o.position.y]);});building.visible=false;scene.add(building);
     const materials=attachM01bisMaterials(T,building,surfaceOptions);const patina=attachWestPatina(T,building,{loader:images});attachA3Floor(T,building,liveOptions);
     await Promise.all([materials.ready,patina]);
     await sheet;attachM01LivedIn(T,building,'a3',liveOptions);
     attachA3Fitout(T,building,liveOptions);
     a3Mist=makeA3Mist(T,scene,liveOptions);
     applyExteriorMetal(T,building,'a3',liveOptions);
     attachM01Edges(T,building,'a3');a3Model=building;a3Ready=true;
   })().catch(error=>{
     a3Failed=true;console.error('Terrasse A3 / chargement',error);
     $('status').textContent='Terrasse A3 indisponible : recharge la page pour réessayer.';
   });
 }
 let archiveTask=null;
 function openArchiveGrille(amount){
  archiveGrille=amount;
  // The retaining grille retracts into the south beam of the landing.
  for(const [o,y] of archiveGate)o.position.y=y-2.55*amount;
 }
 function openArchiveDoor(amount){
  archiveDoor=amount;
  for(const [o,x,side] of archiveLeaves)o.position.x=x+side*1.50*amount;
 }
 function loadArchives(){
  return archiveTask??=(async()=>{
   const [{scene:building},{scene:front}]=await Promise.all([
    loader.loadAsync('./assets/m01bis/archives-vegetales.glb?v=revision-2-objets-hd-1'),
    loader.loadAsync('./assets/m01bis/archives-porche-detail.glb?v=2')
   ]);
   removeOldArchiveCanopy(T,building);
   front.name='Porche et pignon vitré des Archives';building.add(front);
   building.name='Archives végétales / Blender';building.visible=false;scene.add(building);
   building.traverse(o=>{if(/^Porte09[GD]_/.test(o.name))archiveLeaves.push([o,o.position.x,o.name.startsWith('Porte09G_')?-1:1]);});
   building.traverse(o=>{if(/^Sas10[GD]_/.test(o.name))greenhouseLeaves.push([o,o.position.x,o.name.startsWith('Sas10G_')?-1:1]);});
   const materials=attachM01bisMaterials(T,building,surfaceOptions);const patina=attachWestPatina(T,building,{loader:images});finishArchives(T,building);
   await Promise.all([materials.ready,patina]);
   attachM01LivedIn(T,building,'archives',liveOptions);
     attachArchiveApproach(T,building,liveOptions);attachArchiveRampFloor(T,building,liveOptions);
     applyExteriorMetal(T,building,'archives',liveOptions);
     attachM01Edges(T,building,'archives');archiveModel=building;archiveReady=true;
  })().catch(error=>{
    archiveFailed=true;console.error('Archives végétales / chargement',error);
    $('status').textContent='Archives indisponibles : recharge la page pour réessayer.';
  });
 }
 let greenhouseTask=null,greenhouseSun=null;
 function loadGreenhouse(){
  return greenhouseTask??=(async()=>{
   const {scene:building}=await loader.loadAsync('./assets/m01bis/grande-serre.glb?v=revision-2-serre-hd-2');
   building.name='Grande serre / Blender';building.visible=false;
   building.traverse(o=>{
    if(/^Lift10[GD]_/.test(o.name))liftLeaves.push([o,o.position.x,o.name.startsWith('Lift10G_')?-1:1]);
    if(/^Cabine10_/.test(o.name))liftDeck.push([o,o.position.y]);
   });
   if(!greenhouseLeaves.length||!liftLeaves.length||!liftDeck.length)throw Error('Éléments cinématiques du monte-charge manquants');
   const materials=attachM01bisMaterials(T,building,surfaceOptions);const patina=attachWestPatina(T,building,{loader:images});finishGreenhouse(T,building,{low:profile.artQuality==='low'});attachGreenhouseEntrance(T,building,liveOptions);
   greenhouseSun=attachGreenhouseSun(T,building,{low:profile.artQuality==='low'});
   liftDetails=attachGreenhouseLiftDetails(T,building,liveOptions);liftDeck.push([liftDetails.cabin,liftDetails.cabin.position.y]);
   await Promise.all([materials.ready,patina]);
   attachM01LivedIn(T,building,'greenhouse',liveOptions);
   applyExteriorMetal(T,building,'greenhouse',liveOptions);
   scene.add(building);greenhouseModel=building;greenhouseReady=true;
  })().catch(error=>{
    greenhouseFailed=true;console.error('Grande serre / chargement',error);
    if(ready)$('status').textContent='Grande serre indisponible : recharge la page pour réessayer.';
  });
 }
 const routeJobs=[
  {label:'Quartier des secours',load:loadRescue,isReady:()=>rescueReady},
  {label:'Annexe médicale',load:loadAnnex,isReady:()=>annexReady},
  {label:'Boutique Ouest et îlot',load:loadWest,isReady:()=>westReady},
  {label:'Carrefour du viaduc',load:loadBridge,isReady:()=>bridgeReady},
  {label:'Relais A3',load:loadA3,isReady:()=>a3Ready},
  {label:'Archives végétales',load:loadArchives,isReady:()=>archiveReady}
 ];
 const limit=surfaceOptions.low?2:3;
 const maximum=routeJobs.length+2;
 loadingRoute('Préparation du parcours',1,maximum);
 const routeState=await preloadM01Route(routeJobs,{limit,onProgress:({ready,label})=>loadingRoute(label,1+ready,maximum)});
 // The greenhouse installs its movement bindings only after the Archives doors exist.
 await preloadM01Route([{label:'Grande serre',load:loadGreenhouse,isReady:()=>greenhouseReady}],{onProgress:({ready,label})=>loadingRoute(label,1+routeState.ready+ready,maximum)});
 loadingRoute('Finitions et véhicules',maximum,maximum);
 const decoration=['yard','apron','ambulance','wreck','viaduct'];
 // Keep decodes bounded on mobile. Failed decorative files stay omitted rather than popping in later.
 void makeVesper01District(T,{loader:gltf,scene,low:surfaceOptions.low})
   .then(d=>{districtVesper=d;}).catch(error=>console.warn('Vesper 01 / décor HD facultatif',error));
 await Promise.all([dawnReady,stationFinish,stationSheet,guardLink.ready,technical69.ready,generator70.ready,stock71.ready,shutter72.ready,service73.ready,preloadM01Route(decoration.map(key=>({
  label:key,isReady:()=>true,load:()=>key!=='viaduct'?loadVehicle(key):mountLicensedVehicle(T,loader,VIADUCT_WRECK).then(wreck=>{
   bridgeWreck=wreck;wreck.visible=false;scene.add(wreck);
  }).catch(error=>console.warn('Épave CC0 du viaduc',error))
 })),{limit})]);
 const routeLoaded={warmed:routeState.ready+1,total:routeJobs.length+1};
 loadingRoute('Préparation de la première image',maximum,maximum);
 let transitionCombat=null, approachAt=0, approachStage=null, approachReady=false;
 const approachWork={attempts:0,prepared:0};
 if(!query.has('debug')||query.get('prewarm')!=='0'){
  try{
   transitionCombat=await import('./m01bis-defense-play.js?v=renforts-fluides-1-calcul-visee-1-seuils-prepares-1');
   transitionCombat.primeM01OpeningVisuals({T,scene,stage});
  }catch(error){transitionCombat=null;console.warn('N1 / préparation des renforts ignorée',error);}
 }
 function prepareApproachingFight(now){
  if(!transitionCombat||now<approachAt)return;
  const upcoming=nextM01Transition(stage,clearedFields);
  if(upcoming!==approachStage){approachStage=upcoming;approachReady=false;}
  if(upcoming===null||approachReady)return;
  approachAt=now+120;
  try{
   const built=transitionCombat.prepareM01Transition({T,scene,stage:upcoming});
   approachWork.attempts++;approachWork.prepared+=built;approachReady=!built;
  }catch(error){approachReady=true;console.warn('N1 / préparation du passage ignorée',error);}
 }
 function setGreenhouseGate(t){
  greenhouseGate=t;
  for(const [o,x,d] of greenhouseLeaves)o.position.x=x+d*1.88*t;
 }
 function setLiftGate(t){
  liftGate=t;liftDetails?.setMotion(liftGate,ride);
  for(const [o,x,d] of liftLeaves)o.position.x=x+d*2.08*t;
 }
 function setRide(t){
  ride=t;liftDetails?.setMotion(liftGate,ride);const offset=greenhouseLiftY(t);
  for(const [o,y] of liftDeck)o.position.y=y+offset;
 }
 if(stage>=ANNEX_STAGE&&player.z<-49.6){
   openAnnex(1);
 }
 if(stage>=WEST_STAGE&&player.z<-63.30){
   openWest(1);
 }
 if(stage>=VIADUCT_STAGE&&player.x>52.2&&player.z<-74.8){
   openBridge(1);
 }
 if(stage>=A3_STAGE&&player.x>85.0&&player.z<-75){
   openA3(1);
 }
 if(stage>=ARCHIVE_STAGE&&player.x>106.2&&player.z>-86.52){
   openAnnex(1);openWest(1);openBridge(1);openA3(1);openArchiveGrille(1);
   if(stage>=20)openArchiveDoor(1);
 }
 if(stage>=GREENHOUSE_STAGE){
  if(stage>=25||player.z>-42.10)setGreenhouseGate(1);
  if(stage>=26&&stage<GREENHOUSE_END)setLiftGate(1);
  if(stage===GREENHOUSE_END)setRide(1);
 }
 let drag=null;
 canvas.oncontextmenu=e=>e.preventDefault();
 canvas.onpointerdown=e=>{
   if(e.target!==canvas)return;
   if(e.pointerType==='mouse'&&e.button===0&&document.pointerLockElement!==canvas){
     try{void canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}
   }
   if(e.pointerType==='mouse'&&e.button===0&&!screenPaused)firing=fireEdge=true;
   if(touchControls?.root&&e.pointerType!=='mouse')return;
   drag=e.pointerId;canvas.setPointerCapture(e.pointerId);
 };
 canvas.onlostpointercapture=()=>{drag=null;};
 const rotate=e=>{player.yaw-=e.movementX*.0030;player.pitch=T.MathUtils.clamp(player.pitch-e.movementY*.0027,-1.35,1.35);};
 canvas.onpointermove=e=>{if(document.pointerLockElement!==canvas&&drag===e.pointerId)rotate(e);};
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!$('journal').open)rotate(e);});
 let aimIntent=false;
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===2)aimIntent=true;});
 window.addEventListener('pointerup',e=>{if(e.button===2&&e.pointerType==='mouse')aimIntent=false;});
 window.addEventListener('blur',()=>{aimIntent=false;});
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 const floorY=()=>groundAt(player.x,player.z);
 const escape=createStationEscape();
 const escapeClear=(flags)=>(x,z,r)=>canOccupy(x,z,r,...flags)&&!(bossLocked()&&z<CERBERE_GATE_FACE+r);
 function relocateStation(point){
  if(!point)return false;
  Object.assign(player,point,{jumpY:0});rising=0;armorFlight.verticalSpeed=0;armorFlight.mantle=null;armorFlight.mantleBlocked=0;
  armorFlight.jetpackActive=false;armorFlight.jetpackArmed=false;armorFlight.nps03Pulse=0;armorFlight.grounded=true;playerCover.show(false);
  return true;
 }
 requestStationEscape=()=>{
  if(stage>=27||defenseFailed)return false;
  const flags=space(),clear=escapeClear(flags);
  const old=escape.find({player,stage,clear});
  const fixed=!clear(player.x,player.z,.29)?recoverStationPosition(player.x,player.z,...flags):null;
  return relocateStation(old||(fixed&&clear(fixed.x,fixed.z,.29)?fixed:null));
 };
 const placementOpen=(x,z,flags)=>canOccupy(x,z,.12,...flags)&&!(bossLocked()&&z<CERBERE_GATE_FACE);
 let nanoRunRecorded=false;
 missionNanoDrop=(game,enemy)=>{
  const flags=space();
  // Commit the run identity before the first receipt, even on an old checkpoint.
  if(!nanoRunRecorded){save();nanoRunRecorded=true;}
  if(missionNano.spawn(game,enemy,groundAt,(x,z)=>placementOpen(x,z,flags)))saveQueue.queue();
 };
 function nanoReach(from,to){
  const flags=space(),steps=Math.max(1,Math.ceil(Math.hypot(to.x-from.x,to.z-from.z)/.12));
  for(let i=1;i<=steps;i++){const f=i/steps;if(!placementOpen(from.x+(to.x-from.x)*f,from.z+(to.z-from.z)*f,flags))return false;}
  return true;
 }
 const nanoFX=createNanoForgeFX(T,{scene,camera,workshopAvailable:false,dropScale:1.15});
 const navGuide=makeM01Guide((x,z,flags)=>canOccupy(x,z,.29,...flags));
 function showGuide(now,active){
  const stopped=stage===23&&!archiveComplete||gateField()&&!fieldControl();
  const hint=navGuide.update(now,player,active&&!stopped?guidanceGoal(stage,fieldControl()):null,space());
  routeGuidance=hint&&!hint.search?{title:hint.label,route:(hint.near?0:hint.metres)+' m',bearing:hint.angle??0}:null;
  chapterHud?.setObjective({label:'MISSION 01',detail:$('objective').textContent,guided:!!routeGuidance,guidance:routeGuidance});
 }
 const eye=()=>floorY()+player.jumpY+(player.crouched?1.16:1.68);
 const fps=mountRebuiltViewmodel(T,scene,camera,hero,{outfitPlates:true});
 feedback=createRebuiltCombatFeedback(T,scene,camera,hero,{low:profile.artQuality==='low',getContext:()=>gameSound&&!document.hidden?gestureAudio:null,getListener:()=>liveHudGame()?.player,getYaw:()=>-player.yaw});
 const hitFeedback=createHitFeedback(T,camera,{shieldCue:true});
 const range=createStationRange(T,()=>[baseModel,shutter,gateFoot,rescueModel,annexModel,westModel,bridgeModel,a3Model,archiveModel,greenhouseModel,bridgeWreck,...Object.values(licensedProps)],
  {ground:groundAt,walkable:(x,z)=>canOccupy(x,z,.12,...space())});
 let shotCount=0,impactCount=0,hitCount=0,lastSurface=null;
 function shotFeedback(events,g,aiming){
  for(const e of events){
   nanoFX.handle(e);
   feedback.event(e,g,e.type==='shot'&&screenView==='fps'&&!xr?.active?fps.rayOrigin(null,e.hand):null);
   if(e.type.startsWith('projected-shield-'))shieldFX.handle(e,g);
   if(e.type==='shot'&&!e.hostile&&!e.companion)shotCount++;
   if(hitFeedback.hit(e))hitCount++;
   if(e.type==='impact'&&!e.hostile){impactCount++;lastSurface=e.surface;}
  }
  fps.events(events,aiming);consumeChapterAudio(events,g,player.yaw);
 }
 let rig=null,rigTask=null,rigSuit=0,gloveFactory,traceSight,rigMoving=false,rigSprint=false,rigFiring=false;
 const loadRig=()=>{
  if(rigTask)return rigTask;
  rigTask=Promise.all([import('./level2-player.js'),import('./hands.js'),import('./sight-line.js')]).then(async ([avatars,hands,sight])=>{
   rig=await avatars.installPinkWarsSoldier(T,scene,hero,{});
   gloveFactory=()=>hands.createGlove(rig.kit.gloves,{sleeve:false});
   traceSight=sight.sightPoint;
   return rig;
  }).catch(error=>{rigTask=null;console.error('Personnage Shadow Unit indisponible',error);throw error;});
  return rigTask;
 };
 const getGame=liveHudGame;
 const shieldFX=createProjectedShieldFX(T,{scene,camera,renderer,getGame,getModel:()=>rig?.model,getWeapon:()=>fps.gun,
  canControl:()=>ready&&!defenseFailed&&stage<28,low:profile.artQuality==='low'});
 function applyCamera(dt=0){
  sectorLighting(player.z,player.x,Math.cos(player.yaw)<.30,Math.sin(player.yaw)>.30);
  const g=getGame(),suit=g.suitStats?.level??1;
  if(rig&&rigSuit!==suit){rig.model.setLevel(suit);rigSuit=suit;}
  if(xr?.active){fps.update(g,{visible:false});if(rig)rig.model.root.visible=false;xr.syncPose();return;}
  camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
  if(screenView==='third'&&rig){
   const flags=space(),pose=m01Shoulder(player,floorY()+player.jumpY-(player.crouched?.50:0),(x,z,r)=>canOccupy(x,z,r,...flags),end=>playerCover.cameraEnd(end));
   camera.position.set(pose.x,pose.y,pose.z);
   const m=rig.model;
   m.root.visible=pose.showHero;m.root.position.set(player.x,floorY()+player.jumpY,player.z);playerCover.place(m.root);m.root.rotation.y=playerCover.yaw(player.yaw);
   if(g&&m.weapon!==g.weaponIndex)m.setWeapon(g.weaponIndex);
   if(pose.showHero&&dt)m.animate(nowSeconds,rigMoving,player.pitch,0,Number(rigFiring),dt,{sprint:rigSprint,aim:aimIntent,...tpsAimFrame(T,{camera,enabled:true,aiming:aimIntent||padAim||rigFiring||keys.has('ControlLeft')||keys.has('ControlRight'),game:g}),...heroFlightFlags(armorFlight),airborne:player.jumpY>.01,verticalSpeed:rising,crouched:player.crouched,firing:rigFiring});
  }else{camera.position.set(player.x,eye(),player.z);if(rig)rig.model.root.visible=false;}
  fps.update(g,{dt,aim:aimIntent||keys.has('ControlLeft')||keys.has('ControlRight')||padAim,moving:rigMoving,firing:rigFiring,visible:screenView==='fps'&&stage<28&&!defenseFailed});
 }
 let nowSeconds=0,viewBusy=false;
 const screenViewButton=bindViewButton($('mission-view'),{getView:()=>screenView,onSelect:next=>changeScreenView(next),canChange:()=>!xr?.active&&!viewBusy});
 changeScreenView=async next=>{
  if(xr?.active||viewBusy)return;
  if(next!=='third')playerCover.show(false);
  if(next==='third'&&!rig){
   viewBusy=true;screenViewButton.refresh();
   try{await loadRig();}catch{$('status').textContent='Le personnage 3P n’a pas chargé. Réessaie.';return;}
   finally{viewBusy=false;screenViewButton.refresh();}
  }
  screenView=keepM01View(next);screenViewButton.refresh();applyCamera();
 };
 const resumeScreenView=()=>{if(screenView==='third')void changeScreenView('third');};
 const xrButton=$('mission-vr');
 if(immersive){
  xr=createXRController();
  xrButton.hidden=false;
  xrButton.onclick=()=>{if(rig)void xr.enter().catch(error=>{$('status').textContent=error.message;});
   else{xrButton.disabled=true;void loadRig().then(()=>{$('status').textContent='Casque prêt : appuie à nouveau sur VR.';}).catch(()=>{$('status').textContent='Équipement VR indisponible. Réessaie.';}).finally(()=>{xrButton.disabled=false;});}};
  if(missionVRRequested()||xrModule.questControllerPromptPreferred())void loadRig().catch(()=>{});
 }
 function createXRController(){
  return xrModule.createMissionXR({
   getWorld:()=>({T,scene,camera,renderer,game:getGame(),soldier:rig?.model.root,obstacles:activeFight()?fightRuntime().game.obstacles:[],
    createGun:()=>rig.createGun({sleeve:false}),createHand:()=>gloveFactory(),accent:hero==='lylu'?'#80baff':'#ef91b4',
    objective:()=>{
     const boss=bossEnemy();if(boss&&!defenseFailed)return 'CERBÈRE-Ω · '+Math.ceil(boss.hp)+' / 2 000 PV'+(boss.bossMotion==='tell'?' · ÉCARTE-TOI':'');
     const hold=(stage===5?defense:stage===22?archiveDefense:null)?.hold;
     return (hold?Math.ceil(hold.remaining)+' s · ':'')+$('objective').textContent;
    },playerElevation:()=>floorY()+player.jumpY}),
   getYaw:()=>player.yaw,setYaw:value=>{player.yaw=value;},onFrame:frame,
   canEnter:()=>ready&&!!rig&&!$('journal').open&&stage<GREENHOUSE_END,
   isPaused:()=>xrPaused,
   onPause:()=>{keys.clear();firing=false;xrPaused=true;},
   onResume:()=>{keys.clear();firing=false;xrPaused=false;document.exitPointerLock?.();unlockAudio();},
   onHome:()=>location.assign('./index.html'),
   onExit:()=>{xrPaused=false;screenViewButton.refresh();applyCamera();resize();time=0;queueFrame();}
  });
 }

 const shadowCoverage=createSoftShadowCoverage(T,scene,{compact:true});
 const shadowWorld=createWorldShadows(T,{scene,renderer,light:sky,profile:{...profile,localOnly:profile.economy||profile.phone||profile.artQuality==='low',shadowMoveThreshold:1.6},direction:sky.position.clone()});
 const shadowScene={player:null,enemies:[],obstacles:[],time:0,surfaceHeight:groundAt};
 function updateShadows(){
   const g=getGame();
   shadowScene.player={x:player.x,z:player.z,elevation:floorY()+player.jumpY,crouched:player.crouched};
   shadowScene.enemies=g.enemies;shadowScene.obstacles=g.obstacles;
   shadowScene.time=performance.now()*.001;
   shadowCoverage.update(shadowScene);
   shadowWorld.update(shadowScene.time,shadowScene.player,{maps:(!profile.phone&&!profile.headset&&!profile.economy&&profile.artQuality!=='low')||localShadowMapsAllowed(profile,query.get('quality')||'auto')});
 }
 function draw(){
   if(pending)return;
   updateShadows();
   if(greenhouseModel?.visible)greenhouseSun?.update(camera);
   const r=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(r?.then){pending=true;r.catch(fail).finally(()=>{pending=false;});}
 }
 applyCamera();updateShadows();if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
 if(official){
  document.title='Pink Wars · 01 — Le Dernier Signal';
  const stamp=document.querySelector('header b');if(stamp)stamp.textContent='PINK WARS · CHAPITRE 01';

 }
 ready=true;
 // Store the new start only after the scene has loaded; no other chapter save is touched.
 if(restartingCompletedRun||['level','checkpoint'].includes(pauseRestart))save();
 finishMissionRestart();
 $('m01-route-loading').hidden=true;
 touchControls=createPinkWarsTouch(canvas,{swipeLook:true,onAimView:a=>a==='enter'?screenView==='third'&&!viewBusy&&!xr?.active&&(changeScreenView('fps'),true):screenView==='fps'&&!viewBusy&&!xr?.active&&(changeScreenView('third'),true),onAim:value=>{aimIntent=value;},onFire:value=>{firing=value;if(value)fireEdge=true;},onJump:tryJump,
   onInteract:interact,onReload:()=>hudCommand('reload'),onNext:()=>hudCommand('next'),onCrouch:()=>hudCommand('crouch'),
   onView:()=>changeScreenView(screenView==='fps'?'third':'fps'),onPause:togglePause});
 if(touchControls.root){document.body.classList.add('pw-m01-standard-touch');$('fire').hidden=true;}
 chapterHud=mountCombatHud({aimView:()=>({camera,view:screenView,live:ready&&!screenPaused&&!xr?.active&&!$('journal').open,active:activeFight()&&!xr?.active}),characterId:hero,onAction:hudCommand});
 chapterHud.root.classList.add('pw-m01-hud');chapterHud.root.querySelector('.pw-hud-context kbd').textContent='E';tickMissionHud(0);ui();$('status').textContent=greenhouseFailed?'Grande serre indisponible : recharge la page pour réessayer.':`${hero.toUpperCase()} · ${backend==='webgl'?'WebGL':'WebGPU'} · ${navigator.maxTouchPoints>0?'Joystick et regard tactile':'ZQSD / WASD · E pour interagir'}`;
 if(stage===GREENHOUSE_END)showEnding();else resumeScreenView();
 const held=(...codes)=>Number(codes.some(c=>keys.has(c)));
 let time=0,raf=0,weatherAt=0;
 const frameSamples=query.has('debug')?[]:null;let sampleCursor=0;
 function queueFrame(){if(!raf)raf=requestAnimationFrame(now=>{raf=0;frame(now);});}
 function frame(now,xrFrame){
   if(renderError||xr?.active&&!xrFrame)return;
   if(stage===GREENHOUSE_END){showEnding();return;}
   if(!xr?.active)queueFrame();
   nowSeconds=now*.001;
   const elapsed=time?Math.max(0,(now-time)/1000):0;
   const dt=T.MathUtils.clamp(elapsed,0,.045);time=now;
   if(frameSamples&&elapsed>0&&!document.hidden)frameSamples[sampleCursor++%300]=elapsed*1000;
   let controls=null;
   if(xr?.active){
    const g=getGame();Object.assign(g.player,{x:player.x,z:player.z,elevation:floorY()});
    controls=xr.input(xrFrame,dt);
    if(controls?.interact&&!xrPaused){if(xr.reading)xr.closeJournal();else interact();}
   }else pollPad(dt,$('journal').open||defenseFailed||chapterHud?.isOpen||screenPaused);
   const freeze=!!($('journal').open||xrPaused||xr?.reading||chapterHud?.isOpen||screenPaused);
   if(freeze&&xr?.active){draw();return;}
   if(freeze||xr?.active||screenView!=='third'||defenseFailed||stage>=28)playerCover.show(false);
   if(screenPaused){chapterHud?.setVisible(false);document.body.classList.add('pw-m01-input-locked');draw();return;}
   const mobile=touchControls?.state;
   const orbit=touchControls?.step(dt)||0;
   if(mobile){
    if(!freeze&&!xr?.active&&!defenseFailed&&stage<28){
     const gain=aimIntent?.60:1;
     player.yaw-=(mobile.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD)*gain;
     player.pitch=T.MathUtils.clamp(player.pitch-mobile.lookDY*TOUCH_LOOK_PITCH*gain,-1.35,1.35);
    }
    mobile.lookDX=mobile.lookDY=0;
   }
   document.body.classList.toggle('pw-m01-input-locked',freeze||defenseFailed||stage>=28);
   if(chapterHud)chapterHud.root.hidden=!!(xr?.active||$('journal').open||screenPaused);
   for(const [n,p] of controlModels)if(n!==stage)p.g.visible=false;
   showFieldPanel(stage);
   if(!freeze&&!xr?.active&&!defenseFailed&&!pending&&!activeFight()&&(!gateField()||!!fieldControl())&&!fieldTask&&!firing&&!padFiring)prepareApproachingFight(now);
   if(gateField())void enterField();
   if(ordreField&&!isOrdreField())clearOrdreField();
   if(fieldBattle&&stage!==fieldBattleStage&&(fieldBattle.game.enemies.length||fieldBattle.game.bullets.length))fieldBattle.reset();
   if(stage>=SHUTTER_STAGE&&lift<5.48)setLift(Math.min(5.48,Math.max(0,now-liftStarted)*.0027));
   if(stage>=ANNEX_STAGE&&annexReady&&annexDoor<1&&Math.hypot(player.x-27.93,player.z+49.89)<4.4)openAnnex(Math.min(1,annexDoor+dt*1.6));
   if(stage>=WEST_STAGE&&annexReady&&westReady&&westDoor<1&&Math.hypot(player.x-28.14,player.z+63.63)<3.22)openWest(Math.min(1,westDoor+dt*1.9));
   if(stage>=VIADUCT_STAGE&&westReady&&bridgeReady&&bridgeLift<1&&Math.hypot(player.x-52.81,player.z+87.32)<5.0)openBridge(Math.min(1,bridgeLift+dt*1.28));
   if(stage>=A3_STAGE&&bridgeReady&&a3Ready&&a3Lift<1&&Math.hypot(player.x-85.73,player.z+92.35)<4.0)openA3(Math.min(1,a3Lift+dt*1.3));
   if(stage>=ARCHIVE_STAGE&&a3Ready&&archiveReady&&archiveGrille<1&&Math.hypot(player.x-118.55,player.z+86.1)<4.0)openArchiveGrille(Math.min(1,archiveGrille+dt*1.6));
   if(stage>=20&&archiveReady&&archiveDoor<1)openArchiveDoor(Math.min(1,archiveDoor+dt*1.75));
   if(greenhouseBossEnabled&&!cerberePreload&&greenhouseReady&&stage===GREENHOUSE_STAGE&&!clearedFields.has(CERBERE_STAGE)){cerberePreload=true;void getCerbereAsset().catch(()=>{});}
   if(greenhouseReady&&bossLocked()&&greenhouseGate>0)setGreenhouseGate(Math.max(0,greenhouseGate-dt*1.85));
   else if(greenhouseGateShouldOpen({ready:greenhouseReady,locked:bossLocked(),stage,gate:greenhouseGate,cleared:clearedFields.has(CERBERE_STAGE),nearGate:Math.hypot(player.x-119.15,player.z+41.51)<3.1}))
     setGreenhouseGate(Math.min(1,greenhouseGate+dt*1.50));
   if(greenhouseReady&&stage>=26&&stage<28&&liftGate<1)setLiftGate(Math.min(1,liftGate+dt*1.24));
   if(greenhouseReady&&stage===28){
    const liftStatus=$('m01-lift-status');liftStatus.hidden=!!xr?.active;
    $('m01-lift-progress').value=ride;
    const liftDt=document.hidden?0:Math.min(elapsed,.75);
    if(liftGate>0)setLiftGate(Math.max(0,liftGate-liftDt*1.25));
    else {
     setRide(Math.min(1,ride+liftDt/4.8));
     if(ride===1){stage=GREENHOUSE_END;save();ui();showEnding();return;}
    }
   }
   if(stage>=21&&stage<=23&&!archiveCombatTask&&!archiveLoadProblem)void loadArchiveDefense();
   if(archiveReady&&archiveDefense&&!defenseFailed){
    if(stage===22&&!archiveDefense.running&&!archiveDefense.resolved)if(archiveDefense.start())restoreKit(archiveDefense.game,carried);
    if(stage===23&&!archiveComplete&&!archiveDefense.resolved)if(archiveDefense.resumeExit())restoreKit(archiveDefense.game,carried);
    if(stage===23&&!archiveComplete&&archiveDefense.resolved&&!archiveDefense.game.enemies.length){archiveComplete=true;carried=exposedKit(archiveDefense.game);save();}
   }
   const arc=stage===22?archiveDefense?.hold:null;
   if(arc){copyTime=arc.remaining;if(now>nextCopySave){nextCopySave=now+3800;save();}}
   missionCountdown(countdown,arc?{key:'veille-4',title:'RESTAURATION VEILLE-4',remaining:arc.remaining}:null,{now:now/1000,complete:()=>stage>ARCHIVE_COPY_STAGE});
   rigMoving=false;
   if(!freeze&&!defenseFailed){
     if(controls?.jumpPressed)tryJump(true);
     if(!armorFlight.mantle&&(player.jumpY>0||rising)){
      armorFlight.verticalSpeed=rising;
      const jumpHeld=controls?.jump??(keys.has('Space')||keys.has('KeyJ')||padButtons.has(M01_GAMEPAD.jump)||mobile?.jump===true);
      const hovering=updateJetpack(armorFlight,dt,jumpHeld);
      const ground=floorY(), before=ground+player.jumpY, requested=before+armorFlight.verticalSpeed*dt;
      const next=clipAscent(before,requested,{x:player.x,z:player.z,bodyHeight:player.crouched?1.24:1.8,radius:.26,probe:stationCeiling});
      if(next<requested)stopAtCeiling(armorFlight);
      player.jumpY=Math.max(0,next-ground);
      rising=armorFlight.verticalSpeed-(hovering&&armorFlight.jetpackActive?0:9.81*dt);
      if(!player.jumpY&&rising<0){rising=0;armorFlight.grounded=true;armorFlight.jetpackActive=false;armorFlight.jetpackArmed=false;armorFlight.nps03Pulse=0;}
     }
     const x=controls?.x??(held('KeyD','ArrowRight')-held('KeyA','KeyQ','ArrowLeft')+(mobile?.x||joystick.x)+padMoving.x),z=controls?.z??(held('KeyS','ArrowDown')-held('KeyW','KeyZ','ArrowUp')+(mobile?.z||joystick.z)+padMoving.z);
     rigSprint=!player.crouched&&!controls?.aim&&(controls?.sprint??!!(held('ShiftLeft','ShiftRight')||padBoost||mobile?.sprint));const speed=playerTravelSpeed({crouched:player.crouched,sprint:rigSprint,runBlend:padMoving.runBlend,xr:controls?{runBlend:controls.runBlend,sprintGrip:controls.sprintGrip,aim:controls.aim}:null})*(controls?1:travelScale({touch:!!(mobile?.x||mobile?.z||joystick.x||joystick.z),gamepad:!!(padMoving.x||padMoving.z)})),n=Math.max(1,Math.hypot(x,z));
     const yaw=controls?.moveYaw??player.yaw;
     const flags=space();
     let vaultMoved=false;
     if(stage<8&&(armorFlight.mantle||wantsPlayerMantle({...armorFlight,grounded:!player.jumpY&&!rising,crouched:player.crouched},
          {forward:-z,lateral:x,steady:armorFlight.mantleBlocked}))){
      const vState={...armorFlight,x:player.x,z:player.z,elevation:floorY()+player.jumpY,grounded:!player.jumpY&&!rising,
        crouched:player.crouched,worldBounds:{minX:-17.9,maxX:17.9,minZ:-45.1,maxZ:25.65}};
      const vGame={obstacles:stationVaultBoxes,playerCeiling:stationCeiling};
      if(!vState.mantle&&now>=(armorFlight.nextMantleCheck||0)){
       vState.mantle=findPlayerMantle(vGame,vState,x*Math.cos(yaw)+z*Math.sin(yaw),z*Math.cos(yaw)-x*Math.sin(yaw),
        {onlyVault:true,landingClear:(xx,zz,r)=>canOccupy(xx,zz,r,...flags),landingFloor:groundAt,standingRadius:.32});
       armorFlight.nextMantleCheck=now+120;
      }
      if(vState.mantle){
       vaultMoved=stepPlayerMantle(vGame,vState,dt);
       player.x=vState.x;player.z=vState.z;
       Object.assign(armorFlight,{mantle:vState.mantle,grounded:vState.grounded,jetpackActive:false,jetpackArmed:false});
       player.jumpY=Math.max(0,vState.elevation-floorY());rising=0;rigMoving=true;
      }
     }
     const coverMove=playerCover.step({...player,elevation:floorY(),grounded:player.jumpY<.01&&!rising},activeFight()?fightRuntime().game.obstacles:[],{
      dt,x,z,yaw,allow:screenView==='third'&&!!rig&&!xr?.active&&stage<28&&!vaultMoved,jump:player.jumpY>.01,aim:aimIntent||padAim||firing||padFiring||keys.has('ControlLeft')||keys.has('ControlRight'),radius:.29,
      clear:(px,pz,r)=>canOccupy(px,pz,r,...flags)});
     if(coverMove?.newYaw!=null)player.yaw=coverMove.newYaw;
     if(coverMove)rigSprint=false;player.crouched=autoCoverCrouch(player,coverMove,{crouched:player.crouched});
     if(!vaultMoved&&stage<28&&(x||z||coverMove)){
      const oldX=player.x,oldZ=player.z;
      walkInStation(coverMove?coverMove.vx*dt:(x*Math.cos(yaw)+z*Math.sin(yaw))*speed*dt/n,
        coverMove?coverMove.vz*dt:(z*Math.cos(yaw)-x*Math.sin(yaw))*speed*dt/n,flags);
      rigMoving=coverMove?coverMove.moving:player.x!==oldX||player.z!==oldZ;
     }
     armorFlight.mantleBlocked=stage<8&&!vaultMoved&&!rigMoving&&!player.jumpY&&!rising&&z<-.29
       ?(armorFlight.mantleBlocked||0)+dt:0;
     if(stage<27&&!vaultMoved){
      const clear=escapeClear(flags);
      const old=escape.tick(dt,{player,stage,clear,grounded:player.jumpY<.01&&!rising,requested:Math.hypot(x,z)>.30,moved:rigMoving});
      const fixed=!old&&player.jumpY<.01&&!rising&&!clear(player.x,player.z,.29)?recoverStationPosition(player.x,player.z,...flags):null;
      relocateStation(old||(fixed&&clear(fixed.x,fixed.z,.29)?fixed:null));
     }
     let next=gateField()?stage:advanceStation(stage,player);
     if(next!==stage){stage=next;save();}
     ui();
   }
   const combat=activeFight(),aiming=aimIntent||keys.has('ControlLeft')||keys.has('ControlRight')||padAim;
   const g=combat?fightRuntime().game:idleGame();
   const canShoot=!freeze&&!defenseFailed&&stage<28;
   if(!canShoot)fireBuffer.reset();
   else if(fireEdge&&!xr?.active){fireBuffer.press(nowSeconds);if(g.weapon.semiAuto)g.triggerHeld=false;}
   rigFiring=canShoot&&(controls?.fire??fireBuffer.requested(firing||padFiring,g.weapon,nowSeconds));
   fireEdge=false;
   applyCamera(dt);
   if(!freeze&&combat&&!xr?.active&&aiming&&g.suitStats?.level===6){
    const lockAim=screenView==='third'?aim():null;
    if(!lockAim)camera.getWorldDirection(lockForward);
    suitLock.update({game:g,camera,origin:lockAim?.origin??camera.position,direction:lockAim?.direction??lockForward,viewport:canvas});
   }else suitLock.clear();
   const shotsBefore=shotCount;
   function aim(){
    if(xr?.active)return xr.aim();
    camera.updateMatrixWorld();camera.getWorldDirection(shotDirection);
    if(screenView==='third'&&rig){
     const target=relayPending()?range.sightOnTag(camera.position,shotDirection,RELAY_CABLE_TAG,relayCables?.root):null;
     const ray=tpsShotRay(T,{camera,model:rig.model,hand:g.nextDualHand,obstacles:g.obstacles,enemies:g.enemies,
      fallback:shotOrigin.set(player.x,floorY()+player.jumpY+(player.crouched?.90:1.28),player.z),origin:shotOrigin,direction:shotDirection});
     if(target){
      target.sub(ray.origin);
      if(target.dot(ray.direction)>.02)ray.direction.copy(target).normalize();
     }
     return ray;
    }else shotOrigin.copy(camera.position).addScaledVector(shotDirection,.045);
    return {origin:shotOrigin,direction:shotDirection};
   }
   const nanoActive=!freeze&&!defenseFailed&&stage<28&&document.visibilityState==='visible';
   if(nanoActive){
    missionNano.bind(g);
    g.aimingPrecision=aiming;
    if(combat){
     if(hudIdle?.bullets.length)range.clear(hudIdle);
     g.player.crouched=player.crouched;
     const battle=fightRuntime(),guardBattle=isOrdreField();
     const targetedAim=()=>{const ray=aim();ray.direction=suitLock.resolveShot(g,ray.origin,ray.direction);return ray;};
     try{
      if(guardBattle){
       Object.assign(g.player,{x:player.x,z:player.z,yaw:player.yaw,elevation:floorY()+player.jumpY,grounded:!player.jumpY});
       ordreField.beforeStep(dt);
      }
      if(guardBattle&&!battle.running&&!g.enemies.length){
       // The optional guard does not set the field's completion condition.
       // Sustain projectiles and interaction while the player stays in this
       // sector, without restarting its authored robot wave.
       stepM01Trigger(g,rigFiring,dt,targetedAim);
       ArenaGame.prototype.step.call(g,dt,{yaw:player.yaw});
       if(g.state==='over'){defenseFailed=true;firing=false;ui();}
       else if(rigFiring||g.player.hp!==carried?.health){carried=exposedKit(g);saveQueue.queue();}
      }else battle.update(player,dt,rigFiring,targetedAim,Math.min(.20,elapsed));
      if(guardBattle)ordreField.afterStep();
     }finally{g.suit6CentralRay=false;g.suit6Guide=null;}
     shotFeedback(g.drainEvents(),g,aiming);
    }else{
     g.player.elevation=floorY()+player.jumpY;
     g.cooldown=Math.max(0,g.cooldown-dt);g.time+=dt;
     if(rigFiring||g.triggerHeld){
      const ray=aim();g.trigger(rigFiring,dt,ray.origin,ray.direction);
     }
     const events=g.drainEvents(),impacts=range.step(g,dt);
     shotFeedback([...events,...impacts],g,aiming);
     if(events.some(e=>e.type==='shot')){carried=appliedKit=exposedKit(g);saveQueue.queue();}
     if(relayPending())for(const hit of impacts)noteRelayHit(hit);
    }
    feedback.update(g,dt);
   }else if(!freeze){feedback.resetTrails();feedback.update(null,dt);if(hudIdle?.bullets.length)range.clear(hudIdle);}
   const nanoPlayer={x:player.x,z:player.z,elevation:floorY()+player.jumpY};
   if(nanoActive){
    if(!nanoRunRecorded&&missionNano.stats().drops){save();nanoRunRecorded=true;}
    const pickup=missionNano.update(g,nanoPlayer,dt,nanoReach);
    if(pickup)save();
   }
   nanoFX.update(stage<28?missionNano.visual(nanoPlayer,nanoActive):null,dt);
   const clearFlags=space();
   companion.update(freeze?0:dt,{game:g,camera:xr?.active?renderer.xr.getCamera(camera):camera,
    escort:ready&&!defenseFailed&&stage<28,tracked:!!xr?.active,followPlayer:{...nanoPlayer,yaw:player.yaw,crouched:player.crouched},
    placementClear:(x,z)=>canOccupy(x,z,.15,...clearFlags),reloadGun:screenView==='third'?rig?.model.gun:fps.gun});
   shieldFX.update(g,dt);
   if(!freeze&&relayCables?.root.parent?.visible)relayCables.update(dt);
   if(shotCount!==shotsBefore)fireBuffer.consume();
   showGuide(now,ready&&!freeze&&!defenseFailed&&!xr?.active);
   if(!freeze){hitFeedback.update(dt);tickMissionHud(dt,shotsBefore!==shotCount);}else hitFeedback.reset();
   if(xr?.active){xr.update(dt);xr.renderScope();}
   if(profile.artQuality!=='low'||now>=weatherAt){
    weatherAt=now+1000/30;
    if(rescueWeather?.group.visible)rescueWeather.step(player.x,player.z,nowSeconds);
    if(westWeather?.group.visible)westWeather.step(player.x,player.z,nowSeconds,player.x>110&&player.z>-65.34);
   }
   draw();
 }
 if(query.has('debug'))window.__M01_BIS_TEST={
  pacing:()=>{const v=[...frameSamples].sort((a,b)=>a-b),p=q=>v[Math.floor(q*Math.max(0,v.length-1))]??0;return {samples:v.length,medianMs:p(.5),p95Ms:p(.95),longFrames:v.filter(x=>x>50).length,triangles:renderer.info.render.triangles||0,drawCalls:renderer.info.render.calls||0};},
  inputStatus:()=>({yaw:player.yaw,pitch:player.pitch,shots:shotCount,impacts:impactCount,hits:hitCount,lastSurface,trails:feedback.stats().laser.trails,sound:gestureAudio?.state}),
  repairedSlabSeams:()=>repairedSlabSeams,
  guardLink:()=>({...guardLink?.stats,visible:guardLink?.root.visible??false}),
  technicalBay:()=>technical69?.stats(),
  generatorBay:()=>generator70?.stats(),
  stockBay:()=>stock71?.stats(),
  rescueArch:()=>arch74?.stats(),
  annexPortal:()=>portal75?.stats(),
  annexReception:()=>({decor:reception78?.stats(),monitors:annexCare?.stats()}),
  annexEntry:()=>({surface:entry76?.stats(),removedRadio:removedRadio77,metal:rescueMetal76}),
  servicePassage:()=>({...service73?.stats(),streetVisible:rescueModel?.visible===true}),
  shutterDetail:()=>({detail:shutter72?.stats(),shutterPacking,clear:clearShutter(),slats:shutter.count}),
  routeWarmup:()=>({...routeLoaded}),
  approachWarmup:()=>({stage:approachStage,...approachWork,blueprints:transitionCombat?.m01BattleBlueprintStats()}),
  districtVesper:()=>districtVesper?.stats(),
  cargoStatus:()=>liftDetails&&({height:liftDetails.cabin.position.y,signal:liftDetails.landing.userData.signal,deck:liftDeck[0]?.[0].position.y-liftDeck[0]?.[1]}),
  combatView:()=>({visible:fps.gun.visible,index:fps.gun.userData.index,aim:fps.aimBlend,jump:player.jumpY,suit:getGame().suitStats?.level??1,rigSuit,gloveSuit:fps.suitLevel,forearms:fps.outfitArms?.snapshot(),shieldCapacity:getGame().shieldCapacity,shieldUp:getGame().player.shieldDeployed,jetpack:armorFlight.jetpackActive===true,paused:screenPaused,ammo:getGame().ammo[getGame().weaponIndex]}),
  boss:()=>{const e=bossEnemy();return e&&{hp:e.hp,maxHp:e.maxHp,motion:e.bossMotion,x:e.x,z:e.z,asset:!!scene.getObjectByName('CERBÈRE-Ω · V16')};},
  snapshot:()=>({companions:companion.snapshot(),ready,backend,stage,hero,nanoLoot:missionNano.stats(),view:screenView,rig:!!rig,bodyVisible:!!rig?.model.root.visible,eyeX:camera.position.x,eyeZ:camera.position.z,xrActive:!!xr?.active,groupeComplete,defenseFailed,stationSafe:isM01StationSafe(player),archiveDefenseReady:!!archiveDefense,archiveComplete,clearedFields:[...clearedFields],armedFields:[...armedFields],fieldBattleStage,fieldBroken,hold:fightRuntime()?.hold,enemies:fightRuntime()?.game.enemies.length,lift,x:player.x,z:player.z,rescueReady,annexReady,annexDoor,annexFailed,westReady,westDoor,westFailed,bridgeReady,bridgeLift,bridgeFailed,a3Ready,a3Lift,a3Failed,archiveReady,archiveGrille,archiveDoor,archiveFailed,copyTime,greenhouseReady,greenhouseGate,greenhouseFailed,liftGate,ride,eyeY:camera.position.y,drawCalls:renderer.info.render.calls||0,licensedVehicles:Object.keys(licensedProps),triangles:renderer.info.render.triangles||0,objects:model.children.length,materials:surfaced.stats()}),
  move(x,z){if(stage>=28)return [player.x,player.z];walkInStation(x,z,space());const next=gateField()?stage:advanceStation(stage,player);if(next!==stage){stage=next;save();}ui();return [player.x,player.z];},
  interact, stationSafety:()=>({safe:isM01StationSafe(player),active:activeFight()}), defense:()=>fightRuntime(), ordre:()=>ordreField?.stats(), capture(eye,target,{edges=true,viewmodel=true}={}){
   if(!renderer.isWebGLRenderer)throw Error('capture WebGL');
   sectorLighting(eye[2],eye[0],target[2]>eye[2],target[0]<eye[0]);if(rescueWeather?.group.visible)rescueWeather.step(eye[0],eye[2],9.2);if(westWeather?.group.visible)westWeather.step(eye[0],eye[2],9.2,eye[0]>110&&eye[2]>-65.34);camera.position.set(...eye);camera.lookAt(...target);const groups=[];if(!edges)scene.traverse(o=>{if(o.name.startsWith('Limites construites /')&&o.visible){o.visible=false;groups.push(o);}});
   const gunVisible=fps.gun.visible;if(!viewmodel)fps.gun.visible=false;
   try{if(greenhouseModel?.visible)greenhouseSun?.update(camera);renderer.render(scene,camera);return canvas.toDataURL('image/png');}finally{fps.gun.visible=gunVisible;for(const o of groups)o.visible=true;}
  }
 };
 queueFrame();
}
function fail(error){
 if(renderError)return;
 renderError=error;
 const startup=!ready&&!$('m01-route-loading').hidden;
 if(startup){
  $('m01-load-title').textContent='Le niveau n’a pas pu être préparé.';
  $('m01-load-detail').textContent=error instanceof IncompleteM01RouteError?'Zones indisponibles : '+error.missing.join(', ')+'.':'Le chargement s’est interrompu avant le départ.';
  $('m01-load-retry').hidden=false;
  if(!(error instanceof IncompleteM01RouteError)&&query.get('renderer')!=='webgl'){
   const safe=new URL(location.href);safe.searchParams.set('renderer','webgl');
   const a=$('m01-load-compat');a.href=safe.href;a.hidden=false;
  }
 }
 ready=false;$('objective').textContent='La station n’a pas pu être chargée.';
 $('status').textContent='Recharge la page ou essaie le mode compatible.';
 if(query.get('renderer')!=='webgl'){
   query.set('renderer','webgl');const a=document.createElement('a');a.href=location.pathname+'?'+query;a.textContent=' MODE WEBGL';$('status').style.pointerEvents='auto';$('status').append(a);
 }
 console.error('M01 bis / chargement',error);
}
boot().catch(fail);
