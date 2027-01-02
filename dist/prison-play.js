import {createPrisonEscort,escortStepClear} from './prison-escort.js';
import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {loadGoelandFlight,spinGoeland} from './goeland.js?v=1';
import {createPrisonHarnessRig,holdPrisonDetainee} from './prison-shaheen-harness.js?v=1';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,traceEnemyHit} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
import {PRISON_PROBES,spawnPrisonProbe,alertPrisonProbe,patrolPose,beginPrisonEvacuation,prisonEvacuationUnits,retireContainedEnemies} from './prison-surveillance.js';
import {shotIntersection,segmentBox} from './world-collision.js';
import {traceGrapple} from './grapple-logic.js';
import {preloadProbeS19V3} from './probe-s19-v3.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH,TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {installPinkWarsSoldier} from './level2-player.js';
import {createEnemyFactory} from './enemies.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-fx.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {createArmorFeedback,meleeKick,MELEE_POSE} from './armor-feedback.js';
import {createWeaponFeel} from './weapon-feel.js';
import {createFireBuffer} from './fire-input.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {readPreferredView,savePreferredView} from './view-options.js';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {frameDelta} from './frame-timing.js';
import {visualStance} from './posture-visual.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {smoothShoulderBoom,shoulderClearance,resetShoulderBoom} from './shoulder-camera-boom.js';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js?v=1';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {createPrisonDecor} from './prison-decor.js?v=1';
import {foyersDesCoups,creerCadence,creerSonDesCoups,prochesDeLaConduite,CONDUITE,REPONSE} from './prison-coups.js?v=1';
import {createNatureAudio} from './nature-audio.js';
import {createPrisonCoastGround,createPrisonCoastSurf} from './prison-coast-audio.js?v=97';
import {createCompatibleRenderer,graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {weaponOptic,attachViewmodelLight} from './weapons.js';
import {aimSensitivity,magnifiedFov,flatSightPose} from './optics.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {createMissionFootfallAudio} from './mission-footfall-audio.js';
import {playEnemyEvent,loadCombatSamples,loadRealLaserSample,playLaserShot,playLaserImpact,setLaserAudioEnabled} from './laser-sound.js';
import {applySuitLoadout,readNanoProfile,NANO_STORAGE_PREFIX} from './nano-forge.js';
import {readRefugeCycle} from './refuge-mission-cycle.js';
import {readHideoutProfile} from './hideout-state.js';
import {weaponAllowedForCharacter} from './game-logic.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {createHumanActor,loadHumanBody,loadHumanClips} from './human-actor.js';
import {showMissionFailure} from './mission-failure.js';
import {prisonCampaignReplay} from './prison-campaign-route.js';
import {createPrisonSecurityDoors} from './prison-security-doors.js?v=95';
import {poseDevantCoffret,createPrisonSpherePuzzles,normalizeSpherePuzzleProgress,requiredSpherePuzzle,spherePuzzleRule,spherePuzzleSolved,markSpherePuzzleSolved} from './prison-sphere-puzzles.js?v=96';
import {PRISON_KEY_PREFIX,GUARDS,CELLS,CAPTIVE,PRISONER_PLAN,COAST_DONE,COAST_OBJECTIVES,COAST_STORIES,coastObjective,coastCheckpoint,beginCoastLedge,holdCoastLedge,coastJetpackLanded,coastFall,APPROACH,approachObjective,currentObjective,RELEASED,ISOLATION,EXIT,CHECKPOINTS,OBJECTIVES,STORIES,objectiveAt,advancePrisonState,newPrisonState,normalizePrisonState,readPrisonProgress,savePrisonProgress,prisonColliders,createPrisonTraversal,rescueSuitChoice,scanExposure,prisonGrappleAim,createPrisonMantle,advancePrisonMantle,prisonResumeURL,prisonCameraFraction,nearbyPrisonLadder,beginPrisonLadder,stepPrisonLadder,coastMilestone} from './prison-state.js?v=coups-1';
const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const compatible=new URL(location.href);compatible.searchParams.set('renderer','webgl');$('compat').href=compatible.href;
$('quality').value=query.get('quality')||'normal';$('quality').addEventListener('change',()=>{const u=new URL(location.href);u.searchParams.set('quality',$('quality').value);location.assign(u.href);});
const returnCharacter=query.get('returnCharacter')==='ghju'?'ghju':'lylu',hero='lylu';
document.documentElement.dataset.universe='blue';
let campaign=query.get('source')==='campaign'&&!prisonCampaignReplay(location.search)&&!query.has('debug')&&query.get('official')!=='0';
if(!campaign)query.set('replay','1');
let state=normalizeSpherePuzzleProgress(readPrisonProgress(campaign?localStorage:sessionStorage,returnCharacter,{resume:query.get('resume')!=='0'}));
const store=()=>campaign?localStorage:sessionStorage;
const custody=readRefugeCycle(returnCharacter),lyluNano=readNanoProfile('lylu'),ghjuNano=readNanoProfile('ghju'),lyluRefuge=readHideoutProfile('lylu');
const captureSuit=query.get('capturedSuit')||query.get('suit')||state.captureSuit||(custody?.phase==='deployed'&&custody?.level===13?custody.suit:null);
const suits=rescueSuitChoice({originalHero:returnCharacter,captureSuit,ghjuSuit:ghjuNano.equippedSuit,lyluSuit:lyluNano.equippedSuit,lyluHasProfile:(()=>{try{return !!localStorage.getItem(NANO_STORAGE_PREFIX+'lylu')}catch{return false}})()});
state.captureSuit=suits.captured;state.rescueSuit=suits.rescuer;

const save=()=>{if(campaign&&state.completed)return true;return savePrisonProgress(store(),returnCharacter,state);};
const profile={...graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},query.get('quality')||'normal',true),preferWebGL:true};
let scene,camera,renderer,canvas=$('game'),game,world,rig,ghju,weapon,hud,touch,pause,fx,destruction,armor,companion,gaby,civilians=[],factory,manifest,loading,audio,framePending=false;
let running=false,paused=false,view=readPreferredView(),yaw=0,pitch=0,aimBlend=0,heldFire=false,mouseAim=false,sprintTouch=false,fireEdge=false,jump=false,crouch=false,melee=false,charge=false,last=0;
const heroAudio=createHeroCapabilityAudio(()=>soundEnabled&&audio?.state==='running'?audio:null);
const keys=new Set(),pad=createPinkWarsInput(),cover=createPlayerCover(),feel=createWeaponFeel(),fireBuffer=createFireBuffer(),footfalls=createMissionFootfallAudio({surfaces:['metal','concrete','sand','stone']});
const enemyMeshes=new Map(),bulletMeshes=new Map(),doors=new Map(),pendingDoors=new Set();
let securityDoors=null,spherePuzzles=null,sphereView=null,sphereOpticLight=null;
const escort=createPrisonEscort();let escortVisual=null,escortBeat=null,escortFlashUntil=0,nextEscortBeat=0;
const sphereIndicators=new Map();const sphereBusy=()=>!!sphereView;
let soundEnabled=true;try{soundEnabled=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
let story=[],line=null,lineTimer=0,stageTime=0,failed=false,traversal,scannerActors=[],cameraScanners=[],suspicion=0,alarmAt=0,nextPressure=0,aircraft=null,rotor=null,aircraftAge=0,evacuation=null,convoyReady=false,aircraftReady=false,priorVentView=null,goelandPromise=null,goelandLoaded=false,decor=null,cadence=creerCadence(),sonCoups=null,tours=0,temoin=null,zonesVues=0,cadre=null,mantleAssist=null,grappleFlight=false,nativeGrapple=null,isolationReveal=0,goelandAsset=null,goelandHarnesses=[],goelandRendu=null,detaineePromise=null,detaineesReady=false,heroTextureLoader=null,activeAnchor=null,coastLedgeActive=null,coastJetUsed=false,coastNature=null,coastSurf=null,coastGround=null,fpsClimbMeshes=[];
const materials=(blue=true)=>{const m=(color,roughness=.55,metalness=.5)=>new T.MeshStandardMaterial({color,roughness,metalness}),g=color=>new T.MeshBasicMaterial({color,toneMapped:false});return {monster:m(0x3d4955),monsterFace:m(0x121720),dark:m(0x121a25),iron:m(0x3b4752),black:m(0x071019),cyan:g(0xff3a4c),white:g(0xc2e5eb),armor:m(blue?0x356fa6:0xb64472),armorLight:m(0xb6d9e8),steel:m(0x3b4752),rose:g(blue?0x4da8ff:0xff4fa1),pale:g(0xffc2c8),violet:g(0xff6a3d)}};
const securityAuthorized=name=>state.coast>=COAST_DONE&&state.approach>=2&&state.stage>=3&&(name==='Door_Sewer_In'?spherePuzzleSolved(state,'sewer-in'):name==='Door_Sewer_Out'?spherePuzzleSolved(state,'sewer-out'):false);
function configureCollisions(){game.replaceObstacles(prisonColliders(manifest,[...state.opened.filter(n=>!pendingDoors.has(n)),...(securityDoors?.openNames()||[])]));}
function securityActors(){
 const actors=game.enemies.filter(e=>e.hp>0);
 for(const root of [companion?.root,gaby?.root,ghju?.model?.root,...civilians.map(c=>c.actor?.root)])if(root?.visible&&root.position){
  const p=root.position;actors.push({x:p.x,z:p.z,elevation:p.y,bodyHeight:1.8,radius:.55});
 }
 return actors;
}

function syncDoors(snap=false){
 if(snap)securityDoors?.reset();
 for(const [name,d] of doors){
  if(securityDoors?.has(name)){if(snap){d.f=d.target=0;d.node.position.copy(d.base);}continue;}
  const open=state.opened.includes(name);d.target=open?1:0;if(snap){d.f=d.target;d.node.position.copy(d.base).addScaledVector(d.slide,d.f);}else if(Math.abs(d.f-d.target)>.001)pendingDoors.add(name);}
 configureCollisions();
}
function updateDoors(dt){
 const securityChanged=securityDoors?.step(dt,{authorized:securityAuthorized,player:game.player,actors:securityActors})||false;
 let changed=securityChanged;
 for(const [name,d] of doors){
  if(securityDoors?.has(name)){d.f=securityDoors.fraction(name);d.node.position.copy(d.base).addScaledVector(d.slide,d.f);continue;}
  if(state.stage===8&&name.startsWith('Door_Isolation')&&!pendingDoors.has(name))d.target=1-tours/3;
  d.f=d.target>d.f?Math.min(d.target,d.f+dt/(name.startsWith('Door_Isolation')?1.5:.65)):Math.max(d.target,d.f-dt/(name.startsWith('Door_Isolation')?1.5:.65));d.node.position.copy(d.base).addScaledVector(d.slide,d.f);
  if(Math.abs(d.f-d.target)<.001&&pendingDoors.delete(name))changed=true;
 }
 if(changed)configureCollisions();
 // The closing collider is active before the next draw, including the boom.
 if(securityChanged&&running&&!isolationReveal&&!evacuation&&!sphereBusy())updateCamera();
}
let ladderActive=null,cameraFloorBoxes=[];
function installApproachGrapple(){
 nativeGrapple=game.toggleGrapple.bind(game);
 game.toggleGrapple=(aim)=>{
  if(ladderActive||mantleAssist||game.player.mantle)return false;
  const p=game.player,origin={x:p.x,y:p.elevation+(p.crouched?.95:1.45),z:p.z},range=game.nanoStats?.grappleRange||20;
  let chosen=aim||game.grappleAim||aimRay();
  if(game.grapple.phase==='idle'){
   const hit=traceGrapple(origin,chosen.direction,game.obstacles,range);
   if(!hit?.attachable||hit.distance<.5){
    const objective=coastObjective(state),target=objective?manifest.grapples?.find(g=>g.name===objective.name):manifest.grapples?.[state.approach];
    const assist=target&&prisonGrappleAim(game,target),h=assist&&traceGrapple(origin,assist.direction,game.obstacles,range);
    if(h?.attachable&&h.box.name===target.name&&h.distance>=.5){chosen=assist;const d=assist.direction;pitch=Math.atan2(d.y,Math.hypot(d.x,d.z));yaw=Math.atan2(-d.x,-d.z);}
   }
  }
  const launched=nativeGrapple(chosen);if(launched&&game.grapple.phase==='flying'){activeAnchor=manifest.grapples?.find(a=>a.name===game.grappleCollider?.name)||null;grappleFlight=!!activeAnchor;}
  else if(game.grapple.phase==='idle'||game.grapple.phase==='glide'){grappleFlight=false;activeAnchor=null;}
  return launched;
 };
 traversal.climb=(p,move)=>ladderActive?stepLadder(move.dt):stepMantleAssist(p,move.dt);
}
function coastAdvance(){
 if(state.coast>=COAST_DONE)return;state=normalizePrisonState({...state,coast:state.coast+1});coastLedgeActive=null;coastJetUsed=false;stageTime=0;pitch=0;save();line=null;lineTimer=0;
 if(state.coast===COAST_DONE){story.push(['LYLU','Nous sommes arrivés à la frontière. On poursuit vers les deux ancrages de la prison.']);}
 else{const msg=COAST_STORIES[Math.min(state.coast+1,COAST_STORIES.length-1)];if(msg)story.push(msg);}
 updateHUD();
}
// Le bouton « S'accrocher » s'affiche avant que le rebord soit à portée de bras : on fait alors les derniers pas tout seul.
let versPrise=null;
function launchCoastLedge(){
 if(!running||paused||!game||coastLedgeActive||mantleAssist||game.grapple.phase!=='idle')return false;
 const o=coastObjective(state),ledge=manifest.ledges?.find(l=>l.name===o?.name),p=game.player;
 if(!ledge||o.kind!=='ledge'||!objectiveAt(state,0,p,context()))return false;
 const m=beginCoastLedge(game,ledge);
 if(!m&&!versPrise){versPrise={ledge,reste:1.6};$('notice').style.display='none';return true;}
 if(!m&&versPrise.reste>0)return false;
 versPrise=null;
 if(!m){$('notice').textContent='Approche la prise et reste face au rebord.';$('notice').style.display='block';alarmAt=game.time+2.6;return false;}
 coastLedgeActive={ledge,m};yaw=m.yaw;pitch=-.035;game.planarVelocity.x=game.planarVelocity.z=0;$('notice').style.display='none';return true;
}
function alignCoastJetpack(){const gap=manifest.jetpackGaps?.[0],p=game.player;if(!gap||!p.grounded)return false;const [x,,z]=gap.land;yaw=Math.atan2(-(x-p.x),-(z-p.z));pitch=0;$('notice').textContent='Double appui sur SAUT, garde le 2e appui et avance vers le palier.';$('notice').style.display='block';alarmAt=game.time+4;return true;}
function launchApproachGrapple(){
 if(!running||paused||!game||mantleAssist||ladderActive)return false;
 const coast=coastObjective(state),a=coast?manifest.grapples?.find(g=>g.name===coast.name):manifest.grapples?.[state.approach];
 if(!a)return false;const aim=prisonGrappleAim(game,a);if(!aim)return false;
 const p=game.player;if(Math.hypot(a.anchor[0]-p.x,a.anchor[1]-(p.elevation+1.45),a.anchor[2]-p.z)>20)return false;
 if(grappleFlight)return game.toggleGrapple(aim);const launched=game.toggleGrapple(aim);
 if(launched){const dir=aim.direction;pitch=Math.atan2(dir.y,Math.hypot(dir.x,dir.z));yaw=Math.atan2(-dir.x,-dir.z);$('notice').style.display='none';}return launched;
}
// Pendant l'approche, l'échelle ne sert qu'à monter : le grappin nous pose à son sommet, et « Action » nous faisait redescendre.
const echelleProche=()=>{const e=nearbyPrisonLadder(manifest,game.player);return e?.side==='down'&&state.stage===0?null:e;};
function startLadder(){
 const near=echelleProche();if(!near||ladderActive)return false;
 ladderActive=beginPrisonLadder(game,near);if(!ladderActive)return false;
 yaw=0;pitch=0;game.player.mantle=null;return true;
}
function stepLadder(dt){
 const m=ladderActive,result=stepPrisonLadder(game,m,dt);if(result==='landed'){
  ladderActive=null;if(m.side==='up'&&state.coast>=COAST_DONE&&state.approach===m.index){state=normalizePrisonState({...state,approach:m.index+1});save();if(state.approach===2)story.push(...STORIES[0]);}
  updateHUD();
 }else if(result==='blocked'){ladderActive=null;game.player.grounded=false;$('notice').textContent='Montée bloquée : reviens au pied de l’échelle.';$('notice').style.display='block';alarmAt=game.time+3;}
 return true;
}
function beginMantleAssist(){if(!activeAnchor)throw Error('Ancrage actif absent');mantleAssist=createPrisonMantle(game,activeAnchor);}
function stepMantleAssist(p,dt){
 if(!mantleAssist)return false;const outcome=advancePrisonMantle(game,mantleAssist,dt);
 if(outcome==='landed'){
  const mAnchorName=activeAnchor?.name,coastal=!!mAnchorName?.startsWith('Grapple_Coast');mantleAssist=null;grappleFlight=false;activeAnchor=null;stageTime=0;pitch=0;yaw=0;resetCampaignHeroMotion(game);
  if(coastal&&coastObjective(state)?.name===mAnchorName)coastAdvance();
  else if(!coastal&&state.coast>=COAST_DONE&&manifest.grapples?.[state.approach]?.name===mAnchorName){state=normalizePrisonState({...state,approach:state.approach+1});save();if(state.approach===2){story.push(...STORIES[0]);line=null;lineTimer=0;}else{story.push(['CAR-14','Premier ancrage franchi. Repère B, au-dessus de la plateforme.']);line=null;}}
  updateHUD();
 }else if(outcome==='blocked'){mantleAssist=null;grappleFlight=false;activeAnchor=null;game.player.grounded=false;game.player.verticalSpeed=0;$('notice').textContent='Réception interrompue : reprends appui ou utilise le grappin.';$('notice').style.display='block';}
 return true;
}
function updateCoastAfterStep(){
 const p=game.player;if(state.coast>=COAST_DONE){if(p.z>112&&p.elevation<-3){checkpoint();return false;}if(state.approach<2&&p.grounded&&!ladderActive&&!mantleAssist){const a=manifest.grapples?.[state.approach],land=a?.land;if(land&&Math.abs(p.elevation-land[1])<.17&&p.z<land[2]+.8){state=normalizePrisonState({...state,approach:state.approach+1});save();if(state.approach===2)story.push(...STORIES[0]);updateHUD();}}return true;}
 if(coastFall(p)){checkpoint();$('notice').textContent='Chute en mer · reprise au dernier palier sécurisé.';$('notice').style.display='block';alarmAt=game.time+3.5;return false;}
 if(coastLedgeActive&&!p.mantle){const a=coastLedgeActive,land=a.ledge.land;coastLedgeActive=null;if(p.grounded&&Math.abs(p.elevation-land[1])<.15&&a.m.progress>=.95)coastAdvance();else{$('notice').textContent='Prise manquée. Reviens au rebord.';$('notice').style.display='block';alarmAt=game.time+2.5;}}
 if(state.coast===6&&p.grounded&&Math.abs(p.elevation)<.2&&p.z<152.1&&Math.abs(p.x)<4)coastAdvance();
 if(coastObjective(state)?.kind==='jetpack'){coastJetUsed=coastJetUsed||p.jetpackActive;const gap=manifest.jetpackGaps?.[0];if(gap&&coastJetpackLanded(game,gap,coastJetUsed))coastAdvance();}
 if(!coastLedgeActive&&!mantleAssist&&!grappleFlight){const next=coastMilestone(game,state.coast);while(state.coast<next)coastAdvance();}
 return true;
}
// First person hands use the actual native planted hand meshes, not a new
// model. Matrix proxies share the original geometry/material; the body stays
// hidden in FPS while NOX's original climb pose and IK provide its wrists.
function syncFPSClimbHands(on){
 if(on&&rig?.model){const root=rig.model.root;root.updateWorldMatrix(true,true);const groups=['Free RLH hand','Main droite en appui'].map(n=>root.getObjectByName(n)).filter(Boolean);
  if(!fpsClimbMeshes.length&&groups.length===2)for(const group of groups)group.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh)return;const mesh=new T.Mesh(o.geometry,o.material);mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.castShadow=false;mesh.receiveShadow=false;scene.add(mesh);fpsClimbMeshes.push({source:o,mesh,group});});
  for(const entry of fpsClimbMeshes){let visible=true;for(let n=entry.source;n&&n!==root;n=n.parent)if(!n.visible){visible=false;break;}entry.mesh.visible=visible;entry.mesh.matrix.copy(entry.source.matrixWorld);entry.mesh.matrixWorldNeedsUpdate=true;}
 }else for(const entry of fpsClimbMeshes)entry.mesh.visible=false;
}
// Où commence la partie : le décor de cet endroit est chargé avant tout le reste.
function departZ(){return state.completed?224:state.coast<COAST_DONE?coastCheckpoint(state).z:state.approach===0?151:state.approach===1?126:CHECKPOINTS[state.stage].z;}
function configureGame(){
 game.mode='campaign';game.reset(hero);game.configureWeaponAccess({mode:'campaign',level:13});
 // This is a separate story loadout for LYLU. Never change the originating
 // campaign character's persistent outfit or armory.
 if(game.nano?.profile){game.nano.profile={...game.nano.profile,suitStage:Math.max(game.nano.profile.suitStage||1,suits.rescuer),equippedSuit:suits.rescuer};const temp=new Map();game.nano.storage={getItem:k=>temp.get(k)??null,setItem:(k,v)=>temp.set(k,String(v)),removeItem:k=>temp.delete(k)};game.nano.salvageStorage=null;game.maintenanceUse=null;applySuitLoadout(game);}
 const selected=returnCharacter==='lylu'&&custody?.phase==='deployed'&&custody.level===13?custody.weapon:lyluRefuge.selectedWeapon;
 for(const index of lyluRefuge.owned||[])if(game.isWeaponAvailable(index)&&weaponAllowedForCharacter(index,hero))game.ownedWeapons.add(index);
 if(Number.isInteger(selected)&&game.isWeaponAvailable(selected)&&weaponAllowedForCharacter(selected,hero)&&game.ownedWeapons.has(selected))game.selectWeapon(selected);
game.hideoutPreparationChecked=true;game.contactMemory=undefined;game.ordreTroopers=false;game.enableArmorShield();game.enableProjectedShields();game.nextWave=Infinity;game.spawnTimer=Infinity;game.toSpawn=0;
 game.campaignArrivalPolicy=false;
 game.player.shield=game.shieldCapacity||0;
}
function deployGuards(units){
 game.wave=13;game.spawned=0;
 for(const u of units){game.activePortals=[{id:800+game.nextId,x:u.x,z:u.z,yaw:0,openedAt:game.time}];game.toSpawn=1;game.spawnEnemy();const e=game.enemies.at(-1);configureUnit(e,u,13);e.id=game.nextId++;e.worldBounds=traversal.bounds;e.elevation=u.y??traversal.height(u.x,u.z,0,.4);e.homeHeight=e.elevation;e.lastKnownHeight=e.elevation;e.homeX=u.x;e.homeZ=u.z;e.worldCanWalk=traversal.canWalk;if(state.stage===8){e.awareness='search';e.lastKnownX=game.player.x;e.lastKnownZ=game.player.z;e.alertedUntil=game.time+18;e.lastHeardAt=game.time;}}
 game.activePortals=[];game.toSpawn=0;game.spawnTimer=Infinity;game.nextWave=Infinity;
}
function spawnSector(){const units=GUARDS[state.stage]||[];deployGuards(state.stage===8?prisonEvacuationUnits(units):units);if(state.stage===8)beginPrisonEvacuation(game);nextPressure=game.time+5;}
// Surveillance is a fictional gameplay meter, not a ballistic/physical sensor.
// Real S-19 visual factory and authored Blender camera pivots.
function makeScanLine(){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));const line=new T.Line(geometry,new T.LineBasicMaterial({color:0xff3854,transparent:true,opacity:.58,depthWrite:false,toneMapped:false}));line.frustumCulled=false;scene.add(line);return line;}
function setupScanners(){
 cameraScanners=(manifest.cameras||[]).map((c,i)=>{const node=world.getObjectByName(c.name);if(!node)throw Error('Caméra Blender manquante : '+c.name);return {...c,node,baseYaw:node.rotation.y,heading:(c.yaw||0)*Math.PI/180,seed:i*.7,line:makeScanLine()};});
 scannerActors=PRISON_PROBES.map((c,i)=>({...c,actor:null,line:makeScanLine(),seed:i,range:8.2,halfAngle:.52}));
}
function scanLine(scanner,heading,enabled){const line=scanner.line;line.visible=enabled;if(!enabled)return;const from={x:scanner.x,y:scanner.y,z:scanner.z},to={x:scanner.x+Math.sin(heading)*scanner.range,y:scanner.y-3.1,z:scanner.z+Math.cos(heading)*scanner.range};let h=1;for(const b of game.obstacles){const t=segmentBox(from,to,b);if(t!==null&&t>.015)h=Math.min(h,t);}
 const a=line.geometry.attributes.position.array;a.set([from.x,from.y,from.z,from.x+(to.x-from.x)*h,from.y+(to.y-from.y)*h,from.z+(to.z-from.z)*h]);line.geometry.attributes.position.needsUpdate=true;}
