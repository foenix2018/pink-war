import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/s19-gltf-loader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {ArenaGame,clamp,traceEnemyHit} from './game-logic.js';
import {configureUnit} from './ligne9-mission.js';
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
import {createPrisonCoastWater,prisonBatchVisible} from './prison-coast-water.js?v=73';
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
import {createPrisonSpherePuzzles,normalizeSpherePuzzleProgress,requiredSpherePuzzle,spherePuzzleRule,spherePuzzleSolved,markSpherePuzzleSolved} from './prison-sphere-puzzles.js?v=95';
import {PRISON_KEY_PREFIX,GUARDS,CELLS,CAPTIVE,PRISONER_PLAN,COAST_DONE,COAST_OBJECTIVES,COAST_STORIES,coastObjective,coastCheckpoint,beginCoastLedge,holdCoastLedge,coastJetpackLanded,coastFall,APPROACH,approachObjective,currentObjective,RELEASED,ISOLATION,EXIT,CHECKPOINTS,OBJECTIVES,STORIES,objectiveAt,advancePrisonState,newPrisonState,normalizePrisonState,readPrisonProgress,savePrisonProgress,prisonColliders,createPrisonTraversal,rescueSuitChoice,scanExposure,prisonGrappleAim,createPrisonMantle,advancePrisonMantle,prisonResumeURL,prisonCameraFraction,nearbyPrisonLadder,beginPrisonLadder,stepPrisonLadder,coastMilestone} from './prison-state.js?v=v73-nav-v78-shaheen-v91';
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
const profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},query.get('quality')||'normal',query.get('renderer')==='webgl');
let scene,camera,renderer,canvas=$('game'),game,world,rig,ghju,weapon,hud,touch,pause,fx,destruction,armor,companion,gaby,civilians=[],factory,manifest,loading,audio,framePending=false;
let running=false,paused=false,view=readPreferredView(),yaw=0,pitch=0,aimBlend=0,heldFire=false,mouseAim=false,sprintTouch=false,fireEdge=false,jump=false,crouch=false,melee=false,charge=false,last=0;
const heroAudio=createHeroCapabilityAudio(()=>soundEnabled&&audio?.state==='running'?audio:null);
const keys=new Set(),pad=createPinkWarsInput(),cover=createPlayerCover(),feel=createWeaponFeel(),fireBuffer=createFireBuffer(),footfalls=createMissionFootfallAudio({surfaces:['metal','concrete','sand','stone']});
const enemyMeshes=new Map(),bulletMeshes=new Map(),doors=new Map(),pendingDoors=new Set();
let securityDoors=null,spherePuzzles=null,sphereView=null,sphereOpticLight=null;
const sphereIndicators=new Map();const sphereBusy=()=>!!sphereView;
let soundEnabled=true;try{soundEnabled=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
let story=[],line=null,lineTimer=0,stageTime=0,failed=false,traversal,scannerActors=[],cameraScanners=[],suspicion=0,alarmAt=0,nextPressure=0,aircraft=null,rotor=null,skyLight=null,localLight=null,aircraftAge=0,evacuation=null,convoyReady=false,aircraftReady=false,priorVentView=null,goelandPromise=null,goelandLoaded=false,worldBatches=[],worldLODNames=new Set(),mantleAssist=null,grappleFlight=false,nativeGrapple=null,isolationReveal=0,goelandAsset=null,goelandHarnesses=[],goelandRendu=null,detaineePromise=null,detaineesReady=false,heroTextureLoader=null,activeAnchor=null,coastLedgeActive=null,coastJetUsed=false,coastNature=null,coastSurf=null,coastGround=null,coastWater=null,coastFog=null,fpsClimbMeshes=[],moonCoast=null;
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
function launchCoastLedge(){
 if(!running||paused||!game||coastLedgeActive||mantleAssist||game.grapple.phase!=='idle')return false;
 const o=coastObjective(state),ledge=manifest.ledges?.find(l=>l.name===o?.name),p=game.player;
 if(!ledge||o.kind!=='ledge'||!objectiveAt(state,0,p,context()))return false;
 const m=beginCoastLedge(game,ledge);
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
function startLadder(){
 const near=nearbyPrisonLadder(manifest,game.player);if(!near||ladderActive)return false;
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
function setupCoastWater(){coastWater=createPrisonCoastWater(T,world,scene,{compact:profile.phone});}
function updateCoastWater(t){coastWater?.update(t,state.approach<2||state.stage<=1&&game.player.z>=112);}
function configureGame(){
 game.mode='campaign';game.reset(hero);game.configureWeaponAccess({mode:'campaign',level:13});
 // This is a separate story loadout for LYLU. Never change the originating
 // campaign character's persistent outfit or armory.
 if(game.nano?.profile){game.nano.profile={...game.nano.profile,suitStage:Math.max(game.nano.profile.suitStage||1,suits.rescuer),equippedSuit:suits.rescuer};const temp=new Map();game.nano.storage={getItem:k=>temp.get(k)??null,setItem:(k,v)=>temp.set(k,String(v)),removeItem:k=>temp.delete(k)};game.nano.salvageStorage=null;game.maintenanceUse=null;applySuitLoadout(game);}
 const selected=returnCharacter==='lylu'&&custody?.phase==='deployed'&&custody.level===13?custody.weapon:lyluRefuge.selectedWeapon;
 for(const index of lyluRefuge.owned||[])if(game.isWeaponAvailable(index)&&weaponAllowedForCharacter(index,hero))game.ownedWeapons.add(index);
 if(Number.isInteger(selected)&&game.isWeaponAvailable(selected)&&weaponAllowedForCharacter(selected,hero)&&game.ownedWeapons.has(selected))game.selectWeapon(selected);
 game.hideoutPreparationChecked=true;game.ordreTroopers=false;game.enableArmorShield();game.nextWave=Infinity;game.spawnTimer=Infinity;game.toSpawn=0;
 game.campaignArrivalPolicy=false;
 game.player.shield=game.shieldCapacity||0;
}
function deployGuards(units){
 game.wave=13;game.spawned=0;
 for(const u of units){game.activePortals=[{id:800+game.nextId,x:u.x,z:u.z,yaw:0,openedAt:game.time}];game.toSpawn=1;game.spawnEnemy();const e=game.enemies.at(-1);configureUnit(e,u,13);e.id=game.nextId++;e.worldBounds=traversal.bounds;e.elevation=u.y??traversal.height(u.x,u.z,0,.4);e.homeHeight=e.elevation;e.lastKnownHeight=e.elevation;e.homeX=u.x;e.homeZ=u.z;e.worldCanWalk=traversal.canWalk;if(state.stage===8){e.awareness='search';e.lastKnownX=game.player.x;e.lastKnownZ=game.player.z;e.alertedUntil=game.time+6;}}
 game.activePortals=[];game.toSpawn=0;game.spawnTimer=Infinity;game.nextWave=Infinity;
}
function spawnSector(){deployGuards(GUARDS[state.stage]||[]);nextPressure=game.time+5;}
// Surveillance is a fictional gameplay meter, not a ballistic/physical sensor.
// Real S-19 visual factory and authored Blender camera pivots.
function makeScanLine(){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(6),3));const line=new T.Line(geometry,new T.LineBasicMaterial({color:0xff3854,transparent:true,opacity:.58,depthWrite:false,toneMapped:false}));line.frustumCulled=false;scene.add(line);return line;}
function setupScanners(){
 cameraScanners=(manifest.cameras||[]).map((c,i)=>{const node=world.getObjectByName(c.name);if(!node)throw Error('Caméra Blender manquante : '+c.name);return {...c,node,baseYaw:node.rotation.y,heading:(c.yaw||0)*Math.PI/180,seed:i*.7,line:makeScanLine()};});
 scannerActors=[{name:'S-19 / toiture',x:0,z:115.7,y:10.15,phase:.35,sector:0},{name:'S-19 / surveillance',x:1.8,z:100.4,y:10.45,phase:2.2,sector:2}].map((c,i)=>{const model=factory.create(false,true,'probe');model.name=c.name;scene.add(model);return {...c,model,line:makeScanLine(),seed:i,range:8.2,halfAngle:.52};});
}
function scanLine(scanner,heading,enabled){const line=scanner.line;line.visible=enabled;if(!enabled)return;const from={x:scanner.x,y:scanner.y,z:scanner.z},to={x:scanner.x+Math.sin(heading)*scanner.range,y:scanner.y-3.1,z:scanner.z+Math.cos(heading)*scanner.range};let h=1;for(const b of game.obstacles){const t=segmentBox(from,to,b);if(t!==null&&t>.015)h=Math.min(h,t);}
 const a=line.geometry.attributes.position.array;a.set([from.x,from.y,from.z,from.x+(to.x-from.x)*h,from.y+(to.y-from.y)*h,from.z+(to.z-from.z)*h]);line.geometry.attributes.position.needsUpdate=true;}
function updateScanners(dt){
 let exposure=0,active=state.stage<=2&&state.approach>=2;
 const p=game.player,t=game.time,py=p.elevation+(p.crouched?.78:1.55);
 function see(s,heading,enabled){scanLine(s,heading,enabled);if(!enabled)return;const from={x:s.x,y:s.y,z:s.z},to={x:p.x,y:py,z:p.z};const blocked=game.obstacles.some(b=>{const h=segmentBox(from,to,b);return h!==null&&h>.02&&h<.97;});exposure=Math.max(exposure,scanExposure({...s,heading},p,blocked));}
 for(const s of cameraScanners){const enabled=active&&(s.name==='Camera_Roof'&&state.stage<=1||s.name==='Camera_Control'&&state.stage===2),sweep=Math.sin(t*.72+s.seed)*.95,heading=s.heading+sweep;s.node.rotation.y=s.baseYaw+sweep;see(s,heading,enabled);}
 for(const s of scannerActors){const enabled=active&&s.sector===state.stage;if(!enabled){s.model.visible=false;s.line.visible=false;continue;}const x=s.x+Math.sin(t*.42+s.phase)*2.25,z=s.z+Math.cos(t*.32+s.phase)*1.5,heading=Math.sin(t*.65+s.phase)*1.1+(s.sector===0?0:Math.PI);
  s.model.visible=enabled;s.model.position.set(x,s.y,z);s.model.rotation.y=-heading+Math.PI;s.model.userData.animate?.(t,s.phase,true,{hp:100,phase:s.phase,elevation:s.y,x,z,form:'probe',yaw:-heading+Math.PI,awareness:'patrol'},t);see({...s,x,z},heading,enabled);
 }
 if(!active)return;
 suspicion=clamp(suspicion+dt*(exposure>.01?exposure*.68:-.37),0,1);
 if(suspicion>=1){checkpoint();$('notice').textContent='Repérage par ORDRE · reprise au dernier contrôle.';$('notice').style.display='block';alarmAt=game.time+3.2;}
 if(alarmAt&&game.time>alarmAt){$('notice').style.display='none';alarmAt=0;}
}
const GOELAND_ROTORS={'rotor-1':[-3.1,-2.7,1],'rotor-2':[3.1,-2.7,-1],'rotor-3':[-3.1,2.9,-1],'rotor-4':[3.1,2.9,1]};
async function loadGoeland(){
 // Same Blender drone, pieces and baked renderer used by N16's certified
 // Goéland evacuation sequence (m19-ile asset, not the legacy helicopter).
 const {createM18Rendu}=await import('./m18-rendu.js');const root=new T.Group();root.name='Goéland / modèle Blender original';scene.add(root);goelandRendu=createM18Rendu(T,root,{compact:true,dossier:'m19-ile',renderer,niveaux:false});goelandRendu.reste.setRGB(.46,.40,.50);
 await goelandRendu.zone('drone');goelandAsset=goelandRendu.zones.get('drone');if(!goelandAsset?.pieces||!goelandAsset?.group)throw Error('Modèle Goéland Blender indisponible');
 aircraft=goelandAsset.group;aircraft.visible=false;
 const original=goelandAsset.pieces.get('harnais');if(!original)throw Error('Harnais original Goéland indisponible');
 const material=new T.MeshStandardMaterial({color:0x2a2d33,roughness:.62,metalness:.55}),geometry=new T.CylinderGeometry(.014,.014,1,8);
 goelandHarnesses=[[-.78,0],[.78,0],[-2.0,1.3],[0,1.3],[2.0,1.3]].map(([x,z],i)=>{const group=i===0?original:original.clone(true);if(i)aircraft.add(group);const cables=[-1,1].map(s=>{const mesh=new T.Mesh(geometry,material);aircraft.add(mesh);return {s,mesh};});return {x,z,group,cables};});
 aircraft.position.set(0,9,-80);aircraft.rotation.set(0,0,0);goelandLoaded=true;
}
function ensureGoeland(){if(!goelandPromise)goelandPromise=loadGoeland().catch(e=>{console.error(e);if(aircraft)aircraft.visible=false;goelandPromise=null;goelandLoaded=false;throw e;});return goelandPromise;}
const goelandUp=new T.Vector3(0,1,0);let rotorClock=0;
function poseGoeland(y,dt,visible){
 if(!goelandLoaded||!aircraft)return;aircraft.visible=visible;if(!visible)return;
 aircraft.position.set(0,y,-80);aircraft.rotation.set(0,0,0);aircraft.updateMatrixWorld(true);rotorClock+=dt*31;
 for(const [name,[x,z,s]] of Object.entries(GOELAND_ROTORS)){const part=goelandAsset.pieces.get(name);if(!part)continue;const a=rotorClock*s,c=Math.cos(a),q=Math.sin(a);part.rotation.y=a;part.position.set(x-(x*c+z*q),0,z-(-x*q+z*c));}
 for(const h of goelandHarnesses){const local=aircraft.worldToLocal(new T.Vector3(h.x,y-5,-80+h.z));h.group.position.copy(local);h.group.visible=true;h.group.updateWorldMatrix(true,true);for(const {s,mesh} of h.cables){const a=new T.Vector3(h.x+s*.22,.10,h.z+.06),b=h.group.position.clone().add(new T.Vector3(s*.23,.66,.06)),d=a.clone().sub(b);mesh.position.copy(a).add(b).multiplyScalar(.5);mesh.scale.set(1,d.length(),1);mesh.quaternion.setFromUnitVectors(goelandUp,d.normalize());mesh.visible=true;}}
}
function updateAircraft(dt){if(!goelandLoaded||!aircraft)return;const visible=state.stage>=9;if(!visible){aircraft.visible=false;return;}aircraftAge+=dt;const y=state.stage>=10?Math.max(6.12,10-aircraftAge*1.1):10;poseGoeland(y,dt,true);}
function beginExtraction(){running=false;heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();clearInput();document.body.classList.add('prison-extraction');$('notice').style.display='none';skyLight.position.set(-12,18,-69);skyLight.target.position.set(0,5,-80);document.exitPointerLock?.();hud.setVisible(false);pause.setVisible(false);evacuation={age:0,y:aircraft?.position.y||6.12,dialogue:-1};rig.model.root.visible=true;weapon.visible=false;camera.fov=60;camera.updateProjectionMatrix();$('subtitle').textContent='GHJU : On ne peut pas les laisser là.';$('subtitle').style.display='block';}
function stepExtraction(dt){const ev=evacuation;if(!ev)return;ev.age+=dt;const lift=Math.max(0,ev.age-3.0)*1.25;poseGoeland(ev.y+lift,dt,true);const gy=lift,prig=rig.model.root,g=ghju.model.root;
 // Reuse the stock N16 suspension pose and its real harness contact points.
 for(const [i,actor] of [ghju.model,rig.model].entries()){const h=goelandHarnesses[i],x=i===0?-.78:.78;actor.root.position.set(x,gy,-80.25);actor.root.rotation.y=Math.PI;actor.root.visible=true;actor.gun.visible=false;const grip=Math.min(1,ev.age/.7),contacts=[.23,-.23].map(x=>h.group.localToWorld(new T.Vector3(x,.14,.065)).toArray());const fall={w:grip,poids:{suspendu:1},temps:ev.age,vent:.1,virage:0,sol:false,gripTargets:contacts,gripMix:grip,suspensionBlend:Math.min(1,lift/.8)};actor.animate(ev.age,false,0,0,0,Math.max(dt,1/60),{campaignClock:true,moving:false,speed:0,airborne:lift>.015,verticalSpeed:lift>0?1.25:0,jetpack:false,fall,bareHead:false});}
 // The three accessible detainees are safely aboard their extraction vehicle;
 // leave the five others exactly where they were in their closed cells.
 let cIndex=2;for(const c of civilians)if(c.liberated){const h=goelandHarnesses[cIndex++];c.actor.root.visible=true;c.actor.root.position.set(h.x,gy,-80+h.z-.2);c.actor.root.rotation.y=Math.PI;c.actor.setIntent({armed:false,vx:0,vz:0,crouch:false,sit:lift>.1});c.actor.update(dt);}
 gaby.update(dt,{game,camera,active:true,escort:true,communicationsEnabled:false,assistance:false,followPlayer:{...game.player,x:g.position.x,z:g.position.z,elevation:gy,yaw:Math.PI}});companion.update(dt,{game,camera,active:true,escort:true,communicationsEnabled:false,assistance:false,followPlayer:{...game.player,x:prig.position.x,z:prig.position.z,elevation:gy,yaw:Math.PI}});
 camera.position.set(-12.0,7.6+lift*.82,-67.5);camera.lookAt(0,5.1+lift,-80);
 const d=ev.age<2.8?0:ev.age<7.8?1:2;if(d!==ev.dialogue){ev.dialogue=d;const lines=['GHJU : On ne peut pas les laisser là.','LYLU : Si on revient maintenant, on perd ceux qu’on a libérés. AEGIS connaît enfin cet endroit.','GHJU : Alors on reviendra.'];$('subtitle').textContent=lines[d];}
 if(ev.age>10.2){evacuation=null;$('subtitle').style.display='none';void finish();}
}
function pressure(dt){
 if(state.stage!==8)return;
 const alive=game.enemies.filter(e=>e.hp>0).length;
 if(game.time>=nextPressure&&alive<5){nextPressure=game.time+4.5;const n=game.nextId%2;deployGuards([{x:n?-1.7:1.75,z:-25,y:0,form:'stalker'},{x:n?1.4:-1.4,z:-30,y:0,form:'scuttler'}].slice(0,5-alive));}
}
function context(){return {doorsMoving:pendingDoors.size>0,evacReady:convoyReady,aircraftReady,detaineesReady};}
function clearPressure(){if(state.stage>=10||state.stage>=9&&game.player.z<-59){game.enemies=game.enemies.filter(e=>e.z<-46.7);game.bullets=game.bullets.filter(b=>b.z<-46.7);}}
function pressureWarning(){if(state.stage!==8)return;$('notice').textContent='ALERTE · ORDRE ENVOIE DES RENFORTS';$('notice').style.display='block';alarmAt=game.time+5;if(!soundEnabled)return;audioReady();if(!audio)return;try{for(let i=0;i<5;i++){const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*.42;o.type='sine';o.frequency.value=i%2?520:760;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.075,t+.04);g.gain.exponentialRampToValueAtTime(.0001,t+.32);o.connect(g);g.connect(audio.destination);o.start(t);o.stop(t+.34);}}catch{}}
function clearActors(){for(const o of enemyMeshes.values())o.removeFromParent();enemyMeshes.clear();for(const o of bulletMeshes.values())o.removeFromParent();bulletMeshes.clear();destruction?.reset();fx?.reset();}
function checkpoint(){
 coastSurf?.mute();footfalls.reset();
 if(sphereBusy())companion?.reset?.();spherePuzzles?.reset();sphereView=null;document.body.classList.remove('prison-sphere-control');if(sphereOpticLight)sphereOpticLight.intensity=0;refreshSphereIndicators();
 const cp=state.coast<COAST_DONE?coastCheckpoint(state):state.approach===0?{x:0,z:151,y:0}:state.approach===1?{x:0,z:126.1,y:3.55}:CHECKPOINTS[state.stage];configureGame();clearActors();pendingDoors.clear();syncDoors(true);
 Object.assign(game.player,{x:cp.x,z:cp.z,elevation:cp.y,grounded:true,verticalSpeed:0,crouched:state.stage===1&&cp.z<=112});
 yaw=0;pitch=0;stageTime=0;mantleAssist=null;grappleFlight=false;activeAnchor=null;ladderActive=null;coastLedgeActive=null;coastJetUsed=false;syncFPSClimbHands(false);isolationReveal=0;suspicion=0;alarmAt=0;convoyReady=false;aircraftReady=false;aircraftAge=state.stage>=10?1:0;evacuation=null;rig.model.setLevel(game.suitStage||suits.rescuer);weapon.userData.setVariant(game.weaponIndex);resetCampaignHeroMotion(game);spawnSector();game.drainEvents();pressureWarning();
 story=state.coast<COAST_DONE?(state.coast===0?[COAST_STORIES[0],COAST_STORIES[1]]:[COAST_STORIES[Math.min(state.coast+1,COAST_STORIES.length-1)]]):state.approach<2?[[state.approach===0?'GAB-1':'CAR-14',state.approach===0?'La prison se trouve à la frontière de Vesper. Deux ancrages donnent accès au toit.':'Utilise le second ancrage pour rejoindre le toit.']]:[...STORIES[state.stage]];line=null;lineTimer=0;save();
 updateCamera();updateActors(0);updateHUD();placeStoryActors(0,true);
}
// Fictional manual sphere command: player physics, enemy simulation and
// campaign time are suspended only while a local authored interaction is active.
// The original escort model is flown along a radius-checked Blender route.
function setupSphereIndicators(){
 for(const spec of manifest.spherePuzzles){
  const node=world.getObjectByName(spec.indicator),core=world.getObjectByName(spec.core);
  if(!node||!core)throw Error('Indicateur Blender manquant : '+spec.id);
  const mats=[];node.traverse(o=>{if(!o.isMesh||!o.material)return;
   o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();
   mats.push(...(Array.isArray(o.material)?o.material:[o.material]));
  });sphereIndicators.set(spec.id,{node,mats,active:null});
 }refreshSphereIndicators();
}
function refreshSphereIndicators(){
 for(const [id,d] of sphereIndicators){
  const active=spherePuzzleSolved(state,id)||(spherePuzzles?.id===id&&spherePuzzles.activated);
  if(d.active===active)continue;d.active=active;
  for(const m of d.mats){m.color?.setHex(active?0x72e7ff:0xff9f3c);m.emissive?.setHex(active?0x28ddff:0xff761c);if(m.emissive)m.emissiveIntensity=active?1.35:1.05;}
 }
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
 if(!spec||!root?.visible||p.mantle||ladderActive||mantleAssist||game.grapple.phase!=='idle')return false;
 const origin=root.position.toArray(),approach=sphereApproach(origin,spec);
 if(!approach){$('hint').textContent='Rapproche-toi de la bouche pour dégager CAR-14.';return false;}
 if(!spherePuzzles.start(state,p,origin,approach))return false;
 sphereView={age:0,from:camera.position.clone(),fromQ:camera.quaternion.clone(),entryHead:new T.Vector3(p.x,p.elevation+(p.crouched?1.05:1.55),p.z),lookYaw:0,lookPitch:0,returning:false,flash:0};
 clearInput();hud.reset?.();heroAudio.stop();footfalls.reset();heldFire=mouseAim=jump=crouch=melee=charge=fireEdge=false;
 weapon.visible=false;rig.model.root.visible=true;document.body.classList.add('prison-sphere-control');updateHUD();return true;
}
function sphereCommandAction(){
 if(!spherePuzzles?.active)return;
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
 const rule=spherePuzzleRule(spherePuzzles?.id),phase=spherePuzzles?.phase,progress=spherePuzzles?.progress||0;
 const action=sphereView?.returning?null:spherePuzzles?.action();
 const detail=sphereView?.returning?'Retour au joueur':phase==='armed'?'Interface PINK validée · R1 pour revenir':phase==='return'?'Retour de CAR-14':phase==='cancel'?'Intervention annulée · retour de CAR-14':spherePuzzles?.atTerminal?'Cible atteinte · R1 pour valider':'Contrôle CAR-14 · '+Math.round(progress*100)+' %';
 $('objective').textContent=rule?.label||'CAR-14';$('hint').textContent=sphereView?.returning?'Reprise du contrôle de LYLU.':'Joystick avant/arrière · regard caméra · R1 au coffret ou retour.';
 hud.setObjective({label:'INTERLUDE · LE PRIX DU CHOIX',detail});hud.setContext(action);$('prompt').style.display=action?'block':'none';if(action)$('prompt').textContent='ACTION / R1 · '+action;
 $('timer').hidden=false;$('timer-label').textContent=detail;$('timer-bar').style.width=Math.round(progress*100)+'%';$('timer-bar').style.background='#69bbff';
}
const sphereFace=new T.Matrix4(),sphereLocalLook=new T.Quaternion(),sphereUp=new T.Vector3(),sphereDir=new T.Vector3(),sphereTarget=new T.Vector3(),sphereQuat=new T.Quaternion(),sphereCameraTarget=new T.Vector3();
function placeControlledSphere(pose,dt){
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
 if(sphereOpticLight)sphereOpticLight.intensity=.7*smooth;
 if(camera.fov!==74){camera.fov=74;camera.updateProjectionMatrix();}weapon.visible=false;rig.model.root.visible=true;
}
function stepSphereControl(dt,c,st){
 if(!sphereView)return;
 if(hud.isOpen)hud.reset?.();
 if(sphereView.returning){
  sphereView.age+=dt;const v=sphereView,b=Math.min(1,v.age/.36),smooth=b*b*(3-2*b);
  updateCamera();const target=camera.position.clone(),targetQ=camera.quaternion.clone();
  camera.position.copy(v.from).lerp(target,smooth);camera.quaternion.copy(v.fromQ).slerp(targetQ,smooth);
  const p=game.player,center={x:p.x,y:p.elevation+.9,z:p.z},safe=prisonCameraFraction(center,camera.position,[...game.obstacles,...cameraFloorBoxes]);
  if(safe<1)camera.position.set(center.x+(camera.position.x-center.x)*safe,center.y+(camera.position.y-center.y)*safe,center.z+(camera.position.z-center.z)*safe);
  if(sphereOpticLight)sphereOpticLight.intensity=.7*(1-smooth);
  weapon.visible=b>=1&&view==='fps';rig.model.root.visible=b<1||view==='third';
  if(b>=1){sphereView=null;document.body.classList.remove('prison-sphere-control');clearInput();jump=crouch=melee=charge=fireEdge=false;aimBlend=0;last=0;updateCamera();}
  updateDoors(dt);updateHUD();return;
 }
 if(c.interact)sphereCommandAction();
 sphereView.age+=dt;
 sphereView.lookYaw=clamp(sphereView.lookYaw-(c.lookX+st.lookX)*dt*1.1-(st.lookDX||0)*TOUCH_LOOK_YAW-(touch.step(dt)||0)*TOUCH_LOOK_HOLD,-.55,.55);
 sphereView.lookPitch=clamp(sphereView.lookPitch-(c.lookY+st.lookY)*dt*.9-(st.lookDY||0)*TOUCH_LOOK_PITCH,-.40,.40);st.lookDX=st.lookDY=0;
 const move=sphereView.age<.30?0:-clamp(c.moveZ+st.z,-1,1);
 const result=spherePuzzles.step(dt,move),pose=result?.pose||spherePuzzles.pose();if(pose)placeControlledSphere(pose,dt);
 if(sphereView.flash>0){sphereView.flash=Math.max(0,sphereView.flash-dt);const d=sphereIndicators.get(spherePuzzles.id);if(d)for(const m of d.mats)if(m.emissive)m.emissiveIntensity=1.35+sphereView.flash*3;}
 if(result){const from=camera.position.clone(),fromQ=camera.quaternion.clone();sphereView={returning:true,age:0,from,fromQ,lookYaw:0,lookPitch:0};commitSphereResult(result);refreshSphereIndicators();}
 updateHUD();
}
function interact(){
 if(!running||paused||!game)return;
 if(sphereBusy()){sphereCommandAction();return;}
 if(pendingDoors.size||isolationReveal>0)return;
 if(ladderActive)return;if(game.grapple.phase!=='idle'&&game.grapple.phase!=='glide'&&!mantleAssist){game.toggleGrapple(aimRay());return;}if(state.coast>=COAST_DONE&&nearbyPrisonLadder(manifest,game.player)){startLadder();return;}if(state.coast<COAST_DONE){if(coastObjective(state)?.kind==='grapple'){launchApproachGrapple();return;}if(!objectiveAt(state,0,game.player,context()))return;const o=coastObjective(state);if(o.kind==='ledge')launchCoastLedge();else if(o.kind==='grapple')launchApproachGrapple();else if(o.kind==='jetpack')alignCoastJetpack();else if(o.kind==='walk')coastAdvance();return;}
 if(state.approach<2){launchApproachGrapple();return;}
 const required=requiredSpherePuzzle(state);
 if(required){if(spherePuzzles?.near(state,game.player))startSphereControl();return;}
 if(securityDoors?.request(game.player,securityAuthorized)){updateHUD();return;}
 const next=advancePrisonState(state,game.enemies.filter(e=>e.hp>0).length,game.player,context());commitPrisonObjective(next);
}
function commitPrisonObjective(next){
 if(next===state)return false;
 state=normalizeSpherePuzzleProgress(next);refreshSphereIndicators();if(state.stage===9){isolationReveal=1.85;$('notice').textContent='PORTE BLINDÉE · VERROUILLAGE';$('notice').style.display='block';alarmAt=game.time+2.6;}
 if(state.completed){beginExtraction();return;}
 save();stageTime=0;syncDoors();spawnSector();clearPressure();pressureWarning();if(state.stage===2&&priorVentView){chooseView(priorVentView);priorVentView=null;}if(state.stage>=3){suspicion=0;if(!detaineesReady)void ensureDetainees().catch(e=>{if(state.stage>=5)fail(e);});}if(state.stage>=6&&!goelandLoaded)void ensureGoeland().catch(e=>{if(state.stage>=9)fail(e);});
 story.push(...STORIES[state.stage]);line=null;lineTimer=0;updateHUD();return true;
}
async function finish(){
 running=false;save();pause.setVisible(false);hud.setVisible(false);document.exitPointerLock?.();clearInput();
 try{const {finishPrisonRescue}=await import('./prison-campaign-route.js');const href=await finishPrisonRescue(returnCharacter,{search:'?'+query.toString()});if(typeof href!=='string')throw Error('Destination de campagne invalide');location.assign(href);}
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
 const near=state.coast>=COAST_DONE&&nearbyPrisonLadder(manifest,game.player);const target=coastObjective(state)?.kind==='grapple'?manifest.grapples?.find(g=>g.name===coastObjective(state).name):state.coast>=COAST_DONE&&state.approach<2?manifest.grapples?.[state.approach]:null;const gp=game.player,grappleAction=target&&Math.hypot(target.anchor[0]-gp.x,target.anchor[1]-gp.elevation,target.anchor[2]-gp.z)<18? 'Grappin · ancrage visible':null;const action=ladderActive?null:game.grapple.phase!=='idle'&&game.grapple.phase!=='glide'?'Relâcher le grappin':near?(near.side==='up'?'Monter à l’échelle':'Descendre à l’échelle'):rule?(spherePuzzles?.near(state,gp)?'Prendre le contrôle de CAR-14':null):securityDoors?.prompt(gp,securityAuthorized)||objectiveAt(state,remaining,gp,context())||grappleAction;hud.setContext(action);if(state.coast<COAST_DONE||state.approach<2){$('hint').textContent=near?'Action tactile / R1 : '+(near.side==='up'?'monter':'descendre')+' à l’échelle.':o.hint;}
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
function placeStoryActors(dt,snap=false){
 if(!ghju)return;
 const m=ghju.model,pos=m.root.position;
 if(snap){pos.set(state.stage>=10?.9:state.stage>=9?.9:5.35,0,state.stage>=10?-67:state.stage>=9?-49:-37);m.root.rotation.y=Math.PI/2;}
 let velocity={vx:0,vz:0};
 if(state.stage<8)pos.set(5.35,0,-37);
 else if(state.stage===8&&pendingDoors.has(CAPTIVE)){}
 else if(Math.abs(pos.x-.95)>.06&&pos.z>-39)velocity=moveActor(pos,.95,-37,dt,2.1);
 else{const goal=state.stage===8?-50.1:state.stage===9?-61.7:-80.1;velocity=moveActor(pos,.95,goal,dt,2.1);}
 const moving=Math.hypot(velocity.vx,velocity.vz)>.02;if(moving)m.root.rotation.y=Math.atan2(-velocity.vx,-velocity.vz);
 m.root.visible=state.stage>=5&&Math.hypot(game.player.x-pos.x,game.player.z-pos.z)<(profile.phone?25:38);m.gun.visible=false;if(m.root.visible)m.animate(game.time,moving,0,0,0,Math.max(dt,1/60),{moving,speed:Math.hypot(velocity.vx,velocity.vz),velocity:{x:velocity.vx,y:0,z:velocity.vz},campaignClock:true,presentationSnap:snap});
 for(const c of civilians){
  if(!c.liberated){c.actor.root.position.set(c.x,c.y||0,c.z);const pp=game.player;c.actor.root.visible=state.stage>=5&&state.stage<=9&&Math.hypot(pp.x-c.x,pp.z-c.z)<(profile.phone?21:34);c.actor.setIntent({armed:false,vx:0,vz:0,crouch:c.rank%2===0,look:new T.Vector3(pp.x,pp.elevation+1.5,pp.z)});if(c.actor.root.visible)c.actor.update(dt);continue;}
  let angle=c.x>0?Math.PI/2:-Math.PI/2,vx=0,vz=0;
  if(snap){const released=state.stage>=8;c.actor.root.position.set(released?Math.sign(c.x)*1.0:c.x,0,state.stage>=10?-67:state.stage>=9?-50:released?-42:c.z);}
  if(state.stage<7)c.actor.root.position.set(c.x,0,c.z);
  else if(state.stage>=8||stageTime>2+c.rank*.36){
   const p=c.actor.root.position,side=Math.sign(c.x)*1.0,delta=side-p.x;
   if(Math.abs(delta)>.08){const v=moveActor(p,side,p.z,dt,1.8);vx=v.vx;angle=vx>0?-Math.PI/2:Math.PI/2;}
   else{angle=0;const limit=state.stage===7?-42:state.stage===8?-50:state.stage===9?-62:-80;const v=moveActor(p,side,limit,dt,1.8);vz=v.vz;}
  }
  c.actor.root.visible=state.stage>=5&&Math.hypot(game.player.x-c.actor.root.position.x,game.player.z-c.actor.root.position.z)<(profile.phone?24:36);c.actor.root.rotation.y=angle;c.actor.setIntent({armed:false,vx,vz,crouch:state.stage<7});if(c.actor.root.visible)c.actor.update(dt);
 }
 convoyReady=detaineesReady&&civilians.filter(c=>c.liberated).length===3&&state.stage===8&&pos.z<-48.5&&civilians.filter(c=>c.liberated).every(c=>c.actor.root.position.z<-48.5);
 aircraftReady=state.stage===10&&goelandLoaded&&aircraftAge>3.2&&pos.z<-78.5&&civilians.filter(c=>c.liberated).every(c=>c.actor.root.position.z<-78.5);
}
function ensureDetainees(){if(!detaineePromise)detaineePromise=(async()=>{const result=await Promise.all([installPinkWarsSoldier(T,scene,'ghju',materials(false),{loadHeroTexture:heroTextureLoader}),loadCivilians()]);ghju=result[0];ghju.model.setLevel(suits.captured);detaineesReady=civilians.length===PRISONER_PLAN.length;placeStoryActors(0,true);return detaineesReady;})().catch(e=>{detaineePromise=null;detaineesReady=false;throw e;});return detaineePromise;}
async function loadCivilians(){
 const ids=[...new Set(PRISONER_PLAN.map(c=>c.id))],list=await Promise.all([loadHumanClips(),...ids.map(loadHumanBody)]),clips=list[0],bodies=new Map(ids.map((id,i)=>[id,list[i+1]]));
 civilians=PRISONER_PLAN.map((c,i)=>{const actor=createHumanActor(c.id,bodies.get(c.id),clips,{seed:71+i});scene.add(actor.root);return {...c,actor,rank:i};});
}
function audioReady(){if(!soundEnabled)return;try{if(!audio){audio=new (window.AudioContext||window.webkitAudioContext)();coastNature=createNatureAudio(audio);coastSurf=createPrisonCoastSurf(audio);setLaserAudioEnabled(audio,true);void loadRealLaserSample(audio);void loadCombatSamples(audio);}void audio.resume();footfalls.unlock(audio);}catch{}}
function clearInput(){keys.clear();touch?.reset();pad.reset();heldFire=mouseAim=fireEdge=sprintTouch=false;fireBuffer.reset();}
function setPaused(value){paused=value;running=!value;clearInput();if(value){heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();document.exitPointerLock?.();save();pause.show(false);}else{pause.hide(false);last=0;audioReady();}}
function perform(kind,value){if(!running||paused)return;if(sphereBusy()){if(kind==='interact')interact();return;}if(kind==='sprint')sprintTouch=!!value;else if(kind==='interact')interact();else if(kind==='grapple')game.toggleGrapple(aimRay());else if(kind==='melee')melee=true;else if(kind==='charge'||kind==='grenade')charge=true;else if(kind==='crouch')crouch=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();}
const lock=new T.Vector3();const suitLock=createSuit6TargetLock(T,{traceEnemyHit});
function step(dt,c){
 if(isolationReveal>0){isolationReveal=Math.max(0,isolationReveal-dt);updateDoors(dt);camera.position.set(game.player.x,game.player.elevation+1.68,game.player.z);camera.lookAt(0,1.8,-46);weapon.visible=false;rig.model.root.visible=false;updateHUD();return;}
 const st=touch.state;if(c.pause){setPaused(true);return;}if(sphereBusy()){stepSphereControl(dt,c,st);return;}if(hud.isOpen){heldFire=false;fireBuffer.reset();return;}
 const sen=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 yaw-=(c.lookX*1.8+st.lookX*1.8)*sen*dt+(st.lookDX||0)*TOUCH_LOOK_YAW*sen+(touch.step(dt)||0)*TOUCH_LOOK_HOLD*sen;
 pitch=clamp(pitch-(c.lookY+st.lookY)*1.35*sen*dt-(st.lookDY||0)*TOUCH_LOOK_PITCH*sen,-1.15,.85);st.lookDX=st.lookDY=0;
 const x=clamp(c.moveX+st.x,-1,1),z=clamp(c.moveZ+st.z,-1,1),aiming=mouseAim||st.aim||c.aim;
 aimBlend+=(Number(!!aiming)-aimBlend)*(1-Math.exp(-dt*14));document.body.classList.toggle('aiming',!!aiming);
 if(c.next)game.cycleWeapon();if(c.reload)game.reload();if(c.interact)interact();if(!running||sphereBusy())return;
 if(grappleFlight&&game.grapple.phase==='hold'&&!mantleAssist)beginMantleAssist();else if(grappleFlight&&['idle','glide'].includes(game.grapple.phase)&&!mantleAssist){grappleFlight=false;activeAnchor=null;}if(coastLedgeActive&&game.player.mantle)holdCoastLedge(game.player.mantle,dt);if(state.coast<COAST_DONE&&coastObjective(state)?.kind==='ledge'&&(jump||c.jumpPressed))launchCoastLedge();
 const inVent=state.stage===1&&game.player.z<112.25&&game.player.z>103.75;if(inVent&&view==='third'){priorVentView='third';chooseView('fps');}
 const coastKind=coastObjective(state)?.kind,allowJump=!ladderActive&&!mantleAssist;const j=allowJump&&!inVent&&(jump||c.jump||st.jump),sprint=!inVent&&!aiming&&(c.sprint||st.sprint||sprintTouch),cv=cover.step(game.player,game.obstacles,{dt,x,z,yaw,allow:view==='third'&&game.grapple.phase==='idle'&&!mantleAssist&&!ladderActive&&!game.player.mantle,jump:j,aim:aiming||heldFire||st.fire||c.fire});if(cv?.newYaw!=null)yaw=cv.newYaw;
 game.step(dt,{coverMove:cv,x:grappleFlight||mantleAssist||ladderActive||game.player.mantle?0:x,z:grappleFlight||mantleAssist||ladderActive||game.player.mantle?0:z,yaw,moveYaw:yaw,sprint:!cv&&sprint,jump:j,jumpPressed:allowJump&&(jump||c.jumpPressed),crouchToggle:crouch||c.crouchToggle,gamepadMoving:c.gamepadMoving,gamepadRunBlend:c.gamepadRunBlend,touchMoving:!!(st.x||st.z)});jump=crouch=false;stageTime+=dt;if(!updateCoastAfterStep())return;heroAudio.update(game,soundEnabled);if(coastNature&&audio?.state==='running')coastNature.update({destination:audio.destination,enabled:state.coast<COAST_DONE,windGain:.17,position:game.player,yaw,shelter:0});pressure(dt);clearPressure();if(alarmAt&&game.time>alarmAt){$('notice').style.display='none';alarmAt=0;}updateScanners(dt);if(!running)return;feel.update(dt);updateCamera();
 if(!game.player.mantle&&!grappleFlight&&!mantleAssist&&!ladderActive&&(melee||c.melee)){camera.getWorldDirection(lock);game.melee(lock);}if(!game.player.mantle&&!grappleFlight&&!mantleAssist&&!ladderActive&&(charge||c.charge)){const a=aimRay();game.throwCharge(a.origin,a.direction);}melee=charge=false;
 if(fireEdge)fireBuffer.press(game.time);
 const firing=!game.player.mantle&&!grappleFlight&&!mantleAssist&&!ladderActive&&fireBuffer.requested(heldFire||st.fire||c.fire,game.weapon,game.time),model=rig.model,p=game.player;
 model.root.position.set(p.x,p.elevation,p.z);cover.place(model.root);model.root.rotation.y=cover.yaw(yaw);if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
 if(model.equipmentLevel!==game.suitStage)model.setLevel(game.suitStage);const travel=campaignHeroMotion(game,{dt,ground:view==='third',suppressed:view!=='third'});if(view==='third'||p.mantle||ladderActive)model.animate(game.time,travel.moving,feel.state.pitch,0,Number(firing),dt,{...heroFlightFlags(p),...travel,...(ladderActive?{mantle:{progress:.3+.18*Math.sin(ladderActive.elapsed*5),yaw:0,hands:[[-.28,p.elevation+1.4+.12*Math.sin(ladderActive.elapsed*5),ladderActive.l.z],[.28,p.elevation+1.4-.12*Math.sin(ladderActive.elapsed*5),ladderActive.l.z]]}}:{}),aim:!!aiming,firing:!!firing,...tpsAimFrame(T,{camera,enabled:true,aiming:aiming||firing,game,enemies:game.enemies})});
 syncFPSClimbHands(view==='fps'&&(!!p.mantle||!!ladderActive));if(p.mantle||ladderActive)weapon.visible=false;if(game.weapon.semiAuto&&fireEdge)game.triggerHeld=false;fireEdge=false;
 const before=game.ammo[game.weaponIndex];if(firing||game.charge>0){const a=aimRay();suitLock.fire(game,firing,dt,a.origin,a.direction);}else{game.triggerHeld=false;game.semiPending=false;}if(game.ammo[game.weaponIndex]<before)fireBuffer.consume();
 updateActors(dt);
 for(const e of game.drainEvents()){if(audio?.state==='running')try{playEnemyEvent(audio,e,{game,yaw});if(e.type==='shot')playLaserShot(audio,e,e.power||1,game.weapon.id);if(e.type==='impact')playLaserImpact(audio,{surface:e.surface,distance:Math.hypot(e.x-p.x,e.z-p.z),power:e.power});}catch{}fx.event(e);armor.handle(e);if(e.type==='shot')feel.fire(e.weapon||game.weapon.id,e.power||1,aimBlend>.5);if(e.type==='over'){running=false;clearInput();showMissionFailure({onResume:()=>{checkpoint();running=true;}});return;}}
 const ads=flatSightPose(weaponOptic(game.weapon),aimBlend),held=feel.state;weapon.position.set(ads.x+held.yaw*.15,ads.y-held.kick*.18,ads.z+held.kick);weapon.rotation.set(held.pitch,held.yaw+ads.yaw,-held.yaw*.35+ads.roll);
 if(meleeKick(game))MELEE_POSE.apply(weapon,game);if(weapon.userData.index!==game.weaponIndex)weapon.userData.setVariant(game.weaponIndex);weapon.userData.setSight?.(aimBlend>.55,camera);weapon.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0,reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0});weapon.userData.setFlash?.(running,game.time);weapon.userData.animateHands?.(Number(firing),firing?.34:.18,game.reloadRemaining>0?.8:0,dt);
 fx.update(game,dt,camera);armor.update(game,dt);const duct=p.elevation>7.5&&p.z>=103.75&&p.z<=112.25||state.coast<COAST_DONE&&!!p.mantle;companion.update(dt,{game,camera,escort:!duct,communicationsEnabled:false,reloadGun:duct?null:view==='third'?model.gun:weapon,audioContext:audio,sound:soundEnabled});gaby.update(dt,{game,camera,active:!duct,escort:!duct,assistance:false,communicationsEnabled:false,followPlayer:state.stage>=8?{...p,x:ghju.model.root.position.x,z:ghju.model.root.position.z,elevation:0,yaw:ghju.model.root.rotation.y}:{...p,x:p.x+.50},audioContext:audio,sound:soundEnabled});
 updateDoors(dt);placeStoryActors(dt);updateAircraft(dt);updateHUD();updateStory(dt);const moving=Math.hypot(x,z)>.01,contact=coastGround(p,{moving,suppressed:!!ladderActive||!!mantleAssist||grappleFlight||game.grapple.phase!=='idle'});footfalls.update(dt,p,{active:soundEnabled,moving,...contact,room:()=> 'corridor'});
}
function tick(t){requestAnimationFrame(tick);if(failed)return;const dt=frameDelta(last?(t-last)/1000:1/60);last=t;
 try{const c=pad.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});if(evacuation)stepExtraction(dt);else if(running&&!paused)step(dt,c);else if(paused&&c.pause)setPaused(false);const coastAudible=soundEnabled&&running&&!paused&&!document.hidden&&!evacuation&&!sphereBusy()&&!isolationReveal&&!hud?.isOpen&&state.coast<COAST_DONE;coastSurf?.update({enabled:coastAudible,position:game.player,yaw});if(!running||paused||document.hidden||evacuation||sphereBusy()||isolationReveal||hud?.isOpen)footfalls.reset();if(!framePending){const outdoor=state.approach<2||state.stage<=1&&game.player.z>=112;const coast=state.coast<COAST_DONE;if(moonCoast!==coast&&!evacuation){moonCoast=coast;skyLight.position.set(coast?-18:-20,coast?10:42,coast?223:160);skyLight.target.position.set(0,coast?-12:7,coast?193:125);}skyLight.intensity=outdoor?2.45:evacuation?2.1:0;renderer.toneMappingExposure=outdoor?1.32:evacuation?1.25:1.15;const pp=game.player,hall=pp.z<=-12&&pp.z>=-44;localLight.intensity=hall?38:0;if(hall){const z=[-16,-23,-30,-37,-43].reduce((a,b)=>Math.abs(b-pp.z)<Math.abs(a-pp.z)?b:a,-16);localLight.position.set(0,pp.elevation>3.5?7.1:3.85,z);}const wantedFar=outdoor?(profile.phone?150:185):95;if(camera.far!==wantedFar){camera.far=wantedFar;camera.updateProjectionMatrix();}if(outdoor){coastFog??=new T.Fog(0x18152b,85,profile.phone?150:185);if(scene.fog!==coastFog)scene.fog=coastFog;}else if(scene.fog===coastFog)scene.fog=null;for(const b of worldBatches)b.node.visible=!(/^[Q-U]_/.test(b.node.name)&&!outdoor)&&!(b.node.name==='P_Fortifications'&&!outdoor&&state.approach>=2&&state.stage>=1)&&prisonBatchVisible(b.node.name,b.box.distanceToPoint(camera.position),outdoor,profile.phone,worldLODNames.has(b.node.name));updateCoastWater(game.time);updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused,walls:game.obstacles,floor:game.player.elevation});const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);if(result?.then){framePending=true;result.then(()=>{framePending=false;}).catch(fail);}}}catch(e){fail(e);}}
