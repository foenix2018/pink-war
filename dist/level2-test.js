import {creatorMode} from './creator-mode.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {buildGalleryCover,GALLERY_FRAMES} from './m02-gallery-cover.js';
import {buildStreetCots,STREET_COT_COLLIDERS} from './m02-street-cots.js';
import {URBAN_ALBEDO} from './urban-surface-palette.js';
import {applyExteriorAtmosphere} from './campaign-exterior-profiles.js?v=1';
import {prepareMissionQuality,rememberMissionQuality,usesLightMissionArt,missionQualityURL,compactAutoCanvas} from './mission-quality.js';
import {m02SkylineTier} from './m02-depth-pass.js';
import {createM02Acoustics,m02Shelter} from './m02-acoustics.js';
import {M02_RAIN,m02RainMix} from './m02-rain-mix.js';
import {campaignPortalSites,activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
import {createObjectiveStation} from './physical-objectives.js';
import {createFunctionalProp} from './functional-props.js';
import { createChapterHorizon, extendPaving } from './chapter-horizon.js';
import {nanoSnapshot} from './nano-forge.js';
import {frameDelta} from './frame-timing.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {createFPSChapter} from './fps-environments.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {M02_STREET_OBJECTIVES,createM02Street} from './m02-street.js';
import {overheadServiceLift} from './overhead-clearance.js';
import {createLandingFinish} from './landing-finish.js';
import {createAimRelease,reconcileAimModifiers} from './aim-release.js';
import {rendererBackend,rendererLabel} from './renderer-policy.js';
import {createStreetlamp} from './power-props.js';
import {loadDoorSamples,createDoorAudioController} from './door-audio.js';
import {createM02Boundary,stairBody,beyondDistrict,muzzleBeforeCover} from './m02-physical-layout.js';
import {scenarioGuidance,nearbyDoor} from './m02-guidance.js';
import {createElectricPortalSet} from './electric-portal.js';
import {createStairHardware} from './stair-hardware.js';
import {createLevelNeons} from './level-neons.js';
import {setScreenMusic,screenMusicSnapshot} from './menu-music.js';
import {assistedAim,firingView} from './aim-assist.js';
import {sightPoint} from './sight-line.js';
import {walkingSurface} from './surface-steps.js';
import {m02GroundSurface} from './m02-floor-finish.js';
import {createVesperProps} from './vesper-props.js';
import {createWorldShadows,createGroundOcclusion} from './world-shadows.js';
// PINK WARS / M02 "SOUS LES NÉONS" — isolated vertical-slice test.
// Simulation, collisions, jump, stamina/health, weapons and hostiles are
// imported unchanged from the production game. The cyberpunk world is new.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,starterWeaponOrder,WEAPONS,clamp,segmentBox,traceEnemyHit} from './game-logic.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {createGamepadAid} from './ios-gamepad.js';
import {createWeaponFeel,recoilPose} from './weapon-feel.js';
import {loadRealLaserSample,loadCombatSamples,playLaserShot,playEnemyEvent,playWeaponAction,playLaserImpact,setLaserAudioEnabled} from './laser-sound.js';
import {aimSensitivity,magnifiedFov,flatSightPose} from './optics.js';
import {weaponOptic} from './weapons.js';
import {createCompatibleRenderer,graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createEnemyFactory} from './enemies.js';
import {createEnemyDestructionFX} from './enemy-destruction-fx.js';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {loadPortalSamples,createPortalLaserController} from './portal-laser-audio.js';
import {buildGun,attachViewmodelLight} from './weapons.js';
import {createDistrictArchitecture} from './level2-architecture.js';
import {installM02Assets} from './m02-cc0-assets.js';
let cc0Assets=null,m02CrateFallbacks=[];
import {createEnvironmentFinish} from './m02-environment-finish.js';
import {installLeanPBR} from './level2-materials.js?v=sols-gris-v1';
import {createStreetAtmosphere} from './level2-atmosphere.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {showChapter2Finale} from './story-chapters.js';
import {playEndCinematic} from './end-cinematic.js';
import {upgradeForWebGPU} from './webgpu-upgrade.js';
import {createCameraFeel} from './camera-feel.js';
import {mountFilmLook} from './film-look.js';
const cameraFeel=createCameraFeel();let filmLook=null,filmXr=false;
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createAICompanion} from './ai-companions.js';
import {createAmbience} from './ambience.js';
import {createFireBuffer} from './fire-input.js';
import {grenadeShortcut} from './desktop-modifier-controls.js';
import {createCompanionSkills} from './companion-skills.js';
import {createCompanionMenu} from './companion-menu.js';
import {createMissionLoading} from './mission-loading.js';
import {createPauseMenu} from './fracture-menu.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {createMissionXR,immersiveRendererPreferred} from './mission-xr.js';
import {createGlove} from './hands.js';
import {mountCombatHud} from './combat-hud.js';
import {createArmorFeedback,meleeKick,MELEE_POSE} from './armor-feedback.js';
import {createDistrictSignage} from './level2-signage.js';
import {createWarZone} from './level2-war-zone.js';
import {createBattleAudio} from './level2-battle-audio.js';
import {bevelBox} from './geo.js';
import {createArchiveTerminalFactory} from './archive-terminals.js';
import {createM02Extension,readM02Checkpoint,clearM02Checkpoint} from './m02-extension.js?v=20261108-m02-checkpoints';
import {extensionObstacles,INTERACTIONS as M02X_INTERACTIONS,STAGE as M02X_STAGE} from './m02-extension-layout.js';
import {linesFor as m02Lines} from './m02-extension-story.js';
import {createM02ExtensionArt} from './m02-extension-art.js?v=amenagement-pieces-v1';
import {createSubtitles} from './story-subtitles.js';
import {showMissionJournal} from './m01-narrative.js';

const $=id=>document.getElementById(id);
createGamepadAid();
const characterId=new URLSearchParams(location.search).get('character')==='lylu'?'lylu':'ghju';
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
const main=$('game'),shade=$('shade'),startButton=$('start'),status=$('status');
const autoMission=new URLSearchParams(location.search).get('manual')!=='1';
const creatorInspection=creatorMode()==='control';
const inspectMission=creatorInspection||autoMission&&new URLSearchParams(location.search).get('drone')==='1';
let inspection=null;
const missionLoading=autoMission?(window.__PINKWAR_MISSION_LOADING||createMissionLoading({mission:2,characterId})):null;
const quality=$('quality'),hud=$('hud');
const qualityParams=new URLSearchParams(location.search);
const activeQuality=prepareMissionQuality(quality,qualityParams);
let compactByDefault=false;
const low=()=>usesLightMissionArt(activeQuality)||compactByDefault;
const rng=(()=>{let s=220102;return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};})();
let canvas=main,renderer,scene,camera,game,weapon,clock=0,running=false,started=false,last=0,fpsTime=0,frames=0,framePending=false,recovering=false,bootStep='modules';
let yaw=0,pitch=0,stage=0,reported=-1;
let noticeUntil=0,signal=0,rain,enemyFactory,root,architecture,pbrController,atmosphere;
let worldShadows=null,groundOcclusion=null,environmentFinish=null,electricPortals=null;
// 3.70 extension: enclave (prologue) and transit tower (epilogue) around the street.
let fpsDistrict=null,extension=null,extArt=null,helixFactory=null,subtitles=null,skyLights=null,journalOpen=false,checkpointSaved=null,checkpointClock=0,checkpointRestoring=false,checkpointStorageFailed=false,checkpointDecisionMade=false,streetMission=null;
let view=readPreferredView(),aimBlend=0,mouseAim=false,playerRig=null,touchControls=null,paused=false;
const aimRelease=createAimRelease();
const exitAim=document.createElement('button');exitAim.textContent='↶ VUE NORMALE';exitAim.id='pw-exit-aim';exitAim.hidden=true;exitAim.style.cssText='position:fixed;top:calc(env(safe-area-inset-top) + 88px);left:50%;transform:translateX(-50%);z-index:30;border:1px solid #99d9df99;border-radius:22px;padding:9px 15px;background:#081a24e8;color:#e5faff;font:700 12px system-ui;touch-action:manipulation';document.body.append(exitAim);exitAim.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cancelAim();});exitAim.addEventListener('click',()=>cancelAim());
function cancelAim(){aimRelease.cancel();mouseAim=false;touchControls?.releaseAim?.();aimBlend=0;if(game)game.precisionAiming=false;exitAim.hidden=true;document.body.classList.remove('aiming');if(game&&camera)snapCamera();}
let jumpQueued=false,crouchQueued=false,firePressQueued=false,weaponReady=false,audioCtx=null;
const weaponFeel=createWeaponFeel(),pinkControls=createPinkWarsInput();
const fireInput=createFireBuffer();

let enableAudio=true;try{enableAudio=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
const heroAudio=createHeroCapabilityAudio(()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null);
let xr=null,fallbackGun=null,fallbackHand=null;
// Armour layer (3.63): strikes and throws queued by the keyboard, the mouse and the touch buttons.
let armorFx=null,meleeQueued=false,chargeQueued=false,touchSprinting=false;
const armorTouch=(kind,value)=>{if(kind==='sprint'){touchSprinting=!!value;return;}if(!running||paused)return;audioReady();if(kind==='melee')meleeQueued=true;else if(kind==='charge')chargeQueued=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();else if(kind==='interact')interact();else if(kind==='crouch')crouchQueued=true;};
const pauseMenu=createPauseMenu({title:'HISTOIRE / LES PROFONDEURS',canOpen:()=>started,settingsSelectors:['#quality'],
 view:{getView:()=>xr?.active?'fps':view,onSelect:next=>changeView(next),canChange:next=>!xr?.active&&(next==='fps'||!!playerRig)},
 onPause:()=>pauseMission(),onResume:()=>unpauseMission(),onVR:()=>xr?.enter(),onHome:async()=>{await xr?.exit();location.assign('./index.html');}});pauseMenu.setVisible(false);
let endCine=null,webgpuFinish=null,combatEffects=null,companion=null,environmentAudio=null,localAcoustics=null,warZone=null,battleAudio=null;
let enemyDestructionFX=null;
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});
let companionSkills=null,skillMenu=null;
function audioReady(){
 if(inspectMission||!enableAudio)return;
 if(audioCtx){void audioCtx.resume?.().catch?.(()=>{});return;}
 try{
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)return;audioCtx=window.__PINKWAR_BOOT_AUDIO||new Context();void subtitles?.preloadAudio?.();
  audioCtx.resume?.().catch?.(()=>{});
  setLaserAudioEnabled(audioCtx,enableAudio);void loadRealLaserSample(audioCtx);void loadCombatSamples(audioCtx);void loadPortalSamples(audioCtx);void loadDoorSamples(audioCtx);
  environmentAudio=createAmbience(audioCtx,{chapter:'m02',localVentilation:true});localAcoustics=createM02Acoustics(audioCtx,{compact:low()||navigator.maxTouchPoints>0});
  battleAudio=createBattleAudio(audioCtx);
 }catch(error){console.warn('M02 audio fallback',error);}
}
document.addEventListener('pointerdown',audioReady,{once:true,capture:true,passive:true});
document.addEventListener('keydown',audioReady,{once:true,capture:true});