function updateScanners(dt){
 let exposure=0,active=state.stage<=2&&state.approach>=2;
 const p=game.player,t=game.time,py=p.elevation+(p.crouched?.78:1.55);
 function see(s,heading,enabled){scanLine(s,heading,enabled);if(!enabled)return;const from={x:s.x,y:s.y,z:s.z},to={x:p.x,y:py,z:p.z};const blocked=game.obstacles.some(b=>{const h=segmentBox(from,to,b);return h!==null&&h>.02&&h<.97;});exposure=Math.max(exposure,scanExposure({...s,heading},p,blocked));}
 for(const s of cameraScanners){const enabled=active&&(s.name==='Camera_Roof'&&state.stage<=1||s.name==='Camera_Control'&&state.stage===2),sweep=Math.sin(t*.72+s.seed)*.95,heading=s.heading+sweep;s.node.rotation.y=s.baseYaw+sweep;see(s,heading,enabled);}
 for(const s of scannerActors){
  const enabled=active&&s.sector===state.stage;
  if(active&&(enabled||state.stage===1&&s.sector===0)&&!s.actor)s.actor=spawnPrisonProbe(game,s);
  if(!active&&s.actor){game.enemies=game.enemies.filter(e=>e!==s.actor);}
  const actor=s.actor,alive=actor&&game.enemies.includes(actor)&&actor.hp>0;
  if(!alive||!enabled){s.line.visible=false;continue;}
  const heading=actor.stepCustom?patrolPose(s,t).heading:(actor.yaw??Math.PI)-Math.PI;
  see({...s,x:actor.x,y:actor.elevation,z:actor.z},heading,!!actor.stepCustom);
 }
 if(!active)return;
 suspicion=clamp(suspicion+dt*(exposure>.01?exposure*.68:-.37),0,1);
 if(suspicion>=1){let alerted=false;for(const s of scannerActors)if(s.sector===state.stage||state.stage===1&&s.sector===0)alerted=alertPrisonProbe(game,s.actor)||alerted;
  if(alerted||!alarmAt){$('notice').textContent='ALERTE · ORDRE VOUS A REPÉRÉ';$('notice').style.display='block';alarmAt=game.time+3.2;}suspicion=.25;
 }
 if(alarmAt&&game.time>alarmAt){$('notice').style.display='none';alarmAt=0;}
}
async function loadGoeland(){
 // La prison reprend le Shaheen et le harnais de largage de l’île.
 const {createM18Rendu}=await import('./m18-rendu.js');const root=new T.Group();root.name='Shaheen / extraction';scene.add(root);goelandRendu=createM18Rendu(T,root,{compact:true,dossier:'m19-ile',renderer,niveaux:false});goelandRendu.reste.setRGB(.46,.40,.50);
 goelandAsset=await loadGoelandFlight(T,goelandRendu);if(!goelandAsset?.pieces||!goelandAsset?.group)throw Error('Modèle Blender du Shaheen indisponible');
 aircraft=goelandAsset.group;aircraft.visible=false;
 const harnessRig=createPrisonHarnessRig(T,goelandAsset);goelandHarnesses=harnessRig.harnesses;
 aircraft.position.set(0,9,-80);aircraft.rotation.set(0,0,0);goelandLoaded=true;
}
function ensureGoeland(){if(!goelandPromise)goelandPromise=loadGoeland().catch(e=>{console.error(e);if(aircraft)aircraft.visible=false;goelandPromise=null;goelandLoaded=false;throw e;});return goelandPromise;}
let rotorClock=0;
function poseGoeland(y,dt,visible){
 if(!goelandLoaded||!aircraft)return;aircraft.visible=visible;if(!visible)return;
 aircraft.position.set(0,y,-80);aircraft.rotation.set(0,0,0);aircraft.updateMatrixWorld(true);rotorClock+=dt*31;
 spinGoeland(goelandAsset,rotorClock);
 // The Blender textile and both attachments share the aircraft's local frame.

}
function updateAircraft(dt){if(!goelandLoaded||!aircraft)return;const visible=state.stage>=9;if(!visible){aircraft.visible=false;return;}aircraftAge+=dt;const y=state.stage>=10?Math.max(6.12,10-aircraftAge*1.1):10;poseGoeland(y,dt,true);}
// Quatre plans : le groupe regarde la prison, les visages, la façade qui s'allume, puis la prison seule.
const DEPART=[
 [1.0,'GHJU','On ne peut pas les laisser là.'],[5.2,'LYLU','Si on revient maintenant, on perd ceux qu’on a sortis. AEGIS sait où ils sont. C’est la première fois.'],
 [11.4,'GHJU','Je les ai comptés, LYLU.'],[14.6,'LYLU','Alors on saura s’il en manque un. On reviendra.'],[19.2,'CAR-14','J’ai le mur. Chaque trait.'],[22.6,'GAB-1','Ils ont allumé. Ils nous regardent partir.'],
],DUREE_DEPART=27.5;
function sousTitre(qui,texte){$('subtitle').replaceChildren();const b=document.createElement('b');b.textContent=qui+': ';b.style.color=qui==='GHJU'||qui==='GAB-1'?'#ff8fc4':'#81c7ff';$('subtitle').append(b,document.createTextNode(texte));$('subtitle').style.display='block';}
function beginExtraction(){running=false;heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();clearInput();document.body.classList.add('prison-extraction');$('notice').style.display='none';document.exitPointerLock?.();hud.setVisible(false);pause.setVisible(false);story=[];line=null;evacuation={age:0,y:aircraft?.position.y||6.12,dialogue:-1};rig.model.root.visible=true;weapon.visible=false;$('subtitle').style.display='none';
 // Un appui long n'est pas demandé : une action après deux secondes passe la scène.
 const passer=e=>{if(!evacuation||evacuation.age<2||e.type==='keydown'&&!['Space','Enter','KeyF'].includes(e.code))return;evacuation.age=Math.max(evacuation.age,DUREE_DEPART);};evacuation.passer=passer;addEventListener('keydown',passer);addEventListener('pointerdown',passer);}
