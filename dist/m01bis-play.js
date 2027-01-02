import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {createCampaignVoicePlayer} from './campaign-voice.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(1);
import {createMissionFootfallAudio} from './mission-footfall-audio.js';
import {m01FootfallMaterial,m01AcousticRoom} from './rebuilt-footfall-materials.js';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {visualStance} from './posture-visual.js';
import {menuPadBlocksGameplay} from './menu-pad-navigation.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {padLook} from './sensitivity-options.js';
import {frameDelta,simulationSlices} from './frame-timing.js';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {nextM01Transition} from './m01-transition-work.js';
import {stepM01Trigger} from './m01-frame-work.js';
import {findPlayerMantle,stepPlayerMantle,wantsPlayerMantle} from './player-mantle.js?v=nox-3-escalade-1';
import {STATION_ROOM_ITEMS} from './m01bis-station-rooms-plan.js?v=remise-v67';
import {clipAscent,createSceneCeilingProbe,stopAtCeiling} from './player-ceiling.js?v=1';
import {isM01StationSafe} from './m01bis-station-safety.js?v=1';
import {addMissionRestartActions,navigateMissionRestart,finishMissionRestart} from './mission-restart.js?v=1';
import {m01PauseCheckpoint,m01CheckpointFlags} from './m01bis-pause-checkpoint.js?v=1';
import {connectorState,connectorTask,advanceConnector,makeConnectorVisual} from './pweis-connector.js?v=1';
import {createM01Decor,m01ZoneAt} from './m01-decor.js?v=optique-1';
import {compactMissionArt} from './mission-quality.js';
import {createM01Defenses} from './m01-defenses.js';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies} from './campaign-arrivals.js';
import {createStationEscape} from './m01bis-unstuck.js?v=1';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {tpsShotRay,tpsAimFrame} from './third-person-aim.js?v=1';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {mountCampaignGuards} from './campaign-human-guards-nano.js?v=nano-v2-2';
import {M01_ORDRE_STAGE,M01_ORDRE_STATIONS} from './m01-ordre-post.js?v=1';
import {createHeldCross,createPadCommandEdges,DesktopGamepadInput,desktopActionPressed} from './desktop-input.js';
import {createPadReleaseGate} from './gamepad-neutral.js';
import {routeControllerEdges} from './controller-journal.js';
import {xrTravelSpeed} from './xr-stick-motion.js';
import {createPauseGraphics} from './pause-graphics.js?v=1';
import {mountMissionPause} from './mission-pause.js';
import {readMissionQuality} from './mission-quality.js';
import {m01LoadDeadline,fetchM01Model,preloadM01Route,IncompleteM01RouteError} from './m01bis-preload.js?v=desserte-v73';
import {bindGuideWorld} from './guide-point.js';
import {makeM01Guide,guidanceGoal} from './m01bis-guide.js?v=portes-v77';
import {indexStationGeometry} from './m01bis-index-static.js';
import {createProjectedShieldFX} from './projected-shield-fx.js';
import {createShadowControl} from './shadow-options.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {createSoftShadowCoverage} from './soft-shadow-coverage.js';
import {tryJump as armorJump,updateJetpack,playerTravelSpeed,travelScale,autoCoverCrouch} from './locomotion.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {createLocalHeroMotion} from './campaign-hero-motion.js';
import {markHeroShown} from './armor-combat.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {createM01SaveQueue} from './m01bis-save.js?v=revision-1';
import {createFireBuffer} from './fire-input.js';
import {createHitFeedback} from './hit-feedback.js';
import {mountRebuiltViewmodel} from './rebuilt-fps-viewmodel.js?v=n1-tenue-1';
import {createPinkWarsTouch} from './level2-input.js?v=feel-1-visee-1';
import {createStationRange} from './m01bis-relay-range.js?v=relais-impact-2-recup-1';
import {attachRelayCables,normalizeRelayCuts,RELAY_CABLES,RELAY_CABLE_TAG} from './m01bis-relay-cables.js?v=cordons-sparks-v2';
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
import {gamepadTravelMotion,gamepadRunning} from './gamepad-travel.js';
import {m01StickMotion,createM01PadSprint,M01_GAMEPAD} from './m01-gamepad.js';
import {readM01Checkpoint,readM01ExtensionCheckpoint} from './checkpoint-index.js';
import {migrateM01ToRebuilt,chapterOneNext,planM01Entry} from './m01bis-integration.js?v=creuset-1';
import {createMissionCountdown,missionCountdown} from './mission-countdown.js';
import {CC0_VEHICLES,mountLicensedVehicle} from './m01bis-rescue-vehicles.js?v=fptl-rlh-v66';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {vesperGraphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {createGraphicsRecovery} from './graphics-recovery.js';
import {createLightBudget} from './light-budget.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {greenhouseWalkable,greenhouseGateShouldOpen,START,OPENING,FIELD_SECTORS,SHUTTER_STAGE,ANNEX_STAGE,ANNEX_LOG,WEST_STAGE,VIADUCT_STAGE,VIADUCT_WRECK,A3_STAGE,terraceHeight,ARCHIVE_STAGE,ARCHIVE_COPY_STAGE,ARCHIVE_COPY_DURATION,archiveGround,archiveSeconds,GREENHOUSE_STAGE,GREENHOUSE_END,greenhouseLiftY,canOccupy,recoverStationPosition,moveStation,stepStation} from './m01bis-world.js?v=continuite-1-guide-collisions-1-fptl-v66-remise-v67-portes-v77-boss-1';
import {CERBERE_STAGE,CERBERE_CHECKPOINT,CERBERE_GATE_FACE,CERBERE_ASSET,cerbereBegins} from './m01bis-cerbere-config.js';
import {logFor,linesFor,ENDING} from './m01-extension-story.js';

const $=id=>document.getElementById(id);
const writeText=(el,value)=>{if(el.textContent!==value)el.textContent=value;};
const fireBuffer=createFireBuffer(.20),missionNano=createM01NanoLoot();
let missionNanoDrop=null;
const query=new URLSearchParams(location.search);
const official=query.get('official')==='1';
// Cerbère est le gardien de l'arène du Creuset, à la fin du niveau : la serre n'a jamais de boss,
// quelle que soit l'entrée utilisée pour lancer le chapitre.
const greenhouseBossEnabled=false;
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
const RELAY_FIELD=15;
let relayCables=null,relayCuts=[];
// Le relais est gardé dès l'approche ; ses cordons se coupent avant, pendant ou après le combat. Il faut les deux pour passer.
const relayPending=()=>stage===RELAY_FIELD&&!armedFields.has(RELAY_FIELD);
const relayPowered=()=>stage<=RELAY_FIELD&&!armedFields.has(RELAY_FIELD);
function noteRelayHit(hit){
 if(!relayPending()||hit?.hostile||hit?.companion||!relayCables?.sever(hit))return false;
 const {stationChannel,x,y,z}=hit;
 relayCuts.push({stationTag:RELAY_CABLE_TAG,stationChannel,x,y,z});
 const complete=relayCuts.length===RELAY_CABLES.length;
 if(complete){
  armedFields.add(RELAY_FIELD);decor?.alimenter(false);
 }
 save();ui();return true;
}

const reliees=new WeakSet();
function lierRelais(g){
 if(reliees.has(g))return;reliees.add(g);
 const avant=g.campaignPropTarget,impact=g.onCampaignPropImpact;
 g.campaignPropTarget=(a,b,max,bullet)=>{
  const prior=avant?.call(g,a,b,max,bullet)??null;
  return !relayPending()||!relayCables||bullet?.hostile||bullet?.partner||bullet?.companion?prior:relayCables.toucher(a,b,prior?.t??max)??prior;
 };
 g.onCampaignPropImpact=(target,hit)=>target?.cordon===undefined?impact?.call(g,target,hit):noteRelayHit({stationTag:RELAY_CABLE_TAG,stationChannel:target.cordon,...hit.at});
}
let readyAt=0;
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
// La zone suivante est déjà occupée pendant l'approche : ses machines et ses gardes y patrouillent avant l'arrivée du joueur.
const zoneOccupee=()=>{
 if(FIELD_SECTORS[stage]&&!clearedFields.has(stage))return stage;
 const n=stage+1;return FIELD_SECTORS[n]&&n!==CERBERE_STAGE&&!clearedFields.has(n)?n:null;
};
const enApproche=()=>!!fieldBattle&&fieldBattleStage===stage+1&&!clearedFields.has(fieldBattleStage);
const zoneFermee=n=>!ready||performance.now()-readyAt<1500||({8:player.x<12,10:annexDoor<.3,12:westDoor<.3,15:bridgeLift<.3,18:archiveGrille<.3,20:archiveDoor<.3,25:greenhouseGate<.3})[n]===true;
const isOrdreField=()=>!!ordreField&&fieldBattleStage===M01_ORDRE_STAGE&&(stage===M01_ORDRE_STAGE||enApproche());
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
 const n=zoneOccupee();
 if(n===null||fieldTask||fieldBroken||fieldBattleStage===n||n===stage&&isM01StationSafe(player))return;
 if(n===CERBERE_STAGE&&(!greenhouseBossEnabled||!greenhouseReady||!cerbereBegins(player)||!getCerbereAsset))return;
 if(fieldBattle){clearOrdreField();fieldBattle.reset();fieldBattle=null;}
 fieldBattleStage=n;
 fieldTask=Promise.all([import('./m01bis-defense-play.js?v=renforts-fluides-1-calcul-visee-1-seuils-prepares-1'),n===CERBERE_STAGE?getCerbereAsset():null]).then(([m,bossAsset])=>{
  if(stage!==n&&stage!==n-1||n===CERBERE_STAGE&&!cerbereBegins(player)){fieldBattleStage=null;return;}
  const options={T,hero,scene,official,bossAsset,prewarm:!query.has('debug')||query.get('prewarm')!=='0',feedback,onNanoDrop:missionNanoDrop,stationFlags:()=>space(),done(){clearedFields.add(n);carried=exposedKit(fieldBattle.game);save();ui();},failed(){defenseFailed=true;firing=false;ui();}};
  fieldBattle=n===CERBERE_STAGE?m.createCerbereEncounter(options):m.createFieldEncounter(n,options);
  fieldBattle.start({cache:zoneFermee(n),joueur:player});restoreKit(fieldBattle.game,carried);
  if(official&&n===M01_ORDRE_STAGE){
   ordreField=mountCampaignGuards(T,scene,fieldBattle.game,{level:1,characterId:hero,stage:()=>isOrdreField()?M01_ORDRE_STAGE:stage,stations:M01_ORDRE_STATIONS,low:ordreLow,wrapStep:false,
    canAct:()=>isOrdreField()&&!defenseFailed&&!screenPaused&&!xrPaused&&!xr?.reading&&!$('journal').open&&!chapterHud?.isOpen,
    notice:ordreFieldNotice});
  }
 }).catch(error=>{fieldBroken=true;console.error('Patrouille indisponible',error);$('status').textContent='Patrouille indisponible. Recharge la page.';}).finally(()=>{fieldTask=null;});
}
let gestureAudio=null,feedback=null;
const dialogueVoice=createCampaignVoicePlayer({getContext:()=>gestureAudio,enabled:()=>gameSound&&!document.hidden});
window.addEventListener('pagehide',()=>dialogueVoice.dispose());
$('journal').addEventListener('close',()=>dialogueVoice.stop());
const footfalls=createMissionFootfallAudio({surfaces:['tarmac','concrete','stone','metal']});
const footfallSurface=p=>m01FootfallMaterial(m01ZoneAt(p.x,p.z),p),footfallRoom=p=>m01AcousticRoom(m01ZoneAt(p.x,p.z),p);
let gameSound=true;try{gameSound=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
function unlockAudio(){
 if(!gameSound)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!gestureAudio&&Context)gestureAudio=new Context();
  if(gestureAudio?.state==='suspended')void gestureAudio.resume().catch(()=>{});
 }catch{}
 wakeChapterAudio(gestureAudio);footfalls.unlock(gestureAudio);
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
const gateField=()=>!!FIELD_SECTORS[stage]&&(stage!==CERBERE_STAGE||greenhouseBossEnabled)&&(!clearedFields.has(stage)||relayPending());
const m01Cross=createHeldCross(),padCommands=createPadCommandEdges(),padSelector=new DesktopGamepadInput(),padRelease=createPadReleaseGate();let padFireBlocked=true;
function stopPadMotion(){padButtons.clear();padMoving={x:0,z:0,runBlend:0};padFiring=padBoost=padAim=false;padSprint.reset();m01Cross(false,0);padFireBlocked=true;}
function resetPad(){stopPadMotion();padSelector.reset();padCommands.reset();padRelease.reset();}
window.addEventListener('blur',resetPad);window.addEventListener('pagehide',resetPad);
document.addEventListener('visibilitychange',()=>{if(document.hidden)resetPad();});
function pollPad(dt,blocked){
 let devices=[];try{devices=Array.from(navigator.getGamepads?.()||[]);}catch{}
 const focused=!document.hidden&&(!document.hasFocus||document.hasFocus()),pad=padSelector.select(devices,{focused});
 if(!pad){stopPadMotion();padCommands.reset();return;}
 const {edges}=padCommands.read(pad,dt,{armed:true,menu:!!document.querySelector('dialog[open]')});
 const consumed=menuPadBlocksGameplay(pad)||routeControllerEdges(edges);
 if(!consumed&&edges.has('pause')){togglePause();blocked=true;}
 const action=!consumed&&edges.has('interact'),sprint=edges.has('sprint'),reload=edges.has('reload'),crouch=edges.has('crouch');
 if(consumed||blocked)padRelease.requireRelease();
 // The old first chapter can still close its own journal with R1 if the
 // shared menu is unavailable. It never uses that same press in the world.
 if(action&&$('journal').open){const close=$('journal').querySelector('button');close?.click();padRelease.requireRelease();blocked=true;}
 if(consumed||blocked||padRelease.blocks(pad)){padCommands.suppressSquare();stopPadMotion();return;}
 const jumpHeld=desktopActionPressed(pad,'jump');
 padButtons.clear();if(jumpHeld)padButtons.add(M01_GAMEPAD.jump);
 const jump=edges.has('jump')||m01Cross(jumpHeld,dt);
 if(edges.has('charge'))hudCommand('charge');if(edges.has('melee'))hudCommand('melee');
 padMoving=gamepadTravelMotion(pad.axes[0]||0,pad.axes[1]||0);
 padBoost=padSprint.update(padMoving,sprint,false);
 if((pad.buttons[7]?.value||0)<=.45)padFireBlocked=false;padFiring=!padFireBlocked&&(pad.buttons[7]?.value||0)>.45;padAim=(pad.buttons[6]?.value||0)>.40;
 if(action)interact();
 const look=m01StickMotion(pad.axes[2]||0,pad.axes[3]||0);
 const k=padLook();player.yaw-=look.x*2.7*k*dt;player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-look.z*2.15*k*dt));
 if(edges.has('next'))hudCommand('next');else if(reload)hudCommand('reload');if(jump)tryJump();if(crouch)hudCommand('crouch');
}