const keys=new Set(),enemyMeshes=new Map(),shotMeshes=new Map();
const collisions=[],floors=[],beacons=[],lightSources=[],decals=[];
const field={minX:-42,maxX:42,minZ:-81,maxZ:79};
const objectives=M02_STREET_OBJECTIVES;
function mat(hex,rough=.8,metal=.1){return new T.MeshStandardMaterial({color:hex,roughness:rough,metalness:metal});}
function glow(hex){return new T.MeshBasicMaterial({color:hex,toneMapped:false});}
const materials={
 asphalt:mat(0x667781,.40,.08),road:mat(0x35424c,.67,.40),concrete:mat(0x68767c,.83,.035),
 dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),wall:mat(0x344350,.78,.21),
 plaster:mat(0x63727b,.88,.08),rust:mat(0x514138,.84,.58),glass:mat(0x213e4a,.16,.56),
 black:mat(0x071019,.69,.32),warning:mat(0x94754d,.66,.32),
 cyan:glow(0x3acddd),amber:glow(0xf6aa58),red:glow(0xe34e5b),
 rose:glow(0xff4fa1),blue:glow(0x4ba8ff),white:glow(0xc2e5eb)
};
let districtSigns=null;
const cube=new T.BoxGeometry(1,1,1), plane=new T.PlaneGeometry(1,1);
const projectileCore=new T.SphereGeometry(.07,6,4);
function solid(x,y,z,w,h,d,m,collide=true,shadow=true){
 const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.receiveShadow=shadow;o.castShadow=shadow&&!low();root.add(o);
 o.userData.isCollider=collide;o.userData.staticBox=true;
 if(collide)collisions.push({x,z,hx:w/2,hz:d/2,y:y-h/2,height:h,surface:m===materials.iron?'metal':'concrete'});
 return o;
}
const beamGeometryCache=new Map();
function beam(a,b,r=.04,m=materials.iron,radial=6){
 const p=new T.Vector3(...a),q=new T.Vector3(...b),d=new T.Vector3().subVectors(q,p);
 const key=r+':'+radial;
 if(!beamGeometryCache.has(key))beamGeometryCache.set(key,new T.CylinderGeometry(r,r,1,radial));
 const o=new T.Mesh(beamGeometryCache.get(key),m);
 const length=d.length();o.position.copy(p).add(q).multiplyScalar(.5);
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.scale.y=length;
 o.userData.staticBeam=true;root.add(o);return o;
}
function plate(x,y,z,w,h,m,rotate=0){const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=rotate;root.add(o);return o;}
function walkway(x,z,w,d,height,id='deck'){
 floors.push({x,z,hx:w/2,hz:d/2,height,id});
 collisions.push({x,z,hx:w/2,hz:d/2,y:height-.13,height:.13,walkableSurface:true,surface:'metal'});
}
const traversal={
 routes:[],lifts:[],maxMoveStep:.12,
 surfaces(x,z){return floors.filter(s=>Math.abs(x-s.x)<=s.hx&&Math.abs(z-s.z)<=s.hz).map(s=>({id:s.id,height:s.height}));},
 height(x,z,time=0,max=Infinity){let h=0;for(const s of floors)if(s.height<=max+.01&&Math.abs(x-s.x)<=s.hx&&Math.abs(z-s.z)<=s.hz)h=Math.max(h,s.height);return h;},
 routeForSurface(){return null;}
};
function canvasTexture(w,h,paint){const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');paint(ctx,w,h);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;return tex;}
function sign(text,x,y,z,width,color,side=1){
 const group=districtSigns.create(text,{width,height:width*.31});group.position.set(x,y,z);group.rotation.y=-side*Math.PI/2;root.add(group);return group;
}

function mark(o,index){const station=createObjectiveStation(T,root,{...o,id:'street-'+index,number:index+1},{chapter:2,low:low()});beacons.push({station,index});}
function pipesAlongFacade(x,z,len,height){
 for(let j=0;j<2;j++){const xx=x+(x>0?-.11:.11),zz=z-len/2+.9+j*1.15;
  beam([xx,1,zz],[xx,height-1,zz],.09,j?materials.rust:materials.iron,7);
  for(let y=5;y<height-2;y+=6)beam([xx,y,zz],[xx-(x>0?1:-1),y,zz],.07,materials.iron);
 }
 for(let j=0;j<2;j++)beam([x,2.2+j*3.4,z-len/2+.4],[x,2.2+j*3.4,z+len/2-.4],.07,materials.iron);
}
function shopInterior(side,z){
 // A genuinely enterable market bay: three walls, not a solid fake façade.
 const ix=side*21,w=13,d=16,inside=side*13.2;
 solid(ix,6.3,z-side*.3,w,12.6,d,materials.dark,false);
 solid(side*28.2,4.1,z,1.1,8.2,d,materials.wall,true);
 solid(ix,4.4,z-d/2,.8,8.8,w,materials.iron,false);
 solid(ix,4.4,z+d/2,.8,8.8,w,materials.iron,false);
 for(const depth of [-6.2,6.2])solid(ix,4.1,z+depth,w,8.2,.46,materials.wall,true);
 solid(inside,4,z-5,.45,8,4.6,materials.wall,true);
 solid(inside,4,z+5,.45,8,4.6,materials.wall,true);
 solid(inside,7.25,z,.35,1.5,5.4,materials.wall,true);
 for(let a=0;a<4;a++){
  const bx=side*(18+a%2*4),bz=z-4+Math.floor(a/2)*8;
  solid(bx,.9,bz,2.1,1.8,.9,materials.iron,true);
  for(let k=0;k<3;k++)solid(bx,1.1+k*.19,bz,1.75,.08,.75,materials.warning,false);
 }
 solid(side*23,1.15,z+3,2.8,2.3,1,materials.wall,true);
 plate(side*22.4,2.25,z+3,1.4,.8,materials.cyan,side*Math.PI/2);
}
function tower(side,z,idx){
 const xx=side*(23+(idx%2)*3),height=24+(idx*7%28),w=18+(idx%3)*3,d=17;
 // Façade with slight setbacks, recessed bays and three-dimensional mullions.
 solid(xx,height/2,z,w,height,d,idx%3===0?materials.plaster:materials.wall,true);
 solid(xx,height*.72,z,w+.3,.45,d+.4,materials.iron,false);
 const front=xx-side*w/2,night=idx%3===0;
 for(let y=4;y<height-2;y+=3.15){
  solid(front-side*.15,y,z,w*.02,.10,d-.8,materials.dark,false);
  for(let j=-3;j<=3;j++){
   const zz=z+j*2.1;if(Math.abs(zz-z)>d/2-.8)continue;
   const lit=rng()>(night?.56:.72);
   solid(front-side*.18,y+.6,zz,.08,1.2,1.28,lit?(rng()>.65?materials.cyan:materials.amber):materials.glass,false,false);
   solid(front-side*.25,y+.6,zz+.72,.12,1.7,.09,materials.iron,false);
  }
 }
 for(let j=0;j<3;j++)solid(front-side*.4,2.4,z-d*.33+j*d*.33,.8,3.5,1.3,materials.iron,false);
 for(let y=9;y<height-3;y+=9){
  solid(front-side*1, y, z,2.4,.23,d-1,materials.iron,false);
  for(let i=0;i<5;i++)beam([front-side*2.1,y+.1,z-d/2+.8+i*(d-1.6)/4],
     [front-side*2.1,y+1.25,z-d/2+.8+i*(d-1.6)/4],.06,materials.iron);
 }
 pipesAlongFacade(front-side*.45,z,d,height);
 for(let i=0;i<3;i++)solid(xx+(i-1)*3,height+.7,z+(i%2)*2,2.4,1.4,3.2,materials.iron,false);
}
function street(){
 // The old road ended before several facade setbacks, exposing the clear
 // colour under the pavements. The entire district now has a real ground.
 root.add(extendPaving(T,materials.concrete,{radius:242,tile:8,low:low(),drop:.34}));
 solid(0,-.16,0,22,.3,158,materials.asphalt,false);
 // Continuous tileable asphalt skin fixes the stretched UVs of the 158 m road.
 // The underlying collision plane is unchanged, and the atlas is shared.
 const asphaltSkin=new T.Mesh(new T.PlaneGeometry(19.8,157.6),materials.asphalt);
 asphaltSkin.name='M02 / wet asphalt continuous UV surface';
 asphaltSkin.rotation.x=-Math.PI/2;asphaltSkin.position.set(0,.007,0);
 asphaltSkin.receiveShadow=true;root.add(asphaltSkin);
 // The photogrammetry is shared between both sidewalks via world-scale UVs.
 const sidewalk=mat(0xb5b9b1,.92,.035);
 const photo=new T.TextureLoader().load('./assets/'+URBAN_ALBEDO.paving,t=>{t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2.7/2.5,158/2.5);t.anisotropy=low()?2:4;t.needsUpdate=true;});
 sidewalk.map=photo;
 // Inset pavement, drainage and regularly spaced utility grates.
 for(const side of [-1,1]){
  solid(side*10,0,0,2.7,.12,158,materials.concrete,false);
  const slabs=new T.Mesh(new T.PlaneGeometry(2.7,158),sidewalk);
  slabs.name='M02 / pavés des trottoirs';slabs.rotation.x=-Math.PI/2;slabs.position.set(side*10,.062,0);slabs.receiveShadow=true;root.add(slabs);
  solid(side*8.55,.11,0,.2,.24,158,materials.iron,false);
  for(let z=-73;z<=71;z+=9){
   solid(side*8.9,.14,z,.72,.045,1.4,materials.black,false);
   for(let k=0;k<4;k++)solid(side*8.9,.18,z-.48+k*.32,.65,.025,.05,materials.iron,false);
  }
 }
 for(let z=-70;z<70;z+=6){
  solid(0,.013,z,.10,.014,2.5,materials.warning,false,false);
  if(z%18===-16||z%18===2)solid(0,.013,z,17,.015,.07,materials.iron,false,false);
 }
 // Rain ripples and stretched neon ground reflections use instanced batches.
}
function blockBuildings(){
 for(let i=0;i<7;i++)for(const side of [-1,1]){
  const z=65-i*22;
  if((i===2&&side===-1)||(i===3&&side===1)){architecture.occupiedMarket(side,z);continue;}
  architecture.residentialTower(side,z,i+(side>0?4:0));
 }
 // Distant volumetric skyline for dense city silhouette.
 for(let i=0;i<80;i++){
  const x=(rng()-.5)*145,z=(rng()-.5)*185;
  const h=22+rng()*65,w=5+rng()*9;
  if(!beyondDistrict(x,z,w/2+12))continue;
  const addCrown=rng()>.48; // Preserve the original RNG sequence for the next street props.
  if(i%2===1){
   solid(x,h/2-.3,z,w,h,w,materials.black,false,false);
   if(addCrown)solid(x,h-.4,z,w*.6,.2,w*.6,materials.dark,false,false);
  }else{
   const detail=m02SkylineTier(x,z,w,h,i);
   for(const [key,p] of Object.entries(detail))if(key!=='stacks'){
    solid(p.x,p.y,p.z,p.w,p.h,p.d,key==='trunk'?materials.dark:key==='rail'?materials.iron:materials.wall,false,false);
   }
   for(const p of detail.stacks)solid(p.x,p.y,p.z,p.w,p.h,p.d,materials.iron,false,false);
   const side=x>0?-1:1;
   for(let k=0;k<(low()?2:4);k++){
    const y=h*(.37+k*.11), zc=z+(k%2?-.12:.12)*w;
    solid(x+side*(w*.5+.054),y,zc,.105,.23,w*.51,k===0?materials.glass:materials.iron,false,false);
   }
  }
 }
 // Telephone booths, wiring, carts, ducts, vending, awnings, scattered props.
 for(let z=60;z>-68;z-=17){
  const side=z%2?1:-1,x=side*8.8;
  solid(x,1.1,z,1.15,2.2,.9,materials.iron,true);
  solid(x-side*.1,1.6,z,.1,.55,.7,z%3?materials.cyan:materials.amber,false);
  solid(x,2.25,z,1.4,.15,1.15,materials.black,false);
  // The new Gallery shelter replaces the rusted panel at (-8.8, 13).
  if(z!==9){
   solid(-x,1.2,z+4,2.2,2.4,.75,materials.rust,true);
   for(let j=0;j<5;j++)solid(-x,.5+j*.26,z+4,1.6,.11,.4,materials.iron,false);
  }
  const poleX=side*8.2;
  createStreetlamp(T,root,{x:poleX,z:z+7,side,low:low(),webgpu:!!renderer.backend?.isWebGPUBackend});
  collisions.push({x:poleX,z:z+7,hx:.19,hz:.19,y:0,height:7.4,surface:'metal'});
 }

 // Environmental storytelling.
 for(let i=0;i<14;i++){
  const x=(i%2?1:-1)*(6.5+rng()*1.8),z=70-i*10;
  solid(x,.3,z,1.1,.6,.9,materials.rust,true);
  solid(x+.24,.72,z-.2,.65,.23,.6,materials.black,false);
 }
}
function overheadServices(){
 const run=(a,b,r,m)=>{const lift=overheadServiceLift(floors,a,b,{radius:r});return beam([a[0],a[1]+lift,a[2]],[b[0],b[1]+lift,b[2]],r,m,5);};
 for(let i=0;i<18;i++){
  const z=70-i*8.1,y=9+(i%4)*2;
  run([-14,y,z],[14,y-1,z+2],.035,materials.black);
  if(i%3===0)run([-14,y+1.2,z+.4],[14,y+1,z+2],.05,materials.iron);
 }
}
function stairsAndSkybridges(){
 const eastX=10.6,westX=-10.6,upN=72,step=.335,rise=12/upN;
 for(let i=0;i<upN;i++){
  const z=16.1-(i+.5)*step,h=(i+1)*rise;
  solid(eastX,h/2,z,2.55,h,step+.012,materials.iron,false);
  const body=stairBody(eastX,z,2.55,step+.012,h);if(body)collisions.push(body);
  solid(eastX,h+.012,z,2.55,.028,step,materials.warning,false);
  walkway(eastX,z,2.55,step+.06,h,'east-stair-'+i);
  for(const side of [-1,1])collisions.push({x:eastX+side*1.345,z,hx:.043,hz:step/2+.02,y:h,height:1.09,surface:'metal',stairRail:true});

 }
 solid(eastX,11.87,-12.5,2.9,.26,12,materials.road,false);
 walkway(eastX,-12.5,2.9,12,12,'upper-east');
 solid(0,11.85,-18,22,.3,3.05,materials.road,false);
 walkway(0,-18,22,3.05,12,'crossbridge');
 solid(-10.6,11.86,-18.65,2.9,.28,2.1,materials.road,false);walkway(-10.6,-18.65,2.9,2.1,12,'upper-west');
 // Leave real landing openings at the east, west and roof stair entrances.
 for(const [z,from,to] of [[-16.62,-11,8.9],[-19.38,-5.1,11]]){
  collisions.push({x:(from+to)/2,z,hx:(to-from)/2,hz:.1,y:12,height:1.25,surface:'metal'});
 }
 for(let i=0;i<upN;i++){
  const z=-19.7-(i+.5)*step,h=12-(i+1)*rise;
  if(h<=0)continue;
  solid(westX,h/2,z,2.55,h,step+.012,materials.iron,false);
  const body=stairBody(westX,z,2.55,step+.012,h);if(body)collisions.push(body);
  solid(westX,h+.012,z,2.55,.03,step,materials.warning,false);
  walkway(westX,z,2.55,step+.07,h,'west-stair-'+i);
  for(const side of [-1,1])collisions.push({x:westX+side*1.345,z,hx:.043,hz:step/2+.02,y:h,height:1.09,surface:'metal',stairRail:true});
 }
 createStairHardware(T,root,{id:'m02-est',x:eastX,halfWidth:1.275,bottomZ:16.1,topZ:16.1-upN*step,height:12},{low:low(),steps:upN,topReturn:false,materials:{steel:materials.iron,dark:materials.black}});
 createStairHardware(T,root,{id:'m02-ouest',x:westX,halfWidth:1.275,bottomZ:-19.7-(upN-1)*step,topZ:-19.7,height:12-rise},{low:low(),steps:upN-1,topReturn:false,materials:{steel:materials.iron,dark:materials.black}});
 // Optional level +25 m to make the planned three vertical layers tangible.
 const roofX=-6.7,roofRise=13/72;
 for(let i=0;i<72;i++){
  const z=-19.8-(i+.5)*.36,h=12+(i+1)*roofRise;
  solid(roofX,(12+h)/2,z,2.4,h-12,.37,materials.iron,false);
  const body=stairBody(roofX,z,2.4,.37,h,12);if(body)collisions.push(body);
  solid(roofX,h+.01,z,2.4,.03,.36,materials.iron,false);
  walkway(roofX,z,2.4,.40,h,'roof-stair-'+i);
  for(const side of [-1,1])collisions.push({x:roofX+side*1.27,z,hx:.043,hz:.20,y:h,height:1.09,surface:'metal',stairRail:true});
 }
 createStairHardware(T,root,{id:'m02-toit',x:roofX,halfWidth:1.2,bottomZ:-19.8,topZ:-19.8-72*.36,base:12,height:25},{low:low(),steps:72,topReturn:false,materials:{steel:materials.iron,dark:materials.black}});
 solid(-6.7,24.85,-51,10.4,.30,13.5,materials.road,false);
 walkway(-6.7,-51,10.4,13.5,25,'roof');
 createLandingFinish(T,root,{M:materials,low:low(),collisions});
 // Architectural braces and hanging lighting beneath the crossbridge.
 for(const side of [-1,1])beam([side*8,2,-18],[side*8,11.6,-18],.21,materials.iron,8);
 for(let i=-4;i<=4;i++)beam([i*2.2,11.5,-18],[i*2.2,12,-18],.06,materials.black);
}
function props(){
 m02CrateFallbacks=[];
 const details=createVesperProps(T,root,{low:low()});
 electricPortals=createElectricPortalSet(T,scene,{height:3.5,poolSize:2,low:low(),webgpu:!!renderer.backend?.isWebGPUBackend});

 const terminals=createArchiveTerminalFactory(T,{performance:low()});
 function archive(x,z,title,id){
  const computer=terminals.create(root,{x,z,id});
  const map=canvasTexture(512,256,(c,w,h)=>{c.fillStyle='#15221f';c.fillRect(0,0,w,h);c.fillStyle='#95b3a4';c.font='17px '+DOTO_CANVAS;c.fillText('VESPER / ARCHIVE LOCALE / 2196',20,36);c.fillRect(20,52,w-40,2);c.font='bold 29px '+DOTO_CANVAS;c.fillText(title,20,100,w-40);c.font='16px '+DOTO_CANVAS;c.fillText('CONNEXION EXTÉRIEURE : COUPÉE',20,139,w-40);c.fillText('F / CONSULTER LE TERMINAL',20,210,w-40);});
  const screen=new T.Mesh(new T.PlaneGeometry(computer.width,computer.height),new T.MeshBasicMaterial({map,toneMapped:false}));screen.position.set(0,.018,computer.z);computer.display.add(screen);
 }
 // First enclave: believable aid station, shutters, mattresses, radio, kit.
 archive(-3,55,'POSTE DE SOINS','soins');collisions.push({x:-3,z:55,hx:1.1,hz:.38,y:0,height:1.9,surface:'metal'});
 buildStreetCots(T,root,{M:materials,low:low()});
 for(const cot of STREET_COT_COLLIDERS)collisions.push({...cot});
 const aid=sign('SECOURS',-3,3.15,54.9,2.5,'#a4b7ac',-1);aid.rotation.y=0;
 for(const x of [-4.35,-1.65])beam([x,0,54.8],[x,3.65,54.8],.035,materials.iron);
 // Market checkout + HELIX terminal.
 archive(-8,14,'GALERIE / HELIX','galerie');collisions.push({x:-8,z:14,hx:1.1,hz:.38,y:0,height:1.9,surface:'metal'});
 buildGalleryCover(T,root,{M:materials,low:low()});
 for(const part of GALLERY_FRAMES)collisions.push({...part});
 const cratePaint=mat(0x4c5650,.83,.28);
 for(let i=0;i<9;i++){const z=29-i*2.2,x=i===6?-5.75:(i%2?1:-1)*7; // clear the front of the Gallery terminal
  const start=root.children.length;
  const crate=createFunctionalProp(T,'crate-stack',{w:1.26,d:1.2,h:1.08,low:low(),M:{...materials,wood:cratePaint,paintedMetal:cratePaint,steel:materials.iron}});crate.position.set(x,0,z);root.add(crate);
  solid(x,.55,z+.59,.20,.15,.025,materials.warning,false);
  const fallback=root.children.slice(start);
  // Preserve these as individually removable until the optional model is ready.
  fallback.forEach(o=>o.userData.staticBox=false);
  m02CrateFallbacks.push({x,y:0,z,yaw:0,fallback});
  details.accessories({kind:'crates',x,z,hx:.6,hz:.575,height:1.08});
  collisions.push({x,z,hx:.63,hz:.6,y:0,height:1.08,surface:'metal'});
 }
 // Transit hall/end: large functional portal and automatic barrier.
 for(const side of [-1,1]){
  solid(side*4.1,4.2,-63,1.25,8.4,.8,materials.iron,true);
  beam([side*4.15,3.9,-62.5],[side*4.15,7.7,-62.5],.12,materials.cyan);
 }
 solid(0,8,-63,9,.65,1.3,materials.iron,false);
 const transit=sign('TRANSIT',0,7.7,-62.55,3.6,'#a4b7ac',-1);transit.rotation.y=0;
 const door=solid(0,3.7,-63,.38,7.2,8,materials.black,false);door.visible=false;
 archive(-5,-57,'TRANSIT / SORTIE','transit');collisions.push({x:-5,z:-57,hx:1.1,hz:.38,y:0,height:1.9,surface:'metal'});
 objectives.forEach(mark);
 details.finish();
}
function weather(){
 const count=low()?300:950,arr=new Float32Array(count*6);
 for(let i=0;i<count;i++){
  const x=M02_RAIN.x1+rng()*(M02_RAIN.x2-M02_RAIN.x1),y=rng()*28,z=M02_RAIN.z1+rng()*(M02_RAIN.z2-M02_RAIN.z1);
  arr.set([x,y,z,x-.08,y-.48,z-.07],i*6);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
 rain=new T.LineSegments(geo,new T.LineBasicMaterial({color:0x7cbdd6,transparent:true,opacity:low()?.19:.27,depthWrite:false}));
 root.add(rain);
}
function optimizeStaticBoxes(){
 const groups=new Map();
 for(const mesh of [...root.children]){
  if(!(mesh.userData.staticBox||mesh.userData.staticBeam)||mesh.userData.isCollider||!mesh.visible)continue;
  const key=mesh.geometry.uuid+':'+mesh.material.uuid+':'+String(mesh.castShadow);
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(mesh);
 }
 for(const items of groups.values()){
  if(items.length<5)continue;
  const inst=new T.InstancedMesh(items[0].geometry,items[0].material,items.length);
  inst.name='M02 / optimized structural instances';
  inst.castShadow=items[0].castShadow;
  inst.receiveShadow=true;
  for(let i=0;i<items.length;i++){
   const it=items[i];it.updateMatrix();
   inst.setMatrixAt(i,it.matrix);
   root.remove(it);
  }
  inst.instanceMatrix.needsUpdate=true;inst.computeBoundingSphere();
  root.add(inst);
 }
}
function createEnvironment(profile){
 scene.background=new T.Color(0x1c252d);scene.fog=new T.FogExp2(0x263139,low()?.008:.009);applyExteriorAtmosphere(T,scene,2);
 root=new T.Group();root.name='M02 / W02 LES BAS-NIVEAUX';scene.add(root);
 root.userData.horizon=createChapterHorizon(T,scene,{chapter:2,low:low(),webgpu:!!renderer.backend?.isWebGPUBackend}).stats();
 const nightPhoto=new T.TextureLoader().load('./assets/cc0-m02-env/bas-niveaux-kloppenheim.webp',t=>{
  t.mapping=T.EquirectangularReflectionMapping;t.colorSpace=T.SRGBColorSpace;
  scene.background=t;scene.backgroundRotation.y=.54;scene.backgroundBlurriness=.025;applyExteriorAtmosphere(T,scene,2,{photo:true,baseIntensity:.90});
  root.userData.m02PhotoSky=true;
 });
 nightPhoto.name='Bas-Niveaux / ciel photographique CC0';

 districtSigns=createDistrictSignage(T,{performance:low()});
 architecture=createDistrictArchitecture({T,root,materials,solid,beam,sign,collisions,floors,low:low(),rng});
 // Metals need reflected sky radiance, not brighter emissive colour. A tiny
 // original district reflection map keeps the graphite weapons readable.
 const reflection=canvasTexture(256,128,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);for(const [at,color]of [[0,'#566574'],[.40,'#83909a'],[.51,'#35424b'],[.7,'#20272a'],[1,'#131a1c']])g.addColorStop(at,color);c.fillStyle=g;c.fillRect(0,0,w,h);});
 reflection.mapping=T.EquirectangularReflectionMapping;scene.environment=reflection;scene.environmentIntensity=.55;
 const ambient=new T.HemisphereLight(0xadb8be,0x34322c,1.4);scene.add(ambient);
 const moon=new T.DirectionalLight(0xb1c1ce,2.15);moon.position.set(-18,44,21);scene.add(moon);
 skyLights={ambient,moon};
 moon.castShadow=true;moon.shadow.mapSize.set(low()?512:1024,low()?512:1024);
 moon.shadow.bias=-.00015;moon.shadow.normalBias=.025;moon.shadow.radius=2;
 Object.assign(moon.shadow.camera,{left:-48,right:48,top:48,bottom:-48,near:.1,far:125});
 for(let z=53;z>-57;z+=low()?-38:-19){
  const x=(Math.round(z)%2===0?1:-1)*8.4;
  const lamp=new T.PointLight(z%3===0?0xe69b5a:0x5bd6ec,low()?1.1:1.8,18,2);
  lamp.position.set(x,6.5,z);scene.add(lamp);lightSources.push(lamp);
 }
 street();blockBuildings();stairsAndSkybridges();overheadServices();props();architecture.decorate();
 createM02Boundary(T,root,{materials,solid,sign});
 for(const b of extensionObstacles())if(b.extensionCeiling)floors.push({...b,height:b.y+b.height,id:b.kind});
 // Visual-only pass: no collision changes or character/weapon assets touched.
 environmentFinish=createEnvironmentFinish(T,{root,scene,performance:low(),accent:characterId==='lylu'?0x69b7ff:0xff63af});
 warZone=createWarZone(T,root,materials,collisions,{performance:low()});weather();
 const neons=createLevelNeons(T,root,{low:low(),metal:materials.iron,back:materials.dark,materials:[materials.cyan,materials.amber,materials.red,materials.rose,materials.blue,materials.white]});
 neons.meshes();neons.build();root.userData.neons=neons.stats();optimizeStaticBoxes();
 cc0Assets=installM02Assets(T,root,{low:low()||profile.phone,crates:m02CrateFallbacks});
 // 3.70: the enclave of the covered market (north) and the transit tower (south) close the two ends of the street.
 try{extArt=createM02ExtensionArt(T,scene,{quality:low()?'low':'normal',compact:!!profile.phone||!!profile.headset,accent:characterId==='lylu'?0x4da8ff:0xff4fa1,webgpu:!!renderer.backend?.isWebGPUBackend,onDoorMotion:(d,p)=>doorAudio.update(d,p)});extArt.build(extensionObstacles());}
 catch(error){console.warn('M02 extension dressing degraded, the mission stays playable:',error);extArt=null;}
 worldShadows=createWorldShadows(T,{scene,renderer,light:moon,profile:{artQuality:low()?'low':'auto'},direction:{x:-28,y:56,z:28}});
 groundOcclusion=createGroundOcclusion(T,root,collisions,{compact:low()});
 fpsDistrict=createFPSChapter(T,root,{chapter:'m02',obstacles:collisions,areas:[{id:'rue',label:'BAS-NIVEAUX / RUE',x1:-10,x2:10,z1:-58,z2:60},{id:'dispensaire',label:'BAS-NIVEAUX / ÎLOT OUEST',x1:-46,x2:-10,z1:-20,z2:55},{id:'atelier',label:'BAS-NIVEAUX / ÎLOT EST',x1:10,x2:46,z1:-30,z2:50}],low:low(),webgpu:!!renderer.backend?.isWebGPUBackend});
 try{atmosphere=createStreetAtmosphere(T,root,{performance:low(),webgpu:!!renderer.backend?.isWebGPUBackend});}
 catch(error){console.warn('M02 atmosphere disabled for compatibility:',error);}
}
function enemyMaterials(){
 return {monster:materials.wall,monsterFace:materials.black,cyan:materials.cyan,rose:materials.rose,violet:materials.blue,pale:materials.white};
}
function setupPlayer(){
 game=new ArenaGame(collisions,Math.random,traversal);game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:2});game.campaignArrivalPolicy=true;game.enableArmorShield();game.enableProjectedShields();
 Object.assign(game.player,{x:0,z:72,elevation:0,yaw:0,hp:100,grounded:true});
 game.wave=2;game.nextWave=Infinity;game.toSpawn=0;game.spawnTimer=Infinity;
 game.ownedWeapons=new Set([...starterWeaponOrder(characterId),1,2]);game.ammo=WEAPONS.map(w=>w.capacity);
 const lylu=characterId==='lylu';
 const heroGlow=lylu?glow(0x4da8ff):glow(0xff4fa1);
 const pm={...materials,armor:mat(lylu?0x356fa6:0xb64472,.38,.72),armorLight:mat(lylu?0xb6d9e8:0xdec3cf,.35,.68),steel:materials.iron,rose:heroGlow,pale:materials.white,violet:materials.blue};
 const gloves={fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:heroGlow,accent:materials.cyan,metal:materials.iron};
 fallbackGun=()=>buildGun({mats:pm,gloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}});fallbackHand=()=>createGlove(gloves,{sleeve:false});
 // The high-detail weapon is optional: a shader/GLB issue must not stop the mission.
 try {
  weapon=buildGun({mats:pm,gloves,makeFlash:()=>{const o=new T.Mesh(new T.SphereGeometry(.07,8,6),heroGlow);o.visible=false;return o;}});
  weapon.userData.setVariant(game.weaponIndex);
 } catch(error){
  console.warn('M02 / weapon detail degraded, game remains playable:',error);
  weapon=new T.Group();
  const fallback=new T.Mesh(new T.BoxGeometry(.115,.17,.48),pm.armor);
  fallback.position.set(0,-.015,-.12);weapon.add(fallback);
  const muzzle=new T.Mesh(new T.CylinderGeometry(.038,.035,.34,10),pm.steel);
  muzzle.rotation.x=Math.PI/2;muzzle.position.set(0,.025,-.34);weapon.add(muzzle);
  Object.assign(weapon.userData,{index:0,setVariant(index){this.index=index;},setCombatState(){}});
 }
 camera.add(weapon);weapon.position.set(.23,-.30,-.59);weapon.rotation.set(-.07,-.045,-.09);
 attachViewmodelLight(camera,{rim:characterId==='lylu'?0x5fb0ff:0xff6fb8});
 combatEffects=createCampaignCombatEffects(T,scene,characterId);
 companion=createAICompanion(T,scene,characterId);
 companionSkills=createCompanionSkills({characterId,mission:2,mode:'campaign'});
 skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),onUse:()=>false,
  onChange(open){cancelAim();heldFire=false;keys.clear();fireInput.reset();touchControls?.reset();if(open)document.exitPointerLock?.();}});
 try {enemyFactory=createEnemyFactory(enemyMaterials());}
 catch(error){console.warn('M02 / enemy visuals degraded:',error);enemyFactory=null;}
 try {helixFactory=createEnemyFactory({monster:mat(0xe9ecee,.32,.25),monsterFace:mat(0x0b0d10,.4,.55),cyan:glow(0xff2f45),rose:glow(0xff2f45),violet:mat(0x0b0d10,.4,.55),pale:mat(0xc1121f,.4,.3)});}
 catch(error){console.warn('M02 / HELIX visuals degraded:',error);helixFactory=null;}
 setupExtension();

}
function createEnemies(){
 game.toSpawn=5;game.spawned=0;
 const sites=[{x:-1,z:22},{x:1,z:7},{x:0,z:-3},{x:2,z:-25},{x:-1,z:-34}];
 for(let i=0;i<5;i++){
  const p=sites[i];game.activePortals=[{id:100+i,x:p.x,z:p.z,yaw:0,openedAt:game.time}];
  game.spawnEnemy();const enemy=game.enemies.at(-1);
  if(enemy){
   if(enemy.form==='stalker')enemy.ranged=true;
   enemy.awareness='search';enemy.alertedUntil=game.time+9;
   enemy.lastKnownX=game.player.x;enemy.lastKnownZ=game.player.z;
  }
 }
 game.activePortals=[];game.toSpawn=0;game.spawnTimer=Infinity;
 signal=5;notice('PATROUILLE HOSTILE DÉTECTÉE');
}
function setupExtension(){
 streetMission=createM02Street(game,{deploy:createEnemies,onNotice:notice,onStage:(value,reason)=>{stage=value;lastMinimalHudStage=-1;if(reason!=='restore')saveCheckpoint();},onEpilogue:()=>extension.beginEpilogue()});
 try{subtitles=createSubtitles({T,camera,getAudioContext:()=>audioCtx,soundEnabled:()=>enableAudio&&running&&!paused});}catch(error){console.warn('M02 subtitles disabled:',error);}
 extension=createM02Extension(game,{characterId,obstacles:collisions.filter(o=>!o.extension),hooks:{
  setDoor:(id,open)=>extArt?.setDoor(id,open),
  setObstacles:list=>{collisions.splice(0,collisions.length,...list);},
  say:id=>subtitles?.say(m02Lines(id,characterId)),
  cue:kind=>extensionCue(kind),notice,
  // Saved before the stage's own group is deployed, so a restart brings it back.
  stage:()=>{lastMinimalHudStage=-1;extensionCue('stage');saveCheckpoint();},
  streetCheckpoint:()=>streetMission?.snapshot||{stage:0,patrolCleared:false},
  core:state=>{streetMission.start(state);stage=streetMission.stage;lastMinimalHudStage=-1;},
  finale:()=>{portalAudio.closeAll();game.activePortals=[];running=false;document.exitPointerLock?.();saveCheckpoint({force:true});subtitles?.clear();
   setTimeout(()=>startEndScene(),900);}
 }});
}
async function startEndScene(){let wasXr=false;try{if(xr?.active){wasXr=true;await xr.exit();}}catch{}const showFinale=()=>showChapter2Finale({characterId,game,onDecide:()=>{checkpointDecisionMade=true;clearM02Checkpoint(characterId);checkpointSaved=null;},onReplay:()=>restartCheckpoint(true)});
   // In-engine end scene: the hero and her sphere on the dock, their exchange in the transmission panel.
   if(wasXr||!scene){showFinale();return;}
   try{endCine=playEndCinematic({T,camera,hero:playerRig?.model||null,sphere:companion,player:game.player,yaw,lines:m02Lines('fin',characterId),subtitles,firstPerson:[weapon],clip:(from,to)=>{let n=1;for(const box of game.obstacles){if(box.walkableSurface)continue;const t=segmentBox(from,to,{...box,hx:box.hx+.25,hz:box.hz+.25});if(t!==null)n=Math.min(n,t-.06);}return n;},title:'Chapitre 02 · Les Profondeurs',onDone:()=>{endCine=null;showFinale();}});}
   catch(error){console.warn('M02 end cinematic skipped:',error);endCine=null;showFinale();}}