function fail(e){if(failed)return;failed=true;running=false;heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();clearInput();console.error(e);$('shade').style.display='grid';loading.show();loading.fail('Interlude : '+e.message);$('start').disabled=true;}
function recoverContext(e){if(failed)return;save();fail(e);const a=document.createElement('a');a.textContent=query.get('quality')==='low'?'Reprendre le dernier point de contrôle':'Reprendre en qualité basse';a.href=prisonResumeURL(location.href);a.id='prison-resume-low';loading.root.querySelector('.pw-refuge-load-actions')?.prepend(a);loading.retryButton.hidden=true;}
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
 scene=new T.Scene();scene.background=new T.Color(0x070b10);camera=new T.PerspectiveCamera(72,innerWidth/innerHeight,.025,95);scene.add(camera);sphereOpticLight=new T.PointLight(0xbde9ff,0,1.6,2);sphereOpticLight.castShadow=false;camera.add(sphereOpticLight);scene.add(new T.HemisphereLight(0xb8c9da,0x44404b,1.05));scene.add(new T.AmbientLight(0xffffff,.25));skyLight=new T.DirectionalLight(0xa6b8dd,0);skyLight.position.set(-20,42,160);skyLight.target.position.set(0,7,125);skyLight.castShadow=false;scene.add(skyLight,skyLight.target);localLight=new T.PointLight(0xd0dce8,0,10,2);localLight.castShadow=false;scene.add(localLight);
 ui.set(.22,'Chargement du décor Blender…');const asset='./assets/prison/',r=await fetch(asset+'prison-v93-collisions.json');if(!r.ok)throw Error('Collisions Blender indisponibles');manifest=await r.json();coastGround=createPrisonCoastGround(manifest);securityDoors=createPrisonSecurityDoors(manifest);spherePuzzles=createPrisonSpherePuzzles(manifest);cameraFloorBoxes=manifest.static.filter(b=>b.walkable&&b.height<.5);traversal=createPrisonTraversal(manifest);const modelNames=['prison-v93-a.glb.gz','prison-v93-b.glb.gz'];const modelChunks=await Promise.all(modelNames.map(async name=>{const response=await fetch(asset+name);if(!response.ok)throw Error('Décor Blender indisponible : '+name);let bytes=await response.arrayBuffer();const hdr=new Uint8Array(bytes,0,Math.min(2,bytes.byteLength));if(hdr[0]===31&&hdr[1]===139){if(typeof DecompressionStream==='function')bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();else{const {gunzipSync}=await import('./vendor/fflate.module.js');const decoded=gunzipSync(new Uint8Array(bytes));bytes=decoded.buffer.slice(decoded.byteOffset,decoded.byteOffset+decoded.byteLength);}}return new Uint8Array(bytes);}));const modelArray=new Uint8Array(modelChunks.reduce((n,a)=>n+a.length,0));let modelOffset=0;for(const bytes of modelChunks){modelArray.set(bytes,modelOffset);modelOffset+=bytes.length;}const modelBytes=modelArray.buffer;const gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(modelBytes,asset);world=gltf.scene;scene.add(world);world.updateMatrixWorld(true);worldBatches=world.children.filter(n=>/^[A-U]_/.test(n.name)).map(node=>({node,box:new T.Box3().setFromObject(node)}));worldLODNames=new Set(worldBatches.filter(b=>b.node.name.endsWith('_LOD')).map(b=>b.node.name.slice(0,-4)));
 setupCoastWater();setupSphereIndicators();for(const d of manifest.doors){const node=world.getObjectByName(d.name);if(!node)throw Error('Porte Blender manquante : '+d.name);doors.set(d.name,{node,base:node.position.clone(),slide:new T.Vector3(...d.slide),target:0,f:0});}
 ui.set(.56,'Personnages et équipement…');game=new ArenaGame(prisonColliders(manifest),Math.random,traversal,hero);installApproachGrapple();factory=createEnemyFactory(materials(),{detail:profile.phone?'low':'high'});
 heroTextureLoader=profile.phone?createRefugeHeroTextureLoader(T,512):undefined;rig=await installPinkWarsSoldier(T,scene,hero,materials(),{loadHeroTexture:heroTextureLoader});rig.model.setLevel(suits.rescuer);weapon=rig.createGun();weapon.position.set(.19,-.24,-.56);camera.add(weapon);attachViewmodelLight(camera,{rim:0x5fb0ff});
 await preloadProbeS19V3();setupScanners();if(state.stage>=5)await ensureDetainees();else if(state.stage>=3)void ensureDetainees().catch(()=>{});if(state.stage>=8)await ensureGoeland();companion=createCampaignPlayerCompanion(T,scene,hero);gaby=createCampaignPlayerCompanion(T,scene,'ghju');fx=createCampaignCombatEffects(T,scene,hero,{low:profile.economy});destruction=createEnemyDestructionFX(T,scene,{camera,low:profile.economy,maxDeaths:3});armor=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>rig.model,getWeapon:()=>weapon,canControl:()=>running&&!paused,low:profile.economy,accent:0x80baff,audio:()=>audio?.state==='running'?audio:null,listener:()=>game.player});
 pause=createPauseMenu({title:'Interlude — Le Prix du choix',canOpen:()=>running||paused,view:{getView:()=>view,onSelect:chooseView,canChange:()=>!sphereBusy()},onPause:()=>{paused=true;running=false;heroAudio.stop();coastNature?.mute();coastSurf?.mute();footfalls.reset();clearInput();save();},onResume:()=>{paused=false;running=true;last=0;audioReady();},onCheckpoint:()=>{checkpoint();setPaused(false);},onHome:()=>{save();location.assign('./index.html?screen=chapters');},onVR:()=>{throw Error('WebXR non vérifié pour cet interlude.');}});
 hud=mountCombatHud({characterId:hero,aimView:()=>({camera,view,active:running&&!paused&&!sphereBusy()}),onAction:perform});hud.setVisible(false);pause.setVisible(false);attachControls();resize();addEventListener('resize',resize);
 if(state.completed){campaign=false;state=normalizeSpherePuzzleProgress({...newPrisonState(),captureSuit:suits.captured,rescueSuit:suits.rescuer});query.set('replay','1');}checkpoint();const outdoor=state.approach<2||state.stage<=1&&game.player.z>=112;const coast=state.coast<COAST_DONE;if(moonCoast!==coast&&!evacuation){moonCoast=coast;skyLight.position.set(coast?-18:-20,coast?10:42,coast?223:160);skyLight.target.position.set(0,coast?-12:7,coast?193:125);}skyLight.intensity=outdoor?2.45:0;renderer.toneMappingExposure=outdoor?1.32:1.15;ui.set(.87,'Premier rendu…');if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
 ui.finish();ui.hide();$('start').disabled=false;$('start').textContent='COMMENCER →';$('hud').hidden=false;
 const start=()=>{audioReady();running=true;paused=false;$('shade').style.display='none';hud.setVisible(true);pause.setVisible(true);last=0;};
 $('start').onclick=start;if(query.get('autostart')==='1')start();
 if(query.has('debug'))window.__PW_PRISON={snapshot:()=>({draws:renderer.info?.render?.calls??null,triangles:renderer.info?.render?.triangles??null,ladder:ladderActive?{name:ladderActive.l.name,side:ladderActive.side,phase:ladderActive.phase}:null,camera:{x:camera.position.x,y:camera.position.y,z:camera.position.z},cameraInSolid:game.obstacles.some(b=>segmentBox(camera.position,camera.position,b)!==null),coast:state.coast,coastJetUsed,nativeMantle:game.player.mantle?.progress??null,hang:!!game.player.mantle?.coastHold,approach:state.approach,stage:state.stage,grapplePhase:game.grapple.phase,mantle:!!mantleAssist,completed:state.completed,opened:state.opened,securityDoors:securityDoors?.snapshot(),spherePuzzle:spherePuzzles?.snapshot(),sphereSolved:state.spherePuzzleSolved,sphereControl:sphereBusy(),position:{x:game.player.x,z:game.player.z,y:game.player.elevation},convoyReady,aircraftReady,suspicion,goelandLoaded,scannerCount:scannerActors.length,enemies:game.enemies.length,health:game.player.hp,hero,returnCharacter,view,suit:game.suitStage,ghjuSuit:ghju?.model.equipmentLevel,rig:!!rig,ghju:!!ghju,civilians:civilians.length,liberated:civilians.filter(c=>c.liberated).length,hud:!document.querySelector('.pw-hud')?.hidden}),game,look:(y,p)=>{yaw=y;pitch=p;},interact,goeland:()=>ensureGoeland(),detainees:()=>ensureDetainees(),advanceTime:(seconds)=>{const dt=Math.max(0,Math.min(30,Number(seconds)||0));if(evacuation){for(let t=0;t<dt&&evacuation;t+=.1)stepExtraction(.1);return;}stageTime+=dt;isolationReveal=Math.max(0,isolationReveal-dt);updateDoors(dt);for(let t=0;t<dt;t+=.1){placeStoryActors(.1);updateAircraft(.1);}updateHUD();}};
 requestAnimationFrame(tick);
}