function stepExtraction(dt){const ev=evacuation;if(!ev)return;ev.age+=dt;const t0=Math.max(0,ev.age-9.2),lift=t0<3?t0*t0*.24:2.16+(t0-3)*1.44;poseGoeland(ev.y+lift,dt,true);const gy=lift,prig=rig.model.root,g=ghju.model.root;
 // Reuse the stock N16 suspension pose and its real harness contact points.
 for(const [i,actor] of [ghju.model,rig.model].entries()){const h=goelandHarnesses[i];actor.root.position.set(h.x,gy,-80+h.z-.25);actor.root.rotation.y=Math.PI;actor.root.visible=true;actor.gun.visible=false;const grip=Math.min(1,ev.age/.7),contacts=h.gripTargets();const fall={w:grip,poids:{suspendu:1},temps:ev.age,vent:.1,virage:0,sol:false,gripTargets:contacts,gripMix:grip,suspensionBlend:Math.min(1,lift/.8)};actor.animate(ev.age,false,0,0,0,Math.max(dt,1/60),{campaignClock:true,moving:false,speed:0,airborne:lift>.015,verticalSpeed:lift>0?1.25:0,jetpack:false,fall,bareHead:true});}
 // The three accessible detainees are safely aboard their extraction vehicle;
 // leave the five others exactly where they were in their closed cells.
 let cIndex=2;for(const c of civilians)if(c.liberated){const h=goelandHarnesses[cIndex++];c.actor.root.visible=true;c.actor.root.position.set(h.x,gy,-80+h.z-.2);c.actor.root.rotation.y=Math.PI;c.actor.setIntent({armed:false,vx:0,vz:0,crouch:false,sit:lift>.1,sitDrop:.14});c.actor.update(dt);holdPrisonDetainee(T,c.actor,h,Math.min(1,ev.age/.7));}
 gaby.update(dt,{game,camera,active:true,escort:true,communicationsEnabled:false,assistance:false,followPlayer:{...game.player,x:g.position.x,z:g.position.z-1.5,elevation:gy+.25,yaw:Math.PI}});companion.update(dt,{game,camera,active:true,escort:true,communicationsEnabled:false,assistance:false,followPlayer:{...game.player,x:prig.position.x,z:prig.position.z-1.5,elevation:gy+.25,yaw:Math.PI}});
 const e=ev.age,doux=(a,b)=>{const t=clamp((e-a)/(b-a),0,1);return t*t*(3-2*t);};
 if(e<5){camera.fov=50;camera.position.set(-3.6+e*.12,1.75,-84.9);camera.lookAt(.5,2.9+e*.10,-66);}
 else if(e<11.2){camera.fov=33;camera.position.set(.42-(e-5)*.07,1.66+lift,-77.9);camera.lookAt(0,1.50+lift,-80.25);}
 else if(e<19){const q=doux(11.2,19);camera.fov=46;camera.position.set(-15.5-q*6,5.5+lift*.75,-97-q*14);camera.lookAt(1.5,5.0+lift*.46,-72);}
 else{const q=doux(19,DUREE_DEPART);camera.fov=42;camera.position.set(-7-q*7,16+q*18,-108-q*34);camera.lookAt(0,5.5,-66+q*20);}
 camera.updateProjectionMatrix();decor.fenetres(clamp((e-12.5)/11.5,0,1));
 for(const c of cadence.step(dt,foyersDesCoups({z:-80,stage:10})))if(soundEnabled)sonCoups?.frapper(c,{x:0,z:-76,elevation:0},0,{gain:1-.75*doux(12,26)});
 let d=-1;DEPART.forEach((l,i)=>{if(e>=l[0])d=i;});if(d!==ev.dialogue){ev.dialogue=d;if(d>=0)sousTitre(DEPART[d][1],DEPART[d][2]);}
 if(e>DUREE_DEPART){removeEventListener('keydown',ev.passer);removeEventListener('pointerdown',ev.passer);evacuation=null;$('subtitle').style.display='none';void finish();}
}
function pressure(dt){
 if(state.stage!==8)return;
 const alive=game.enemies.filter(e=>e.hp>0).length;
 if(game.time>=nextPressure&&alive<5){nextPressure=game.time+4.5;const n=game.nextId%2;deployGuards([{x:n?-1.7:1.75,z:-25,y:0,form:'stalker'},{x:n?1.4:-1.4,z:-30,y:0,form:'scuttler'}].slice(0,5-alive));}
}
function context(){return {doorsMoving:pendingDoors.size>0,evacReady:convoyReady,aircraftReady,detaineesReady};}
function clearPressure(){retireContainedEnemies(game,state.stage,ISOLATION.every(name=>(doors.get(name)?.f??1)<.01));}
function pressureWarning(){if(state.stage!==8)return;$('notice').textContent='ALERTE · ORDRE ENVOIE DES RENFORTS';$('notice').style.display='block';alarmAt=game.time+5;if(!soundEnabled)return;audioReady();if(!audio)return;try{for(let i=0;i<5;i++){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.42;o.type='sine';o.frequency.value=i%2?520:760;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.34);}}catch{}}
function clearActors(){for(const o of enemyMeshes.values())o.removeFromParent();enemyMeshes.clear();for(const o of bulletMeshes.values())o.removeFromParent();bulletMeshes.clear();destruction?.reset();fx?.reset();}
function checkpoint(){
 escort.reset(state.stage,state.stage>=8&&state.ghjuHandoff!==false);removeEscortVisual();escortBeat=null;escortFlashUntil=nextEscortBeat=0;
 coastSurf?.mute();footfalls.reset();
 if(sphereBusy())companion?.reset?.();spherePuzzles?.reset();sphereView=null;document.body.classList.remove('prison-sphere-control');if(sphereOpticLight)sphereOpticLight.intensity=0;refreshSphereIndicators();
 const cp=state.coast<COAST_DONE?coastCheckpoint(state):state.approach===0?{x:0,z:151,y:0}:state.approach===1?{x:0,z:126.1,y:3.55}:CHECKPOINTS[state.stage];configureGame();clearActors();for(const s of scannerActors){s.actor=null;s.line.visible=false;}pendingDoors.clear();syncDoors(true);
 Object.assign(game.player,{x:cp.x,z:cp.z,elevation:cp.y,grounded:true,verticalSpeed:0,crouched:state.stage===1&&cp.z<=112});
 yaw=0;pitch=0;stageTime=0;tours=0;tourAt=-9;cadence.reset();decor.fenetres(0);mantleAssist=null;grappleFlight=false;activeAnchor=null;ladderActive=null;coastLedgeActive=null;versPrise=null;coastJetUsed=false;syncFPSClimbHands(false);isolationReveal=0;suspicion=0;alarmAt=0;convoyReady=false;aircraftReady=false;aircraftAge=state.stage>=10?1:0;evacuation=null;rig.model.setLevel(game.suitStage||suits.rescuer);weapon.userData.setVariant(game.weaponIndex);resetCampaignHeroMotion(game);spawnSector();game.drainEvents();pressureWarning();
 story=state.coast<COAST_DONE?(state.coast===0?[COAST_STORIES[0],COAST_STORIES[1]]:[COAST_STORIES[Math.min(state.coast+1,COAST_STORIES.length-1)]]):state.approach<2?[[state.approach===0?'GAB-1':'CAR-14',state.approach===0?'La prison se trouve à la frontière de Vesper. Deux ancrages donnent accès au toit.':'Utilise le second ancrage pour rejoindre le toit.']]:[...STORIES[state.stage]];line=null;lineTimer=0;save();
 updateCamera();updateActors(0);updateHUD();placeStoryActors(0,true);
}
// Fictional manual sphere command: the hero stays put while the world keeps running.
// A local route never pauses the campaign clock, scanners or enemy animation.
// The original escort model is flown along a radius-checked Blender route.
function setupSphereIndicators(){
 const VOYANTS={'vent-hatch':'ind-vent',surveillance:'ind-surv','sewer-in':'ind-in','sewer-out':'ind-out'};
 for(const spec of manifest.spherePuzzles){if(!VOYANTS[spec.id])throw Error('Voyant Blender manquant : '+spec.id);sphereIndicators.set(spec.id,VOYANTS[spec.id]);}
 refreshSphereIndicators();
}
// Les zones arrivent au fil du parcours : chaque voyant est réglé dès qu'il existe.
function refreshSphereIndicators(){
 for(const [id,nom] of sphereIndicators)decor.voyant(nom,spherePuzzleSolved(state,id)||!!(spherePuzzles?.id===id&&spherePuzzles.activated));
}
function sphereApproach(origin,spec){
 const p=game.player,head=[p.x,p.elevation+(p.crouched?1.05:1.60),p.z],high=[p.x,p.elevation+2.03,p.z];
 const candidates=[[],[head],[head,high],[high]],v=a=>({x:a[0],y:a[1],z:a[2]});
 for(const intermediate of candidates){
  const path=[origin,...intermediate,spec.path[0]];
  if(path.every((q,i)=>!i||prisonCameraFraction(v(path[i-1]),v(q),game.obstacles,spec.radius)>=.999))return intermediate;
 }
 return null;
}
function startSphereControl(){
 const p=game.player,spec=spherePuzzles?.near(state,p),root=companion?.root;
 if(!spec||!root||p.mantle||ladderActive||mantleAssist||game.grapple.phase!=='idle')return false;
 // A hidden escort (e.g. ventilation) can start from an authorised player-side
 // launch point. The same swept-radius check still validates the approach.
 let origin=root.position.toArray(),approach=root.visible?sphereApproach(origin,spec):null;
 if(!root.visible){
  const launches=[[p.x,p.elevation+(p.crouched?1.05:1.60),p.z],[p.x,p.elevation+2.03,p.z]];
  for(const candidate of launches){const checked=sphereApproach(candidate,spec);if(checked){origin=candidate;approach=checked;break;}}
 }
 if(!approach){$('hint').textContent='Rapproche-toi de la bouche pour dégager CAR-14.';return false;}
 if(!spherePuzzles.start(state,p,origin,approach))return false;
 sphereView={age:0,from:camera.position.clone(),fromQ:camera.quaternion.clone(),entryHead:new T.Vector3(p.x,p.elevation+(p.crouched?1.05:1.55),p.z),lookYaw:0,lookPitch:0,returning:false,flash:0,actionReleased:false};
 clearInput();hud.reset?.();heroAudio.stop();footfalls.reset();heldFire=mouseAim=jump=crouch=melee=charge=fireEdge=false;
 if(game.planarVelocity)game.planarVelocity.x=game.planarVelocity.z=0;
 if(!root.visible){root.position.set(...origin);root.visible=true;}
 weapon.visible=false;rig.model.root.visible=true;document.body.classList.add('prison-sphere-control');updateHUD();return true;
}
function sphereCommandAction(){
 if(!spherePuzzles?.active||!sphereView||sphereView.returning||sphereView.age<.35||!sphereView.actionReleased)return;
 const action=spherePuzzles.interact();
 if(action==='activated'){sphereView.flash=.68;refreshSphereIndicators();if(spherePuzzles.id==='surveillance')for(const s of cameraScanners)if(s.name==='Camera_Control')s.line.visible=false;}
 updateHUD();
}
function commitSphereResult(result){
 if(result.success){
  const rule=spherePuzzleRule(result.id);
  if(rule.key){state=markSpherePuzzleSolved(state,result.id);save();}
  else commitPrisonObjective(advancePrisonState(state,game.enemies.filter(e=>e.hp>0).length,game.player,context()));
 }
 refreshSphereIndicators();
}
function sphereHUD(){
 const bouton=globalThis.matchMedia?.('(pointer:coarse)').matches?'ACTION':'R1';
 const rule=spherePuzzleRule(spherePuzzles?.id),phase=spherePuzzles?.phase,progress=spherePuzzles?.progress||0;
 const action=sphereView?.returning?null:spherePuzzles?.action();
 const detail=sphereView?.returning?'Retour au joueur':phase==='armed'?'Interface PINK validée · '+bouton+' pour revenir':phase==='return'?'Retour de CAR-14':phase==='cancel'?'Intervention annulée · retour de CAR-14':spherePuzzles?.atTerminal?'Cible atteinte · '+bouton+' pour valider':'Contrôle CAR-14 · '+Math.round(progress*100)+' %';
 $('objective').textContent=rule?.label||'CAR-14';$('hint').textContent=sphereView?.returning?'Reprise du contrôle de LYLU.':'Joystick avant/arrière · regard caméra · '+bouton+' au coffret ou retour. LYLU reste sur place ; le monde continue.';
 hud.setObjective({label:'INTERLUDE · LE PRIX DU CHOIX',detail});hud.setContext(action);$('prompt').style.display=action?'block':'none';if(action)$('prompt').textContent=(bouton==='R1'?'ACTION / R1 · ':'ACTION · ')+action;
 $('timer').hidden=false;$('timer-label').textContent=detail;$('timer-bar').style.width=Math.round(progress*100)+'%';$('timer-bar').style.background='#69bbff';
}
const sphereFace=new T.Matrix4(),sphereLocalLook=new T.Quaternion(),sphereUp=new T.Vector3(),sphereDir=new T.Vector3(),sphereTarget=new T.Vector3(),sphereQuat=new T.Quaternion(),sphereCameraTarget=new T.Vector3();
// Les trois lampes de l'arme en main sont fixées à la caméra : arme rangée (commande de la sphère), elles brûlaient les conduits. On règle leur force, jamais leur nombre.
let lampesArme=null;
function forceLampesArme(k){if(!lampesArme){lampesArme=[];scene.traverse(o=>{if(o.isLight&&o.name.startsWith('viewmodel'))lampesArme.push([o,o.intensity]);});if(!lampesArme.length){lampesArme=null;return;}}for(const [o,i] of lampesArme)o.intensity=i*k;}
// La torche automatique des sphères est réglée pour quinze mètres : à trente centimètres d'une tôle, elle brûle l'image.
const adoucirTorches=max=>{for(const o of scene.children)if(o.isLight&&o.userData.companionLight)o.intensity=Math.min(o.intensity,max);};
function placeControlledSphere(pose,dt){
 const course=spherePuzzles.snapshot();if(course&&(course.phase==='manual'||course.phase==='armed'))pose=poseDevantCoffret(course.id,pose,course.total-course.distance);
 const root=companion.root;root.visible=true;root.position.set(...pose.position);
 sphereDir.set(...pose.direction).normalize();sphereTarget.copy(root.position).add(sphereDir);
 sphereUp.set(0,Math.abs(sphereDir.y)>.94?0:1,Math.abs(sphereDir.y)>.94?1:0);
 sphereQuat.setFromRotationMatrix(sphereFace.lookAt(sphereTarget,root.position,sphereUp));
 root.quaternion.slerp(sphereQuat,1-Math.exp(-dt*16));root.updateMatrixWorld(true);companion.preview?.(dt);
 // Camera near the actual front optic, inside the validated .20m swept radius.
 sphereCameraTarget.copy(root.position).addScaledVector(sphereDir,.16);
 sphereQuat.setFromRotationMatrix(sphereFace.lookAt(root.position,sphereTarget,sphereUp));
 sphereLocalLook.setFromEuler(new T.Euler(sphereView.lookPitch,sphereView.lookYaw,0,'YXZ'));sphereQuat.multiply(sphereLocalLook);
 const blend=Math.min(1,sphereView.age/.30),smooth=blend*blend*(3-2*blend);
 if(blend<1){
  const a=blend<.5?sphereView.from:sphereView.entryHead,b=blend<.5?sphereView.entryHead:sphereCameraTarget,t=blend<.5?blend*2:(blend-.5)*2,u=t*t*(3-2*t);
  camera.position.copy(a).lerp(b,u);const safe=prisonCameraFraction(a,camera.position,[...game.obstacles,...cameraFloorBoxes],.07);if(safe<1){const desired=camera.position.clone();camera.position.copy(a).lerp(desired,safe);}camera.quaternion.copy(sphereView.fromQ).slerp(sphereQuat,smooth);
 }
 else{camera.position.copy(sphereCameraTarget);camera.quaternion.slerp(sphereQuat,1-Math.exp(-dt*15));}
 if(sphereOpticLight)sphereOpticLight.intensity=.42*smooth;
 adoucirTorches(.9);
 if(camera.fov!==74){camera.fov=74;camera.updateProjectionMatrix();}weapon.visible=false;rig.model.root.visible=true;
}
function drainPrisonEvents(){
 const p=game.player;
 for(const e of game.drainEvents()){if(audio?.state==='running')try{playEnemyEvent(audio,e,{game,yaw});if(e.type==='shot')playLaserShot(audio,e,e.power||1,game.weapon.id);if(e.type==='impact')playLaserImpact(audio,{surface:e.surface,distance:Math.hypot(e.x-p.x,e.z-p.z),power:e.power});}catch{}fx.event(e);armor.handle(e);if(e.type==='shot')feel.fire(e.weapon||game.weapon.id,e.power||1,aimBlend>.5);if(e.type==='over'){running=false;clearInput();showMissionFailure({onResume:()=>{checkpoint();running=true;}});return false;}}
 return true;
}
function advanceSphereWorld(dt){
 // Advance the same simulation with neutral hero controls. The camera and
 // authored sphere movement remain separate from the stationary hero.
 game.step(dt,{x:0,z:0,yaw,moveYaw:yaw,sprint:false,jump:false,jumpPressed:false,crouchToggle:false});
 stageTime+=dt;pressure(dt);clearPressure();updateScanners(dt);
 if(!sphereBusy()||!running)return false;
 updateActors(dt);if(!drainPrisonEvents())return false;
 fx.update(game,dt,camera);armor.update(game,dt);
 updateDoors(dt);placeStoryActors(dt);updateAircraft(dt);entendre(dt);updateStory(dt);
 return sphereBusy();
}
function stepSphereControl(dt,c,st){
 forceLampesArme(0);
 if(!sphereView)return;
 if(hud.isOpen)hud.reset?.();
 if(!advanceSphereWorld(dt))return;
 if(sphereView.returning){
  sphereView.age+=dt;const v=sphereView,b=Math.min(1,v.age/.36),smooth=b*b*(3-2*b);
  updateCamera();const target=camera.position.clone(),targetQ=camera.quaternion.clone();
  camera.position.copy(v.from).lerp(target,smooth);camera.quaternion.copy(v.fromQ).slerp(targetQ,smooth);
  const p=game.player,center={x:p.x,y:p.elevation+.9,z:p.z},safe=prisonCameraFraction(center,camera.position,[...game.obstacles,...cameraFloorBoxes]);
  if(safe<1)camera.position.set(center.x+(camera.position.x-center.x)*safe,center.y+(camera.position.y-center.y)*safe,center.z+(camera.position.z-center.z)*safe);
  if(sphereOpticLight)sphereOpticLight.intensity=.42*(1-smooth);
  weapon.visible=b>=1&&view==='fps';rig.model.root.visible=b<1||view==='third';
  if(b>=1){sphereView=null;document.body.classList.remove('prison-sphere-control');clearInput();jump=crouch=melee=charge=fireEdge=false;aimBlend=0;last=0;updateCamera();}
  updateHUD();return;
 }
 sphereView.age+=dt;
 // A reset of controller edges on entry must not replay a held R1 as cancel.
 if(!c.interactHeld&&!c.interact)sphereView.actionReleased=true;
 if(c.interact)sphereCommandAction();
 sphereView.lookYaw=clamp(sphereView.lookYaw-(c.lookX+st.lookX)*dt*1.1-(st.lookDX||0)*TOUCH_LOOK_YAW-(touch.step(dt)||0)*TOUCH_LOOK_HOLD,-.55,.55);
 sphereView.lookPitch=clamp(sphereView.lookPitch-(c.lookY+st.lookY)*dt*.9-(st.lookDY||0)*TOUCH_LOOK_PITCH,-.40,.40);st.lookDX=st.lookDY=0;
 const move=sphereView.age<.30?0:-clamp(c.moveZ+st.z,-1,1);
 const result=spherePuzzles.step(dt,move),pose=result?.pose||spherePuzzles.pose();if(pose)placeControlledSphere(pose,dt);
 if(sphereView.flash>0){sphereView.flash=Math.max(0,sphereView.flash-dt);const m=decor.voyant(sphereIndicators.get(spherePuzzles.id),true);m?.color.multiplyScalar(1+sphereView.flash*2.2);}
 if(result){const from=camera.position.clone(),fromQ=camera.quaternion.clone();sphereView={returning:true,age:0,from,fromQ,lookYaw:0,lookPitch:0};commitSphereResult(result);refreshSphereIndicators();}
 updateHUD();
}
function interact(){
 if(!running||paused||!game)return;
 if(sphereBusy()){sphereCommandAction();return;}
 if(pendingDoors.size||isolationReveal>0)return;
 if(ladderActive)return;if(game.grapple.phase!=='idle'&&game.grapple.phase!=='glide'&&!mantleAssist){game.toggleGrapple(aimRay());return;}if(state.coast>=COAST_DONE&&echelleProche()){startLadder();return;}if(state.coast<COAST_DONE){if(coastObjective(state)?.kind==='grapple'){launchApproachGrapple();return;}if(!objectiveAt(state,0,game.player,context()))return;const o=coastObjective(state);if(o.kind==='ledge')launchCoastLedge();else if(o.kind==='grapple')launchApproachGrapple();else if(o.kind==='jetpack')alignCoastJetpack();else if(o.kind==='walk')coastAdvance();return;}
 if(state.approach<2){launchApproachGrapple();return;}
 if(!state.repondu&&prochesDeLaConduite(game.player,state.stage)){repondre();return;}
 if(state.stage===8&&objectiveAt(state,0,game.player,context())){tournerLeVolant();return;}
 const required=requiredSpherePuzzle(state);
 if(required){if(spherePuzzles?.near(state,game.player))startSphereControl();return;}
 if(securityDoors?.request(game.player,securityAuthorized)){updateHUD();return;}
 const next=advancePrisonState(state,game.enemies.filter(e=>e.hp>0).length,game.player,context());commitPrisonObjective(next);
}
// Trois tours de volant : on ferme soi-même, et les coups continuent derrière.
const TOURS=[['GHJU','LYLU. Ils sont derrière.'],['LYLU','Les machines aussi. Si je laisse ouvert, elles prennent tout le monde.'],null];let tourAt=-9;
function tournerLeVolant(){
 if(game.time-tourAt<1.05)return;tourAt=game.time;tours++;const mot=TOURS[tours-1];if(mot){story=[mot];line=null;lineTimer=0;}grincer();
 if(tours<3){updateHUD();return;}
 commitPrisonObjective(advancePrisonState(state,game.enemies.filter(e=>e.hp>0).length,game.player,context()));
}
function grincer(){if(!soundEnabled||audio?.state!=='running')return;try{const t=audio.currentTime,o=audio.createOscillator(),f=audio.createBiquadFilter(),g=audio.createGain();o.type='sawtooth';o.frequency.setValueAtTime(46,t);o.frequency.linearRampToValueAtTime(31,t+.9);f.type='bandpass';f.frequency.value=230;f.Q.value=2.2;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.30,t+.08);g.gain.exponentialRampToValueAtTime(.0001,t+1.05);o.connect(f);f.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+1.1);}catch{}}
// Répondre sur la conduite du collecteur : ils s'arrêtent, puis reprennent, plus nombreux.
function repondre(){
 state=normalizeSpherePuzzleProgress({...state,repondu:true});save();cadence.taire(4.6);const p=game.player;if(soundEnabled)sonCoups?.frapper({motif:REPONSE,foyer:{x:CONDUITE.x,y:CONDUITE.y,z:p.z,force:1}},p,yaw);feel.fire('pistol',.25,false);
 story=[['LYLU','On est là.'],['CAR-14','Ils se sont arrêtés.'],['CAR-14','Écoute. Ils reprennent. Tous.']];line=null;lineTimer=0;updateHUD();
}
const libreDeGHJU=()=>state.stage>=8||state.stage===7&&Math.hypot(game.player.x-3.4,game.player.z+37)<3.4;
function entendre(dt){
 if(state.coast<COAST_DONE)return;const p=game.player;
 for(const c of cadence.step(dt,foyersDesCoups({z:p.z,stage:state.stage,repondu:!!state.repondu,libre:libreDeGHJU()})))if(soundEnabled)sonCoups?.frapper(c,p,yaw);
}
function commitPrisonObjective(next){
 if(next===state)return false;
 const previousStage=state.stage;
 state=normalizeSpherePuzzleProgress(next);if(previousStage===7&&state.stage===8){state.ghjuHandoff=false;escort.beginRelease();escortBeat=null;removeEscortVisual();}refreshSphereIndicators();if(state.stage===9){isolationReveal=1.85;$('notice').textContent='PORTE BLINDÉE · VERROUILLAGE';$('notice').style.display='block';alarmAt=game.time+2.6;}
 if(state.completed){beginExtraction();return;}
 save();stageTime=0;syncDoors();spawnSector();clearPressure();pressureWarning();if(state.stage===2&&priorVentView){chooseView(priorVentView);priorVentView=null;}if(state.stage>=3){suspicion=0;if(!detaineesReady)void ensureDetainees().catch(e=>{if(state.stage>=5)fail(e);});}if(state.stage>=6&&!goelandLoaded)void ensureGoeland().catch(e=>{if(state.stage>=9)fail(e);});
 story=[...STORIES[state.stage]];line=null;lineTimer=0;updateHUD();return true;
}
async function finish(){
 running=false;save();pause.setVisible(false);hud.setVisible(false);document.exitPointerLock?.();clearInput();
 try{const {finishPrisonRescue}=await import('./prison-campaign-route.js');const href=await finishPrisonRescue(returnCharacter,{search:'?'+query.toString()});if(typeof href!=='string')throw Error('Destination de campagne invalide');showMissionResult({kind:'success',mission:'prison',characterId:hero,title:'Prison évacuée',description:'L’extraction a réussi. Le refuge attend ton retour.',actions:[{label:campaign?'Retour au refuge':'Retour aux chapitres',href}]});}
 catch(e){$('shade').style.display='grid';$('panel-title').textContent='Prison évacuée';$('panel-text').textContent='Sauvegarde locale de l’interlude effectuée. Retour au refuge indisponible : '+e.message;$('start').disabled=true;}
}
function updateHUD(){
 if(!game||!hud)return;
 const o=currentObjective(state),remaining=game.enemies.filter(e=>e.hp>0).length;
 $('objective').textContent=o.label;$('hint').textContent=o.hint;
 hud.update(game);
 const rule=spherePuzzleRule(requiredSpherePuzzle(state));
 if(sphereBusy()){sphereHUD();return;}
 if(rule)$('hint').textContent=rule.hint;
 hud.setObjective({label:'INTERLUDE · LE PRIX DU CHOIX',detail:(rule?rule.label+' · CAR-14':o.label)+(state.stage===5&&!detaineesReady?' · CHARGEMENT DES DÉTENUS':state.stage===8&&!convoyReady?' · ATTENDRE LE GROUPE':remaining?' · '+remaining+' gardiens':'')});
 const near=state.coast>=COAST_DONE&&echelleProche();const target=coastObjective(state)?.kind==='grapple'?manifest.grapples?.find(g=>g.name===coastObjective(state).name):state.coast>=COAST_DONE&&state.approach<2?manifest.grapples?.[state.approach]:null;const gp=game.player,grappleAction=target&&Math.hypot(target.anchor[0]-gp.x,target.anchor[1]-gp.elevation,target.anchor[2]-gp.z)<18? 'Grappin · ancrage visible':null;const action=ladderActive?null:game.grapple.phase!=='idle'&&game.grapple.phase!=='glide'?'Relâcher le grappin':near?(near.side==='up'?'Monter à l’échelle':'Descendre à l’échelle'):rule&&(state.repondu||!prochesDeLaConduite(gp,state.stage))?(spherePuzzles?.near(state,gp)?'Prendre le contrôle de CAR-14':null):securityDoors?.prompt(gp,securityAuthorized)||(!state.repondu&&prochesDeLaConduite(gp,state.stage)?'Répondre sur la conduite':null)||(a=>a&&state.stage===8?a+' · tour '+(tours+1)+' sur 3':a)(objectiveAt(state,remaining,gp,context()))||grappleAction;hud.setContext(action);if(state.coast<COAST_DONE||state.approach<2){$('hint').textContent=near?'Action tactile / R1 : '+(near.side==='up'?'monter':'descendre')+' à l’échelle.':o.hint;}
 if(state.stage===8&&!escort.snapshot().armed)$('hint').textContent='Rejoins GHJU près de la cellule pour lui remettre le pistolet de secours.';
 $('prompt').style.display=action?'block':'none';if(action)$('prompt').textContent='ACTION / R1 · '+action;
 const bar=$('timer');bar.hidden=state.stage>2||state.approach<2;document.body.classList.toggle('prison-stealth',!bar.hidden);if(state.stage<=2&&state.approach>=2){$('timer-label').textContent=suspicion>.1?'REPÉRAGE · '+Math.round(suspicion*100)+' %':'SURVEILLANCE · DISCRET';$('timer-bar').style.width=Math.round(suspicion*100)+'%';$('timer-bar').style.background=suspicion>.5?'#ff5362':'#69bbff';}
}
function updateStory(dt){
 if(line){lineTimer-=dt;if(lineTimer<=0){line=null;$('subtitle').style.display='none';}}
 if(!line&&story.length){line=story.shift();lineTimer=Math.max(2.5,line[1].length*.055);$('subtitle').replaceChildren();const b=document.createElement('b');b.textContent=line[0]+': ';b.style.color=line[0]==='GHJU'||line[0]==='GAB-1'?'#ff8fc4':'#81c7ff';$('subtitle').append(b,document.createTextNode(line[1]));$('subtitle').style.display='block';}
}
function updateCamera(){if(!game||!rig)return;
 const p=game.player,eye=1.71,optic=weaponOptic(game.weapon),normal=view==='fps'?72:64;
 camera.fov=normal+(optic?(magnifiedFov(normal,optic.magnification)-normal)*aimBlend:0);
 camera.rotation.set(pitch+feel.state.pitch*.18,yaw+feel.state.yaw*.07,0,'YXZ');
 const stance=visualStance(camera,p,game.time,{obstacles:game.obstacles,standing:eye});
 if(view==='fps'){resetShoulderBoom(camera);camera.position.set(p.x,p.elevation+eye-.55*stance,p.z);applyFPSCameraMotion(camera,game,{yaw,active:running&&!paused});}
 else{const start={x:p.x,y:p.elevation+eye-.2-.45*stance,z:p.z},distance=3.0,end={x:p.x+Math.sin(yaw)*distance*Math.cos(pitch)+Math.cos(yaw)*.5,y:start.y-Math.sin(pitch)*distance+.18,z:p.z+Math.cos(yaw)*distance*Math.cos(pitch)-Math.sin(yaw)*.5};cover.cameraEnd(end);const f=smoothShoulderBoom(camera,shoulderClearance(start,end,game.obstacles),game.time,start);camera.position.set(start.x+(end.x-start.x)*f,start.y+(end.y-start.y)*f,start.z+(end.z-start.z)*f);}
 const center={x:p.x,y:p.elevation+Math.min(.9,eye-.55*stance),z:p.z},target={x:camera.position.x,y:camera.position.y,z:camera.position.z},safe=prisonCameraFraction(center,target,[...game.obstacles,...cameraFloorBoxes]);if(safe<1)camera.position.set(center.x+(target.x-center.x)*safe,center.y+(target.y-center.y)*safe,center.z+(target.z-center.z)*safe);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);weapon.visible=view==='fps'&&!game.player.mantle&&!ladderActive;rig.model.root.visible=view==='third';
}
function chooseView(next=view==='fps'?'third':'fps'){if(sphereBusy())return false;if(state.stage===1&&game?.player.z<112&&game.player.z>104&&next==='third')return false;view=next==='third'?'third':'fps';savePreferredView(view);resetCampaignHeroMotion(game);updateCamera();return true;}
function aimRay(){
 const forward=new T.Vector3();camera.getWorldDirection(forward);const far=camera.position.clone().addScaledVector(forward,90);let near=1;
 for(const box of game.obstacles){const h=shotIntersection(camera.position,far,box);if(h!==null&&h<near)near=h;}
 for(const e of game.enemies){const h=traceEnemyHit(camera.position,far,e);if(h&&h.t<near)near=h.t;}
 const target=camera.position.clone().lerp(far,near),gun=view==='third'?rig.model.gun:weapon,origin=new T.Vector3(),muzzle=gun?.userData?.flashFor?.(game.nextDualHand)||gun?.userData?.flash;
 if(view==='third'&&readTpsMuzzle(T,rig.model,game.nextDualHand,origin)){}
 else if(muzzle){muzzle.updateWorldMatrix(true,false);muzzle.getWorldPosition(origin);}
 else origin.copy(camera.position).addScaledVector(forward,.23);
 const direction=target.clone().sub(origin);return {origin,direction:direction.dot(forward)>.02?direction.normalize():forward};
}
const bulletCore=new T.SphereGeometry(.055,6,4),bulletMat={hostile:new T.MeshBasicMaterial({color:0xff4659,toneMapped:false}),friendly:new T.MeshBasicMaterial({color:0x8fd0ff,toneMapped:false})};
function updateActors(dt){
 const alive=new Set();
 for(const e of game.enemies){if(e.hp<=0)continue;alive.add(e.id);let model=enemyMeshes.get(e.id);if(!model){model=factory.create(e.elite,e.ranged,e.form);enemyMeshes.set(e.id,model);scene.add(model);}model.position.set(e.x,e.elevation,e.z);model.rotation.y=e.yaw||0;model.userData.animate?.(game.time,e.phase,true,e,game.time);destruction.mark(e,model,dt);}
 for(const [id,m] of enemyMeshes)if(!alive.has(id)){if(game.events.some(e=>e.type==='kill'&&e.id===id))destruction.kill(m,{id,form:m.userData.form,x:m.position.x,z:m.position.z,groundY:robotFallGround(game,m.position.x,m.position.y,m.position.z)});else m.removeFromParent();enemyMeshes.delete(id);}destruction.update(dt);
 const shots=new Set();for(const b of game.bullets){shots.add(b.id);let m=bulletMeshes.get(b.id);if(!m){m=new T.Mesh(bulletCore,b.hostile?bulletMat.hostile:bulletMat.friendly);scene.add(m);bulletMeshes.set(b.id,m);}m.position.set(b.x,b.y,b.z);}
 for(const [id,m] of bulletMeshes)if(!shots.has(id)){m.removeFromParent();bulletMeshes.delete(id);}
}
function moveActor(pos,tx,tz,dt,speed){const dx=tx-pos.x,dz=tz-pos.z,d=Math.hypot(dx,dz);if(d<.05)return {vx:0,vz:0};const n=Math.min(d,speed*dt),vx=dx/d*n/Math.max(dt,.001),vz=dz/d*n/Math.max(dt,.001);pos.x+=vx*dt;pos.z+=vz*dt;return {vx,vz};}
// Disposable display-only clone of the game's approved sidearm. Shared
// meshes/materials are retained by the existing gun factory, never disposed here.
function removeEscortVisual(){escortVisual?.removeFromParent();escortVisual=null;}
const escortFrom=new T.Vector3(),escortTo=new T.Vector3(),escortQ1=new T.Quaternion(),escortQ2=new T.Quaternion();
function animateEscortHandoff(m,beat){
 if(beat.mode!=='handoff'||beat.handed||!m.root.visible||beat.progress<=0){removeEscortVisual();return;}
 if(!escortVisual){escortVisual=(rig.model.gun?.userData?.createStowed||weapon.userData.createStowed)?.(0);if(!escortVisual)return;escortVisual.name='Prison / remise du pistolet de secours';scene.add(escortVisual);}
 const source=view==='third'?rig.model.gun:weapon;source.updateWorldMatrix(true,false);m.gun.updateWorldMatrix(true,false);
 source.getWorldPosition(escortFrom);source.getWorldQuaternion(escortQ1);m.gun.getWorldPosition(escortTo);m.gun.getWorldQuaternion(escortQ2);
 const t=beat.progress*beat.progress*(3-2*beat.progress);escortVisual.position.copy(escortFrom).lerp(escortTo,t);escortVisual.position.y+=Math.sin(t*Math.PI)*.07;escortVisual.quaternion.copy(escortQ1).slerp(escortQ2,t);
}
function faceEscort(m,x,z,dt){const p=m.root.position;const target=Math.atan2(-(x-p.x),-(z-p.z)),d=target-m.root.rotation.y;m.root.rotation.y+=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-dt*5,dt*5);}
function placeStoryActors(dt,snap=false){
 if(temoin){const pp=game.player,vu=state.stage>=1&&state.stage<=2&&pp.z<112.4&&pp.z>102.5;temoin.root.visible=vu;if(vu){temoin.setIntent({armed:false,vx:0,vz:0,crouch:false,look:new T.Vector3(-3.6,7.3,106.3)});temoin.update(dt);}}
 if(!ghju)return;
 const m=ghju.model,pos=m.root.position;
 if(snap){pos.set(state.stage>=10?.9:state.stage>=9?.9:6.42,0,state.stage>=10?-67:state.stage>=9?-49:-37.5);m.root.rotation.y=-Math.PI/2;}
 const p=game.player,group=civilians.filter(c=>c.liberated);
 const beat=escort.step({stage:state.stage,dt,pos,player:p,doorOpen:state.opened.includes(CAPTIVE)&&!pendingDoors.has(CAPTIVE),free:(a,b)=>escortStepClear(a,b,game.obstacles),groupReady:group.length===3&&group.every(c=>c.actor.root.position.z<-44)});
 escortBeat=beat;
 const velocity=beat.velocity,moving=Math.hypot(velocity.vx,velocity.vz)>.02;
 if(state.stage<8){pos.set(6.42,0,-37.5);const vers=libreDeGHJU()?Math.PI/2:-Math.PI/2;let d=vers-m.root.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));m.root.rotation.y+=clamp(d,-dt*3.2,dt*3.2);}
 else if(moving)m.root.rotation.y=Math.atan2(-velocity.vx,-velocity.vz);
 else if(beat.mode==='handoff'||beat.mode==='rendezvous')faceEscort(m,p.x,p.z,dt);
 else if(beat.defending)faceEscort(m,.95,-35,dt);
 if(beat.handed){state.ghjuHandoff=true;save();story.unshift(['LYLU','Tiens, le pistolet de secours.'],['GHJU','Je couvre le groupe. Fais-les passer.']);}
 // A cinematic, game-only support beat. Use the existing virtual companion
 // feedback/HP event (never modify the player's aim, ammunition or inventory).
 // The held pose does not discharge through walls or after the isolation.
 let supportVisual=null;
 if(beat.defending&&dt>0&&game.time>=nextEscortBeat){
  nextEscortBeat=game.time+1.15;
  const target=game.enemies.find(e=>e.hp>16&&e.z>-46&&Math.hypot(e.x-pos.x,e.z-pos.z)<12&&!game.blocked({x:pos.x,y:1.04,z:pos.z},{x:e.x,y:e.elevation+(e.aimHeight||1),z:e.z}));
  if(target){const at={x:target.x,y:target.elevation+(target.aimHeight||1),z:target.z};faceEscort(m,target.x,target.z,dt);game.damageEnemy(target,4,at,'torso',1,{companion:true,x:pos.x,z:pos.z,elevation:0});escortFlashUntil=game.time+.15;supportVisual=at;}
 }
 m.root.visible=state.stage>=5&&Math.hypot(p.x-pos.x,p.z-pos.z)<(profile.phone?25:38);
 m.gun.visible=beat.armed&&state.stage>=8&&!evacuation;
 const firing=beat.defending&&game.time<escortFlashUntil;
 if(m.root.visible)m.animate(game.time,moving,Number(firing)*.14,0,Number(firing),Math.max(dt,1/60),{moving,speed:Math.hypot(velocity.vx,velocity.vz),velocity:{x:velocity.vx,y:0,z:velocity.vz},campaignClock:true,presentationSnap:snap,crouched:beat.crouched,defending:beat.defending,aim:beat.defending,firing,receive:beat.mode==='handoff'?beat.progress:0});
 if(supportVisual&&m.root.visible&&m.gun.visible){
  // Reuse the game's bounded cosmetic laser/impact pool for this authored
  // companion beat. No projectile or weapon behaviour is constructed here.
  m.gun.updateWorldMatrix(true,false);const origin=m.gun.getWorldPosition(escortTo).clone();
  const color=0xff70b9;fx?.event({type:'partner-shot',hero:'ghju',origin,weapon:'r9',power:.55,color});
  fx?.event({type:'impact',...supportVisual,trailStart:origin,weapon:'r9',power:.55,color,surface:'robot',enemy:true,hostile:false});
 }
 animateEscortHandoff(m,beat);
 for(const c of civilians){
  if(!c.liberated){c.actor.root.position.set(c.x,c.y||0,c.z);const pp=game.player;c.actor.root.visible=state.stage>=5&&state.stage<=9&&Math.hypot(pp.x-c.x,pp.z-c.z)<(profile.phone?21:34);c.actor.setIntent({armed:false,vx:0,vz:0,crouch:c.rank%2===0,look:new T.Vector3(pp.x,pp.elevation+1.5,pp.z)});if(c.actor.root.visible)c.actor.update(dt);continue;}
  let angle=c.x>0?Math.PI/2:-Math.PI/2,vx=0,vz=0;
  // Three authored survivors, each with a separate lane/end point. They
  // wait for their own moving cell door, rather than crossing sealed mesh.
  const side=[-1.10,1.10,-.18][c.rank]??Math.sign(c.x);
  const endOffset=[0,.58,1.16][c.rank]??0;
  const underStair=c.rank===0&&c.actor.root.position.x<-1.34&&Math.abs(c.actor.root.position.z+16)<.72;
  if(snap){const released=state.stage>=8;c.actor.root.position.set(released?side:c.x,0,state.stage>=10?-67+endOffset:state.stage>=9?-50+endOffset:released?-42+endOffset:c.z);}
  if(state.stage<7)c.actor.root.position.set(c.x,0,c.z);
  else if(!pendingDoors.has(c.door)&&(state.stage>=8||stageTime>2+c.rank*.36)){
   const p=c.actor.root.position,delta=side-p.x,before={x:p.x,y:p.y,z:p.z};
   if(Math.abs(delta)>.08){const v=moveActor(p,side,p.z,dt,underStair?1.0:1.8);vx=v.vx;angle=vx>0?-Math.PI/2:Math.PI/2;}
   else{angle=0;const limit=(state.stage===7?-42:state.stage===8?-50.1:state.stage===9?-62:-80.1)+endOffset;const v=moveActor(p,side,limit,dt,1.8);vz=v.vz;}
   if(!escortStepClear(before,p,game.obstacles,.20,underStair?.98:1.5)){p.set(before.x,before.y,before.z);vx=vz=0;}
  }
  c.actor.root.visible=state.stage>=5&&Math.hypot(game.player.x-c.actor.root.position.x,game.player.z-c.actor.root.position.z)<(profile.phone?24:36);c.actor.root.rotation.y=angle;c.actor.setIntent({armed:false,vx,vz,crouch:state.stage<7||underStair});if(c.actor.root.visible)c.actor.update(dt);
 }
 convoyReady=detaineesReady&&civilians.filter(c=>c.liberated).length===3&&state.stage===8&&escort.snapshot().armed&&pos.z<-48.5&&civilians.filter(c=>c.liberated).every(c=>c.actor.root.position.z<-48.5);
 aircraftReady=state.stage===10&&goelandLoaded&&aircraftAge>3.2&&pos.z<-78.5&&civilians.filter(c=>c.liberated).every(c=>c.actor.root.position.z<-78.5);
}
let captiveVisual=null;
function ensureDetainees(){if(!detaineePromise)detaineePromise=(async()=>{const result=await Promise.all([captiveVisual??=import('./prison-ghju-civil.js').then(({createPrisonCivilGhju})=>createPrisonCivilGhju(scene,{phone:profile.phone,createSidearm:()=>rig?.model.gun.userData.createStowed?.(0)})).catch(e=>{captiveVisual=null;throw e;}),loadCivilians()]);ghju=result[0];detaineesReady=civilians.length===PRISONER_PLAN.length;placeStoryActors(0,true);return detaineesReady;})().catch(e=>{detaineePromise=null;detaineesReady=false;throw e;});return detaineePromise;}
// Par la grille de la gaine, quelqu'un frappe sur sa conduite. On ne peut pas l'atteindre.
async function installerTemoin(){
 const [clips,corps]=await Promise.all([loadHumanClips(),loadHumanBody('civ_m09')]),a=createHumanActor('civ_m09',corps,clips,{seed:41});a.root.position.set(-2.35,6.3,106.42);a.root.rotation.y=-Math.PI/2;a.root.visible=false;scene.add(a.root);temoin=a;
}
async function loadCivilians(){
 const ids=[...new Set(PRISONER_PLAN.map(c=>c.id))],list=await Promise.all([loadHumanClips(),...ids.map(loadHumanBody)]),clips=list[0],bodies=new Map(ids.map((id,i)=>[id,list[i+1]]));
 civilians=PRISONER_PLAN.map((c,i)=>{const actor=createHumanActor(c.id,bodies.get(c.id),clips,{seed:71+i});scene.add(actor.root);return {...c,actor,rank:i};});
}
function audioReady(){if(!soundEnabled)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();coastNature=createNatureAudio(audio);coastSurf=createPrisonCoastSurf(audio);sonCoups=creerSonDesCoups(audio);setLaserAudioEnabled(audio,true);void loadRealLaserSample(audio);void loadCombatSamples(audio);}void audio.resume();footfalls.unlock(audio);}catch{}}
function clearInput(){keys.clear();touch?.reset();pad.reset();heldFire=mouseAim=fireEdge=sprintTouch=false;fireBuffer.reset();}
function setPaused(value){paused=value;running=!value;clearInput();if(value){heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();document.exitPointerLock?.();save();pause.show(false);}else{pause.hide(false);last=0;audioReady();}}
function perform(kind,value){if(!running||paused)return;if(sphereBusy()){if(kind==='interact')interact();return;}if(kind==='sprint')sprintTouch=!!value;else if(kind==='interact')interact();else if(kind==='grapple')game.toggleGrapple(aimRay());else if(kind==='melee')melee=true;else if(kind==='charge'||kind==='grenade')charge=true;else if(kind==='crouch')crouch=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();}
const lock=new T.Vector3();const suitLock=createSuit6TargetLock(T,{traceEnemyHit});
function step(dt,c){
 if(isolationReveal>0){isolationReveal=Math.max(0,isolationReveal-dt);updateDoors(dt);entendre(dt);camera.position.set(game.player.x,game.player.elevation+1.68,game.player.z);camera.lookAt(0,1.8,-46);weapon.visible=false;rig.model.root.visible=false;updateHUD();return;}
 const st=touch.state;if(c.pause){setPaused(true);return;}if(sphereBusy()){stepSphereControl(dt,c,st);return;}if(hud.isOpen){heldFire=false;fireBuffer.reset();return;}
 const sen=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 yaw-=(c.lookX*1.8+st.lookX*1.8)*sen*dt+(st.lookDX||0)*TOUCH_LOOK_YAW*sen+(touch.step(dt)||0)*TOUCH_LOOK_HOLD*sen;
 pitch=clamp(pitch-(c.lookY+st.lookY)*1.35*sen*dt-(st.lookDY||0)*TOUCH_LOOK_PITCH*sen,-1.15,.85);st.lookDX=st.lookDY=0;
 let x=clamp(c.moveX+st.x,-1,1),z=clamp(c.moveZ+st.z,-1,1);const aiming=mouseAim||st.aim||c.aim;
 aimBlend+=(Number(!!aiming)-aimBlend)*(1-Math.exp(-dt*14));document.body.classList.toggle('aiming',!!aiming);
 if(c.next)game.cycleWeapon();if(c.reload)game.reload();if(c.interact)interact();else if(c.companion&&!sphereBusy()&&spherePuzzles?.near(state,game.player))interact();if(!running||sphereBusy())return;
 if(grappleFlight&&game.grapple.phase==='hold'&&!mantleAssist)beginMantleAssist();else if(grappleFlight&&['idle','glide'].includes(game.grapple.phase)&&!mantleAssist){grappleFlight=false;activeAnchor=null;}if(coastLedgeActive&&game.player.mantle)holdCoastLedge(game.player.mantle,dt);if(state.coast<COAST_DONE&&coastObjective(state)?.kind==='ledge'&&(jump||c.jumpPressed))launchCoastLedge();
 if(versPrise){const p=game.player,[hx,,hz]=versPrise.ledge.hand;versPrise.reste-=dt;if(p.mantle||z>.3||versPrise.reste<-.3||coastObjective(state)?.name!==versPrise.ledge.name)versPrise=null;else if(!launchCoastLedge()&&versPrise){const cap=Math.atan2(-(hx-p.x),-(hz-p.z));yaw+=Math.atan2(Math.sin(cap-yaw),Math.cos(cap-yaw))*(1-Math.exp(-dt*9));x=0;z=-1;}}
 // Au-dessus du vide, le jetpack pousse à la vitesse de la course : en marchant, on percutait le palier juste sous le bord.
 const inVent=state.stage===1&&game.player.z<112.25&&game.player.z>103.75;if(inVent&&view==='third'){priorVentView='third';chooseView('fps');}
 const coastKind=coastObjective(state)?.kind,allowJump=!ladderActive&&!mantleAssist;const j=allowJump&&!inVent&&(jump||c.jump||st.jump),elan=coastKind==='jetpack'&&!game.player.grounded&&(game.player.jetpackActive||game.player.jetpackArmed),sprint=elan||!inVent&&!aiming&&(c.sprint||st.sprint||sprintTouch),cv=cover.step(game.player,game.obstacles,{dt,x,z,yaw,allow:view==='third'&&game.grapple.phase==='idle'&&!mantleAssist&&!ladderActive&&!game.player.mantle,jump:j,aim:aiming||heldFire||st.fire||c.fire});if(cv?.newYaw!=null)yaw=cv.newYaw;
 game.step(dt,{coverMove:cv,x:grappleFlight||mantleAssist||ladderActive||game.player.mantle?0:x,z:grappleFlight||mantleAssist||ladderActive||game.player.mantle?0:z,yaw,moveYaw:yaw,sprint:!cv&&sprint,jump:j,jumpPressed:allowJump&&(jump||c.jumpPressed),crouchToggle:crouch||c.crouchToggle,gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:!!(st.x||st.z)});jump=crouch=false;stageTime+=dt;if(!updateCoastAfterStep())return;heroAudio.update(game,soundEnabled);if(coastNature&&audio?.state==='running')coastNature.update({destination:audio.destination,enabled:state.coast<COAST_DONE,windGain:.17,position:game.player,yaw,shelter:0});pressure(dt);clearPressure();if(alarmAt&&game.time>alarmAt){$('notice').style.display='none';alarmAt=0;}updateScanners(dt);if(!running)return;feel.update(dt);updateCamera();
 if(!game.player.mantle&&!grappleFlight&&!mantleAssist&&!ladderActive&&(melee||c.melee)){camera.getWorldDirection(lock);game.melee(lock);}if(!game.player.mantle&&!grappleFlight&&!mantleAssist&&!ladderActive&&(charge||c.charge)){const a=aimRay();game.throwCharge(a.origin,a.direction);}melee=charge=false;
 if(fireEdge)fireBuffer.press(game.time);
 const firing=!game.player.mantle&&!grappleFlight&&!mantleAssist&&!ladderActive&&fireBuffer.requested(heldFire||st.fire||c.fire,game.weapon,game.time),model=rig.model,p=game.player;
 model.root.position.set(p.x,p.elevation,p.z);cover.place(model.root);model.root.rotation.y=cover.yaw(yaw);if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
 if(model.equipmentLevel!==game.suitStage)model.setLevel(game.suitStage);const travel=campaignHeroMotion(game,{dt,ground:view==='third',suppressed:view!=='third'});if(view==='third'||p.mantle||ladderActive)model.animate(game.time,travel.moving,feel.state.pitch,0,Number(firing),dt,{...heroFlightFlags(p),...travel,...(ladderActive?{mantle:{progress:.3+.18*Math.sin(ladderActive.elapsed*5),yaw:0,hands:[[-.28,p.elevation+1.4+.12*Math.sin(ladderActive.elapsed*5),ladderActive.l.z],[.28,p.elevation+1.4-.12*Math.sin(ladderActive.elapsed*5),ladderActive.l.z]]}}:{}),aim:!!aiming,firing:!!firing,...tpsAimFrame(T,{camera,enabled:true,aiming:aiming||firing,game,enemies:game.enemies})});
 syncFPSClimbHands(view==='fps'&&(!!p.mantle||!!ladderActive));if(p.mantle||ladderActive)weapon.visible=false;if(game.weapon.semiAuto&&fireEdge)game.triggerHeld=false;fireEdge=false;
 const before=game.ammo[game.weaponIndex];if(firing||game.charge>0){const a=aimRay();suitLock.fire(game,firing,dt,a.origin,a.direction);}else{game.triggerHeld=false;game.semiPending=false;}if(game.ammo[game.weaponIndex]<before)fireBuffer.consume();
 updateActors(dt);
 if(!drainPrisonEvents())return;
 const ads=flatSightPose(weaponOptic(game.weapon),aimBlend),held=feel.state;weapon.position.set(ads.x+held.yaw*.15,ads.y-held.kick*.18,ads.z+held.kick);weapon.rotation.set(held.pitch,held.yaw+ads.yaw,-held.yaw*.35+ads.roll);
 if(meleeKick(game))MELEE_POSE.apply(weapon,game);if(weapon.userData.index!==game.weaponIndex)weapon.userData.setVariant(game.weaponIndex);weapon.userData.setSight?.(aimBlend>.55,camera);weapon.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0,reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0});weapon.userData.setFlash?.(running,game.time);weapon.userData.animateHands?.(Number(firing),firing?.34:.18,game.reloadRemaining>0?.8:0,dt);
 fx.update(game,dt,camera);armor.update(game,dt);forceLampesArme(p.elevation>7.5&&p.z>=103.75&&p.z<=112.25?.4:1);const duct=p.elevation>7.5&&p.z>=103.75&&p.z<=112.25||state.coast<COAST_DONE&&!!p.mantle;companion.update(dt,{game,camera,escort:!duct,communicationsEnabled:false,reloadGun:duct?null:view==='third'?model.gun:weapon,audioContext:audio,sound:soundEnabled});if(p.elevation>7.5&&p.z>=103.75&&p.z<=112.25)adoucirTorches(9);gaby.update(dt,{game,camera,active:!duct,escort:!duct,assistance:false,communicationsEnabled:false,followPlayer:state.stage>=8?{...p,x:ghju.model.root.position.x,z:ghju.model.root.position.z,elevation:0,yaw:ghju.model.root.rotation.y}:{...p,x:p.x+.50},audioContext:audio,sound:soundEnabled});
 updateDoors(dt);placeStoryActors(dt);updateAircraft(dt);entendre(dt);updateHUD();updateStory(dt);const moving=Math.hypot(x,z)>.01,contact=coastGround(p,{moving,suppressed:!!ladderActive||!!mantleAssist||grappleFlight||game.grapple.phase!=='idle'});footfalls.update(dt,p,{active:soundEnabled,moving,...contact,room:()=> 'corridor'});
}
function tick(t){requestAnimationFrame(tick);if(failed)return;const dt=frameDelta(last?(t-last)/1000:1/60);last=t;
 try{const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});if(evacuation)stepExtraction(dt);else if(running&&!paused)step(dt,c);else if(paused&&c.pause)setPaused(false);const coastAudible=soundEnabled&&running&&!paused&&!document.hidden&&!evacuation&&!sphereBusy()&&!isolationReveal&&!hud?.isOpen&&state.coast<COAST_DONE;coastSurf?.update({enabled:coastAudible,position:game.player,yaw});if(!running||paused||document.hidden||evacuation||sphereBusy()||isolationReveal||hud?.isOpen)footfalls.reset();if(!framePending){const pz=game.player.z,air=decor.update(pz,game.time+(evacuation?.age||0),n=>doors.get(n)?.f||0,{camera,fin:!!evacuation,dt});decor.devancer(pz);if(cadre){weapon.visible=false;rig.model.root.visible=false;camera.position.set(...cadre.slice(0,3));camera.fov=cadre[6]||60;camera.updateProjectionMatrix();camera.lookAt(...cadre.slice(3,6));}if(decor.rendu.zones.size!==zonesVues){zonesVues=decor.rendu.zones.size;refreshSphereIndicators();}
  renderer.toneMappingExposure=decor.exposition;const wantedFar=air?4600:140;if(camera.far!==wantedFar){camera.far=wantedFar;camera.updateProjectionMatrix();}updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused,walls:game.obstacles,floor:game.player.elevation});const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);if(result?.then){framePending=true;result.then(()=>{framePending=false;}).catch(fail);}}}catch(e){fail(e);}}