function openJournal(entry,then){
 if(!entry)return;
 cancelAim();keys.clear();combatHud?.reset();journalOpen=true;localAcoustics?.mute();heldFire=false;fireInput.reset();game.state='paused';document.exitPointerLock?.();
 showMissionJournal(entry,{sound:enableAudio,onClose(){journalOpen=false;if(game.state==='paused')game.state='playing';if(then)subtitles?.say(m02Lines(then,characterId));
  if(!touchControls?.root&&!xr?.active&&running)canvas.requestPointerLock?.().catch?.(()=>{});}});
 if(xr?.active)xr.showJournal(entry,()=>document.getElementById('m01-journal')?.close());
}
// Short synthesised cues for the extension beats (doors, crank, batteries, holds, HELIX drops, documents).
const doorAudio=createDoorAudioController({getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio&&running&&!paused&&!journalOpen});
const portalAudio=createPortalLaserController({getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio});
function extensionCue(kind){
 if(!enableAudio||!audioCtx||audioCtx.state!=='running')return;
 if(kind==='portal'||kind==='door')return; // Transition audio is owned by portalAudio.sync.
 try{
  const now=audioCtx.currentTime,out=audioCtx.createGain();out.gain.value=.12;out.connect(audioCtx.destination);
  const tone=(type,from,to,length,delay=0,gain=.9)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(from,now+delay);o.frequency.exponentialRampToValueAtTime(to,now+delay+length);
   g.gain.setValueAtTime(.0001,now+delay);g.gain.exponentialRampToValueAtTime(gain,now+delay+.02);g.gain.exponentialRampToValueAtTime(.0001,now+delay+length);o.connect(g);g.connect(out);o.start(now+delay);o.stop(now+delay+length+.05);};
  if(kind==='valve'){for(let k=0;k<5;k++)tone('square',220+k*20,200+k*20,.08,k*.16,.35);}
  else if(kind==='engine'){tone('sawtooth',30,62,2.6,0,.8);tone('square',45,90,2.4,.3,.35);}
  else if(kind==='hold'){tone('sine',110,220,1.8,0,.6);tone('sine',55,110,2.2,.1,.6);}
  // Portal cue is handled by the original cinematic laser sound above.
  else if(kind==='read'){tone('triangle',1200,900,.06,0,.25);tone('triangle',900,700,.08,.07,.2);}
  else if(kind==='stage'){tone('triangle',440,660,.25);tone('triangle',660,880,.3,.22);}
 }catch{}
}
const holdBar=document.createElement('div');holdBar.className='pw-hold';holdBar.hidden=true;
holdBar.style.cssText='position:fixed;top:max(14px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);width:min(380px,calc(100vw - 120px));padding:7px 10px;background:rgba(9,14,22,.82);border:1px solid #ff2f4599;border-radius:9px;z-index:6;pointer-events:none;font:900 11px system-ui;letter-spacing:.12em;color:#eef1f6;text-align:center';
holdBar.innerHTML='<div class="pw-hold-label"></div><div style="height:5px;margin-top:5px;background:#ffffff1f;border-radius:3px;overflow:hidden"><div class="pw-hold-fill" style="height:100%;background:#5fe0f0"></div></div>';document.body.append(holdBar);
const HOLD_LABEL={grille:'MANŒUVRE DE LA GRILLE',quai:'VERROUILLAGE DE LA PORTE DU CONVOI'};
function checkpointLabel(save){return save?.stage==='x-rue'?M02_STREET_OBJECTIVES[save.streetStage||0]?.label:M02X_STAGE[save?.stage]?.label||'DÉBUT DU NIVEAU';}
function updateCheckpointMenu(){const save=readM02Checkpoint(characterId);checkpointRestore.disabled=!save;checkpointDescription.textContent=checkpointStorageFailed?'Sauvegarde indisponible sur cet appareil.':save?'Sauvegarde automatique · '+checkpointLabel(save):'Sauvegarde automatique aux points de contrôle sécurisés.';}
function saveCheckpoint({force=false}={}){
 if(inspectMission||!extension||checkpointRestoring||checkpointDecisionMade||!game)return false;
 const token=extension.checkpointToken;if(!force&&token===checkpointSaved)return false;
 if(!extension.writeCheckpoint()){if(extension.checkpointStorageError){checkpointStorageFailed=true;updateCheckpointMenu();}return false;}
 const saved=readM02Checkpoint(characterId);if(!saved){checkpointStorageFailed=true;updateCheckpointMenu();return false;}
 checkpointSaved=extension.checkpointToken;checkpointStorageFailed=false;updateCheckpointMenu();return true;
}
function restartCheckpoint(fresh=false){pauseMenu.hide(false);paused=false;resume({fresh});}
const checkpointDescription=document.createElement('p');checkpointDescription.id='m02-checkpoint-status';checkpointDescription.setAttribute('role','status');checkpointDescription.style.cssText='font-size:12px;color:#bdd1df;line-height:1.5';
const checkpointRestore=document.createElement('button');checkpointRestore.type='button';checkpointRestore.id='m02-restore-checkpoint';checkpointRestore.textContent='REVENIR AU POINT DE CONTRÔLE';checkpointRestore.onclick=()=>restartCheckpoint();
const checkpointRestart=document.createElement('button');checkpointRestart.type='button';checkpointRestart.textContent='RECOMMENCER LE NIVEAU 2';checkpointRestart.onclick=()=>restartCheckpoint(true);
pauseMenu.dialog.querySelector('.fracture-description').after(checkpointDescription);pauseMenu.dialog.querySelector('.fracture-choices').append(checkpointRestore,checkpointRestart);

