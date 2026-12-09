import {m01bisStorage} from './m01bis-save.js';
import {createMissionCountdown,missionCountdown} from './mission-countdown.js';
import {m01CanvasProfile,stepM01Trigger} from './m01-frame-work.js';
import {showMissionFailure} from './mission-failure.js';
import {creatorMode,creatorSuit} from './creator-mode.js';
import {playWorldControl} from './world-controls-audio.js';
import {readMissionQuality,missionQualityURL,compactAutoCanvas} from './mission-quality.js';
import {m01GroundSound} from './m01-floor-spec.js';
import {createM01Acoustics,m01Acoustics} from './m01-acoustics.js';
import {campaignPortalSites,activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
import { createChapterHorizon } from './chapter-horizon.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {rendererBackend,rendererLabel} from './renderer-policy.js';
import {createElectricPortalSet} from './electric-portal.js';
import {levelArrow,arrowGuidance} from './objective-arrow.js';
import {createM01SiegeAmbiance} from './m01-siege-ambiance.js?v=tours-vesper-20261204';
import {setScreenMusic,screenMusicSnapshot} from './menu-music.js';
import {walkingSurface} from './surface-steps.js';
import {createHeroCapabilityAudio,heroFlightFlags} from './hero-capabilities.js';
import {assistedAim,firingView} from './aim-assist.js';
import {sightPoint} from './sight-line.js';
// M01's book reference map, production combat, and locked Shadow Unit rigs.
// The V7 page supplies controls; it no longer substitutes its visit map for M01.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {WEAPONS,segmentBox,traceEnemyHit} from './game-logic.js';
import {CampaignLevel1,LEVEL1} from './campaign-level1.js?v=m01-pad-gait-1';
import {createCampaignArt} from './campaign-art.js?v=m01-far-geometry-1';
import {LEVEL1_MAP} from './level1-layout.js';
import {createM01Salvage} from './m01-salvage.js';
import {missionJournal,showMissionJournal} from './m01-narrative.js';
import {readM01Checkpoint,writeM01Checkpoint,restoreM01Checkpoint} from './m01-checkpoint.js';
import {createEnemyFactory} from './enemies.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {createCompatibleRenderer,vesperGraphicsProfile,renderPixelRatio} from './renderer-policy.js?v=m01-mac-renderer-1';
import {createWeaponFeel,recoilPose} from './weapon-feel.js';
import {weaponOptic,buildGun,createWeaponModels} from './weapons.js';
import {magnifiedFov,flatSightPose} from './optics.js';
import {loadRealLaserSample,loadCombatSamples,playLaserShot,playEnemyEvent,playLaserImpact,playWeaponAction,setLaserAudioEnabled} from './laser-sound.js';
import {createSaberSound} from './saber-sound.js';
import {createAmbience} from './ambience.js';
import {movingLiftSource} from './environment-machine-mix.js';
import {createM01RecordedAudio} from './m01-recorded-audio.js';
import {createDoorAudioController,loadDoorSamples} from './door-audio.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {PHOTO_SURFACES} from './photographic-surfaces.js';
import {attachCampaignStory} from './story-chapters.js';
import {DesktopGamepadInput} from './desktop-input.js';
import {createFireBuffer} from './fire-input.js';
import {createVesperAtmosphere,replacementTriangles} from './vesper-art.js';
import {createCompanionSkills} from './companion-skills.js';
import {createCompanionMenu} from './companion-menu.js';
import {createAICompanion} from './ai-companions.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {thirdPersonPosition} from './third-person-camera.js';
import {createMissionXR,immersiveRendererPreferred} from './mission-xr.js';
import {createGlove} from './hands.js';
import {playFieldCue} from './m01-field-audio.js';
import {loadPortalSamples,createPortalLaserController,playPortalLaser} from './portal-laser-audio.js';
import {mountCombatHud} from './combat-hud.js';
import {createArmorFeedback,meleeKick,MELEE_POSE} from './armor-feedback.js';
import {installM01Extension,readExtensionCheckpoint,clearExtensionCheckpoint} from './m01-extension.js?v=voix-station-1';
import {createM01ExtensionArt} from './m01-extension-art.js?v=m01-far-geometry-1';
import {linesFor as extensionLines} from './m01-extension-story.js?v=voix-station-1';
import {INTERACTIONS as EXTENSION_INTERACTIONS} from './m01-extension-layout.js';
import {createSubtitles} from './story-subtitles.js';

export function buildVesperGeometry(source,{art=false}={}){
  const skip=replacementTriangles(source,art);
  const data=source.data(),count=data.vertices.length/12,uv=new Float32Array(count*2),groups=new Map();
  const geometry=new T.BufferGeometry(),colors=new Float32Array(count*3),positions=new Float32Array(count*3),normals=new Float32Array(count*3);
  geometry.setAttribute('position',new T.BufferAttribute(positions,3));
  geometry.setAttribute('normal',new T.BufferAttribute(normals,3));
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  for(let i=0;i<count;i++){
    const k=i*12,m=Math.round(data.vertices[k+11]),x=data.vertices[k],y=data.vertices[k+1],z=data.vertices[k+2];
    for(let j=0;j<3;j++){positions[i*3+j]=data.vertices[k+j];normals[i*3+j]=data.vertices[k+3+j];}
    const photographed=[0,1,2,9,10,13].includes(m),mean=(data.vertices[k+6]+data.vertices[k+7]+data.vertices[k+8])/3;
    for(let j=0;j<3;j++){
      const raw=data.vertices[k+6+j],muted=art&&[5,6,7,12,15].includes(m);
      colors[i*3+j]=photographed?.68+(raw-mean)*.3:Math.pow(muted?mean*.75+raw*.25:raw,1.8);
    }
    if(m===30){uv[i*2]=data.vertices[k+9];uv[i*2+1]=1-data.vertices[k+10];}
    else{
      const scale=m===2?PHOTO_SURFACES.asphalt.scale:m===1?PHOTO_SURFACES.metal.scale:PHOTO_SURFACES.concrete.scale;
      const nx=Math.abs(data.vertices[k+3]),ny=Math.abs(data.vertices[k+4]),nz=Math.abs(data.vertices[k+5]);
      uv[i*2]=(ny>.65||nz>nx?x:z)*scale;uv[i*2+1]=(ny>.65?z:y)*scale;
    }
  }
  for(let i=0;i<data.indices.length;i+=3){
    const k=data.indices[i]*12;let m=Math.round(data.vertices[k+11]);
    if(skip(i,m))continue;
    if(m===1&&data.vertices[k+6]>data.vertices[k+8]*1.25&&data.vertices[k+7]<.32)m=17;
    if(!groups.has(m))groups.set(m,[]);groups.get(m).push(data.indices[i],data.indices[i+1],data.indices[i+2]);
  }
  const index=new Uint32Array([...groups.values()].reduce((n,g)=>n+g.length,0)),ids=[];let offset=0;
  for(const [id,values] of groups){index.set(values,offset);geometry.addGroup(offset,values.length,ids.length);offset+=values.length;ids.push(id);}
  geometry.setIndex(new T.BufferAttribute(index,1));geometry.setAttribute('uv',new T.BufferAttribute(uv,2));
  if(art){
    // Removed skins must not keep hundreds of thousands of unused vertices in
    // mobile GPU buffers. Reindex retained vertices without changing positions.
    const remap=new Int32Array(count).fill(-1),used=[];
    for(let i=0;i<index.length;i++){const old=index[i];if(remap[old]===-1){remap[old]=used.length;used.push(old);}index[i]=remap[old];}
    for(const name of ['position','normal','color','uv']){
      const original=geometry.getAttribute(name),values=new Float32Array(used.length*original.itemSize);
      for(let i=0;i<used.length;i++)for(let k=0;k<original.itemSize;k++)values[i*original.itemSize+k]=original.array[used[i]*original.itemSize+k];
      geometry.setAttribute(name,new T.BufferAttribute(values,original.itemSize));
    }
  }
  geometry.computeBoundingSphere();
  return {geometry,ids,triangles:index.length/3};
}

const vesperCanvas=(profile,quality)=>m01CanvasProfile(compactAutoCanvas(profile,quality),quality);

export async function createVesperCombat({canvas,staticMesh,portalMesh,signAtlas,collide,stairs,decks,interactions,getState,setPlayer,notify,onCanvas,onFailure,onMenuChange=()=>{},onProgress=()=>{},onPauseRequest=()=>{},onResumeRequest=()=>{},onHeading=()=>{},onControl=()=>{}}){
  const params=new URLSearchParams(location.search),characterId=params.get('character')==='lylu'?'lylu':'ghju';
  const bis=params.get('edition')==='1bis', checkpointStorage=bis?m01bisStorage():undefined;
  document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
  const creatorInspection=creatorMode(params)==='control';
  const requestedQuality=readMissionQuality(params);
  const profile=vesperGraphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},requestedQuality,{renderer:params.get('renderer'),immersive:await immersiveRendererPreferred()});
  onProgress(.22,'Initialisation du rendu');
  const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
  if(prepared.initialFailure)console.warn('Vesper / initialisation WebGPU :',prepared.initialFailure);
  canvas=prepared.canvas;onCanvas(canvas);const renderer=prepared.renderer;
  renderer.onDeviceLost=info=>onFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();onFailure(new Error('Contexte WebGL perdu'));});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.84;
  renderer.shadowMap.enabled=profile.shadows;renderer.shadowMap.type=T.PCFShadowMap;
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(64,innerWidth/innerHeight,.065,650);scene.add(camera);
  const torchTarget=new T.Object3D();torchTarget.position.set(0,0,-5);camera.add(torchTarget);
  const torch=new T.SpotLight(0xffefd4,22,22,.38,.72,2);torch.target=torchTarget;camera.add(torch);
  const atmosphere=createVesperAtmosphere(T,scene,renderer,profile,{extraLights:[torch]});
  onProgress(.36,'Construction de Vesper');
  const missionArt=createCampaignArt(T,scene,null,{quality:profile.artQuality==='low'?'low':requestedQuality,photographic:true,webgpu:!!renderer.backend?.isWebGPUBackend,compactGlass:profile.economy&&!creatorInspection});
  missionArt.setVisible(true);
  createChapterHorizon(T,scene,{chapter:1,low:profile.artQuality==='low',webgpu:!!renderer.backend?.isWebGPUBackend});
  const dressing=missionArt.dressing;
  const salvage=await createM01Salvage(T,missionArt.root,{performance:profile.artQuality==='low'});
  onProgress(.58,'Objets et surfaces du secteur');
  const obstacles=missionArt.obstacles;obstacles.push(...salvage.colliders);
  const game=new CampaignLevel1(obstacles,Math.random,characterId);game.campaignArrivalPolicy=true;
  // Chapter 1 moves the player with its own controller (vesper-level1-v7.html), which the grappling hook cannot drive: no hook here.
  if(!creatorSuit(params))Object.defineProperty(game,'grappleEnabled',{get:()=>false,set(){}});
  let combatHud=null;game.enableArmorShield();game.enableProjectedShields();
  const checkpoint=readM01Checkpoint(characterId,checkpointStorage),resuming=params.get('resume')==='1';
  const coreRestored=resuming&&!!checkpoint&&restoreM01Checkpoint(game,checkpoint);
  // Extended chapter (3.69): Caserne 07 opening and Archives végétales epilogue around the original quarter.
  const extArt=createM01ExtensionArt(T,scene,{quality:profile.artQuality==='low'?'low':'normal',compactVisibility:profile.economy&&!creatorInspection,camera,renderer,webgpu:!!renderer.backend?.isWebGPUBackend,characterId,onDoorMotion:(d,progress)=>{extension.syncDoorMotion(d,progress);if(!creatorInspection)doorAudio.update(d,progress);}});
  const subtitles=createSubtitles({T,camera});
  const extension=installM01Extension(game,{syncBayMotion:true,setDoor:(id,state)=>extArt.setDoor(id,state),say:id=>subtitles.say(extensionLines(id,characterId)),cue:kind=>extensionCue(kind),notice:text=>notify(text,3800)});
  const extensionSave=resuming?readExtensionCheckpoint(characterId,checkpointStorage):null;
  if(extensionSave&&(!coreRestored||(extensionSave.savedAt||0)>(checkpoint.savedAt||0)))extension.restoreCheckpoint(extensionSave);
  else if(coreRestored)extension.resumeCore();
  else extension.start();
  extArt.build(game.obstacles);
  for(const id of extension.opened) extArt.setDoor(id,true,true);
  extArt.restoreLocker(extension.reads.includes('casier'));
  const stationBis=bis?(await import('./m01bis-station.js?v=station-1')).createM01bisStation(T,scene):null;
  stationBis?.update(camera);
  const ambiance=createM01SiegeAmbiance(T,scene,{obstacles:game.obstacles,performance:profile.artQuality==='low'||profile.phone||profile.headset});
  // One simulation owns stairs, lifts, navigation, collisions and ballistics.
  collide.splice(0,collide.length,...obstacles.map(o=>({x1:o.x-o.hx,x2:o.x+o.hx,y1:o.y||0,y2:(o.y||0)+o.height,z1:o.z-o.hz,z2:o.z+o.hz,label:o.surface})));
  stairs.splice(0,stairs.length,...LEVEL1_MAP.stairs.map(s=>({x1:s.x-s.halfWidth,x2:s.x+s.halfWidth,zStart:s.bottomZ,zEnd:s.topZ,height:s.height})));
  decks.splice(0,decks.length,...LEVEL1_MAP.decks.map(d=>({x1:d.x-d.hx,x2:d.x+d.hx,z1:d.z-d.hz,z2:d.z+d.hz,h:d.height})));
  interactions.length=0;
  const terrain={triangles:missionArt.stats().triangles};
  const art=missionArt,pbr={stats:missionArt.stats().pbr};
  const gate={mesh:new T.Group()};
  setPlayer?.(game.player);
  await missionArt.ready;
  onProgress(.76,'Surfaces et équipements chargés');
  if(creatorInspection){
    const {startCreatorInspection}=await import('./creator-inspection.js');
    const resize=()=>{
      camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
      renderer.setPixelRatio(renderPixelRatio(vesperCanvas(profile,requestedQuality),devicePixelRatio,innerWidth,innerHeight));
      renderer.setSize(innerWidth,innerHeight,false);
    };
    resize();window.addEventListener('resize',resize);
    startCreatorInspection({T,scene,camera,renderer,chapter:1,characterId,
      layout:{START:game.player,INTERACTIONS:EXTENSION_INTERACTIONS},
      art:{update(t,dt,eye,point){
        atmosphere.update(t,eye,{shadows:profile.shadows,day:getState().day,focus:point});
        extArt.update(t,dt,eye,point);extArt.adapt(atmosphere,eye.position,dt,getState().shadows!==false);stationBis?.update(eye);
        ambiance.update(t,dt,eye,{atmosphere,renderer,day:getState().day});extArt.tint(atmosphere,dt);
      }},onError:onFailure});
    return {creatorInspection:true};
  }

  const standard=(color,roughness=.6,metalness=.45)=>new T.MeshStandardMaterial({color,roughness,metalness});
  const materials={wall:standard(0x697886),black:standard(0x101820),dark:standard(0x202936),iron:standard(0x7b8991,.3,.85),
    cyan:new T.MeshBasicMaterial({color:0x75dfff}),rose:new T.MeshBasicMaterial({color:0xff70b9}),blue:new T.MeshBasicMaterial({color:0x65aaff}),white:standard(0xb4c6cb)};
  const heroGlow=characterId==='lylu'?materials.blue:materials.rose;
  const starterMaterials={...materials,armor:standard(characterId==='lylu'?0x356fa6:0xb64472,.38,.72),armorLight:standard(0xb8c1ca,.35,.68),steel:materials.iron,rose:heroGlow,pale:materials.white,violet:materials.blue};
  const starterGloves={fabric:standard(0x222736,.9,.08),plate:starterMaterials.armor,trim:starterMaterials.armorLight,glow:heroGlow,accent:materials.cyan,metal:materials.iron};
  const enemyFactory=createEnemyFactory({monster:materials.wall,monsterFace:materials.black,cyan:materials.cyan,rose:materials.rose,violet:materials.blue,pale:materials.white});
  const enemyModels=new Map(),feel=createWeaponFeel(),effects=createCampaignCombatEffects(T,scene,characterId);
  // Armour layer (3.63): queued strikes and throws from the page controls, played on the next simulation step.
  let meleeQueued=false,chargeQueued=false;
  const armorTouch=(kind,value)=>{if(kind==='melee')api.melee();else if(kind==='charge')api.throwCharge();else if(kind==='reload')api.reload();else if(kind==='next')api.cycle();else if(kind==='interact')api.interact();else onControl(kind,value);};
  const armorFx=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>rig?.model,getWeapon:()=>gun,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>!getState().menuPaused&&!journalOpen&&!completed,low:profile.artQuality==='low',accent:characterId==='lylu'?0x80baff:0xef91b4,listener:()=>game.player,
    audio:()=>sound&&audio?.state==='running'?audio:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
  const gamepadInput=new DesktopGamepadInput();
  const fireInput=createFireBuffer();
  let rig=null,gun=null,ready=false,pending=false,lastTime=0,held=false,ads=0,completed=false,lastStage=game.stage,journalOpen=false,checkpointPending=false;
  let xr=null;
  let view=readPreferredView(),rigPromise=null;
  const effectiveView=()=>xr?.active||!rig?'fps':view;
  const skills=createCompanionSkills({characterId,mission:1,mode:'campaign'});
  const companion=createAICompanion(T,scene,characterId);
  const skillMenu=createCompanionMenu({getStatus:()=>skills.snapshot(game),
    onUse:id=>{const used=skills.use(id,{game,...aim(),emitter:companion.root.position});if(used)companion.react({type:'companion-assist',name:skills.name});return used;},onChange(open){held=false;fireInput.reset();onMenuChange(open);if(open)document.exitPointerLock?.();}});
  const offerModels=new Map();
  // Actual RLH hands and production weapon geometry are already present while
  // the full canonical soldier rig decodes; there is no CSS weapon substitute.
  gun=buildGun({mats:starterMaterials,gloves:starterGloves,makeFlash:parent=>{
    const flash=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);flash.visible=false;parent.add(flash);return flash;
  }});camera.add(gun);
  let audio=null,ambience=null,saber=null,localAcoustics=null;window.addEventListener('pagehide',e=>{if(!e.persisted){localAcoustics?.dispose();ambience?.dispose();}},{once:true});
  const heroAudio=createHeroCapabilityAudio(()=>sound&&audio?.state==='running'?audio:null);
  let sound=true;try{const settings=JSON.parse(localStorage.getItem('rosee-settings')||'{}');sound=settings.sound!==false;}catch{}
  let ambientEnabled=sound;
  const doorAudio=createDoorAudioController({
    getContext:()=>audio,getListener:()=>game.player,getYaw:()=>-getState().yaw,
    enabled:()=>sound&&game.state==='playing'&&!getState().menuPaused&&!document.hidden
  });
  const portalAudio=createPortalLaserController({
    getContext:()=>audio,getListener:()=>game.player,getYaw:()=>-getState().yaw,enabled:()=>sound
  });
  function audioReady(){
    if(!sound)return;
    try{
      if(!audio){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;audio=window.__PINKWAR_BOOT_AUDIO||new C();setLaserAudioEnabled(audio,sound);void loadRealLaserSample(audio);void loadCombatSamples(audio);void loadPortalSamples(audio);void loadDoorSamples(audio);ambience=createAmbience(audio,{chapter:'m01',localVentilation:true,movingLifts:true,recordings:createM01RecordedAudio(audio)});localAcoustics=createM01Acoustics(audio);saber=createSaberSound(audio);}
      if(audio.state!=='running')void audio.resume().catch(()=>{});
    }catch(error){console.warn('Vesper audio',error);}
  }
  document.addEventListener('pointerdown',audioReady,{once:true,capture:true,passive:true});
  document.addEventListener('keydown',audioReady,{once:true,capture:true});
  const electricPortals=createElectricPortalSet(T,scene,{height:3.5,poolSize:2,low:profile.artQuality==='low',webgpu:!!renderer.backend?.isWebGPUBackend});
  const portalMarker=document.createElement('div');portalMarker.className='pw-portal-marker';portalMarker.setAttribute('aria-label','Direction du portail ORDRE');portalMarker.hidden=true;
  portalMarker.style.cssText='position:fixed;top:max(58px,env(safe-area-inset-top));width:7px;height:7px;border-radius:50%;background:#ff72b4;box-shadow:0 0 10px #ff3388;pointer-events:none;z-index:4';document.body.append(portalMarker);
  const objectiveMarker=document.createElement('div');objectiveMarker.className='pw-objective-marker';objectiveMarker.setAttribute('aria-label','Direction de l’objectif');
  objectiveMarker.style.cssText='position:fixed;top:max(42px,env(safe-area-inset-top));width:5px;height:5px;border-radius:50%;background:#d8c6a0;opacity:.75;pointer-events:none;z-index:4';document.body.append(objectiveMarker);
  function objective(){
    const guide=game.guidance();
    return {...(guide||game.player),valid:!!guide,text:game.campaign.subtitle};
  }
  function contextAction(){
    const terminal=game.getInteraction();
    if(terminal)return {action:terminal.id,title:terminal.label};
    const offer=game.nearbyWeapon();
    return offer?{action:'weapon',title:'RÉCUPÉRER '+WEAPONS[offer.index].name}:null;
  }
  function syncOffers(){
    for(const offer of game.weaponOffers){
      if(!offerModels.has(offer.index)){
        const pedestal=new T.Group();pedestal.name='M01 / récupération '+WEAPONS[offer.index].name;
        const base=new T.Mesh(new T.CylinderGeometry(.50,.56,.14,16),materials.iron);pedestal.add(base);
        const model=createWeaponModels(starterMaterials)[offer.index];
        model.scale.setScalar(.66);model.position.y=.85;pedestal.add(model);scene.add(pedestal);offerModels.set(offer.index,pedestal);
      }
      const model=offerModels.get(offer.index);model.position.set(offer.x,offer.elevation+.08,offer.z);model.children[1].rotation.y=game.time*.32;
    }
    for(const [index,model] of offerModels)if(!game.weaponOffers.some(o=>o.index===index)){model.removeFromParent();offerModels.delete(index);}
  }
  const v=new T.Vector3(),forward=new T.Vector3(),origin=new T.Vector3(),end=new T.Vector3();
  function aim(){
    if(xr?.active)return xr.aim();
    camera.updateWorldMatrix(true,false);camera.getWorldDirection(forward);
    const target=sightPoint(T,camera.position,forward,{obstacles:game.obstacles,enemies:activeCampaignEnemies(game)});
    const heldGun=effectiveView()==='third'?rig?.model.gun:gun;
    const muzzle=heldGun?.userData.flashFor?.(game.nextDualHand)||heldGun?.userData.flash;if(muzzle){muzzle.updateWorldMatrix(true,false);muzzle.getWorldPosition(origin);}else origin.copy(camera.position).addScaledVector(forward,.28);
    for(const o of obstacles){const hit=segmentBox(camera.position,origin,o);if(hit!==null){origin.lerpVectors(camera.position,origin,Math.max(0,hit-.02));break;}}
    const direction=target.sub(origin).normalize();
    return {origin,direction:ads>.3?direction:new T.Vector3().copy(assistedAim({camera:camera.position,forward,origin,direction,enemies:activeCampaignEnemies(game),obstacles:game.obstacles,touch:!!navigator.maxTouchPoints}))};
  }
  function syncCamera(s,dt){
    if(xr?.active){xr.syncPose();return;}
    const scoped=magnifiedFov(64,1+((weaponOptic(game.weapon)?.magnification||1)-1)*ads);
    const fov=firingView(scoped,game.weapon.melee?0:Math.min(1,feel.state.flash*4),ads).fov;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();}
    if(effectiveView()==='third'){
      const p=thirdPersonPosition(game.player,-s.yaw,s.pitch,obstacles,characterId==='lylu'?1.71:1.61);camera.position.set(p.x,p.y,p.z);
    }else camera.position.set(s.position.x,s.position.y-(s.crouching?.42:0),s.position.z);
    const kickPose=recoilPose(game.weapon.id,feel.state,{aiming:ads,dual:!!game.weapon.dual,magnification:weaponOptic(game.weapon)?.magnification||1});
    camera.rotation.set(s.pitch+kickPose.cameraPitch,-s.yaw+kickPose.cameraYaw,0,'YXZ');
    if(gun){
      const pose=flatSightPose(weaponOptic(game.weapon),ads);
      gun.position.set(pose.x+kickPose.x,pose.y+kickPose.y,pose.z+kickPose.z);gun.rotation.set(kickPose.pitch,kickPose.yaw+pose.yaw,kickPose.roll+pose.roll);
      const strike=game.weapon.melee?0:meleeKick(game);if(strike){MELEE_POSE.apply(gun,game);}
      gun.visible=!s.free&&effectiveView()==='fps';gun.userData.setSight?.(ads>.55,camera);
      gun.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,time:game.time,dualState:game.dual,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,reloading:game.reloadRemaining>0,
        reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0,charge:game.charge,kick:feel.state.kick,heat:feel.state.heat,bladeHeld:game.weapon.melee&&held});
      if(gun.userData.index!==game.weaponIndex)gun.userData.setVariant(game.weaponIndex);
      gun.userData.animateHands?.(Number(held),.5,game.reloadRemaining>0?.8:0,dt);
    }
    if(rig)rig.model.root.visible=!s.free&&effectiveView()==='third';
    if(effectiveView()==='fps')applyFPSCameraMotion(camera,game,{tracked:!!xr?.active,active:!s.free});
    camera.updateWorldMatrix(true,false);
  }
  function syncSoldier(dt,s){
    if(!rig||xr?.active||s.free||effectiveView()!=='third')return;const model=rig.model,p=game.player;
    model.root.position.set(p.x,p.elevation||0,p.z);model.root.rotation.y=p.yaw;
    if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
  if(game.hideoutArmorLevel&&model.equipmentLevel!==game.hideoutArmorLevel)model.setLevel(game.hideoutArmorLevel);
    model.gun.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,time:game.time,dualState:game.dual,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,reloading:game.reloadRemaining>0,charge:game.charge});
    const reload=!game.nanoReloading&&game.reloadRemaining>0?Math.sin((1-game.reloadRemaining/game.weapon.reload)*Math.PI):0;
    model.animate(game.time,Math.hypot(game.playerVelocity.x,game.playerVelocity.z)>.1,feel.state.pitch,reload,Number(held),dt,{
      velocity:game.playerVelocity,ground:(x,z,y)=>game.footGroundHeight(x,z,y),airborne:!p.grounded,verticalSpeed:p.verticalSpeed,
      crouched:p.crouched,...heroFlightFlags({...p,sliding:!!s.sliding||p.sliding}),sprint:!!(s.sprint||s.gamepadRunning),aim:!!s.aiming,firing:held
    });
  }
  let portalFrame=0;
  function update(dt,s){
    heroAudio.update(game,sound&&game.state==='playing'&&!s.free&&ready&&!completed&&!journalOpen&&!skillMenu.isOpen);
    portalFrame+=dt;
    setScreenMusic(ready&&!completed&&!journalOpen&&!skillMenu.isOpen&&game.state==='playing'?'gameplay':'paused',1,undefined,{game,dialogue:!!subtitles.current});
    if(!ready||completed||journalOpen||skillMenu.isOpen){
      electricPortals.sync(completed?[]:campaignPortalSites(game,{includeAuthored:true}),game.time,portalFrame);return;
    }
    if(!xr?.active){
      ads+=(Number(s.aiming)-ads)*(1-Math.exp(-dt*14));
      game.precisionAiming=ads>.55;
    }
    const p=game.player;
    if(!s.free){
      if(!xr?.active)p.crouched=s.crouching;
      game.step(dt,{...(s.input||{}),yaw:-s.yaw,moveYaw:xr?.active?xr.controls?.moveYaw:undefined});
      setPlayer?.(p);
    }
    const moving=Math.hypot(game.playerVelocity?.x||0,game.playerVelocity?.z||0)>.25;
    feel.update(dt);
    syncCamera(getState(),dt);
    syncSoldier(dt,s);
    if(!s.free){
      if(meleeQueued||s.input?.melee){camera.getWorldDirection(v);game.melee({x:v.x,z:v.z});}
      if(chargeQueued||s.input?.charge){const eye=xr?.active?renderer.xr.getCamera():camera;eye.getWorldPosition(origin);eye.getWorldDirection(v);
        game.throwCharge({x:origin.x+v.x*.45,y:origin.y-.18,z:origin.z+v.z*.45},v);}
    }
    meleeQueued=chargeQueued=false;
    if(xr?.active)xr.update(dt,feel.state,feel.state.flash);
    const ammoBefore=game.ammo[game.weaponIndex],bladeBefore=game.bladeSlashAt;
    if(xr?.active&&game.weapon.dual){for(const hand of ['right','left']){
      const firing=!!(hand==='right'?xr.controls?.fire:xr.controls?.leftFire);
      const a=firing?xr.aim(hand):null;
      game.triggerHand(hand,firing,dt,a?.origin??null,a?.direction??null);
    }}
    else stepM01Trigger(game,xr?.active?!!xr.controls?.fire:fireInput.requested(held,game.weapon,game.time)&&!s.free,dt,aim);
    if(game.ammo[game.weaponIndex]<ammoBefore||game.bladeSlashAt!==bladeBefore)fireInput.consume();
    if(game.weapon.melee)game.updateBlade((xr?.active?xr.gun():gun)?.userData.getBladeSegment?.(),dt,s.aiming,camera.getWorldPosition(new T.Vector3()));
    const sites=campaignPortalSites(game,{includeAuthored:true}),portal=sites[0];
    electricPortals.sync(sites,game.time,portalFrame);if(!s.free)portalAudio.sync(sites,game.time);portalMarker.hidden=!portal;
    if(portal){
      const bearing=Math.atan2(portal.x-p.x,-(portal.z-p.z))-s.yaw;
      const angle=Math.atan2(Math.sin(bearing),Math.cos(bearing));portalMarker.style.left=(50+Math.max(-42,Math.min(42,angle*30)))+'%';
    }
    missionArt.update(game,game.time);syncOffers();
    if(lastStage!==game.stage){
      lastStage=game.stage;notify(game.campaign.title+' — '+game.campaign.subtitle,4200);
      checkpointPending=true;
    }
    if(checkpointPending&&(extension.extension?extension.writeCheckpoint(checkpointStorage):writeM01Checkpoint(game,checkpointStorage)))checkpointPending=false;
    if(!journalOpen){const later=extension.takeJournal();if(later)openJournal(later.entry,later.then);}
    subtitles.update(dt,{xr:!!xr?.active,hidden:journalOpen});
    extArt.setPower(extension.stationPowered);extArt.syncPickups(game.pickups,game.time,characterId==='lylu'?0x6fb8ff:0xff6fb4);
    extArt.setAvailable(EXTENSION_INTERACTIONS.filter(i=>!i.log&&!i.core&&extension.available(i.id)).map(i=>i.id));
    const hold=extension.hold;extArt.setSignal(hold,extension.copyRestored);
    missionCountdown(holdBar,hold?{key:hold.name,title:hold.name==='groupe'?'MONTÉE EN CHARGE DU GROUPE':'COPIE DU REGISTRE',remaining:hold.remaining}:null,
     {now:game.time,complete:key=>extension.done.includes(key)});
    const visibleEnemies=visibleCampaignEnemies(game),visibleIds=new Set(visibleEnemies.map(e=>e.id));
    for(const e of visibleEnemies){
      if(!enemyModels.has(e.id)){const model=enemyFactory.create(e.elite,e.ranged,e.form);model.traverse(o=>{if(o.isMesh){o.castShadow=profile.shadows;o.receiveShadow=true;}});enemyModels.set(e.id,model);scene.add(model);}
      const model=enemyModels.get(e.id);model.position.set(e.x,e.elevation,e.z);model.rotation.y=e.yaw||0;model.userData.animate?.(game.time,e.phase,true,e,game.time);
    }
    for(const [id,model] of enemyModels)if(!visibleIds.has(id)){scene.remove(model);enemyModels.delete(id);}
    for(const event of game.drainEvents()){
      effects.event(event);armorFx.handle(event);
      if(event.type==='weapon')feel.reset();
      if(event.type==='squad-call')subtitles.say(extensionLines('renfort',characterId));
      if(event.type==='companion-shot'&&sound&&audio)playLaserShot(audio,'r9',.35);
      if(sound&&audio&&['circuit-isolated','workshop-power'].includes(event.type))playFieldCue(audio,'isolate',{source:event,listener:p,yaw:-s.yaw});
      // Portal transitions are synchronized from game.activePortals by portalAudio.
      if(sound&&audio&&!document.hidden)playEnemyEvent(audio,event,{game,yaw:-s.yaw,head:xr?.active?renderer.xr.getCamera(camera).position:null});
      if(event.type==='shot'){feel.fire(event.weapon,event.power,(xr?.active?!!xr.controls?.aim:ads>.5)||p.crouched);xr?.haptic('shot',event.weapon,event.hand);if(sound&&audio)playLaserShot(audio,event,event.power);}
      if(event.type==='impact'&&sound&&audio)playLaserImpact(audio,{surface:event.surface,distance:Math.hypot(event.x-p.x,event.z-p.z),power:event.power});
      if(event.type==='reload'&&!event.nanites&&sound&&audio)playWeaponAction(audio,game.weapon.id,'reload-out');
      if(event.type==='reloaded'&&sound&&audio)playWeaponAction(audio,game.weapon.id,'reload-ready');
      if(event.type==='over'){
        held=false;fireInput.reset();doorAudio.reset();ambience?.pause();localAcoustics?.mute();document.exitPointerLock?.();
        if(xr?.active)void xr.exit().catch(()=>{});
        showMissionFailure({onResume:()=>{const url=new URL(location.href);url.searchParams.set('resume','1');location.assign(url.href);}});
      }
      if(event.type==='win')finishMission();
      if(event.type==='unlock')notify('ÉQUIPEMENT RÉCUPÉRÉ · '+event.name,3000);
      if(event.type==='pickup')notify(event.kind==='heal'?'TROUSSE AEGIS · SOINS':'CELLULE AEGIS · ARME RECHARGÉE · CHARGE +1',2200);
    }
    const target=objective(),bearing=Math.atan2(target.x-p.x,-(target.z-p.z))-s.yaw;
    const objectiveAngle=Math.atan2(Math.sin(bearing),Math.cos(bearing));
    objectiveMarker.style.left=(50+Math.max(-42,Math.min(42,objectiveAngle*30)))+'%';objectiveMarker.hidden=completed||s.free||!target.valid;
    const behind=Math.abs(objectiveAngle)>Math.PI/2,altitude=(target.y||0)-p.elevation;
    objectiveMarker.textContent=behind?(objectiveAngle<0?'‹':'›'):Math.abs(altitude)>.6?(altitude>0?'↑':'↓'):'';
    objectiveMarker.style.background=objectiveMarker.textContent?'transparent':'#d8c6a0';
    objectiveMarker.style.font='18px/7px system-ui';
    companion.update(dt,{game,camera:xr?.active?renderer.xr.getCamera(camera):camera,active:!s.free&&game.player.hp>0,reloadGun:!s.free&&!s.menuPaused&&!journalOpen?(xr?.active?xr.gun('right'):effectiveView()==='third'?rig?.model.gun:gun):null,tracked:!!xr?.active});
    effects.update(game,dt,camera);armorFx.update(game,dt);
    skills.update(dt,{game});skillMenu.refresh();
    gun?.userData.setFlash?.(game.state==='playing'&&!journalOpen&&(game.weapon.dual||feel.state.flash>0)&&!game.weapon.melee,game.time);
    const active=game.state==='playing';
    const acoustic=m01Acoustics(p,-s.yaw,false);const covered=game.obstacles.some(b=>b.y>p.elevation+1.9&&b.y<p.elevation+12&&b.height<1.6&&Math.abs(p.x-b.x)<b.hx&&Math.abs(p.z-b.z)<b.hz);
    const weather=ambiance.weather();
    const audioActive=active&&sound&&ambientEnabled&&!document.hidden;
    ambience?.update(dt,{active:audioActive,position:p,moving,onLift:!!p.onLift,liftSource:audioActive?movingLiftSource(game.lifts,game.time,p):null,grounded:p.grounded,elevation:p.elevation,crouched:p.crouched,yaw:-s.yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor,ground:m01GroundSound}),head:xr?.active?renderer.xr.getCamera(camera).position:null},surface:walkingSurface(game,{ground:m01GroundSound}),shelter:Math.max(acoustic.shelter,covered?.82:0),weather,stationPowered:extension.stationPowered});
    localAcoustics?.update(dt,{active:audioActive,player:p,yaw:-s.yaw,powered:extension.done.includes('groupe')||extension.prologueDone,obstacles:game.obstacles,trace:segmentBox});
    saber?.update({active,equipped:game.weapon.melee,extended:held,sound,speed:game.bladeSpeed,swing:game.bladePhase<.08});
    // Shared combat HUD (same panels as M02, the Arena and the Range); the legacy readouts stay hidden below.
    (combatHud ||= mountCombatHud({characterId,onAction:armorTouch})).update(game);
    combatHud.setObjective({guided:true,guidance:arrowGuidance(game.player,game.guidance?.(),game.player.yaw),label:'MISSION 01',detail:objective().text});combatHud.setContext(contextAction()?.title);
    const hp=document.getElementById('pwHealth'),ammo=document.getElementById('pwAmmo'),name=document.getElementById('pwWeapon');
    if(hp)hp.textContent=String(Math.ceil(p.hp));if(ammo)ammo.textContent=game.weapon.melee?'LAME':game.ammo[game.weaponIndex]+' / '+game.weapon.capacity;
    if(name)name.textContent=game.weapon.name+(game.reloadRemaining>0?' · RECHARGE':'');
  }
  function loadRig(){
    return rigPromise||=(async()=>{
      try{rig=await installPinkWarsSoldier(T,scene,characterId,materials);const previous=gun;gun=rig.createGun();camera.add(gun);gun.userData.setVariant(game.weaponIndex);previous?.removeFromParent();syncSoldier(.016,getState());syncCamera(getState(),0);}
      catch(error){console.error('Vesper / canonical rig',error);notify('ÉQUIPEMENT EN COURS DE CHARGEMENT · TIR DISPONIBLE',2500);}
    })();
  }
  function finishMission(){
    portalAudio.closeAll();
    if(completed)return;completed=true;held=false;doorAudio.reset();ambience?.pause();localAcoustics?.mute();document.exitPointerLock?.();
    const dialog=document.createElement('dialog');dialog.id='end-dialog';dialog.setAttribute('aria-label','Compte rendu de la mission 01');
    dialog.addEventListener('cancel',e=>e.preventDefault());clearExtensionCheckpoint(characterId,checkpointStorage);
    document.body.append(dialog);
    if(bis){
      const title=document.createElement('h2'),back=document.createElement('a');
      title.textContent='Fin du parcours · 1 bis';back.textContent='Retour accueil';back.href='./index.html';dialog.append(title,back);
    }else attachCampaignStory(dialog,{level:1,characterId,game});
    dialog.showModal();
  }
  function openJournal(entry,then){
    if(!entry)return;
    doorAudio.reset();combatHud?.reset();journalOpen=true;held=false;fireInput.reset();game.state='paused';document.exitPointerLock?.();
    showMissionJournal(entry,{sound,onClose(){journalOpen=false;game.state='playing';if(then){extension.say(then);if(then==='copieOk')extension.say('depart');}}});
    if(xr?.active)xr.showJournal(entry,()=>document.getElementById('m01-journal')?.close());
  }
  // Short cues for mission beats. The door motor starts with the animated leaf.
  function extensionCue(kind){
    if(!sound||!audio||audio.state!=='running')return;
    if(kind==='portal')return;
    try{
      const now=audio.currentTime,out=audio.createGain();out.gain.value=.12;out.connect(audio.destination);
      const tone=(type,from,to,length,delay=0,gain=.9)=>{const o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(from,now+delay);o.frequency.exponentialRampToValueAtTime(to,now+delay+length);
        g.gain.setValueAtTime(.0001,now+delay);g.gain.exponentialRampToValueAtTime(gain,now+delay+.02);g.gain.exponentialRampToValueAtTime(.0001,now+delay+length);o.connect(g);g.connect(out);o.start(now+delay);o.stop(now+delay+length+.05);};
      if(kind==='valve'){for(let k=0;k<5;k++)tone('square',220+k*20,200+k*20,.08,k*.16,.35);}
      else if(kind==='engine'){tone('sawtooth',30,62,2.6,0,.8);tone('square',45,90,2.4,.3,.35);}
      else if(kind==='hold'){tone('sine',110,220,1.8,0,.6);tone('sine',55,110,2.2,.1,.6);}
      // Portal effects are handled by the dedicated laser generator.
      else if(kind==='signal-start'){tone('triangle',74,97,.58,0,.24);tone('sine',180,190,.33,.32,.32);}
      else if(kind==='registry-printer'){tone('triangle',152,103,.42,0,.23);tone('triangle',930,748,.12,.31,.16);}
      else if(kind==='read'){tone('triangle',1200,900,.06,0,.25);tone('triangle',900,700,.08,.07,.2);}
      else if(kind==='stage'){tone('triangle',440,660,.25);tone('triangle',660,880,.3,.22);}
    }catch{}
  }
  const holdBar=createMissionCountdown(document);
  function onInteract(){
    if(completed||game.state!=='playing'||getState().free||journalOpen)return false;
    const terminal=game.getInteraction(),offer=game.nearbyWeapon();
    if(!terminal&&!offer)return false;
    const action=terminal?.id||'weapon';
    if(!game.collectWeapon())return false;
    if(terminal&&sound&&audio)playWorldControl(audio,terminal,{player:game.player,yaw:-getState().yaw,blocked:(a,b)=>game.blocked(a,b)});
    if(terminal?.extension)extArt.markDone(action);
    const pendingJournal=extension.takeJournal();
    openJournal(pendingJournal?.entry||missionJournal(action,characterId),pendingJournal?.then);
    if(game.completed)finishMission();
    return true;
  }
  xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon:gun,soldier:rig?.model.root,obstacles,accent:characterId==='lylu'?'#80baff':'#ef91b4',
    createGun:()=>rig?.createGun({sleeve:false})||buildGun({mats:starterMaterials,gloves:starterGloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}}),createHand:()=>createGlove(rig?.kit.gloves||starterGloves,{sleeve:false})}),
    getYaw:()=>-getState().yaw,setYaw:onHeading,isPaused:()=>!!getState().menuPaused||journalOpen||game.state!=='playing',
    onPause:onPauseRequest,onResume:onResumeRequest,onHome:()=>location.assign('./index.html'),onExit:()=>{},skillsInput:args=>skillMenu.xrInput(args),
    onFrame:(ms,frame)=>{const dt=Math.min(.045,Math.max(0,(ms-lastTime*1000)/1000||.016));const c=xr.input(frame,dt);const s=getState();if(c.interact)onInteract();if(!s.menuPaused&&!journalOpen&&!skillMenu.isOpen)update(dt,{...s,free:false,yaw:-xr.yaw,aiming:c.aim,input:c});else xr.update(dt,feel.state,feel.state.flash);xr.renderScope();lastTime=ms/1000;atmosphere.update(lastTime,camera,{day:s.day,shadows:s.shadows!==false,focus:game.player,entities:[...visibleCampaignEnemies(game),game.player],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});const eye=renderer.xr.getCamera().getWorldPosition(new T.Vector3());extArt.update(lastTime,dt,{position:eye,quaternion:camera.quaternion},game.player);extArt.adapt(atmosphere,eye,dt,s.shadows!==false);ambiance.update(lastTime,dt,{position:eye},{atmosphere,renderer,day:s.day});extArt.tint(atmosphere,dt);try{renderer.render(scene,camera);}catch(error){onFailure(error);}}});
  // Validate a real terrain frame while the loading card is still displayed.
  // A published GPU API or a running simulation alone cannot prove rendering.
  syncCamera(getState(),0);atmosphere.update(0,camera,{day:getState().day,shadows:profile.shadows});extArt.update(0,0,camera,game.player);extArt.adapt(atmosphere,camera.position,1,getState().shadows!==false);ambiance.update(0,0,camera,{atmosphere,renderer,day:getState().day});extArt.tint(atmosphere,1);
  renderer.setPixelRatio(renderPixelRatio(vesperCanvas(profile,requestedQuality),devicePixelRatio,innerWidth,innerHeight));
  renderer.setSize(innerWidth,innerHeight,false);
  onProgress(.90,'Préparation du premier rendu');
  try{
    if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
    if(renderer.waitForGPU){
      let timer;
      try{await Promise.race([renderer.waitForGPU(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error('Validation graphique interrompue')),8000);})]);}
      finally{clearTimeout(timer);}
    }
  }catch(error){onFailure(error);throw error;}
  onProgress(.98,'Rendu du secteur validé');
  let qaCaptureActive=false;
  const api={
    get view(){return effectiveView();},get viewReady(){return !!rig&&!xr?.active;},
    setView(next){if(xr?.active)return false;const selected=normalizeView(next);if(selected==='third'&&!rig)return false;view=selected;savePreferredView(view);syncCamera(getState(),0);return true;},
    get xrActive(){return xr.active;},enterVR(){return xr.enter();},exitVR(){return xr.exit();},
    kind:rendererLabel(renderer)+' · M01',managedResolution:true,canonical:true,
    get paused(){return journalOpen||skillMenu.isOpen;},
    get interaction(){return contextAction();},
    get layout(){return LEVEL1_MAP;},
    restart(){const next=new URL(location.href);next.searchParams.delete('resume');location.assign(missionQualityURL(next.href,requestedQuality));},
    get checkpoint(){return checkpoint;},
    get objective(){return objective().text;},
    get playing(){return game.state==='playing'&&!completed;},
    get ambienceEnabled(){return ambientEnabled&&sound;},
    toggleAmbience(){ambientEnabled=!ambientEnabled;if(ambientEnabled)audioReady();return ambientEnabled&&sound;},
    start(){ready=true;skillMenu.setVisible(true);audioReady();void loadRig();},
    toggleSkills(){if(ready&&!journalOpen)skillMenu.setOpen(!skillMenu.isOpen);},
    fire(down){if(down&&!held){audioReady();fireInput.press(game.time);if(game.weapon.semiAuto)game.triggerHeld=false;}held=!!down;},
    reload(){audioReady();game.reload();},
    melee(){if(journalOpen||skillMenu.isOpen||game.state!=='playing')return;audioReady();meleeQueued=true;},
    throwCharge(){if(journalOpen||skillMenu.isOpen||game.state!=='playing')return;audioReady();chargeQueued=true;},
    cycle(delta=1){game.cycleWeapon(delta);},
    select(index){game.selectWeapon(index);},
    interact:onInteract,
    pause(){heroAudio.stop();setScreenMusic('paused');combatHud?.reset();held=false;fireInput.reset();gamepadInput.reset();skillMenu.setOpen(false);doorAudio.reset();ambience?.pause();localAcoustics?.mute();saber?.update({active:false});},
    resume(){held=false;fireInput.reset();gamepadInput.reset();if(game.state==='playing'){audioReady();}},
    gamepad(devices){return gamepadInput.select(devices,{focused:!document.hidden});},
    resize(width,height){
      if(xr.active)return;
      const current=vesperGraphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},requestedQuality,{renderer:rendererBackend(renderer)});
      camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(vesperCanvas(current,requestedQuality),devicePixelRatio,width,height));renderer.setSize(width,height,false);
    },
    update(dt){update(dt,getState());},
    draw(t){
      if(xr.active)return;
      if(pending||qaCaptureActive)return;const s=getState(),frameDt=Math.min(.05,t-lastTime||.016);lastTime=t;gate.mesh.rotation.z=t*.052;
      skillMenu.setVisible(ready&&!completed&&!journalOpen&&game.player.hp>0);
      torch.visible=s.flashlight!==false;
      const shadows=s.shadows!==false;
      atmosphere.update(t,camera,{shadows,day:s.day,focus:game.player,entities:[...visibleCampaignEnemies(game),game.player],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});
      extArt.update(t,frameDt,camera,game.player);extArt.adapt(atmosphere,camera.position,frameDt,shadows);ambiance.update(t,frameDt,camera,{atmosphere,renderer,day:s.day});extArt.tint(atmosphere,frameDt);stationBis?.update(camera);
      try{const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);if(result?.then){pending=true;result.then(()=>pending=false).catch(error=>{pending=false;onFailure(error);});}}
      catch(error){onFailure(error);}
    },
    // QA hooks (?debug=1): move the player, clear machines, advance the mission clock.
    debug:params.has('debug')?{game,surface:()=>walkingSurface(game,{ground:m01GroundSound}),teleport(x,z){Object.assign(game.player,{x,z,elevation:game.surfaceHeight(x,z,game.time),grounded:true,verticalSpeed:0});if(game.state==='playing')game.step(1/60,{});setPlayer?.(game.player);},
      face(heading){onHeading(heading);},
      async captureStation(eye,target,showBis=true){
        if(!renderer.isWebGLRenderer)throw Error('WebGL capture required');
        qaCaptureActive=true;
        const p=camera.position.clone(),q=camera.quaternion.clone(),weaponVisible=gun?.visible;
        try{
          const deadline=performance.now()+12000;
          while(pending&&performance.now()<deadline)await new Promise(r=>setTimeout(r,25));
          if(pending)throw Error('Renderer busy');
          camera.position.set(...eye);camera.lookAt(...target);camera.updateMatrixWorld(true);
          if(gun)gun.visible=false;
          const state=getState();atmosphere.update(lastTime,camera,{shadows:state.shadows!==false,day:state.day});
          extArt.update(lastTime,0,camera,camera.position);extArt.adapt(atmosphere,camera.position,0,state.shadows!==false);
          extArt.tint(atmosphere,0);stationBis?.update(camera);
          if(stationBis&&!showBis){
            stationBis.root.visible=false;scene.getObjectByName('1 bis / éclairage de la station').intensity=0;
          }
          renderer.render(scene,camera);
          return renderer.domElement.toDataURL('image/png');
        }finally{
          camera.position.copy(p);camera.quaternion.copy(q);
          if(gun)gun.visible=weaponVisible;qaCaptureActive=false;
        }
      },
      async captureCar(){
        if(extArt.stats().cc0Car!=='loaded')throw Error('CC0 car not loaded');
        if(!renderer.isWebGLRenderer)throw Error('WebGL capture required');
        qaCaptureActive=true;
        const previousPosition=camera.position.clone(),previousQuaternion=camera.quaternion.clone(),gunVisible=gun?.visible;
        try{
          const deadline=performance.now()+20000;
          while(pending&&performance.now()<deadline)await new Promise(resolve=>setTimeout(resolve,25));
          if(pending)throw Error('Renderer busy');
          // Actual level camera; no proxy or generated illustration.
          camera.position.set(-85.8,2.35,44.7);camera.lookAt(-91,.72,40);
          camera.updateMatrixWorld(true);
          if(gun)gun.visible=false;
          renderer.render(scene,camera);
          return renderer.domElement.toDataURL('image/png');
        }finally{
          camera.position.copy(previousPosition);camera.quaternion.copy(previousQuaternion);
          if(gun)gun.visible=gunVisible;
          qaCaptureActive=false;
        }
      },clear(){game.enemies.length=0;game.toSpawn=0;},skip(seconds){game.time+=seconds;},god(){game.invulnerable=1e9;},
      use(id){const it=EXTENSION_INTERACTIONS.find(i=>i.id===id);if(it){Object.assign(game.player,{x:it.x,z:it.z,elevation:0,grounded:true});if(game.state==='playing')game.step(1/60,{});setPlayer?.(game.player);}const done=onInteract();return done;},
      // Synchronous close for scripted QA (the dialog's close event can lag behind a slow software renderer).
      closeJournal(){const d=document.getElementById('m01-journal');if(d){d.close();d.remove();}if(journalOpen){journalOpen=false;game.state='playing';}}}:null,
    snapshot(){return {view:effectiveView(),playerVisible:rig?.model.root.visible||false,music:screenMusicSnapshot(),revision:'m01-aaa-material-audio-v1',edition:bis?'1bis':'1',stationBis:stationBis?.stats(),localAcoustics:localAcoustics?.stats(),ambience:ambience?.stats,characterId,phase:game.stage,workshopRead:game.investigationRead,reinforcements:game.toSpawn,objective:objective().text,ready,time:game.time,held,pendingShot:fireInput.pending(game.time),state:game.state,cooldown:game.cooldown,health:game.player.hp,weaponIndex:game.weaponIndex,weapon:game.weapon.id,ammo:game.ammo[game.weaponIndex],
      capacity:game.weapon.capacity,ownedWeapons:[...game.ownedWeapons],offers:game.weaponOffers.map(o=>({...o})),campaign:game.campaign,journalOpen,
      enemies:activeCampaignEnemies(game).length,hostileProjectiles:game.bullets.filter(b=>b.hostile).length,shots:game.bullets.filter(b=>!b.hostile).length,
      kills:game.kills,rig:!!rig,gun:!!gun,backend:rendererBackend(renderer),frameBudget:renderer.frameBudget?.stats(),triangles:terrain.triangles,
      art:missionArt.stats(),dressing:dressing.stats,salvage:salvage.stats,shadowing:atmosphere.shadows.stats(),lighting:{exposure:renderer.toneMappingExposure,ambient:atmosphere.ambient.intensity,sun:atmosphere.sun.intensity},ambiance:ambiance.stats(),pbr:missionArt.stats().pbr,effects:effects.stats(),companion:companion.snapshot(),position:{...getState().position},
      skills:skills.snapshot(game),skillsMenuOpen:skillMenu.isOpen,
      extension:{stage:game.stage,active:extension.extension,prologueDone:extension.prologueDone,hold:extension.hold,opened:extension.opened,done:extension.done,reads:extension.reads,groups:extension.groups(),art:extArt.stats()},
      subtitle:subtitles.current,queued:subtitles.queued,
      armor:{shield:game.player.shield,shieldCapacity:game.shieldCapacity,shieldCharging:game.shieldCharging,charges:game.charges,thrown:game.thrownCharges.length,meleeAt:game.meleeAt},
      hostiles:game.enemies.map(e=>({id:e.id,x:e.x,y:e.elevation+e.aimHeight,z:e.z,hp:e.hp,awareness:e.awareness,tactic:e.combatPose,crouch:e.coverCrouch||0})),render:renderer.info.render};}

  };
  return api;
}