let stage=0,pending=false,backend=null,ready=false,renderError=null,rescueReady=false,annexReady=false,annexDoor=0,annexFailed=false,westReady=false,westDoor=0,westFailed=false,bridgeReady=false,bridgeLift=0,bridgeFailed=false,a3Ready=false,a3Lift=0,a3Failed=false,archiveReady=false,archiveGrille=0,archiveDoor=0,archiveFailed=false;
let greenhouseReady=false,greenhouseFailed=false,preserveUnavailableSave=false,greenhouseGate=0,liftGate=0,ride=0;
let copyTime=ARCHIVE_COPY_DURATION,nextCopySave=0;
let archiveDefense=null,archiveCombatTask=null,archiveLoadProblem=false,archiveComplete=false;
let defenseFailed=false,groupeComplete=false,firing=false;
let pweisState=0,pweisVisual=null;
const shotOrigin=new T.Vector3(),shotDirection=new T.Vector3(),lockForward=new T.Vector3();
const suitLock=createSuit6TargetLock(T,{traceEnemyHit});
window.addEventListener('blur',()=>suitLock.clear());
function loadArchiveDefense(){
 return archiveCombatTask??=import('./m01bis-defense-play.js?v=renforts-fluides-1-calcul-visee-1-seuils-prepares-1').then(m=>{
  archiveDefense=m.createArchivesDefense({T,hero,scene,official,prewarm:!query.has('debug')||query.get('prewarm')!=='0',feedback,onNanoDrop:missionNanoDrop,stationFlags:()=>space(),done(){copyTime=0;stage=23;carried=exposedKit(archiveDefense.game);save();ui();},failed(){defenseFailed=true;firing=false;ui();}});
  return archiveDefense;
 }).catch(error=>{archiveCombatTask=null;archiveLoadProblem=true;console.error('Défense des Archives indisponible',error);$('status').textContent='Défense des Archives indisponible. Recharge la page.';return null;});
}
const fightRuntime=()=>fieldBattleStage===stage||enApproche()?fieldBattle:stage>=ARCHIVE_COPY_STAGE&&stage<=23?archiveDefense:null;
const activeFight=()=>{const battle=fightRuntime();return !isM01StationSafe(player)&&!defenseFailed&&!!battle&&(isOrdreField()||(battle.running||battle.game.enemies.length>0)&&((stage===22||stage===23)||gateField()||enApproche()));};
// The same engine inventory backs the HUD between fights; the 3P/VR rig is not needed to read it.
function idleGame(){
 if(!hudIdle){hudIdle=new ArenaGame([],Math.random,null,hero);hudIdle.configureWeaponAccess({mode:'campaign',level:1});
  hudIdle.groundHeight=()=>floorY();hudIdle.enableArmorShield();hudIdle.enableProjectedShields();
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
 const g=liveHudGame();
 if(kind==='reload')g.reload();
 else if(kind==='next')g.cycleWeapon();
 else if(kind==='crouch'){
  // Preserve the explicitly selected stance if low cover temporarily changes it.
  if(playerCover.active&&typeof player.coverEntryCrouch==='boolean')player.coverEntryCrouch=!player.coverEntryCrouch;
  else player.crouched=!player.crouched;
  g.player.crouched=player.crouched;
 }
 else if(kind==='melee')g.melee();
 else if(kind==='charge'){
   const q=new T.Vector3(-Math.sin(player.yaw)*Math.cos(player.pitch),Math.sin(player.pitch),-Math.cos(player.yaw)*Math.cos(player.pitch));
   const origin=new T.Vector3(player.x,(g.player.elevation||0)+(player.crouched?1.18:1.55),player.z).addScaledVector(q,.22);
   g.throwCharge(origin,q);
 }
}
function tickMissionHud(dt,immediate=false){
 if(!chapterHud)return;
 const g=liveHudGame();
 if(g===hudIdle){
  // Le temps avance dans la boucle de jeu seulement : compté deux fois, coups et cadences passaient en accéléré hors combat.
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
      pweisState=connectorState(stage,s.pweisState);groupeComplete=stage>=5||Boolean(s.groupeComplete);archiveComplete=stage>=24||Boolean(s.archiveComplete);copyTime=Number.isFinite(s.copyTime)?archiveSeconds(s.copyTime,0):ARCHIVE_COPY_DURATION;player.x=position.x;player.z=position.z;player.yaw=authored?.yaw??(Number.isFinite(s.yaw)?s.yaw:START.yaw);
      if(stage===CERBERE_STAGE&&!clearedFields.has(stage)&&!cerbereBegins(player))Object.assign(player,CERBERE_CHECKPOINT);
    }
  }catch{}
}
function writeCheckpoint(){if(preserveUnavailableSave||leavingForRestart)return;try{localStorage.setItem(key,JSON.stringify({stage,x:player.x,z:player.z,yaw:player.yaw,copyTime,groupeComplete,pweisState,archiveComplete,clearedFields:[...clearedFields],armedFields:[...armedFields],carried,relayCuts,nanoLoot:missionNano.save()}));}catch{}}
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
   defenseFailed=false;defenses?.reset(stage);if(enApproche())defenses?.reset(fieldBattleStage);
   if(stage===CERBERE_STAGE&&fieldBattleStage===stage){
    fieldBattle?.reset();fieldBattle=null;fieldBattleStage=null;
    if(carried)carried={...carried,health:100};
    Object.assign(player,CERBERE_CHECKPOINT);void enterField();save();ui();return true;
   }
   if(stage<ARCHIVE_COPY_STAGE||stage>23){
    clearOrdreField();fieldBattle?.reset();fieldBattle=null;fieldBattleStage=null;if(carried)carried={...carried,health:100};
    if(hudIdle){hudIdle.state='playing';hudIdle.player.hp=100;appliedKit=null;}
    const [x,z]=FIELD_SECTORS[stage]?.start??[],depart=x===undefined?m01PauseCheckpoint(stage,{x:player.x,z:player.z,yaw:player.yaw}):{x,z,yaw:0};
    if(depart)Object.assign(player,{x:depart.x,z:depart.z,yaw:depart.yaw,pitch:0});
    void enterField();save();ui();return true;
   }
   if(stage>=ARCHIVE_COPY_STAGE){
    archiveDefense.reset();if(carried)carried={...carried,health:100};archiveComplete=false;stage=21;copyTime=ARCHIVE_COPY_DURATION;
    Object.assign(player,{x:118.10,z:-46.8,yaw:Math.PI*.5,pitch:0});save();ui();return true;
   }
   return false;
  }

  if(gateField()||stage===23&&!archiveComplete)return false;
  if(stage===21&&!archiveDefense&&archiveLoadProblem){void loadArchiveDefense();return false;}
  if(stage===GREENHOUSE_END){showEnding();return true;}
  if(stage>=25&&!greenhouseReady)return false;
  const taskPweis=connectorTask(stage,pweisState,!!pweisVisual);
  if(taskPweis){const n=advanceConnector(stage,pweisState,player,true);if(n===null)return false;pweisState=n;save();ui();return true;}
  const next=advanceStation(stage,player,true);
  if(next===stage)return false;
  const task=OPENING[stage], spoken=task.dialogue?linesFor(task.dialogue,hero):[];
  if(spoken.length)dialogueVoice.playSequence(spoken);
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
  const farewell=linesFor('depart',hero);dialogueVoice.playSequence(farewell);
  for(const line of farewell){
   const p=document.createElement('p');p.textContent=line.speaker.name+' : '+line.text;lines.append(p);
  }
  $('m01-ending-title').textContent=ENDING.title;
  $('m01-ending-recap').textContent=ENDING.text[hero];
  const next=$('m01-ending-next');
  next.textContent='Entrer dans le Creuset des Cendres';
  next.href=chapterOneNext({hero,search:query});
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
let failureResultShown=false;
function ui(){
  const o=connectorTask(stage,pweisState,!!pweisVisual)||OPENING[stage];
  const boss=bossEnemy();
  const arena=greenhouseBossEnabled&&stage===CERBERE_STAGE&&!clearedFields.has(CERBERE_STAGE);
  {const h=!boss||defenseFailed;if($('boss-hud').hidden!==h)$('boss-hud').hidden=h;}
  if(boss){const hp=Math.ceil(Math.max(0,boss.hp));if($('boss-hp').value!==hp)$('boss-hp').value=hp;}
  writeText($('objective'),defenseFailed?'Hors de combat':relayPending()?`Sectionne les trois cordons roses du relais d’ORDRE (${relayCuts.length}/${RELAY_CABLES.length}).`:arena?(boss?'Neutralise Cerbère-Ω pour déverrouiller le monte-charge.':fieldBroken?'Cerbère indisponible. Recharge la page.':fieldTask?'Cerbère-Ω approche…':'Avance dans la grande serre.') :gateField()?FIELD_SECTORS[stage].label:stage===23&&!archiveComplete?'Sécurise les Archives avant de lire VEILLE-4.':o.label);
  const fight=activeFight(),battle=fightRuntime();
  $('combat').hidden=!fight;
  writeText($('combat'),fight?`INTÉGRITÉ ${Math.ceil(battle.game.player.hp)} · ${battle.game.ammo[battle.game.weaponIndex]}`:'');
  $('fire').hidden=!!touchControls?.root||!ready||defenseFailed||stage>=28;
  const action=$('action'),near=!!o.at&&Math.hypot(o.at[0]-player.x,o.at[1]-player.z)<o.radius;
  {const h=!defenseFailed&&(!near||stage===23&&!archiveComplete||gateField());if(action.hidden!==!!h)action.hidden=!!h;}
  writeText(action,defenseFailed?'Reprendre au checkpoint':o.button||'Interagir');
  if(chapterHud){
   chapterHud.setContext(ready&&!action.hidden&&!defenseFailed&&!$('journal').open?action.textContent:'');
   chapterHud.setObjective({label:'MISSION 01',detail:$('objective').textContent,guided:!!routeGuidance,guidance:routeGuidance});
   chapterHud.root.classList.toggle('pw-m01-in-fight',fight);
   chapterHud.root.hidden=!!(xr?.active||$('journal').open||screenPaused);
   document.body.classList.toggle('pw-m01-ko',defenseFailed);
   if(defenseFailed&&!xr?.active&&!failureResultShown){failureResultShown=true;showMissionResult({kind:'failure',mission:1,characterId:hero,title:'Hors de combat',description:'Reprends le dernier point de contrôle.',actions:[{label:'Reprendre au checkpoint',action:interact},{label:'Retour à l’accueil',href:'./index.html?screen=chapters'}]});}else if(!defenseFailed)failureResultShown=false;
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
 if(!ready||screenPaused||xr?.active&&fromXR!==true||defenseFailed||$('journal').open||chapterHud?.isOpen||stage>=27)return;
 if(playerCover.active){playerCover.exit();player.crouched=autoCoverCrouch(player,null,{crouched:player.crouched});}
 if(player.crouched)return;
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
const companion=createCampaignPlayerCompanion(T,scene,hero);scene.background=new T.Color(0x8f86a0);scene.fog=new T.FogExp2(0xa796ab,.0042);
const camera=new T.PerspectiveCamera(64,1,.065,130);
// L'éclairage du décor est calculé dans Blender. Cette lampe éclaire les personnages, les véhicules et les objets mobiles,
// et porte leurs ombres sur le sol : le soleil dehors, la lumière de la pièce dedans.
const sky=new T.DirectionalLight(0xffd2ae,2.2),skyDirection=new T.Vector3(45.6,31.7,30.4);sky.position.copy(skyDirection);scene.add(sky);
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
let decor=null,defenses=null,bridgeWreck=null;
const licensedProps={};
const engineLamp=new T.Mesh(new T.BoxGeometry(.091,.061,.03),
 new T.MeshStandardMaterial({color:0x71a883,emissive:0x72ffa3,emissiveIntensity:2.4}));
engineLamp.position.set(-4.54,1.61,-22.274);engineLamp.visible=false;scene.add(engineLamp);
const lampTint=new T.Color(),lampWay=new T.Vector3();let lampAt=0,lampZone=null;
// Le décor suit le joueur de zone en zone ; la lampe des personnages passe d'un éclairage à l'autre en douceur.
function sectorLighting(z,x){
 if(!decor)return;
 const zone=decor.suivre(x,z),now=performance.now(),step=lampZone?Math.min(1,(now-lampAt)/420):1;lampAt=now;lampZone=zone.id;
 const [sx,sy,sz,tint,power]=zone.sol,k=60/Math.hypot(sx,sy,sz);
 skyDirection.lerp(lampWay.set(sx*k,sy*k,sz*k),step);sky.color.lerp(lampTint.setHex(tint),step);sky.intensity+=(power-sky.intensity)*step;
 decor.descendre(greenhouseLiftY(ride));
 const sees=id=>decor.visible(id);
 if(licensedProps.yard)licensedProps.yard.visible=sees('cour');
 if(licensedProps.apron)licensedProps.apron.visible=sees('rue');
 for(const k of ['ambulance','wreck'])if(licensedProps[k])licensedProps[k].visible=sees('rue');
 if(bridgeWreck)bridgeWreck.visible=sees('viaduc');
 if(relayCables)relayCables.root.visible=sees('viaduc');
 engineLamp.visible=stage>=5&&sees('hangar');
 shutter.visible=sees('hangar');gateFoot.visible=shutter.visible&&lift<5.24;
}
function setLift(amount){lift=amount;shutter.position.y=lift;gateFoot.position.y=lift;shutter.count=Math.min(23,Math.max(0,Math.floor((maxLift-lift)/pitch)));}
const clearShutter=()=>lift>=2.20;
const space=()=>[clearShutter(),rescueReady,annexReady&&annexDoor>=.97,westReady&&westDoor>=.97,bridgeReady&&bridgeLift>=.86,a3Ready&&a3Lift>=.86,archiveReady&&archiveGrille>=.97,archiveReady&&archiveDoor>=.97,greenhouseWalkable({ready:greenhouseReady,gate:greenhouseGate,locked:bossLocked(),cleared:clearedFields.has(CERBERE_STAGE)}),greenhouseReady&&liftGate>=.97];
function loadingRoute(part,readyCount=0,max=8){
 const meter=$('m01-route-progress');
 meter.max=1;meter.value=Math.min(.80,.80*readyCount/max);
 $('m01-load-detail').textContent=part;
 $('m01-load-count').textContent=readyCount+' / '+max+' zones';
}
const recovery=createGraphicsRecovery({page:'m01'});
async function boot(){
 const restartingCompletedRun=restore();
 if(stage>=SHUTTER_STAGE)setLift(5.48);
 const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:query.get('renderer')};
 const xrModule=navigator.xr?await import('./mission-xr.js'):null;
 const immersive=!!xrModule&&await xrModule.immersiveRendererPreferred();
 const profile={...vesperGraphicsProfile(environment,readMissionQuality(query,undefined,/Win/i.test(navigator.platform)&&navigator.maxTouchPoints>1?'auto':'low'),{renderer:query.get('renderer'),immersive}),preferWebGL:true};
 ordreLow=profile.artQuality==='low'||profile.phone;
 const compact=compactMissionArt(profile,readMissionQuality(query))||ordreLow&&!profile.mac;
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('view'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 backend=rendererBackend(renderer);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;renderer.shadowMap.enabled=false;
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
 // Optional asset: if it cannot be loaded, the original start interaction remains accessible.
 await makeConnectorVisual(T,scene,loader).then(v=>{pweisVisual=v;}).catch(e=>console.warn('PWEIS indisponible :',e));
 let cerbereModelTask=null,cerberePreload=false;
 getCerbereAsset=()=>cerbereModelTask??=(loader.loadAsync(CERBERE_ASSET).catch(error=>{cerbereModelTask=null;throw error;}));
 const vehicleTasks={};
 function loadVehicle(key){
   return vehicleTasks[key]??=(mountLicensedVehicle(T,loader,CC0_VEHICLES[key]).then(prop=>{
    licensedProps[key]=prop;prop.visible=false;scene.add(prop);return prop;
   }).catch(error=>{console.error('Véhicule CC0 indisponible : '+key,error);return null;}));
 }
 const surfaceOptions={low:profile.artQuality==='low'};
 recovery.surveiller(canvas,{manual:true,sauver:save,echec:fail});
 decor=createM01Decor(T,scene,{compact,renderer,economie:recovery.economie});
 function openAnnex(amount){annexDoor=amount;decor.ouvrir('annexe',amount);}
 function openWest(amount){westDoor=amount;decor.ouvrir('ouest',amount);}
 function openBridge(amount){bridgeLift=amount;decor.ouvrir('viaduc',amount);}
 function openA3(amount){a3Lift=amount;decor.ouvrir('a3',amount);}
 function openArchiveGrille(amount){archiveGrille=amount;decor.ouvrir('grille',amount);}
 function openArchiveDoor(amount){archiveDoor=amount;decor.ouvrir('archives',amount);}
 const routeJobs=decor.travaux.map(z=>({label:z.nom,load:()=>decor.charger(z.id).catch(error=>console.error('Décor / '+z.nom,error)),isReady:()=>decor.pret(z.id)}));
 const limit=surfaceOptions.low?2:3;
 const maximum=routeJobs.length+1;
 loadingRoute('Préparation du parcours',1,maximum);
 const routeState=await preloadM01Route(routeJobs,{limit,onProgress:({ready,label})=>loadingRoute(label,1+ready,maximum)});
 await decor.finir();
 rescueReady=annexReady=westReady=bridgeReady=a3Ready=archiveReady=greenhouseReady=true;
 relayCables=attachRelayCables(T,scene,{low:surfaceOptions.low});
 for(const cut of relayCuts)relayCables.sever(cut,{spark:false});
 relayCables.power(relayPowered());decor.alimenter(relayPowered());
 loadingRoute('Finitions et véhicules',maximum,maximum);
 const decoration=['yard','apron','ambulance','wreck','viaduct'];
 // Keep decodes bounded on mobile. Failed decorative files stay omitted rather than popping in later.
 await Promise.all([preloadM01Route(decoration.map(key=>({
  label:key,isReady:()=>true,load:()=>key!=='viaduct'?loadVehicle(key):mountLicensedVehicle(T,loader,VIADUCT_WRECK).then(wreck=>{
   bridgeWreck=wreck;wreck.visible=false;scene.add(wreck);
  }).catch(error=>console.warn('Épave CC0 du viaduc',error))
 })),{limit})]);
 const routeLoaded={warmed:routeState.ready,total:routeJobs.length};
 loadingRoute('Préparation de la première image',maximum,maximum);$('m01-route-progress').value=.88;
 defenses=createM01Defenses(T,scene,{notice:ordreFieldNotice});
 // Hors combat, caméras et tourelles ne voient pas à travers les murs non plus.
 let veilleObstacles=null;
 void import('./m01bis-defense-play.js?v=renforts-fluides-1-calcul-visee-1-seuils-prepares-1').then(m=>{veilleObstacles=m.stationObstacles();}).catch(()=>{});
 const portails=createCampaignArrivalPresentation(T,scene,{renderer,low:profile.phone||profile.artQuality==='low',getContext:()=>gameSound&&!document.hidden?gestureAudio:null,getListener:()=>liveHudGame()?.player,getYaw:()=>player.yaw,enabled:()=>gameSound});
 let portailsDe=null;
 const arrivees={sync(g,clock){if(g!==portailsDe){portails.reset();portailsDe=g;}if(g)portails.sync(g,clock,true);}};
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
  greenhouseGate=t;decor.ouvrir('serre',t);
 }
 function setLiftGate(t){
  liftGate=t;decor.ouvrir('cage',t);
 }
 function setRide(t){
  ride=t;decor.descendre(greenhouseLiftY(t));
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
 const heroTravel=createLocalHeroMotion();let heroPrior=null;
 const escape=createStationEscape();
 const escapeClear=(flags)=>(x,z,r)=>canOccupy(x,z,r,...flags)&&!(bossLocked()&&z<CERBERE_GATE_FACE+r);
 function relocateStation(point){
  if(!point)return false;
  footfalls.reset();heroTravel.reset();heroPrior=null;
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
 bindGuideWorld(()=>({T,scene,camera,renderer,game:{player},accent:hero==='lylu'?'#80baff':'#ef91b4',playerElevation:()=>floorY()}));
 const navGuide=makeM01Guide((x,z,flags)=>canOccupy(x,z,.29,...flags));
 // Pendant un combat, la flèche mène à la machine ou au garde le plus proche, puis au relais s'il reste des cordons.
 let cible=null,cibleAt=-Infinity;
 function cibleCombat(now){
  if(now-cibleAt<1200)return cible;cibleAt=now;cible=null;
  const g=fightRuntime()?.game;let d=Infinity;
  if(g)for(const e of activeCampaignEnemies(g)){if(e.hp<=0||e.optionalRound)continue;const m=Math.hypot(e.x-player.x,e.z-player.z);if(m<d){d=m;cible={label:'Zone à dégager',x:e.x,z:e.z,r:2.6};}}
  if(!cible&&relayPending())cible={label:'Cordons du relais',x:70.6,z:-85.2,r:1.6};
  return cible;
 }
 function showGuide(now,active){
  const stopped=stage===23&&!archiveComplete||gateField();
  const taskPweis=connectorTask(stage,pweisState,!!pweisVisual);const goalPweis=taskPweis&&{x:taskPweis.at[0],z:taskPweis.at[1],r:taskPweis.radius,label:taskPweis.button};
  const hint=navGuide.update(now,player,active?(stopped?cibleCombat(now):goalPweis||guidanceGoal(stage)):null,space());
  routeGuidance=hint&&!hint.search?{title:hint.label,route:(hint.near?0:hint.metres)+' m',bearing:hint.angle??0,at:hint.at,chemin:hint.chemin}:null;
  chapterHud?.setObjective({label:'MISSION 01',detail:$('objective').textContent,guided:!!routeGuidance,guidance:routeGuidance});
 }
 const eye=stance=>floorY()+player.jumpY+1.68-.52*stance;
 // Téléphone : la tenue du héros en 512 px (640 px pour les bras tout près de l'œil) au lieu de 1024.
 const legere=profile.phone||profile.economy===true,heroTextures=legere?createRefugeHeroTextureLoader(T,512):undefined;
 const fps=mountRebuiltViewmodel(T,scene,camera,hero,{outfitPlates:true,loadHeroTexture:legere?createRefugeHeroTextureLoader(T,640):undefined});
 feedback=createRebuiltCombatFeedback(T,scene,camera,hero,{low:profile.artQuality==='low',getContext:()=>gameSound&&!document.hidden?gestureAudio:null,getListener:()=>liveHudGame()?.player,getYaw:()=>-player.yaw});
 const hitFeedback=createHitFeedback(T,camera,{shieldCue:true});
 const range=createStationRange(T,()=>[decor.root,shutter,gateFoot,relayCables?.root,bridgeWreck,...Object.values(licensedProps)],
  {ground:groundAt,walkable:(x,z)=>canOccupy(x,z,.12,...space())},defenses);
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
 let rig=null,rigTask=null,rigSuit=0,gloveFactory,traceSight,rigMoving=false,rigSprint=false,rigFiring=false,analogRigRun=false;
 const loadRig=()=>{
  if(rigTask)return rigTask;
  rigTask=Promise.all([import('./level2-player.js'),import('./hands.js'),import('./sight-line.js')]).then(async ([avatars,hands,sight])=>{
   rig=await avatars.installPinkWarsSoldier(T,scene,hero,{},{loadHeroTexture:heroTextures});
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
  sectorLighting(player.z,player.x);
  const g=getGame(),suit=g.suitStats?.level??1;
  if(rig&&rigSuit!==suit){rig.model.setLevel(suit);rigSuit=suit;}
  if(xr?.active){heroTravel.reset();resetShoulderBoom(camera);fps.update(g,{visible:false});if(rig)rig.model.root.visible=false;xr.syncPose();return;}
  const viewPlayer={...player,elevation:floorY()+player.jumpY},stance=visualStance(camera,viewPlayer,nowSeconds,{obstacles:g?.obstacles||[],standing:1.68,drop:.52});
  camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
  if(screenView==='third'&&rig){
   const flags=space(),pose=m01Shoulder(player,floorY()+player.jumpY-.50*stance,(x,z,r)=>canOccupy(x,z,r,...flags),end=>playerCover.cameraEnd(end),(safe,a)=>smoothShoulderBoom(camera,safe,nowSeconds,a));
   camera.position.set(pose.x,pose.y,pose.z);
   const m=rig.model;
   const reveal=pose.showHero&&(!m.root.visible||!m.root.userData.pwPosePresented);m.root.userData.pwPosePresented=pose.showHero;m.root.visible=pose.showHero;m.root.position.set(player.x,floorY()+player.jumpY,player.z);playerCover.place(m.root);m.root.rotation.y=playerCover.yaw(player.yaw);
   if(g&&m.weapon!==g.weaponIndex)m.setWeapon(g.weaponIndex);
   const travel=heroTravel.sample({x:player.x,z:player.z,elevation:floorY()+player.jumpY,crouched:player.crouched},{dt,sprint:rigSprint,active:pose.showHero,snap:reveal,previous:dt?heroPrior:undefined,suppressed:!!armorFlight.mantle||!!ride});
   if(pose.showHero&&(dt||reveal))m.animate(nowSeconds,travel.moving,player.pitch,0,Number(rigFiring),dt||.016,{...travel,presentationSnap:reveal||travel.presentationSnap,aim:aimIntent,...tpsAimFrame(T,{camera,enabled:true,aiming:aimIntent||padAim||rigFiring||keys.has('ControlLeft')||keys.has('ControlRight'),game:g}),...heroFlightFlags(armorFlight),melee:(markHeroShown(g?.player),g?.player?.meleeBlow||null),airborne:player.jumpY>.01,verticalSpeed:rising,crouched:player.crouched,firing:rigFiring});
  }else{heroTravel.reset();resetShoulderBoom(camera);camera.position.set(player.x,eye(stance),player.z);if(rig)rig.model.root.visible=false;}
  fps.update(g,{dt,aim:aimIntent||keys.has('ControlLeft')||keys.has('ControlRight')||padAim,moving:rigMoving,firing:rigFiring,visible:screenView==='fps'&&stage<28&&!defenseFailed,movement:{x:player.x,z:player.z,yaw:player.yaw,pitch:player.pitch,grounded:player.jumpY<.01&&!rising&&!armorFlight.jetpackActive,verticalSpeed:rising,crouched:player.crouched,sprint:rigSprint,camera:!armorFlight.mantle&&!ride}});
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
     const hold=(stage===22?archiveDefense:null)?.hold;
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
 const shadowWorld=createWorldShadows(T,{scene,renderer,light:sky,profile:{...profile,localOnly:profile.economy||profile.phone||profile.artQuality==='low',shadowMoveThreshold:1.6},direction:skyDirection});
 const shadowScene={player:null,enemies:[],obstacles:[],time:0,surfaceHeight:groundAt};
 function updateShadows(){
   const g=getGame();
   shadowScene.player={x:player.x,z:player.z,elevation:floorY()+player.jumpY,crouched:player.crouched};
   shadowScene.enemies=g.enemies;shadowScene.obstacles=g.obstacles;
   shadowScene.time=performance.now()*.001;
   shadowCoverage.update(shadowScene);
   shadowWorld.update(shadowScene.time,shadowScene.player,{maps:(!profile.phone&&!profile.headset&&!profile.economy&&profile.artQuality!=='low')||localShadowMapsAllowed(profile,query.get('quality')||'auto')});
 }
 const lampes=createLightBudget(T,scene,{ignorer:[decor.root]});
 function draw(){
   if(pending)return;
   updateShadows();lampes.tenir();
   updateCampaignOptics(T,renderer,scene,camera,{enabled:ready&&!screenPaused&&!xr?.active&&!$('journal')?.open,walls:getGame()?.obstacles?.length?getGame().obstacles:stationVaultBoxes,floor:floorY()});const r=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(r?.then){pending=true;r.catch(fail).finally(()=>{pending=false;});}
 }
 applyCamera();updateShadows();lampes.tenir();
 await decor.prechauffer({renderer,camera,etape:(i,n)=>{$('m01-route-progress').value=.88+.10*i/n;$('m01-load-detail').textContent='Préparation de l’image · '+i+' / '+n;}});
 applyCamera();if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
 recovery.ouvrir(decor.stats.zone);
 if(official){
  document.title='Pink Wars · 01 — Le Dernier Signal';
  const stamp=document.querySelector('header b');if(stamp)stamp.textContent='PINK WARS · CHAPITRE 01';

 }
 ready=true;readyAt=performance.now();
 // Store the new start only after the scene has loaded; no other chapter save is touched.
 if(restartingCompletedRun||['level','checkpoint'].includes(pauseRestart))save();
 finishMissionRestart();
 $('m01-route-progress').value=1;$('m01-route-loading').hidden=true;
 touchControls=createPinkWarsTouch(canvas,{swipeLook:true,onAimView:a=>a==='enter'?screenView==='third'&&!viewBusy&&!xr?.active&&(changeScreenView('fps'),true):screenView==='fps'&&!viewBusy&&!xr?.active&&(changeScreenView('third'),true),onAim:value=>{aimIntent=value;},onFire:value=>{firing=value;if(value)fireEdge=true;},onJump:tryJump,
   onInteract:interact,onReload:()=>hudCommand('reload'),onNext:()=>hudCommand('next'),onCrouch:()=>hudCommand('crouch'),
   onView:()=>changeScreenView(screenView==='fps'?'third':'fps'),onPause:togglePause});
 if(touchControls.root){document.body.classList.add('pw-m01-standard-touch');$('fire').hidden=true;}
 chapterHud=mountCombatHud({aimView:()=>({camera,view:screenView,live:ready&&!screenPaused&&!xr?.active&&!$('journal').open,active:activeFight()&&!xr?.active}),characterId:hero,onAction:hudCommand});
 chapterHud.root.classList.add('pw-m01-hud');chapterHud.root.querySelector('.pw-hud-context kbd').textContent='E';tickMissionHud(0);ui();$('status').textContent=greenhouseFailed?'Grande serre indisponible : recharge la page pour réessayer.':`${hero.toUpperCase()} · ${backend==='webgl'?'WebGL':'WebGPU'} · ${navigator.maxTouchPoints>0?'Joystick et regard tactile':'ZQSD / WASD · E pour interagir'}`;
 if(stage===GREENHOUSE_END)showEnding();else resumeScreenView();
 const held=(...codes)=>Number(codes.some(c=>keys.has(c)));
 let time=0,raf=0;
 const frameSamples=query.has('debug')?[]:null;let sampleCursor=0;
 function queueFrame(){if(!raf)raf=requestAnimationFrame(now=>{raf=0;frame(now);});}
 function frame(now,xrFrame){
   if(renderError||xr?.active&&!xrFrame)return;
   if(stage===GREENHOUSE_END){showEnding();return;}
   if(!xr?.active)queueFrame();
   heroPrior={x:player.x,z:player.z,y:floorY()+player.jumpY};
   nowSeconds=now*.001;recovery.battre(decor.stats.zone);pweisVisual?.update({stage,state:connectorState(stage,pweisState),player,now});
   const elapsed=time?Math.max(0,(now-time)/1000):0;
   /* Temps réel conservé quand l’affichage baisse (plafonné à 0,045 s, le héros avançait au ralenti). */const dt=frameDelta(elapsed,!!xr?.active);time=now;
   if(frameSamples&&elapsed>0&&!document.hidden)frameSamples[sampleCursor++%300]=elapsed*1000;
   let controls=null;
   if(xr?.active){
    const g=getGame();Object.assign(g.player,{x:player.x,z:player.z,elevation:floorY()});
    controls=xr.input(xrFrame,dt);
    if(controls?.interact&&!xrPaused){if(xr.reading)xr.closeJournal();else interact();}
   }else pollPad(dt,$('journal').open||defenseFailed||chapterHud?.isOpen||screenPaused);
   const freeze=!!($('journal').open||xrPaused||xr?.reading||chapterHud?.isOpen||screenPaused);
   if(freeze&&xr?.active){footfalls.reset();draw();return;}
   if(freeze||xr?.active||screenView!=='third'||defenseFailed||stage>=28)playerCover.show(false);
   if(screenPaused){footfalls.reset();chapterHud?.setVisible(false);document.body.classList.add('pw-m01-input-locked');draw();return;}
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
   if(!freeze&&!xr?.active&&activeFight())player.yaw=meleeCameraYaw(liveHudGame(),player.yaw,dt);
   document.body.classList.toggle('pw-m01-input-locked',freeze||defenseFailed||stage>=28);
   if(chapterHud)chapterHud.root.hidden=!!(xr?.active||$('journal').open||screenPaused);
   if(!freeze&&!xr?.active&&!defenseFailed&&!pending&&!activeFight()&&!gateField()&&!fieldTask&&!firing&&!padFiring)prepareApproachingFight(now);
   void enterField();
   if(enApproche()&&!activeFight()&&!freeze)fieldBattle.veille(dt);
   if(ordreField&&!isOrdreField())clearOrdreField();
   if(fieldBattle&&stage!==fieldBattleStage&&!enApproche()&&(fieldBattle.game.enemies.length||fieldBattle.game.bullets.length))fieldBattle.reset();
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
     const analogOnly=!controls&&!!(padMoving.x||padMoving.z)&&!(mobile?.x||mobile?.z||joystick.x||joystick.z||held('KeyD','ArrowRight','KeyA','KeyQ','ArrowLeft','KeyS','ArrowDown','KeyW','KeyZ','ArrowUp'))&&!padAim;let traveled=0;
     rigSprint=!player.crouched&&!controls?.aim&&(controls?.sprint??!!(held('ShiftLeft','ShiftRight')||padBoost||mobile?.sprint));const speed=playerTravelSpeed({jetpack:!!armorFlight.jetpackActive,crouched:player.crouched,sprint:rigSprint,runBlend:analogOnly?padMoving.runBlend:0,xr:controls?{runBlend:controls.runBlend,sprintGrip:controls.sprintGrip,aim:controls.aim}:null})*(controls?1:travelScale({touch:!!(mobile?.x||mobile?.z||joystick.x||joystick.z),gamepad:!!(padMoving.x||padMoving.z)})),n=Math.max(1,Math.hypot(x,z));
     const yaw=controls?.moveYaw??player.yaw;
     const flags=space();
     let vaultMoved=false;
     const coverBoxes=stage<8?stationVaultBoxes:activeFight()?fightRuntime().game.obstacles:[];
     const coverMove=playerCover.step({...player,elevation:floorY(),grounded:player.jumpY<.01&&!rising,mantle:armorFlight.mantle},coverBoxes,{
      dt,x,z,yaw,allow:screenView==='third'&&!!rig&&!xr?.active&&stage<28&&!armorFlight.mantle,jump:player.jumpY>.01||rising>0,aim:aimIntent||padAim||firing||padFiring||keys.has('ControlLeft')||keys.has('ControlRight'),radius:.29,
      clear:(px,pz,r)=>canOccupy(px,pz,r,...flags)});
     if(!coverMove&&stage<8&&(armorFlight.mantle||wantsPlayerMantle({...armorFlight,grounded:!player.jumpY&&!rising,crouched:player.crouched},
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
     if(coverMove?.newYaw!=null)player.yaw=coverMove.newYaw;
     if(coverMove)rigSprint=false;player.crouched=autoCoverCrouch(player,coverMove,{crouched:player.crouched});
     if(!vaultMoved&&stage<28&&(x||z||coverMove)){
      const oldX=player.x,oldZ=player.z;
      // Par petits pas : une image longue ne doit pas faire sauter un mur mince.
      const slices=simulationSlices(dt);
      for(let k=0;k<slices.count;k++)walkInStation(coverMove?coverMove.vx*slices.dt:(x*Math.cos(yaw)+z*Math.sin(yaw))*speed*slices.dt/n,
        coverMove?coverMove.vz*slices.dt:(z*Math.cos(yaw)-x*Math.sin(yaw))*speed*slices.dt/n,flags);
      rigMoving=coverMove?coverMove.moving:player.x!==oldX||player.z!==oldZ;traveled=Math.hypot(player.x-oldX,player.z-oldZ)/Math.max(dt,1e-6);
     }
     analogRigRun=gamepadRunning(analogOnly,analogRigRun,{speed:traveled,runBlend:padMoving.runBlend,crouched:player.crouched,covered:!!coverMove});rigSprint=rigSprint||analogRigRun;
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
   if(fieldBattle&&!fieldBattle.engagee&&fightRuntime()===fieldBattle&&activeFight()){fieldBattle.engagee=true;restoreKit(fieldBattle.game,hudIdle&&appliedKit===carried?exposedKit(hudIdle):carried);}
   const combat=activeFight(),aiming=aimIntent||keys.has('ControlLeft')||keys.has('ControlRight')||padAim;
   const g=combat?fightRuntime().game:idleGame();
   const canShoot=!freeze&&!defenseFailed&&stage<28;
   // Combat events and contacts share the same room, even while the combat proxy is idle.
   g.acousticRoomAt=footfallRoom;
   if(!canShoot)fireBuffer.reset();
   else if(fireEdge&&!xr?.active){fireBuffer.press(nowSeconds);if(g.weapon.semiAuto)g.triggerHeld=false;}
   rigFiring=canShoot&&(controls?.fire??fireBuffer.requested(firing||padFiring,g.weapon,nowSeconds));
   fireEdge=false;
   applyCamera(dt);
   if(!freeze&&combat&&!xr?.active&&aiming&&g.suitStats?.level>=6){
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
     const ray=tpsShotRay(T,{camera,model:rig.model,hand:g.nextDualHand,obstacles:g.obstacles,enemies:activeCampaignEnemies(g),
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
     // Pas en avant des coups au contact : le joueur de ce niveau a ses propres collisions.
     g.advancePlayer=(dx,dz)=>{if(xr?.active)return;walkInStation(dx,dz,space());g.player.x=player.x;g.player.z=player.z;};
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
     g.player.crouched=player.crouched;g.advancePlayer=(dx,dz)=>{if(xr?.active)return;walkInStation(dx,dz,space());g.player.x=player.x;g.player.z=player.z;};
     g.cooldown=Math.max(0,g.cooldown-dt);g.time+=dt;g.stepActions(dt);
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
   footfalls.update(dt,{...nanoPlayer,crouched:player.crouched,grounded:player.jumpY<.01&&!rising,verticalSpeed:rising,
    mantle:armorFlight.mantle,jetpackActive:armorFlight.jetpackActive},{active:gameSound&&nanoActive,moving:rigMoving,
    surface:footfallSurface,room:footfallRoom});
   if(nanoActive){
    if(!nanoRunRecorded&&missionNano.stats().drops){save();nanoRunRecorded=true;}
    const pickup=missionNano.update(g,nanoPlayer,dt,nanoReach);
    if(pickup)save();
   }
   if(nanoActive){
    if(combat){defenses.lier(g);lierRelais(g);}
    else if(veilleObstacles&&!g.obstacles.length)g.replaceObstacles(veilleObstacles);
    const vie=g.player.hp,bouclier=g.player.shield;
    defenses.update(g,{secured:n=>clearedFields.has(n)||stage>n});
    if(!combat&&(g.player.hp!==vie||g.player.shield!==bouclier)){carried=appliedKit=exposedKit(g);saveQueue.queue();if(g.state==='over'||g.player.hp<=0){defenseFailed=true;firing=false;ui();}}
   }
   arrivees.sync(combat?g:null,now*.001);
   nanoFX.update(stage<28?missionNano.visual(nanoPlayer,nanoActive):null,dt);
   const clearFlags=space();
   companion.update(freeze?0:dt,{game:g,camera:xr?.active?renderer.xr.getCamera(camera):camera,
    escort:ready&&!defenseFailed&&stage<28,tracked:!!xr?.active,followPlayer:{...nanoPlayer,yaw:player.yaw,crouched:player.crouched},
    placementClear:(x,z)=>canOccupy(x,z,.15,...clearFlags),reloadGun:screenView==='third'?rig?.model.gun:fps.gun});
   shieldFX.update(g,dt);
   if(!freeze&&relayCables?.root.parent?.visible)relayCables.update(dt);
   if(shotCount!==shotsBefore)fireBuffer.consume();
   showGuide(now,ready&&!freeze&&!defenseFailed);
   if(!freeze){hitFeedback.update(dt);tickMissionHud(dt,shotsBefore!==shotCount);}else hitFeedback.reset();
   if(xr?.active){xr.update(dt);xr.renderScope();}
   draw();
 }
 if(query.has('debug'))window.__M01_BIS_TEST={
  audioState:()=>footfalls.stats(),
  heroMotion:()=>{const m=rig?.model;return {time:nowSeconds,player:{x:player.x,y:floorY()+player.jumpY,z:player.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,motion:m?.nativeMotion||null,speed:m?.locomotion?.speed??null,distance:m?.locomotion?.gait?.distance??null,crouched:player.crouched,grounded:player.jumpY<.01&&!rising};},
  pacing:()=>{const v=[...frameSamples].sort((a,b)=>a-b),p=q=>v[Math.floor(q*Math.max(0,v.length-1))]??0;return {samples:v.length,medianMs:p(.5),p95Ms:p(.95),longFrames:v.filter(x=>x>50).length,triangles:renderer.info.render.triangles||0,drawCalls:renderer.info.render.calls||0};},
  inputStatus:()=>({yaw:player.yaw,pitch:player.pitch,shots:shotCount,impacts:impactCount,hits:hitCount,lastSurface,trails:feedback.stats().laser.trails,sound:gestureAudio?.state}),
  decor:()=>({...decor.stats,zone:decor.stats.zone,ici:m01ZoneAt(player.x,player.z),compact}),
  shutterDetail:()=>({shutterPacking,clear:clearShutter(),slats:shutter.count}),
  routeWarmup:()=>({...routeLoaded}),
  approachWarmup:()=>({stage:approachStage,...approachWork,blueprints:transitionCombat?.m01BattleBlueprintStats()}),
  cargoStatus:()=>({height:greenhouseLiftY(ride),gate:liftGate}),
  combatView:()=>({visible:fps.gun.visible,index:fps.gun.userData.index,aim:fps.aimBlend,jump:player.jumpY,suit:getGame().suitStats?.level??1,rigSuit,gloveSuit:fps.suitLevel,forearms:fps.outfitArms?.snapshot(),shieldCapacity:getGame().shieldCapacity,shieldUp:getGame().player.shieldDeployed,jetpack:armorFlight.jetpackActive===true,paused:screenPaused,ammo:getGame().ammo[getGame().weaponIndex]}),
  boss:()=>{const e=bossEnemy();return e&&{hp:e.hp,maxHp:e.maxHp,motion:e.bossMotion,x:e.x,z:e.z,asset:!!scene.getObjectByName('CERBÈRE-Ω · V16')};},
  snapshot:()=>({pweisState,connectorAvailable:!!pweisVisual,companions:companion.snapshot(),ready,backend,stage,hero,nanoLoot:missionNano.stats(),view:screenView,rig:!!rig,bodyVisible:!!rig?.model.root.visible,eyeX:camera.position.x,eyeZ:camera.position.z,xrActive:!!xr?.active,groupeComplete,defenseFailed,stationSafe:isM01StationSafe(player),archiveDefenseReady:!!archiveDefense,archiveComplete,clearedFields:[...clearedFields],armedFields:[...armedFields],fieldBattleStage,fieldBroken,hold:fightRuntime()?.hold,enemies:fightRuntime()?.game.enemies.length,lift,x:player.x,z:player.z,rescueReady,annexReady,annexDoor,annexFailed,westReady,westDoor,westFailed,bridgeReady,bridgeLift,bridgeFailed,a3Ready,a3Lift,a3Failed,archiveReady,archiveGrille,archiveDoor,archiveFailed,copyTime,greenhouseReady,greenhouseGate,greenhouseFailed,liftGate,ride,eyeY:camera.position.y,drawCalls:renderer.info.render.calls||0,licensedVehicles:Object.keys(licensedProps),triangles:renderer.info.render.triangles||0,objects:scene.children.length}),
  move(x,z){if(stage>=28)return [player.x,player.z];walkInStation(x,z,space());const next=gateField()?stage:advanceStation(stage,player);if(next!==stage){stage=next;save();}ui();return [player.x,player.z];},
  interact, stationSafety:()=>({safe:isM01StationSafe(player),active:activeFight()}), defense:()=>fightRuntime(), ordre:()=>ordreField?.stats(), capture(eye,target,{edges=true,viewmodel=true}={}){
   if(!renderer.isWebGLRenderer)throw Error('capture WebGL');
   sectorLighting(eye[2],eye[0]);sectorLighting(eye[2],eye[0]);camera.position.set(...eye);camera.lookAt(...target);const groups=[];if(!edges)scene.traverse(o=>{if(o.name.startsWith('Limites construites /')&&o.visible){o.visible=false;groups.push(o);}});
   const gunVisible=fps.gun.visible;if(!viewmodel)fps.gun.visible=false;
   try{renderer.render(scene,camera);return canvas.toDataURL('image/png');}finally{fps.gun.visible=gunVisible;for(const o of groups)o.visible=true;}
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
 recovery.fermer();ready=false;$('objective').textContent='La station n’a pas pu être chargée.';
 $('status').textContent='Recharge la page ou essaie le mode compatible.';
 if(query.get('renderer')!=='webgl'){
   query.set('renderer','webgl');const a=document.createElement('a');a.href=location.pathname+'?'+query;a.textContent=' MODE WEBGL';$('status').style.pointerEvents='auto';$('status').append(a);
 }
 console.error('M01 bis / chargement',error);showMissionInterruption({error:error,mission:1,characterId:hero,checkpoint:!startup,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');if(!startup)u.searchParams.set('resume','1');location.replace(u.href);}});
}
boot().catch(fail);