function updateExtension(dt){
 if(!extension)return;
 extension.update();
 const h=extension.hold;holdBar.hidden=!h||!running;
 if(h){holdBar.querySelector('.pw-hold-label').textContent=HOLD_LABEL[h.name]+' · '+Math.ceil(h.remaining)+' s';holdBar.querySelector('.pw-hold-fill').style.width=(100*(1-h.remaining/h.total)).toFixed(1)+'%';}
 // Retry the checkpoint once a stage's fight is over (a save needs no machine left).
 streetMission?.update();
 if((checkpointClock+=dt)>1){checkpointClock=0;saveCheckpoint();}
 if(extArt){
  extArt.syncDoors(extension.opened);
  extArt.setPower('enclave',extension.done.includes('batterie'));
  extArt.setAvailable(M02X_INTERACTIONS.filter(i=>extension.available(i.id)).map(i=>i.id));
 }
}
function notice(message){
 $('notice').textContent=message;$('notice').style.display='block';noticeUntil=clock+3.6;
}
function interact(){
 if(!running||game.state!=='playing'||journalOpen)return;
 if(extension?.active){
  const it=extension.interaction();if(!it){const d=nearbyDoor(game.player);notice(d?extension.doorStatus(d.id).reason:extension.guidance().instruction);return;}if(!extension.interact())return;
  if(enableAudio&&audioCtx)playWorldControl(audioCtx,it,{player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});
  if(!M02X_INTERACTIONS.find(i=>i.id===it.id)?.log||((it.id==='radio'||it.id==='manifeste')&&extension.done.includes(it.id)))extArt?.markDone(it.id);
  const journal=extension.takeJournal();if(journal)openJournal(journal.entry,journal.then);
  return;
 }
 const o=objectives[stage];if(!o)return;
 const range=Math.hypot(game.player.x-o.x,game.player.z-o.z);
 if(range>3.3||Math.abs(game.player.elevation-o.y)>1.8){const d=nearbyDoor(game.player);notice(d?extension.doorStatus(d.id).reason:o.description+' Approche du repère indiqué.');return;}
 if(streetMission?.interact()&&enableAudio&&audioCtx)playWorldControl(audioCtx,o,{player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});
}
function snapCamera(){
 if(xr?.active){xr.syncPose();return;}
 const p=game.player,eye=characterId==='lylu'?1.71:1.61,optic=weaponOptic(game.weapon),normal=view==='fps'?72:64;
 camera.fov=normal+(optic?(magnifiedFov(normal,optic.magnification)-normal)*aimBlend:0);
 if(!xr?.active)camera.fov=firingView(camera.fov,game.weapon.melee?0:Math.min(1,weaponFeel.state.flash*4),aimBlend).fov;
 const kickPose=recoilPose(game.weapon.id,weaponFeel.state,{aiming:aimBlend,dual:!!game.weapon.dual,magnification:optic?.magnification||1});
 camera.rotation.set(pitch+kickPose.cameraPitch,yaw+kickPose.cameraYaw,0,'YXZ');
 if(view==='fps')camera.position.set(p.x,p.elevation+eye-(p.crouched?.55:0),p.z);
 else{
  const start={x:p.x,y:p.elevation+eye-.2-(p.crouched?.45:0),z:p.z},dist=5.1;
  const end={x:p.x+Math.sin(yaw)*dist*Math.cos(pitch)+Math.cos(yaw)*.65,y:start.y-Math.sin(pitch)*dist,
    z:p.z+Math.cos(yaw)*dist*Math.cos(pitch)-Math.sin(yaw)*.65};
  let nearest=1;
  for(const box of collisions){
   if(box.walkableSurface)continue;
   const t=segmentBox(start,end,{...box,hx:box.hx+.2,hz:box.hz+.2});
   if(t!==null)nearest=Math.min(nearest,Math.max(.09,t-.05));
  }
  camera.position.set(start.x+(end.x-start.x)*nearest,Math.max(.35,start.y+(end.y-start.y)*nearest),start.z+(end.z-start.z)*nearest);
 }
 if(view==='fps')applyFPSCameraMotion(camera,game,{tracked:!!xr?.active});
 // Living camera (bob, lean, landing dip, trauma shake): first person on screen only, never during the end scene.
 if(view==='fps'&&!xr?.active&&running&&!endCine)cameraFeel.apply(camera,{motion:false});
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 weapon.visible=view==='fps';
 if(playerRig?.model)playerRig.model.root.visible=view==='third';
}
function changeView(next=view==='fps'?'third':'fps'){
 if(xr?.active)return false;
 const selected=normalizeView(next);
 if(!playerRig&&selected==='third'){notice('PERSONNAGE SHADOW UNIT EN COURS DE CHARGEMENT');return false;}
 view=selected;savePreferredView(view);
 snapCamera();
 return true;
}
function updateOriginalSoldier(dt,moving,sprint,firing){
 const model=playerRig?.model;if(!model)return;
 try{
  model.root.position.set(game.player.x,game.player.elevation,game.player.z);
  model.root.rotation.y=yaw;
  if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
  const stage=game.suitStage||game.hideoutArmorLevel||game.equipment?.level||1;
  if(model.equipmentLevel!==stage)model.setLevel(stage);
  model.gun.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,
    reloading:game.reloadRemaining>0,reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0,charge:game.charge});
  model.animate(game.time,moving,weaponFeel.state.pitch,0,Number(firing),dt,{
    airborne:!game.player.grounded,verticalSpeed:game.player.verticalSpeed,crouched:game.player.crouched,...heroFlightFlags(game.player),
    velocity:game.playerVelocity,
    ground:(x,z,y)=>game.footGroundHeight(x,z,y),
    firing:!!firing,sprint,aim:aimBlend>.2
  });
 }catch(error){console.warn('M02 authentic animation fallback',error);scene.remove(model.root);playerRig=null;}
}
function pauseMission(){heroAudio.stop();
 if(!running||paused)return;
 saveCheckpoint();updateCheckpointMenu();
 cancelAim();keys.clear();doorAudio.reset();combatHud?.reset();touchSprinting=false;paused=true;running=false;battleAudio?.pause();environmentAudio?.pause();localAcoustics?.mute();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();
 touchControls?.reset();pinkControls.reset();document.exitPointerLock?.();
 // The immersive headset uses its own selectable 3D pause menu.
 // Avoid an invisible HTML pause dialog retaining the wrong state.
 if(!xr?.active)pauseMenu.show();
 else pauseMenu.hide(false);
 $('start').textContent='REPRENDRE LA MISSION →';
 $('status').textContent='PAUSE · PINK WARS / NIVEAU 2';
}
function unpauseMission(){
 if(!paused){if(pauseMenu.isOpen)pauseMenu.hide(false);return;}
 paused=false;running=true;shade.style.display='none';
 pauseMenu.hide(false);if(!touchControls?.root&&!xr?.active)canvas.requestPointerLock?.().catch?.(()=>{});
}
async function loadAuthenticSoldier(){
 if(weaponReady)return;weaponReady=true;
 try{
  const model=await installPinkWarsSoldier(T,scene,characterId,materials);
  playerRig=model;model.model.root.visible=view==='third';model.model.setWeapon(game.weaponIndex);
  // Reuse the same original gloved weapon and optics as level 1 in FPS.
  const canonicalGun=model.createGun();
  canonicalGun.userData.setVariant(game.weaponIndex);
  weapon.removeFromParent();
  weapon=canonicalGun;camera.add(weapon);
  weapon.position.set(.19,-.24,-.56);
  snapCamera();
  console.info('M02 original Shadow Unit and FPS weapon loaded:',characterId);
 }catch(error){console.warn('M02 authentic rig optional fallback',error);}
}
function updateEnemies(dt){
 const live=new Set();
 for(const e of visibleCampaignEnemies(game)){
  live.add(e.id);let model=enemyMeshes.get(e.id);
  if(!model){
   try{model=(e.helix?helixFactory||enemyFactory:enemyFactory)?.create(e.elite,e.ranged,e.form);}catch(err){console.warn('M02 enemy model fallback:',err);}
   if(!model){
    model=new T.Group();
    const chassis=new T.Mesh(new T.CapsuleGeometry(.39,1.05,5,8),materials.dark);
    chassis.position.y=1.04;model.add(chassis);
    const eye=new T.Mesh(new T.BoxGeometry(.48,.13,.12),materials.red);
    eye.position.set(0,1.5,-.38);model.add(eye);
   }
   enemyMeshes.set(e.id,model);scene.add(model);
  }
  model.position.set(e.x,e.elevation,e.z);model.rotation.y=e.yaw||0;
  model.userData.animate?.(clock,e.phase,true,e,game.time);enemyDestructionFX?.mark(e,model,dt);
 }
 for(const [id,o] of enemyMeshes)if(!live.has(id)){
    const dead=game.events?.some(event=>event.type==='kill'&&event.id===id);
    if(dead&&enemyDestructionFX)enemyDestructionFX.kill(o,{id,form:o.userData.form,x:o.position.x,z:o.position.z,groundY:o.position.y-(o.userData.form==='probe'?2:0)});
    else scene.remove(o);
    enemyMeshes.delete(id);
  }
  enemyDestructionFX?.update(dt);
 const active=new Set();
 for(const b of game.bullets){
  active.add(b.id);let mesh=shotMeshes.get(b.id);
  if(!mesh){mesh=new T.Mesh(projectileCore,b.hostile?materials.red:materials.cyan);shotMeshes.set(b.id,mesh);scene.add(mesh);}
  mesh.position.set(b.x,b.y,b.z);
 }
 for(const [id,o] of shotMeshes)if(!active.has(id)){scene.remove(o);shotMeshes.delete(id);}
}
let heldFire=false;
function gameTick(dt){
 const xc=xr?.active?xr.controls:null;
 const controls=xc?{moveX:xc.x,moveZ:xc.z,lookX:0,lookY:0,jump:xc.jump,jumpPressed:xc.jumpPressed,interact:xc.interact,aim:xc.aim,fire:xc.fire,sprint:xc.sprint,melee:xc.melee,charge:xc.charge}:pinkControls.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
 if(controls.companion)skillMenu?.setOpen(!skillMenu.isOpen);
 if(skillMenu?.isOpen){localAcoustics?.mute();return;}
 if(combatHud?.isOpen){localAcoustics?.mute();heldFire=false;firePressQueued=false;keys.clear();fireInput.reset();touchControls?.reset();combatHud.update(game);return;}
 const touch=touchControls?.state||{x:0,z:0,lookX:0,lookY:0,fire:false,aim:false};
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 yaw-=(controls.lookX*1.8+touch.lookX*1.8)*sensitivity*dt;
 pitch=clamp(pitch-(controls.lookY+touch.lookY)*1.35*sensitivity*dt,-.85,.7);
 // Right-half mobile swipe is delta-based (same semantics as the mouse).
 yaw-=(touch.lookDX||0)*.004*sensitivity;
  yaw-=(touchControls?.step(dt)||0)*sensitivity; // continuous mobile hold-to-orbit
 pitch=clamp(pitch-(touch.lookDY||0)*.004*sensitivity,-.85,.7);
 touch.lookDX=touch.lookDY=0;
 const x=controls.moveX+touch.x,z=controls.moveZ+touch.z;
 const aiming=!!weaponOptic(game.weapon)&&game.reloadRemaining<=0&&aimRelease.read(mouseAim||touch.aim||controls.aim);
 exitAim.hidden=!aiming&&aimBlend<.05;
 aimBlend+=(Number(aiming)-aimBlend)*(1-Math.exp(-dt*14));
 game.precisionAiming=aimBlend>.55;
 document.body.classList.toggle('aiming',aiming);
 const sprint=!aiming&&(controls.sprint||touchSprinting||touch.sprint);
 if(controls.pause){pauseMission();return;}
 if(controls.next)game.cycleWeapon();
 if(controls.reload)game.reload();
 if(controls.interact)interact();
 const crouchToggle=controls.crouchToggle||crouchQueued;crouchQueued=false;
 const jumpPressed=jumpQueued||controls.jumpPressed;
 const jump=controls.jump||touch.jump||jumpQueued;jumpQueued=false;
 game.nextWave=Infinity;game.toSpawn=0;
 game.step(dt,{x,z,yaw,moveYaw:xc?.moveYaw??yaw,gamepadMoving:controls.gamepadMoving,touchMoving:!xc&&!!(touch.x||touch.z),sprint,jump,jumpPressed,crouchToggle});
 heroAudio.update(game,enableAudio);
 weaponFeel.update(dt);
 cameraFeel.update(dt,{speed:Math.hypot(game.playerVelocity.x,game.playerVelocity.z),grounded:game.player.grounded,verticalSpeed:game.player.verticalSpeed,strafe:x,sprint,aim:aimBlend});
 snapCamera();
 if(meleeQueued||controls.melee){const view=new T.Vector3();camera.getWorldDirection(view);game.melee({x:view.x,z:view.z});}
 if(chargeQueued||controls.charge){const eye=xr?.active?renderer.xr.getCamera():camera,from=new T.Vector3(),view=new T.Vector3();eye.getWorldPosition(from);eye.getWorldDirection(view);
  game.throwCharge({x:from.x+view.x*.45,y:from.y-.18,z:from.z+view.z*.45},view);}
 meleeQueued=chargeQueued=false;
 if(firePressQueued)fireInput.press(game.time);
 const firing=fireInput.requested(heldFire||touch.fire||controls.fire,game.weapon,game.time);
 // Same two-stage raycast as Pink Wars' game.js: center reticle selects a
 // visible target; projectile origin is the ACTUAL held weapon muzzle.
 updateOriginalSoldier(dt,Math.hypot(x,z)>.1,sprint,firing);
 if(xr?.active)xr.update(dt,weaponFeel.state,weaponFeel.state.flash);
 const forward=new T.Vector3();camera.getWorldDirection(forward);
 const target=sightPoint(T,camera.position,forward,{obstacles:collisions,enemies:activeCampaignEnemies(game)});
 const gun=view==='third'?playerRig?.model?.gun:weapon;
 const muzzle=gun?.userData?.flashFor?.(game.nextDualHand)||gun?.userData?.flash;
 const origin=new T.Vector3();
 if(muzzle){
  try{muzzle.updateWorldMatrix(true,false);muzzle.getWorldPosition(origin);}
  catch{origin.copy(camera.position).addScaledVector(forward,.23);}
 }else origin.copy(camera.position).addScaledVector(forward,.23);
 const shotDirection=target.clone().sub(origin).normalize();
 const aim=xr?.active?xr.aim():{origin,direction:aimBlend>.3?shotDirection:new T.Vector3().copy(assistedAim({camera:camera.position,forward,origin,direction:shotDirection,enemies:activeCampaignEnemies(game),obstacles:collisions,touch:!!navigator.maxTouchPoints}))};
 aim.origin=muzzleBeforeCover(game.player,aim.origin,collisions);
 if(game.weapon.semiAuto&&firePressQueued)game.triggerHeld=false;
 firePressQueued=false;
 const ammoBefore=game.ammo[game.weaponIndex],bladeBefore=game.bladeSlashAt;
 if(xr?.active&&game.weapon.dual){for(const hand of ['right','left']){const a=xr.aim(hand);a.origin=muzzleBeforeCover(game.player,a.origin,collisions);game.triggerHand(hand,hand==='right'?xc.fire:xc.leftFire,dt,a.origin,a.direction);}}
 else if(firing||game.charge>0)game.trigger(firing,dt,aim.origin,aim.direction);
 else if(game.weapon.melee)game.trigger(false,dt,aim.origin,aim.direction);
 else{game.triggerHeld=false;game.semiPending=false;}
 if(game.ammo[game.weaponIndex]<ammoBefore||game.bladeSlashAt!==bladeBefore)fireInput.consume();
 updateEnemies(dt);updateExtension(dt);
 const events=game.drainEvents();
 armorFx ||= createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>playerRig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!journalOpen&&!skillMenu?.isOpen,low:low(),accent:characterId==='lylu'?0x80baff:0xef91b4,listener:()=>game.player,
  audio:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
 for(const e of events){
  combatEffects?.event(e);armorFx.handle(e);
  if(enableAudio&&audioCtx&&!document.hidden)playEnemyEvent(audioCtx,e,{game,yaw,head:xr?.active?renderer.xr.getCamera(camera).position:null});
  if(e.type==='shot'){
    xr?.haptic('shot',e.weapon,e.hand);
    weaponFeel.fire(e.weapon||game.weapon.id,e.power||1,(xr?.active?!!xr.controls?.aim:aimBlend>.5)||game.player.crouched);
    if(enableAudio&&audioCtx)try{playLaserShot(audioCtx,e,e.power||1,game.weapon.id);}catch{}
   }
  if(e.type==='damage'){$('damage').style.boxShadow='inset 0 0 105px #c52c5e77';}
  if(e.type==='damage'){cameraFeel.shake(.45);filmLook?.hit(.55);}
  if(e.type==='kill')cameraFeel.shake(Math.max(.06,.55-Math.hypot((e.x||0)-game.player.x,(e.z||0)-game.player.z)/16));
  if(e.type==='shot'&&!e.companion)cameraFeel.shake(.045);
  if(e.type==='land')cameraFeel.shake(.05);
  if(e.type==='weapon')weaponFeel.reset();
  if(e.type==='reload'&&!e.nanites&&enableAudio&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-out');}catch{}
  if(e.type==='reloaded'&&enableAudio&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-ready');}catch{}
  if(e.type==='impact'&&enableAudio&&audioCtx)try{playLaserImpact(audioCtx,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});}catch{}
  if(e.type==='kill'){notice('CIBLE NEUTRALISÉE');}
  if(e.type==='over'){running=false;if(xr?.active)void xr.exit().catch(()=>{});shade.style.display='grid';$('start').textContent=readM02Checkpoint(characterId)?'REPRENDRE AU POINT DE CONTRÔLE →':'RECOMMENCER LE NIVEAU 2 →';$('status').textContent='Intervention interrompue — santé épuisée';document.exitPointerLock?.();subtitles?.clear();holdBar.hidden=true;
   const save=readM02Checkpoint(characterId);resumeButton.hidden=!save;if(save)resumeButton.textContent='RECOMMENCER DEPUIS LE DÉBUT →';}
 }
 combatEffects?.update(game,dt,camera);armorFx.update(game,dt);
 companion?.update(dt,{game,camera:xr?.active?renderer.xr.getCamera(camera):camera,active:running&&!paused,reloadGun:!paused?(xr?.active?xr.gun('right'):view==='third'?playerRig?.model.gun:weapon):null,assistance:true,tracked:!!xr?.active});
 companionSkills?.update(dt,{game});skillMenu?.refresh();
 const ambienceActive=running&&enableAudio&&!journalOpen&&!document.hidden;
 const shelter=m02Shelter(game.player,game.obstacles);
 environmentAudio?.update(dt,{active:ambienceActive&&!document.hidden,position:game.player,moving:Math.hypot(x,z)>.1,grounded:game.player.grounded,elevation:game.player.elevation,yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor,ground:m02GroundSurface}),head:xr?.active?renderer.xr.getCamera(camera).position:null},surface:walkingSurface(game,{ground:m02GroundSurface}),shelter,weather:rain?.visible?m02RainMix(game.player,shelter):null});
 localAcoustics?.update(dt,{active:ambienceActive,player:game.player,yaw,enclave:extension?.done.includes('batterie'),obstacles:game.obstacles,trace:segmentBox});
 if(game.player.hp>0)$('damage').style.boxShadow='inset 0 0 '+(100-game.player.hp)*1.2+'px #c52c5e44';
 const ads=flatSightPose(weaponOptic(game.weapon),aimBlend);
 const kickPose=recoilPose(game.weapon.id,weaponFeel.state,{aiming:aimBlend,dual:!!game.weapon.dual});
 weapon.position.set(ads.x+kickPose.x,ads.y+kickPose.y,ads.z+kickPose.z);
 weapon.rotation.set(kickPose.pitch,kickPose.yaw+ads.yaw,kickPose.roll+ads.roll);
 const strike=game.weapon.melee?0:meleeKick(game);if(strike){MELEE_POSE.apply(weapon,game);}
 weapon.userData.setSight?.(aimBlend>.55,camera);
 weapon.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,
  charge:game.charge,reloading:game.reloadRemaining>0,reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0,
  heat:weaponFeel.state.heat,kick:weaponFeel.state.kick,impulse:weaponFeel.state.impulse});
 const shotFlash=running&&!game.weapon.melee&&(game.weapon.dual||weaponFeel.state.flash>0);
 weapon.userData.setFlash?.(shotFlash,game.time);playerRig?.model.gun.userData.setFlash?.(shotFlash,game.time);
 weapon.userData.animateHands?.(Number(firing),firing ? .34 : .18,game.reloadRemaining > 0 ? .8 : 0,dt);
 weapon.userData.setLevel?.(game.suitStage||game.hideoutArmorLevel||game.equipment?.level||1);
 if(weapon.userData.index!==game.weaponIndex)weapon.userData.setVariant(game.weaponIndex);
 if(rain)rain.position.y=-(game.time*9%18);
 for(const b of beacons)b.station.setState(stage>b.index,stage===b.index);
 updateHUD();
}
let lastMinimalHudStage=-1;let combatHud=null;
function updateHUD(){
 if(stage!==lastMinimalHudStage){
   lastMinimalHudStage=stage;
   document.body.classList.add('pw-objective-open');
   document.body.classList.remove('pw-graphics-open');
   clearTimeout(window.__pwM02ObjectiveTimeout);
   window.__pwM02ObjectiveTimeout=setTimeout(()=>document.body.classList.remove('pw-objective-open'),3600);
 }
 const xs=extension?.active?M02X_STAGE[extension.stage]:null,xt=xs&&extension.target();
 if(xs||extension?.stage==='x-done'){
  const label=xt?.label||xs?.label||'LE CONVOI DES ABSENTS',detail=xs?.hint||'';
  $('objective').textContent=(stage<4?'PROLOGUE':'ÉPILOGUE')+' · '+label;$('hint').textContent=detail;
  (combatHud ||= mountCombatHud({characterId,onAction:armorTouch})).update(game);
  const it=extension.interaction();
  const info=extension.guidance();const guide=scenarioGuidance(game.player,info.target,{opened:extension.opened,yaw,instruction:info.instruction,progress:info.progress});
  if(extension.hold)guide.title=extension.hold.name==='grille'?'OUVERTURE DE LA GRILLE':'VERROUILLAGE DU CONVOI';
  combatHud.setObjective({guided:true,guidance:guide,label:'MISSION 02 · '+(stage<4?'L’ENCLAVE':'LA TOUR DE TRANSIT'),detail:label+(detail?'. '+detail:'')});combatHud.setContext(it?it.label:null);
  $('prompt').style.display=it?'block':'none';$('prompt').textContent='F / R3 : '+(it?.label||'');
  $('hp').textContent=Math.ceil(game.player.hp);$('weapon').firstChild.nodeValue=game.weapon.name+' ';
  $('ammo').textContent=game.weapon.melee?'LAME':game.ammo[game.weaponIndex]+' / '+game.weapon.capacity;
  $('position').textContent='X '+game.player.x.toFixed(1)+' / Z '+game.player.z.toFixed(1)+' / ALT '+game.player.elevation.toFixed(1)+' m';
  if(clock>noticeUntil)$('notice').style.display='none';
  return;
 }
 const o=objectives[stage]||objectives[3];
 $('objective').textContent=(stage+1)+'/4 · '+o.label;
 $('hint').textContent=o.description;
 // Shared combat HUD (same panels as M01, the Arena and the Range); #hp / #ammo stay hidden below.
 (combatHud ||= mountCombatHud({characterId,onAction:armorTouch})).update(game);
 $('hp').textContent=Math.ceil(game.player.hp);
 $('weapon').firstChild.nodeValue=game.weapon.name+' ';
 $('ammo').textContent=game.weapon.melee?'LAME':game.ammo[game.weaponIndex]+' / '+game.weapon.capacity;
 $('position').textContent='X '+game.player.x.toFixed(1)+' / Z '+game.player.z.toFixed(1)+' / ALT '+game.player.elevation.toFixed(1)+' m';
 const near=Math.hypot(game.player.x-o.x,game.player.z-o.z)<3.3&&Math.abs(game.player.elevation-o.y)<1.8;
 let guideTarget={...o,id:'street-'+stage};
 if(stage===1&&game.enemies.length){const nearest=game.enemies.reduce((best,e)=>!best||Math.hypot(e.x-game.player.x,e.z-game.player.z)<Math.hypot(best.x-game.player.x,best.z-game.player.z)?e:best,null);guideTarget={x:nearest.x,z:nearest.z,y:nearest.elevation||0,label:'NEUTRALISER LA PATROUILLE',id:'enemy-'+nearest.id};}
 const guide=scenarioGuidance(game.player,guideTarget,{opened:extension?.opened||[],yaw,instruction:o.description+' Approche du repère puis utilise F / ACTION.'});
 if(stage===1&&game.enemies.length){guide.instruction='Neutralise les '+game.enemies.length+' menaces restantes avant d’activer le terminal HELIX.';}
 combatHud.setObjective({guided:true,guidance:guide,label:'MISSION 02 · '+String(stage+1).padStart(2,'0')+'/04',detail:o.label+'. '+o.description});combatHud.setContext(near?o.label:null);
 $('prompt').style.display=near?'block':'none';$('prompt').textContent='F / R3 : '+o.label;
 if(clock>noticeUntil)$('notice').style.display='none';
}
function animation(t,frame){
 if(started&&!inspectMission)setScreenMusic(running&&!paused&&!journalOpen&&!skillMenu?.isOpen&&game?.state==='playing'?'gameplay':'paused',2,undefined,{game,dialogue:!!subtitles?.current});
 if(xr?.active&&!frame)return;
 if(!xr?.active)requestAnimationFrame(animation);
 // Preserve elapsed time while an asynchronous frame is pending.
 // Never mutate or retire GPU resources while the previous frame compiles.
 if(framePending||recovering)return;
 const dt=frameDelta(last?(t-last)/1000:1/60,!!xr?.active);last=t;
 if(!renderer||!scene)return;
 if(xr?.active)xr.input(frame,dt);
 inspection?.update(dt);
 skillMenu?.setVisible(started&&running);
 clock+=dt;
 // Subtle transformer instability, without extra lights or shadow maps.
 for(let i=0;i<lightSources.length;i++){
   const flicker=1+.025*Math.sin(clock*.73+i*3.12);
   lightSources[i].intensity=(low()?1.04:1.66)*flicker;
 }
 if(atmosphere)try{atmosphere.update(clock,camera.position);}catch(error){
   console.warn('M02 optional atmosphere frame disabled:',error);atmosphere=null;
 }
 if(running)try{gameTick(dt);}catch(error){
  console.error('M02 simulation failure:',error);
  running=false;shade.style.display='grid';status.textContent='Erreur de mission : '+(error?.message||String(error));
  startButton.disabled=false;startButton.textContent='RECOMMENCER LE NIVEAU 2 →';
 }
 fpsDistrict?.update(clock,dt,camera.position);
 if(extArt&&game)try{
  const eye=xr?.active?{position:renderer.xr.getCamera().getWorldPosition(new T.Vector3())}:camera;
  extArt.update(clock,dt,eye,inspection?eye.position:game.player,{crank:extension?.hold?.name==='grille'});extArt.syncPickups(game.pickups,clock);
  if(skyLights){const f=extArt.shelter(eye.position,dt);skyLights.ambient.intensity=1.4*(.5+.5*f);skyLights.moon.intensity=2.15*f;}
 }catch(error){console.warn('M02 extension dressing frame disabled:',error);extArt=null;}
 const arrivalSites=campaignPortalSites(game,{includeAuthored:true});portalAudio.sync(arrivalSites,game?.time||0);
 electricPortals?.sync(arrivalSites,game?.time||0,clock);
 subtitles?.update(dt,{xr:!!xr?.active,hidden:journalOpen||paused||(!running&&!endCine)});
 if(filmLook){if(filmXr!==!!xr?.active){filmXr=!!xr?.active;filmLook.setEnabled(!filmXr);}filmLook.update(dt,{health:(game?.player.hp??100)/100});}
 if(endCine)try{endCine.update(dt);}catch(error){console.warn('M02 end cinematic frame:',error);endCine.skip();}
 warZone?.update(game?.time||0,{active:running});for(const event of warZone?.drainEvents()||[])if(enableAudio&&battleAudio)battleAudio.event(event,game.player,yaw);
 if(xr?.active){if(!running||paused)xr.update(dt,weaponFeel.state,weaponFeel.state.flash);xr.renderScope();}
 worldShadows?.update(clock,game?.player||camera.position,{entities:game?[...visibleCampaignEnemies(game),game.player]:[],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});
 if(scene&&camera&&!framePending&&!recovering){
   try{
     const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
     if(result&&typeof result.then==='function'){
       framePending=true;
       result.then(()=>{framePending=false;inspection?.afterRender();}).catch(err=>{
         framePending=false;onRenderFailure(err);
       });
     }else inspection?.afterRender();
   }catch(err){onRenderFailure(err);}
 }
 frames++;fpsTime+=dt;if(fpsTime>.5){$('fps').textContent=Math.round(frames/fpsTime);frames=0;fpsTime=0;}
}
function onRenderFailure(error){
 if(recovering)return;
 console.error('M02 render failed',error);
 recovering=true;running=false;shade.style.display='grid';
 missionLoading?.fail('Le rendu a été interrompu. Rechargez le secteur.');
 $('status').textContent='Échec du rendu : '+(error?.message||String(error))+' · Essaye le mode compatibilité.';
 const url=new URL(location.href);
 if(url.searchParams.get('renderer')!=='webgl'){
  $('status').textContent='Le moteur WebGPU a échoué. Relancement automatique en compatibilité WebGL…';
  url.searchParams.set('renderer','webgl');
  location.replace(url.href);
  return;
 }
 $('start').textContent='RELANCER LE NIVEAU 2 →';
 $('start').disabled=false;
 $('start').onclick=()=>location.reload();
}
function resize(){
 if(!renderer)return;const width=innerWidth,height=innerHeight;
 camera.aspect=width/height;camera.updateProjectionMatrix();
 const profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},activeQuality);
 renderer.setPixelRatio(renderPixelRatio(compactAutoCanvas(profile,activeQuality),devicePixelRatio,width,height));renderer.setSize(width,height,false);
}
async function boot(){
 missionLoading?.set(.10,'Initialisation du secteur');
 bootStep='initialisation graphique';status.textContent='Préparation du secteur et du moteur existant…';startButton.disabled=true;
 try{
  const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu};
  const profile=graphicsProfile(environment,activeQuality,new URLSearchParams(location.search).get('renderer')==='webgl'||activeQuality==='low'||await immersiveRendererPreferred());
  compactByDefault=activeQuality==='auto'&&(profile.phone||profile.economy);
  const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
  missionLoading?.set(.28,'Construction des Bas-Niveaux');
  bootStep='création de la scène';status.textContent='Création du quartier cyberpunk…';
  canvas=prepared.canvas;renderer=prepared.renderer;
  renderer.onDeviceLost=info=>onRenderFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();onRenderFailure(new Error('Contexte WebGL perdu'));});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;
  scene=new T.Scene();camera=new T.PerspectiveCamera(67,innerWidth/innerHeight,.08,640);
  scene.add(camera);enemyDestructionFX=createEnemyDestructionFX(T,scene,{camera,low:low()||profile.phone||profile.headset,maxDeaths:7,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)});createEnvironment(profile);
  missionLoading?.set(.52,'Quartier et voies de transit prêts');
  if(creatorInspection){
   resize();extArt?.setPower('enclave',true);
   const {startCreatorInspection}=await import('./creator-inspection.js');
   const {M02_INSPECTION_SECTORS}=await import('./m02-inspection.js');
   startCreatorInspection({T,scene,camera,renderer,chapter:2,characterId,waypoints:M02_INSPECTION_SECTORS,art:{update(time,dt,eye,point){
    extArt?.update(time,dt,eye,point);fpsDistrict?.update(time,dt,eye.position);atmosphere?.update(time,eye.position);
   }},onError:onRenderFailure});
   await missionLoading?.finish();return;
  }

  bootStep='jouabilité';status.textContent='Installation des commandes et des armes…';
  setupPlayer();resize();
  xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon,soldier:playerRig?.model.root,obstacles:collisions,accent:characterId==='lylu'?'#80baff':'#ef91b4',createGun:()=>playerRig?.createGun({sleeve:false})||fallbackGun(),createHand:()=>playerRig?createGlove(playerRig.kit.gloves,{sleeve:false}):fallbackHand()}),getYaw:()=>yaw,setYaw:value=>{yaw=value;},onFrame:animation,isPaused:()=>paused||game.state!=='playing',onPause:pauseMission,onResume:()=>{unpauseMission();pauseMenu.hide(false);},onHome:()=>location.assign('./index.html'),onExit:()=>{snapCamera();resize();requestAnimationFrame(animation);},skillsInput:args=>skillMenu?.xrInput(args)});
  missionLoading?.set(.66,'Commandes et équipements');
  bootStep='matériaux';
  try{pbrController=installLeanPBR(T,materials,architecture,{performance:low()||profile.phone,hiRes:!!renderer?.backend?.isWebGPUBackend,onProgress:state=>{
    const renderMode=rendererLabel(renderer);
    $('renderer').textContent=renderMode+' · PBR '+state.ready+'/'+state.requested+(state.fallback?' · '+state.fallback+' hors-ligne':'');
  }});}catch(error){console.warn('M02/PBR optional fallback:',error);}
  $('renderer').textContent=rendererLabel(renderer)+' · PBR';
  if(prepared.initialFailure)console.warn('M02: WebGPU unavailable:',prepared.initialFailure);
  // WebGPU finish (desktop-class, outside Performance): rounder shapes and physical surfaces for the whole level,
  // once now and once more when the soldier and the first machines are in.
  const finishWebGPU=()=>{if(!(renderer?.backend?.isWebGPUBackend||new URLSearchParams(location.search).get('finish')==='1')||low()||profile.phone)return null;try{const add=upgradeForWebGPU(T,scene,{camera});webgpuFinish=Object.fromEntries(Object.keys(add).map(k=>[k,(webgpuFinish?.[k]||0)+add[k]]));return webgpuFinish;}catch(error){console.warn('M02 WebGPU finish skipped:',error);return null;}};
  finishWebGPU();setTimeout(finishWebGPU,8000);
  bootStep='préparation du premier rendu';status.textContent='Préparation des lumières et du premier rendu…';
  missionLoading?.set(.90,'Préparation du premier rendu');
  extArt?.syncPickups(game.pickups,clock);
  snapCamera();
  await electricPortals.prepare(renderer,camera);
  if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
  if(inspectMission){
   const {mountM02Inspection}=await import('./m02-inspection.js');
   hud.hidden=true;shade.style.display='none';weapon.visible=false;
   extArt?.setPower('enclave',true);
   inspection=mountM02Inspection({view:camera,renderer});
   bootStep='prêt';started=true;requestAnimationFrame(animation);
   if(missionLoading){await missionLoading.finish();document.documentElement.classList.remove('pw-auto-story');}
   return;
  }
  try{filmLook=mountFilmLook({canvas,low:low(),graded:()=>!!renderer?.fpsPresentation?.stats?.().enabled});}catch(error){console.warn('film look skipped',error);}
  bootStep='prêt';hud.hidden=false;started=true;requestAnimationFrame(animation);
  touchControls=createPinkWarsTouch(canvas,{
   onFire:down=>{if(down)audioReady();heldFire=down;if(down)firePressQueued=true;},
   onJump:()=>{jumpQueued=true;},
   onInteract:()=>interact(),
   onNext:()=>game.cycleWeapon(),
   onReload:()=>game.reload(),
   onCrouch:()=>{crouchQueued=true;},
   onView:()=>changeView(),
   onPause:()=>pauseMission(),
   onAim:down=>{if(down){audioReady();aimRelease.freshPress();}mouseAim=down;}
  });
  resume();
  pauseMenu.setVisible(true);
  if(missionLoading){await missionLoading.finish();document.documentElement.classList.remove('pw-auto-story');}
  if(new URLSearchParams(location.search).get('vr')==='1'){pauseMenu.show();pauseMenu.status('Le secteur est prêt. Choisissez « Passer en VR » pour autoriser le casque.');}
  // Authentic production character is loaded after the first playable frame.
  // If decoding a dense rig fails, the mission keeps functioning.
  void loadAuthenticSoldier();
 }catch(error){
  missionLoading?.fail('Les Bas-Niveaux n’ont pas pu charger. Réessayez.');
  console.error('[M02] boot failed at '+bootStep,error);
  status.textContent='Impossible de lancer ('+bootStep+') : '+(error?.message||error);
  startButton.textContent='RECOMMENCER LE CHARGEMENT →';startButton.disabled=false;
  if(new URLSearchParams(location.search).get('renderer')!=='webgl'){
    const retry=new URL(location.href);retry.searchParams.set('renderer','webgl');
    status.textContent+=' · Ouverture automatique du mode compatible…';
    location.replace(retry.href);
  }
 }
}
function resume({fresh=false}={}){
 doorAudio.reset();
 if(paused){unpauseMission();return;}
 running=true;shade.style.display='none';startButton.disabled=false;
 if(game){game.reset(characterId);game.wave=2;game.ownedWeapons=new Set([...starterWeaponOrder(characterId),1,2]);game.ammo=WEAPONS.map(w=>w.capacity);}
 if(game){game.player.x=0;game.player.z=72;game.player.elevation=0;game.player.hp=100;game.state='playing';
  game.enemies=[];game.bullets=[];game.time=0;game.kills=0;game.nextWave=Infinity;game.toSpawn=0;}
 portalAudio.reset();electricPortals?.reset();
 for(const o of enemyMeshes.values())scene.remove(o);enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();
 for(const o of shotMeshes.values())scene.remove(o);shotMeshes.clear();
 combatEffects?.reset();companion?.reset();
 fireInput.reset();
 yaw=0;pitch=0;stage=0;lastMinimalHudStage=-1;combatHud?.reset();touchSprinting=false;meleeQueued=chargeQueued=false;heldFire=false;mouseAim=false;aimBlend=0;jumpQueued=false;crouchQueued=false;firePressQueued=false;keys.clear();pinkControls.reset();touchControls?.reset();weaponFeel.reset();
 subtitles?.clear();holdBar.hidden=true;journalOpen=false;resumeButton.hidden=true;checkpointSaved=null;
 if(game&&extension){
  checkpointRestoring=true;checkpointDecisionMade=false;streetMission.start();
  if(fresh)clearM02Checkpoint(characterId);
  const save=fresh?null:readM02Checkpoint(characterId);
  if(save&&extension.restoreCheckpoint(save)){
   stage=save.stage==='x-rue'?streetMission.stage:['x-tour','x-badge','x-coffre','x-manifeste','x-quai','x-fin'].includes(save.stage)?4:0;checkpointSaved=extension.checkpointToken;
   notice('POINT DE CONTRÔLE · '+checkpointLabel(save));
  }else extension.start();
  checkpointRestoring=false;checkpointClock=0;
  for(const it of M02X_INTERACTIONS)extArt?.markDone(it.id,false);
  for(const id of extension.done)extArt?.markDone(id);
  yaw=game.player.yaw||0;saveCheckpoint();updateCheckpointMenu();
 }
 $('name').textContent='PINK WARS · '+characterId.toUpperCase()+' · M02';
 if(!touchControls?.root)canvas.requestPointerLock?.().catch?.(()=>{});
}
startButton.addEventListener('click',()=>{audioReady();if(started)resume();else{startButton.disabled=true;boot();}});
const resumeButton=document.createElement('button');resumeButton.className='primary';resumeButton.hidden=true;resumeButton.style.marginLeft='10px';startButton.after(resumeButton);
resumeButton.addEventListener('click',()=>{audioReady();restartCheckpoint(true);});
quality.addEventListener('change',()=>{
 // Rebuild once on setting change so PBR resolution, sprite counts, weather
 // and shadow budget are all updated consistently, not only pixel ratio.
 if(!started)return;
 const next=rememberMissionQuality(quality.value);
 if(next)location.assign(missionQualityURL(location.href,next));
});
window.addEventListener('resize',resize);
window.addEventListener('keydown',e=>{
 if(inspectMission||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;
 if(e.code==='Escape'){e.preventDefault();if(!paused&&(aimBlend>.05||mouseAim||touchControls?.state.aim)){cancelAim();return;}if(paused)unpauseMission();else pauseMission();return;}
 if(!running)return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 reconcileAimModifiers(keys,e);
 if(!e.repeat&&/^(KeyO|ControlLeft|ControlRight|MetaLeft|MetaRight)$/.test(e.code))aimRelease.freshPress();
 keys.add(e.code);
 if(e.repeat)return;
 if(e.code==='KeyJ'||e.code==='Space'){jumpQueued=true;}
 if(e.code==='KeyF')interact();
 if(e.code==='KeyE')game.cycleWeapon();
 if(e.code==='KeyR')game.reload();
 if(e.code==='KeyX')meleeQueued=true;
 if(e.code==='KeyB'||grenadeShortcut(e)){if(grenadeShortcut(e))e.preventDefault();chargeQueued=true;}
 if(e.code==='KeyC')crouchQueued=true;
 if(e.code==='KeyV')changeView();
 // Espace déclenche le saut ; le tir reste sur clic gauche / manette / tactile.
 if(/^Digit[1237]$/.test(e.code))game.selectWeapon(Number(e.code.slice(-1))-1);
});
window.addEventListener('keyup',e=>{keys.delete(e.code);reconcileAimModifiers(keys,e);});
window.addEventListener('blur',()=>{cancelAim();keys.clear();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();pinkControls.reset();touchControls?.reset();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveCheckpoint();localAcoustics?.mute();cancelAim();keys.clear();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();pinkControls.reset();touchControls?.reset();}});
window.addEventListener('contextmenu',e=>{if(e.target===canvas)e.preventDefault();});
window.addEventListener('mousemove',e=>{
 if(!running||document.pointerLockElement!==canvas)return;
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 yaw-=e.movementX*.004*sensitivity;
 pitch=clamp(pitch-e.movementY*.004*sensitivity,-.85,.7);
});
let dragPointer=null,dragX=0,dragY=0;
window.addEventListener('pointerdown',e=>{
 if(!running||e.target!==canvas)return;
 if(e.button===1&&e.pointerType==='mouse'){meleeQueued=true;e.preventDefault();return;}
 if(e.button!==0||e.pointerType!=='mouse')return;
 // On phones, the canvas is a camera surface, not a fire trigger.
 heldFire=true;firePressQueued=true;
 dragPointer=e.pointerId;dragX=e.clientX;dragY=e.clientY;
 if(e.pointerType==='mouse'&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.().catch?.(()=>{});
});
window.addEventListener('pointermove',e=>{
 if(!running||e.pointerId!==dragPointer||document.pointerLockElement===canvas)return;
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 yaw-=(e.clientX-dragX)*.004*sensitivity;pitch=clamp(pitch-(e.clientY-dragY)*.004*sensitivity,-.85,.7);
 dragX=e.clientX;dragY=e.clientY;
});
for(const name of ['pointerup','pointercancel']){
 window.addEventListener(name,e=>{if(e.button===0||e.pointerId===dragPointer){heldFire=false;dragPointer=null;}if(e.button===2)mouseAim=false;});
}
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement){heldFire=false;cancelAim();}});
window.addEventListener('pagehide',e=>{saveCheckpoint();if(e.persisted)localAcoustics?.mute();else{localAcoustics?.dispose();environmentAudio?.dispose();}});
window.addEventListener('orientationchange',()=>{cancelAim();keys.clear();});
window.addEventListener('pointerdown',e=>reconcileAimModifiers(keys,e),{capture:true});
window.__PINK_M02=Object.freeze({snapshot:()=>({nano:nanoSnapshot(game),music:screenMusicSnapshot(),revision:'m02-environnement-v4',photoSky:!!root?.userData?.m02PhotoSky,localAcoustics:localAcoustics?.stats(),fps:fpsDistrict?.stats(),neons:root?.userData?.neons,running,paused,view:xr?.active?'fps':view,playerVisible:playerRig?.model.root.visible||false,time:game?.time,vr:xr?.active||false,menuOpen:pauseMenu.isOpen,stage,characterId,extension:extension&&{stage:extension.stage,hold:extension.hold,done:extension.done,reads:extension.reads,opened:extension.opened,groups:extension.groups(),interaction:extension.interaction()},subtitle:subtitles?.current||null,journal:journalOpen,dressing:extArt?.stats(),health:game?.player.hp,
 weapon:game?.weapon.id,ammo:game?.ammo[game.weaponIndex],capacity:game?.weapon.capacity,enemies:game?.enemies.length,
 shadowing:worldShadows?.stats(),backend:rendererBackend(renderer),rig:!!playerRig,webgpuFinish,skills:companionSkills?.snapshot(game),skillsMenuOpen:skillMenu?.isOpen||false,companion:companion?.snapshot(),pbr:pbrController?.stats,architecture:architecture?.stats,cc0Assets:cc0Assets?.stats,signage:districtSigns?.stats(),war:warZone?.stats,
 effects:combatEffects?.stats(),projectedShields:armorFx?.shieldStats(),armor:game&&{shieldDeployed:!!game.player.shieldDeployed,shield:game.player.shield,shieldCapacity:game.shieldCapacity,shieldCharging:game.shieldCharging,charges:game.charges,thrown:game.thrownCharges.length,meleeAt:game.meleeAt}}),
 // QA hooks (?debug=1): world data, teleport, look, clear machines, advance the clock.
 debug:new URLSearchParams(location.search).has('debug')?{get game(){return game;},collisions,floors,aim:()=>({yaw,pitch}),surface:()=>walkingSurface(game,{ground:m02GroundSurface}),teleport:(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});if(game.state==='playing'){game.step(1/60,{});extension?.update();}},look:(y,p)=>{yaw=y;pitch=p;},clear:()=>{game.enemies.length=0;extension?.update();},skip:s=>{game.time+=s;extension?.update();},god:()=>{game.invulnerable=1e9;},interact:()=>interact(),
  use:id=>{const it=M02X_INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:0,grounded:true,verticalSpeed:0});interact();},endScene:()=>{running=false;startEndScene();},cine:()=>endCine,street:n=>{streetMission.start({stage:n});stage=n;lastMinimalHudStage=-1;},closeJournal:()=>{const d=document.getElementById('m01-journal');if(d){d.close();d.dispatchEvent(new Event('close'));}},extension:()=>extension}:null});
if(autoMission){startButton.disabled=true;void boot();}