function fail(e){if(failed)return;failed=true;running=false;heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();clearInput();console.error(e);showMissionInterruption({error:e,mission:'prison',characterId:hero,checkpoint:true,onReload:()=>location.replace(prisonResumeURL(location.href))});}
function recoverContext(e){if(failed)return;save();fail(e);}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
function attachControls(){
 // A real user gesture also unlocks ambient audio after autostart on Safari.
 const unlock=()=>{if(running&&!paused&&soundEnabled&&audio?.state!=='running')audioReady();};document.addEventListener('pointerdown',unlock,{capture:true,passive:true});document.addEventListener('keydown',unlock,{capture:true});
 touch=createPinkWarsTouch(canvas,{swipeLook:true,lookSurface:document,canStartLook:e=>running&&!paused&&!hud.isOpen&&!e.target?.closest?.('button,a,input,select,textarea,[role="button"],#m02-move'),onAimView:a=>a==='enter'?view==='third'&&chooseView('fps'):view==='fps'&&chooseView('third'),onAim:down=>{if(!sphereBusy())mouseAim=down;},onFire:down=>{if(sphereBusy())return;heldFire=down;if(down){fireEdge=true;audioReady()}},onJump:()=>{if(!sphereBusy())jump=true;},onInteract:interact,onNext:()=>{if(!sphereBusy())game.cycleWeapon();},onReload:()=>{if(!sphereBusy())game.reload();},onCrouch:()=>{if(!sphereBusy())crouch=true;},onView:()=>chooseView(),onPause:()=>setPaused(true)});
 addEventListener('keydown',e=>{if(e.code==='Escape')return;if(!running||paused)return;keys.add(e.code);if(e.repeat)return;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.code==='KeyF')interact();if(sphereBusy())return;if(e.code==='Space'||e.code==='KeyJ')jump=true;if(e.code==='KeyR')game.reload();if(e.code==='KeyE')game.cycleWeapon();if(e.code==='KeyC')crouch=true;if(e.code==='KeyX')melee=true;if(e.code==='KeyG')perform('grapple');});
 addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{clearInput();if(running)setPaused(true)});document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)setPaused(true)});
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||!running||sphereBusy())return;audioReady();if(e.button===0){heldFire=true;fireEdge=true;try{canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}}if(e.button===2)mouseAim=true;});
 addEventListener('pointerup',e=>{if(e.button===0)heldFire=false;if(e.button===2)mouseAim=false});canvas.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('mousemove',e=>{if(!running||document.pointerLockElement!==canvas)return;if(sphereBusy()){sphereView.lookYaw=clamp(sphereView.lookYaw-e.movementX*.004,-.55,.55);sphereView.lookPitch=clamp(sphereView.lookPitch-e.movementY*.004,-.40,.40);return;}const s=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);yaw-=e.movementX*.004*s;pitch=clamp(pitch-e.movementY*.004*s,-1.15,.85);});
}
export async function boot(ui){
 loading=ui;ui.set(.08,'Préparation du moteur…');const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});renderer=prepared.renderer;canvas=prepared.canvas;renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=false;canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();recoverContext(Error('Contexte WebGL perdu. Le dernier contrôle est conservé.'));});renderer.onDeviceLost=()=>recoverContext(Error('Périphérique graphique perdu. Le dernier contrôle est conservé.'));
 scene=new T.Scene();scene.background=new T.Color(0x070b10);camera=new T.PerspectiveCamera(72,innerWidth/innerHeight,.025,95);scene.add(camera);sphereOpticLight=new T.PointLight(0xbde9ff,0,1.6,2);sphereOpticLight.castShadow=false;camera.add(sphereOpticLight);
 ui.set(.22,'Chargement du décor Blender…');const r=await fetch('./assets/prison-b/collisions.json');if(!r.ok)throw Error('Collisions Blender indisponibles');manifest=await r.json();coastGround=createPrisonCoastGround(manifest);securityDoors=createPrisonSecurityDoors(manifest);spherePuzzles=createPrisonSpherePuzzles(manifest);cameraFloorBoxes=manifest.static.filter(b=>b.walkable&&b.height<.5);traversal=createPrisonTraversal(manifest);
 decor=createPrisonDecor(T,scene,manifest,{compact:profile.phone||profile.economy,renderer,economie:query.get('quality')==='low'});world=decor.world;await decor.preparer(departZ(),f=>ui.set(.22+.32*f,'Chargement du décor Blender…'));world.updateMatrixWorld(true);
 setupSphereIndicators();for(const d of manifest.doors){const node=world.getObjectByName(d.name);if(!node)throw Error('Porte Blender manquante : '+d.name);doors.set(d.name,{node,base:node.position.clone(),slide:new T.Vector3(...d.slide),target:0,f:0});}
 ui.set(.56,'Personnages et équipement…');game=new ArenaGame(prisonColliders(manifest),Math.random,traversal,hero);installApproachGrapple();factory=createEnemyFactory(materials(),{detail:profile.phone?'low':'high'});
 heroTextureLoader=profile.phone?createRefugeHeroTextureLoader(T,512):undefined;rig=await installPinkWarsSoldier(T,scene,hero,materials(),{loadHeroTexture:heroTextureLoader});rig.model.setLevel(suits.rescuer);weapon=rig.createGun();weapon.position.set(.19,-.24,-.56);camera.add(weapon);attachViewmodelLight(camera,{rim:0x5fb0ff});
 await preloadProbeS19V3();setupScanners();if(state.stage<=2)void installerTemoin().catch(e=>console.warn('Gaine / détenu',e));if(state.stage>=5)await ensureDetainees();else if(state.stage>=3)void ensureDetainees().catch(()=>{});if(state.stage>=8)await ensureGoeland();companion=createCampaignPlayerCompanion(T,scene,hero);gaby=createCampaignPlayerCompanion(T,scene,'ghju');fx=createCampaignCombatEffects(T,scene,hero,{low:profile.economy});destruction=createEnemyDestructionFX(T,scene,{camera,low:profile.economy,maxDeaths:3});armor=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>rig.model,getWeapon:()=>weapon,canControl:()=>running&&!paused&&!sphereBusy(),low:profile.economy,accent:0x80baff,audio:()=>audio?.state==='running'?audio:null,listener:()=>game.player});
 pause=createPauseMenu({title:'Interlude — Le Prix du choix',canOpen:()=>running||paused,view:{getView:()=>view,onSelect:chooseView,canChange:()=>!sphereBusy()},onPause:()=>{paused=true;running=false;heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();clearInput();save();},onResume:()=>{paused=false;running=true;last=0;audioReady();},onCheckpoint:()=>{checkpoint();setPaused(false);},onHome:()=>{save();location.assign('./index.html?screen=chapters');},onVR:()=>{throw Error('WebXR non vérifié pour cet interlude.');}});
 hud=mountCombatHud({characterId:hero,aimView:()=>({camera,view,active:running&&!paused&&!sphereBusy()}),onAction:perform});hud.setVisible(false);pause.setVisible(false);attachControls();resize();addEventListener('resize',resize);
 if(state.completed){campaign=false;state=normalizeSpherePuzzleProgress({...newPrisonState(),captureSuit:suits.captured,rescueSuit:suits.rescuer});query.set('replay','1');}checkpoint();decor.update(game.player.z,0,n=>doors.get(n)?.f||0,{camera});renderer.toneMappingExposure=decor.exposition;camera.far=game.player.z>=112||state.stage>=9?4600:140;camera.updateProjectionMatrix();ui.set(.87,'Premier rendu…');await decor.prechauffer({camera,etape:(i,n)=>ui.set(.87+.10*i/n,'Préparation de l’image · '+i+' / '+n)});decor.update(game.player.z,0,n=>doors.get(n)?.f||0,{camera});if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
 ui.finish();ui.hide();$('start').disabled=false;$('start').textContent='COMMENCER →';$('hud').hidden=false;
 const start=()=>{audioReady();running=true;paused=false;$('shade').style.display='none';hud.setVisible(true);pause.setVisible(true);last=0;};
 $('start').onclick=start;if(query.get('autostart')==='1')start();
 if(query.has('debug'))window.__PW_PRISON={lumieres:()=>{const L=[];scene.traverse(o=>{if(o.isLight&&o.intensity>.001){const q=o.getWorldPosition(new T.Vector3());L.push([o.type,o.name,+o.intensity.toFixed(2),o.distance||0,+q.distanceTo(camera.position).toFixed(2)]);}});return {L,e:renderer.toneMappingExposure,env:scene.environmentIntensity};},snapshot:()=>({draws:renderer.info?.render?.calls??null,triangles:renderer.info?.render?.triangles??null,ladder:ladderActive?{name:ladderActive.l.name,side:ladderActive.side,phase:ladderActive.phase}:null,camera:{x:camera.position.x,y:camera.position.y,z:camera.position.z},cameraInSolid:game.obstacles.some(b=>segmentBox(camera.position,camera.position,b)!==null),coast:state.coast,coastJetUsed,nativeMantle:game.player.mantle?.progress??null,hang:!!game.player.mantle?.coastHold,approach:state.approach,stage:state.stage,grapplePhase:game.grapple.phase,mantle:!!mantleAssist,completed:state.completed,opened:state.opened,securityDoors:securityDoors?.snapshot(),spherePuzzle:spherePuzzles?.snapshot(),decor:decor?.stats(),tours,repondu:!!state.repondu,depart:evacuation?.age??null,sphereSolved:state.spherePuzzleSolved,sphereControl:sphereBusy(),position:{x:game.player.x,z:game.player.z,y:game.player.elevation},convoyReady,aircraftReady,escort:escort.snapshot(),ghjuPosition:ghju?{x:ghju.model.root.position.x,z:ghju.model.root.position.z}:null,ghjuPistol:!!ghju?.model.gun.visible,suspicion,goelandLoaded,scannerCount:scannerActors.length,enemies:game.enemies.length,health:game.player.hp,hero,returnCharacter,view,suit:game.suitStage,ghjuSuit:ghju?.model.equipmentLevel,rig:!!rig,ghju:!!ghju,civilians:civilians.length,liberated:civilians.filter(c=>c.liberated).length,hud:!document.querySelector('.pw-hud')?.hidden}),game,look:(y,p)=>{yaw=y;pitch=p;},view:v=>{view=v;},cadrer:c=>{cadre=c;},interact,goeland:()=>ensureGoeland(),detainees:()=>ensureDetainees(),advanceTime:(seconds)=>{const dt=Math.max(0,Math.min(30,Number(seconds)||0));if(evacuation){for(let t=0;t<dt&&evacuation;t+=.1)stepExtraction(.1);return;}stageTime+=dt;isolationReveal=Math.max(0,isolationReveal-dt);updateDoors(dt);for(let t=0;t<dt;t+=.1){placeStoryActors(.1);updateAircraft(.1);}updateHUD();}};
 requestAnimationFrame(tick);
}
