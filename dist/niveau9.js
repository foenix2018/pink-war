import {showMissionInterruption,dismissMissionInterruption} from './mission-outcome.js';
import {campaignVoiceSeconds} from './campaign-voice.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(9);
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {campaignGoldLook,campaignGoldPointer,campaignGoldMove} from './campaign-gold-look.js?v=80';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js?v=1';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {mountCampaignGuards} from './campaign-human-guards-nano.js?v=nano-v2-2';
let ordreHumains=null;
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {missionCountdown} from './mission-countdown.js';
import {compactMissionArt} from './mission-quality.js';
import {showMissionFailure} from './mission-failure.js';
import {creatorMode} from './creator-mode.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {prepareMissionQuality,rememberMissionQuality,usesLightMissionArt,missionQualityURL,compactAutoCanvas} from './mission-quality.js';
import {createAcoustics,mix as acousticMix} from './m09-acoustics.js?v=m09-sols-v1-bassins1';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
let arrivalPresentation=null;
import {loadDoorSamples,playDoorMotion} from './door-audio.js';
import {addHideoutDebrief,clearHideoutDebrief} from './hideout-links.js';
import {nanoSnapshot} from './nano-forge.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {createCampaignHeroPoseGate} from './campaign-hero-pose-gate.js?v=30';
import {frameDelta} from './frame-timing.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {applyFPSCameraMotion,resetFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {rendererBackend,rendererLabel} from './renderer-policy.js';
import {createSupplyPickup} from './power-props.js';
import {createHologramComms} from './hologram-comms.js';
import {levelArrow,arrowGuidance} from './objective-arrow.js';
import {setScreenMusic,screenMusicSnapshot} from './menu-music.js';
import {walkingSurface} from './surface-steps.js';
import {gardenSurface} from './m09-floor-finishes.js';
// CHAPITRE 09 — the Blender Gardens on the shared combat / input / XR engine.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,segmentBox,traceEnemyHit} from './game-logic.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {createWeaponFeel} from './weapon-feel.js';
import {playEnemyEvent,loadRealLaserSample,loadCombatSamples,playLaserShot,playWeaponAction,playLaserImpact,setLaserAudioEnabled} from './laser-sound.js';
import {aimSensitivity,magnifiedFov,flatSightPose} from './optics.js';
import {weaponOptic,buildGun,attachViewmodelLight} from './weapons.js';
import {createCompatibleRenderer,graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createEnemyFactory} from './enemies.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-nano.js?v=nano-v2-1';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {loadPortalSamples,playPortalLaser} from './portal-laser-audio.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {createAmbience} from './ambience.js';
import {createFireBuffer} from './fire-input.js';
import {createCompanionSkills} from './companion-skills.js';
import {createCompanionMenu} from './companion-menu.js';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createMissionXR,immersiveRendererPreferred} from './mission-xr.js';
import {createGlove} from './hands.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createArmorFeedback,meleeKick,MELEE_POSE} from './armor-feedback.js';
import * as L from './m09-layout.js?v=m09-botanique-v1-pweis1-n9verrieres1-bassins1';
import {createM09Art} from './m09-art.js?v=amenagement-pieces-v1-projecteurs-fluides-1-optique-1-hf-v1-blender-objects-3-pweis1-residual-v44-n9verrieres1-bassins1-massifs2-stability3';
import {n09MobileProfile,installN09MobileBudget,n09MobileMetricLines,n09MobileSnapshot} from './m09-mobile-budget.js?v=1';
import {createN09CampaignRecovery,n09CampaignRecoveryURL,retireN09Actor,resetN09RestoredGPU,verifyN09RestoredGPU} from './m09-campaign-recovery.js?v=3';
import {createReunionFilm} from './m09-reunion-film.js';
import {createM09Mission,isM09Campaign} from './m09-mission.js?v=rondes-3-fluidite-1-pweis1-bassins1-checkpoint-1';
import {makeGardenNavigationRaster} from './m09-terrain-navigation.js';
import {createArrivalModelWarmup,createArrivalShaderWarmup,primeCampaignEnemyTemplates} from './campaign-encounter-performance.js';
import {linesFor,lineSeconds,logFor,LOGS,ENDING} from './m09-story.js?v=nox-radio-1';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const characterId=params.get('character')==='lylu'?'lylu':'ghju';
const campaignRun=isM09Campaign(location.search);
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
const shade=$('shade'),startButton=$('start'),status=$('status'),quality=$('quality'),hud=$('hud');
const activeQuality=prepareMissionQuality(quality,params);
let compactByDefault=false;
const low=()=>usesLightMissionArt(activeQuality)||compactByDefault;
let sunShadows=null;
let creatorRecovery=null,creatorRecoveryNotice=null,creatorInspection=null;
let campaignRecovery=null,campaignRecoveryUI=null,frameRequest=null,verifyRestoredFrames=0;
const safeN09=()=>params.get('safe')==='1'||!!campaignRecovery?.snapshot().safe||!!creatorRecovery?.snapshot().safe;
let canvas=$('game'),renderer,scene,camera,game,weapon,art,clock=0,running=false,started=false,last=0,framePending=false,recovering=false,bootStep='modules';
let yaw=0,pitch=0,noticeUntil=0,hitUntil=0,paused=false,view=readPreferredView(),aimBlend=0,mouseAim=false,playerRig=null,touchControls=null;
let jumpQueued=false,crouchQueued=false,firePressQueued=false,heldFire=false,weaponReady=false,audioCtx=null;
let combatEffects=null,companion=null,ambience=null,companionSkills=null,skillMenu=null,enemyFactory=null,armorFx=null,combatHud=null;
let meleeQueued=false,chargeQueued=false,touchSprinting=false,xr=null,fallbackGun=null,fallbackHand=null;
let enemyDestructionFX=null,reunionFilm=null,reunionCastLoaded=false;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
const inReunion=()=>['film','sphere'].includes(mission?.reunion?.phase);
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});
let reading=null,lamp=null,lampMode='auto',lampOn=false,cityBed=null,subtitlePlane=null;
const heroPoseGate=createCampaignHeroPoseGate();
const weaponFeel=createWeaponFeel(),pinkControls=createPinkWarsInput(),fireInput=createFireBuffer();
let enableAudio=true;try{enableAudio=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
const heroAudio=createHeroCapabilityAudio(()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null);
const keys=new Set(),enemyMeshes=new Map(),shotMeshes=new Map(),pickupMeshes=new Map();
let traversal=null,collisions=[],mission=null,missionTime=0,shotsFired=0,hits=0;
const completed=()=>!!mission?.completed;
const heroName=characterId==='lylu'?'LYLU':'GHJU';

const pauseMenu=createPauseMenu({title:'09 — LES JARDINS SUSPENDUS',canOpen:()=>started&&!completed()&&!reading&&!recovering,
 view:{getView:()=>xr?.active?'fps':view,onSelect:next=>changeView(next),canChange:next=>!xr?.active&&(next==='fps'||!!playerRig)},
 onCheckpoint:retryMissionCheckpoint,onPause:()=>pauseMission(),onResume:()=>unpauseMission(),onVR:()=>xr?.enter(),onHome:async()=>{await xr?.exit();location.assign('./index.html');}});
pauseMenu.setVisible(false);

// ---------- Sound ----------
function audioReady(){
 if(!enableAudio)return;
 if(audioCtx){void audioCtx.resume?.().catch?.(()=>{});return;}
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  audioCtx=window.__PINKWAR_BOOT_AUDIO||new Context();void comms.preloadAudio();audioCtx.resume?.().catch?.(()=>{});
  setLaserAudioEnabled(audioCtx,true);void loadRealLaserSample(audioCtx);void loadCombatSamples(audioCtx);void loadPortalSamples(audioCtx);void loadDoorSamples(audioCtx);ambience=createAmbience(audioCtx,{chapter:'m09',localVentilation:true});
  cityBed=createAcoustics(audioCtx);
 }catch(error){console.warn('M09 audio',error);}
}
document.addEventListener('pointerdown',audioReady,{once:true,capture:true,passive:true});
document.addEventListener('keydown',audioReady,{once:true,capture:true});
// Night city bed: rain on the asphalt (filtered noise), the hum of the neon, distant freight and, now and then, a siren.
// Short synthesised cues for the mission beats.
let lastPortalSource=null;
function cue(kind){
 if(kind==='portal')return;
 if(!audioCtx||audioCtx.state!=='running')return;
 try{
  const now=audioCtx.currentTime,out=audioCtx.createGain();out.gain.value=.12;out.connect(audioCtx.destination);
  const tone=(type,from,to,length,delay=0,gain=.9)=>{const o=audioCtx.createOscillator(),g=audioCtx.createGain();o.type=type;o.frequency.setValueAtTime(from,now+delay);o.frequency.exponentialRampToValueAtTime(to,now+delay+length);
   g.gain.setValueAtTime(.0001,now+delay);g.gain.exponentialRampToValueAtTime(gain,now+delay+.02);g.gain.exponentialRampToValueAtTime(.0001,now+delay+length);o.connect(g);g.connect(out);o.start(now+delay);o.stop(now+delay+length+.05);};
  if(kind==='portal'){} // The laser portal cue was already handled above.
  else if(kind==='console'){tone('sine',660,990,.12);tone('sine',990,1320,.14,.13);}
  else if(kind==='stage'){tone('triangle',440,660,.25);tone('triangle',660,880,.3,.22);}
  else if(kind==='door'){playDoorMotion(audioCtx,'open',{id:'m09-access',style:'gate',axis:'x',centre:-105,fixed:115},{listener:game.player,yaw});}
  else if(kind==='valve'){for(let k=0;k<5;k++)tone('square',220+k*20,200+k*20,.08,k*.16,.35);}
  else if(kind==='read'){tone('triangle',1200,900,.06,0,.25);tone('triangle',900,700,.08,.07,.2);}
  else if(kind==='hold'){tone('sine',110,220,1.8,0,.6);tone('sine',55,110,2.2,.1,.6);}
  else if(kind==='emerge'){tone('sine',180,60,.8,0,.7);tone('sawtooth',300,90,.6,.15,.3);}
  else if(kind==='blackout'){tone('sawtooth',120,30,1.6,0,.8);tone('square',60,40,.4,.05,.5);}
  else if(kind==='alarm'){for(let k=0;k<6;k++)tone('square',k%2?660:520,k%2?660:520,.32,k*.36,.35);}
 }catch{}
}

// ---------- Text: notices, objective, subtitles ----------
function notice(message,seconds=3.6){$('notice').textContent=message;$('notice').style.display='block';noticeUntil=clock+seconds;}
function showStage(index,s){
 const total=L.STAGES.length-1;
 $('objective').textContent=Math.min(index+1,total)+'/'+total+' · '+s.label;$('hint').textContent=s.hint;
 document.body.classList.add('pw-objective-open');clearTimeout(window.__pwLigneObjective);
 window.__pwLigneObjective=setTimeout(()=>document.body.classList.remove('pw-objective-open'),6500);
 if(index>0)cue('stage');
}
const subtitles=[];let subtitle=null;
const comms=createHologramComms({getAudioContext:()=>audioCtx,soundEnabled:()=>enableAudio&&running&&!paused});
function say(id){for(const line of linesFor(id,characterId))subtitles.push(line);}
function updateSubtitles(dt){
 if(subtitle&&!reading){subtitle.left-=dt;if(subtitle.left<=0)subtitle=null;}
 if(!subtitle&&subtitles.length){const line=subtitles.shift();subtitle={...line,left:campaignVoiceSeconds(line,lineSeconds(line.text))};drawSubtitle(subtitle);}
 const box=$('subtitle');box.style.display='none';
 comms.update(dt,{xr:!!xr?.active,hidden:!!reading});
 if(subtitlePlane)subtitlePlane.visible=!!(subtitle&&xr?.active&&!reading);
}
function drawSubtitle(line){
 comms.push(line);
 const box=$('subtitle');box.innerHTML='';const who=document.createElement('b');who.textContent=line.speaker?.name||line.who.toUpperCase();who.style.color=line.speaker?.color||'#fff';
 box.append(who,document.createTextNode(' '+line.text));
 if(!subtitlePlane)return;
 const c=subtitlePlane.userData.canvas.getContext('2d');c.clearRect(0,0,1024,200);c.fillStyle='rgba(6,10,18,.82)';c.beginPath();c.roundRect(0,0,1024,200,26);c.fill();
 c.font='800 30px '+DOTO_CANVAS;c.fillStyle=line.speaker?.color||'#fff';c.fillText(line.speaker?.name||'',34,50);
 c.font='500 30px '+DOTO_CANVAS;c.fillStyle='#eef1f6';let y=98,row='';
 for(const word of line.text.split(/\s+/)){if(c.measureText(row+word).width>950){c.fillText(row,34,y);y+=38;row='';}row+=word+' ';}c.fillText(row,34,y);
 subtitlePlane.material.map.needsUpdate=true;
}

// ---------- Documents ----------
function openDocument(id){
 const log=logFor(id,characterId);if(!log)return;
 reading=id;heldFire=false;mouseAim=false;fireInput.reset();keys.clear();touchControls?.reset();document.exitPointerLock?.();
 if(xr?.active){xr.showJournal({stamp:log.stamp,title:log.title,lines:log.lines,footer:log.footer},()=>closeDocument());return;}
 $('doc-stamp').textContent=log.stamp;$('doc-title').textContent=log.title;const body=$('doc-body');body.innerHTML='';
 for(const paragraph of log.lines){const p=document.createElement('p');p.textContent=paragraph;body.append(p);}
 const foot=document.createElement('p');foot.className='foot';foot.textContent=log.footer;body.append(foot);
 $('doc').hidden=false;
}
function closeDocument(){
 if(!reading)return;reading=null;$('doc').hidden=true;
 if(!touchControls?.root&&!xr?.active&&running)canvas.requestPointerLock?.().catch?.(()=>{});
}

// ---------- World ----------
function createWorld(baseCollisions){
 const inspection=creatorMode(params)==='control';
 if(!inspection){arrivalPresentation?.dispose();arrivalPresentation=createCampaignArrivalPresentation(T,scene,{renderer,low:low()||navigator.maxTouchPoints>1,getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio&&running&&!paused});}
 art=createM09Art(T,scene,{webgpu:!!renderer.backend?.isWebGPUBackend,onPortalClose:source=>{if(enableAudio)playPortalLaser(audioCtx,'close',{source,listener:game?.player||{},yaw});},quality:low()?'low':'normal',characterId,reunion:true,inspection,accent:characterId==='lylu'?0x6fb8ff:0xff6fb4});
 art.build(baseCollisions);
 if(inspection)return; // No player/film/subtitles/arrival assets in inspection.
 reunionFilm=createReunionFilm(T,scene,{low:low(),createBrute:()=>enemyFactory?.create(false,true,'brute')});
 // Head lamp of the AEGIS helmet: on automatically in the dark, L to force it.
 lamp=new T.SpotLight(0xf4f1e6,0,30,.46,.6,1.15);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);camera.add(lamp);camera.add(lamp.target);
 const sc=document.createElement('canvas');sc.width=1024;sc.height=200;const tex=new T.CanvasTexture(sc);tex.colorSpace=T.SRGBColorSpace;
 subtitlePlane=new T.Mesh(new T.PlaneGeometry(.62,.121),new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
 subtitlePlane.userData.canvas=sc;subtitlePlane.position.set(0,-.16,-1.05);subtitlePlane.renderOrder=101;subtitlePlane.visible=false;subtitlePlane.frustumCulled=false;camera.add(subtitlePlane);
}
function enemyMaterials(){
 const m=(c,r=.6,me=.4)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me}),g=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 return {monster:m(0x3d4955,.62,.48),monsterFace:m(0x0b1119,.5,.4),cyan:g(0xff3a4c),rose:g(0xff4fa1),violet:g(0xff6a3d),pale:g(0xffc2c8)};
}
function setupPlayer(baseCollisions){
 collisions=baseCollisions;
 game=new ArenaGame(collisions,Math.random,traversal,characterId);game.playerCeiling=createSceneCeilingProbe(T,scene);game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:9});game.campaignArrivalPolicy=true;game.enableArmorShield();game.enableProjectedShields();
 mission=createM09Mission({game,characterId,baseCollisions,campaign:campaignRun,hooks:{
  setObstacles:list=>{collisions=list;},openPortal:(x,y,z,o)=>{lastPortalSource={x,y,z};},setDoor:(id,open)=>art.setDoor(id,open),setLine:on=>art.setLine(on),setIrrigation:on=>art.setIrrigation(on),adapt:spot=>art.adapt(spot),
  cue,notice:text=>notice(text,4),say,stage:showStage,finish:finishMission,clear:clearVisuals,canReunite:()=>reunionCastLoaded,reunion:onReunion}});
 const lylu=characterId==='lylu',mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const heroGlow=glow(lylu?0x4da8ff:0xff4fa1);
 const pm={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),
  armor:mat(lylu?0x356fa6:0xb64472,.38,.72),armorLight:mat(lylu?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),rose:heroGlow,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
 const gloves={astraHero:characterId,fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:heroGlow,accent:pm.cyan,metal:pm.iron};
 fallbackGun=()=>buildGun({mats:pm,gloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}});
 fallbackHand=()=>createGlove(gloves,{sleeve:false});
 try{weapon=buildGun({mats:pm,gloves,makeFlash:()=>{const o=new T.Mesh(new T.SphereGeometry(.07,8,6),heroGlow);o.visible=false;return o;}});weapon.userData.setVariant(game.weaponIndex);}
 catch(error){console.warn('M09 / arme simplifiée',error);weapon=new T.Group();Object.assign(weapon.userData,{index:0,setVariant(index){this.index=index;},setCombatState(){}});}
 camera.add(weapon);weapon.position.set(.19,-.24,-.56);
 attachViewmodelLight(camera,{rim:characterId==='lylu'?0x5fb0ff:0xff6fb8});
 combatEffects=createCampaignCombatEffects(T,scene,characterId);
 companion=createCampaignPlayerCompanion(T,scene,characterId);
 companionSkills=createCompanionSkills({characterId,mission:9,mode:'campaign'});
 skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),onUse:id=>companionSkills.use(id,{game,...aimRay()}),
  onChange(open){heldFire=false;keys.clear();fireInput.reset();touchControls?.reset();if(open)document.exitPointerLock?.();}});
 armorFx=createArmorFeedback({T,scene,camera,renderer,checkpointStyle:"terminal",getGame:()=>game,getModel:()=>playerRig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!reading&&!skillMenu?.isOpen,low:low(),accent:lylu?0x80baff:0xef91b4,listener:()=>game.player,
  audio:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
 try{enemyFactory=createEnemyFactory(enemyMaterials());}catch(error){console.warn('M09 / ennemis simplifiés',error);}
 arrivalWarmup=createArrivalModelWarmup(buildEnemyActor,retireN09Actor,{limit:navigator.maxTouchPoints>1?4:8,prepare:createArrivalShaderWarmup(renderer,scene,camera)});
 // The Brutes being assembled on the heavy chain are the real Brute model, inert.
 try{art.dressLine?.(enemyFactory,{count:low()?3:7});}catch(error){console.warn('M09 / chaîne simplifiée',error);}
}
function lookFrom(cp){yaw=cp.yaw||0;pitch=-.04;}

// ---------- Mission presentation (rules in m09-mission.js) ----------
function startMission({fresh=false}={}){playerCover.show(false);
 subtitles.length=0;subtitle=null;comms.clear();for(const it of L.INTERACTIONS)art.markDone(it.id,false);
 mission.start({resume:!fresh&&params.get('resume')!=='0',deferSave:true});art.partner?.sync(game,mission.partnerStage);syncDevices();lookFrom(game.checkpointPosition);missionTime=0;shotsFired=0;hits=0;lastDevices='';clearHideoutDebrief($('panel-text').parentElement);$('home').hidden=true;
}
function clearVisuals(){
 subtitles.length=0;subtitle=null;comms.clear();if(subtitlePlane)subtitlePlane.visible=false;
 reunionFilm?.restore();document.body.classList.remove('m09-reunion-active');
 arrivalPresentation?.reset();arrivalWarmup?.reset();
 for(const o of enemyMeshes.values())retireN09Actor(o);enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();
 for(const o of shotMeshes.values())scene.remove(o);shotMeshes.clear();
 for(const o of pickupMeshes.values()){o.userData.dispose?.();scene.remove(o);}pickupMeshes.clear();
 combatEffects?.reset();companion?.reset?.();
}
function interact(){
 if(!running)return;if(reading){closeDocument();return;}

 const it=mission.interact();if(!it)return;audioReady();if(enableAudio&&audioCtx)playWorldControl(audioCtx,it,{layout:L,player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});syncDevices();
 // Documents, and the two proofs and the relay log, open as readable pages.
 if(it.log)openDocument(it.log);
}
function onReunion(phase){
 const scripted=phase==='film'||phase==='sphere';
 if(scripted){
  subtitles.length=0;subtitle=null;comms.clear();heldFire=firePressQueued=mouseAim=jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;
  keys.clear();fireInput.reset();touchControls?.reset();pinkControls.reset();skillMenu?.setOpen(false);combatHud?.reset();
  if(weapon)weapon.visible=false;
  companion?.update(0,{active:false});combatEffects?.reset();
  if(phase==='sphere'){enemyDestructionFX?.reset();robotShutdownAudio.stop();}
  for(const shot of shotMeshes.values())shot.visible=false;
 }else if(phase==='impact'){
  if(enableAudio)playReunionImpact(audioCtx);
  return;
 }else{
  reunionFilm?.restore();art.partner?.setCompanionVisible(true);
  for(const shot of shotMeshes.values())shot.visible=true;
  if(phase==='combat'){lookFrom(game.checkpointPosition);art.partner?.sync(game,mission.partnerStage);notice('BRUTE · NEUTRALISER LA MACHINE',3.6);}
  if(phase==='end')snapCamera();
 }
 document.body.classList.toggle('m09-reunion-active',scripted);
}
function playReunionImpact(ctx){
 if(!ctx||ctx.state!=='running')return;
 // Original filtered glass transient. One buffer and a short falling cluster,
 // panned toward the east bay; no stock sample or network playback.
 try{
  const dur=.81,len=Math.ceil(ctx.sampleRate*dur),buffer=ctx.createBuffer(1,len,ctx.sampleRate),a=buffer.getChannelData(0);
  let seed=127,old=0;const clicks=[.012,.077,.118,.185,.273,.36,.53];
  for(let i=0;i<len;i++){
   const t=i/ctx.sampleRate;seed=Math.imul(seed,1664525)+1013904223>>>0;
   const n=seed/2147483648-1;let env=.34*Math.exp(-t*19);
   for(const c of clicks)if(t>c)env+=.12*Math.exp(-(t-c)*95)*(1-c);
   a[i]=(n-old*.84)*env*.45+Math.sin(2*Math.PI*62*t)*.41*Math.exp(-t*17);old=n;
  }
  const src=ctx.createBufferSource(), gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
  src.buffer=buffer;gain.gain.value=.40;src.connect(gain);if(pan){pan.pan.value=.48;gain.connect(pan);pan.connect(ctx.destination);}else gain.connect(ctx.destination);
  src.onended=()=>{src.disconnect();gain.disconnect();pan?.disconnect();};src.start();
 }catch{}
}
function renderReunion(dt){
 const state=mission?.reunion, west=art.partner, my=playerRig;
 const active=inReunion();
 if(active){
  reunionFilm.attach(characterId,my?.model,my?.kit);
  reunionFilm.attach(characterId==='ghju'?'lylu':'ghju',west?.performer,west?.performerKit);
 }
 const direction=reunionFilm.update(state,dt,camera,{reduced:reducedMotion.matches,xr:!!xr?.active});
 west?.setCompanionVisible(!active);
 art.conservatory.update({broken:mission.reunionBroken,age:direction?.age??null});
 if(direction?.changed){
  comms.clear();subtitle=null;
  if(direction.line){const l=direction.line;const names={'CAR-14':'cara','GAB-1':'gaby'};
   subtitle={who:names[l.who]||l.who.toLowerCase(),text:l.text,left:Math.max(.5,l.until-l.at),speaker:{name:l.who,color:['LYLU','CAR-14'].includes(l.who)?'#8bcaff':'#ff9cc9'}};
   drawSubtitle(subtitle);}
 }
}
function syncDevices(){
 const done=new Set(mission.done),reads=new Set(mission.reads);
 for(const it of L.INTERACTIONS)art.markDone(it.id,it.log?reads.has(it.log):done.has(it.id));
}
function finishMission(){playerCover.show(false);
 running=false;ambience?.pause?.();cityBed?.mute();document.exitPointerLock?.();
 if(campaignRun)try{const current=Number(localStorage.getItem('pink-wars-last-cleared'))||0;localStorage.setItem('pink-wars-last-cleared',String(Math.max(current,9)));}catch{}
 const minutes=Math.floor(missionTime/60),seconds=String(Math.floor(missionTime%60)).padStart(2,'0');
 $('panel-title').innerHTML='Les Jardins <em>suspendus</em>';
 $('panel-text').textContent=ENDING.text[characterId];
 const docs=Object.keys(LOGS).filter(id=>mission.reads.includes(id)).length;
 $('panel-small').textContent=`Temps ${minutes}:${seconds} · Machines neutralisées ${game.kills} · Précision ${shotsFired?Math.round(hits/shotsFired*100):0} % · Documents ${docs}/${Object.keys(LOGS).length} · ${ENDING.next}`;
 startButton.textContent='REJOUER LE NIVEAU 9 →';startButton.disabled=false;status.textContent='';shade.style.display='grid';shade.classList.add('ended');document.body.classList.add('pw-shaded');
 $('home').hidden=true;const debrief=addHideoutDebrief($('panel-text').parentElement,{level:9,characterId,game:campaignRun?game:null,record:campaignRun});
 if(!campaignRun&&debrief){const q=new URLSearchParams({screen:'chapters',character:characterId,quality:activeQuality});if(params.get('renderer')==='webgl')q.set('renderer','webgl');debrief.href='./index.html?'+q;debrief.textContent='Retour aux chapitres';}
}
function missionLost(){playerCover.show(false);
 if(!running)return;running=false;document.exitPointerLock?.();closeDocument();
 if(xr?.active)void xr.exit().catch(()=>{});
 shade.style.display='none';shade.classList.add('lost');startButton.disabled=false;
 showMissionFailure({onResume:()=>startButton.click(),mission:9,characterId});
}

// ---------- Camera, weapon and rig ----------
function snapCamera(){
 if(view!=='third'||xr?.active){playerCover.show(false);resetShoulderBoom(camera);}
 if(inReunion())return;
 if(xr?.active){xr.syncPose();return;}
 const p=game.player,eye=characterId==='lylu'?1.71:1.61,optic=weaponOptic(game.weapon),normal=view==='fps'?72:64;
 camera.fov=normal+(optic?(magnifiedFov(normal,optic.magnification)-normal)*aimBlend:0);
 camera.rotation.set(pitch+weaponFeel.state.pitch*.18,yaw+weaponFeel.state.yaw*.07,0,'YXZ');
 const stance=visualStance(camera,p,game.time,{obstacles:game.obstacles,standing:eye});
 if(view==='fps')camera.position.set(p.x,p.elevation+eye-.55*stance,p.z);
 else{
  const start={x:p.x,y:p.elevation+eye-.2-.45*stance,z:p.z},dist=4.2;
  const end={x:p.x+Math.sin(yaw)*dist*Math.cos(pitch)+Math.cos(yaw)*.65,y:start.y-Math.sin(pitch)*dist,z:p.z+Math.cos(yaw)*dist*Math.cos(pitch)-Math.sin(yaw)*.65};
  playerCover.cameraEnd(end);
  const area=L.AREAS.find(a=>a.id===L.areaAt(p.x,p.z)),ceiling=area?.roof?area.roof-.3:Infinity;
  start.y=Math.min(ceiling,Math.max(p.elevation+.35,start.y));end.y=Math.min(ceiling,Math.max(p.elevation+.35,end.y));
  const nearest=smoothShoulderBoom(camera,shoulderClearance(start,end,collisions),game.time,start);
  camera.position.set(start.x+(end.x-start.x)*nearest,start.y+(end.y-start.y)*nearest,start.z+(end.z-start.z)*nearest);
 }
 if(view==='fps')applyFPSCameraMotion(camera,game,{tracked:!!xr?.active});camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 weapon.visible=view==='fps';if(playerRig?.model)playerRig.model.root.visible=view==='third';
}
function changeView(next=view==='fps'?'third':'fps'){
 if(xr?.active||inReunion())return false;
 const selected=normalizeView(next);
 if(!playerRig&&selected==='third'){notice('PERSONNAGE SHADOW UNIT EN COURS DE CHARGEMENT');return false;}
 const prior=view;if(view!==selected){resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);}view=selected;savePreferredView(view);snapCamera();
 // A revealed body must show the committed stance before the pause menu resumes.
 if(prior!==view&&view==='third'&&!running)updateSoldier(1/60,false,false,false,false,true);
 return true;
}
function toggleLamp(){lampMode=lampMode==='auto'?(lampOn?'off':'on'):lampMode==='on'?'off':'on';notice(lampMode==='on'?'LAMPE FRONTALE ALLUMÉE':'LAMPE FRONTALE ÉTEINTE',1.6);}
function updateLamp(dt){
 const want=lampMode==='on'||(lampMode==='auto'&&!!L.AREAS.find(a=>a.id===L.areaAt(game.player.x,game.player.z))?.roof);
 if(want!==lampOn&&lampMode==='auto'&&want)notice('LAMPE FRONTALE · L POUR L’ÉTEINDRE',2.2);
 lampOn=want;lamp.intensity+=((lampOn?55:0)-lamp.intensity)*Math.min(1,dt*8);
 // In the headset, the lamp follows the head.
 const eye=xr?.active?renderer.xr.getCamera():null;
 if(eye&&lamp.parent!==scene){scene.add(lamp);scene.add(lamp.target);}
 if(!eye&&lamp.parent!==camera){camera.add(lamp);camera.add(lamp.target);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);}
 if(eye){const f=new T.Vector3();eye.getWorldPosition(lamp.position);eye.getWorldDirection(f);lamp.target.position.copy(lamp.position).addScaledVector(f,6);lamp.target.updateMatrixWorld();}
}
async function loadAuthenticSoldier(){
 if(weaponReady)return;weaponReady=true;
 try{
  const model=await installPinkWarsSoldier(T,scene,characterId,enemyMaterials());
  playerRig=model;heroPoseGate.reset();model.model.root.visible=view==='third';model.model.setWeapon(game.weaponIndex);
  const canonicalGun=model.createGun();canonicalGun.userData.setVariant(game.weaponIndex);
  weapon.removeFromParent();weapon=canonicalGun;camera.add(weapon);weapon.position.set(.19,-.24,-.56);snapCamera();
  await Promise.allSettled([model.model.shadowUnit.gear.ready,model.model.shadowUnit.suit.ready]);
 }catch(error){console.warn('M09 / personnage Shadow Unit optionnel',error);}
 finally{reunionCastLoaded=true;}
}
function updateSoldier(dt,moving,sprint,firing,aiming3P=false,suppressed=false){
 const model=playerRig?.model;if(!model)return;
 try{
  model.root.position.set(game.player.x,game.player.elevation,game.player.z);playerCover.place(model.root);model.root.rotation.y=playerCover.yaw(yaw);
  if(model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
  if(game.hideoutArmorLevel&&model.equipmentLevel!==game.hideoutArmorLevel)model.setLevel(game.hideoutArmorLevel);
  model.gun.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,reloading:game.reloadRemaining>0,
   reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0,charge:game.charge});
  const travel=campaignHeroMotion(game,{dt,sprintHint:sprint,ground:view==='third'&&!xr?.active,suppressed});
  // Keep the presentation clock, equipment, position and gameplay current in
  // FPS, but do not evaluate the concealed third-person rig each frame.
  const pose=heroPoseGate.sample({view,tracked:!!xr?.active,visible:model.root.visible});
  if(!pose.evaluate)return;
  // Paused preview uses the same exact floor probes but does not advance physics.
  const previewGround=suppressed&&view==='third'&&!xr?.active?{ground:(x,z,y)=>game.footGroundHeight(x,z,y)}:{};
  model.animate(game.time,travel.moving,weaponFeel.state.pitch,0,Number(firing),dt,{...heroFlightFlags(game.player),...travel,...previewGround,presentationSnap:travel.presentationSnap||pose.snap||suppressed,firing:!!firing,aim:aimBlend>.2,...tpsAimFrame(T,{camera,enabled:view==='third'&&!xr?.active,aiming:aiming3P||firing,game,enemies:activeCampaignEnemies(game)})});
 }catch(error){console.warn('M09 / animation',error);scene.remove(model.root);playerRig=null;}
}
function aimRay(){
 if(xr?.active)return xr.aim();
 const forward=new T.Vector3();camera.getWorldDirection(forward);
 const far=camera.position.clone().addScaledVector(forward,220);let near=1;
 for(const box of collisions){const hit=shotIntersection(camera.position,far,box);if(hit!==null&&hit<near)near=hit;}
 for(const e of activeCampaignEnemies(game)){const hit=traceEnemyHit(camera.position,far,e);if(hit&&hit.t<near)near=hit.t;}
 const target=near===1?far:camera.position.clone().lerp(far,near);
 const gun=view==='third'?playerRig?.model?.gun:weapon,muzzle=gun?.userData?.flashFor?.(game.nextDualHand)||gun?.userData?.flash,origin=new T.Vector3();
 if(view==='third'&&readTpsMuzzle(T,playerRig?.model,game.nextDualHand,origin)){}
 else if(muzzle){try{muzzle.updateWorldMatrix(true,false);muzzle.getWorldPosition(origin);}catch{origin.copy(camera.position).addScaledVector(forward,.23);}}
 else origin.copy(camera.position).addScaledVector(forward,.23);
 const aim=target.clone().sub(origin);return {origin,direction:aim.dot(forward)>.02?aim.normalize():forward};
}

// ---------- Rendering of the simulation ----------
const projectileCore=new T.SphereGeometry(.07,6,4);
const shotMaterial={hostile:new T.MeshBasicMaterial({color:0xff4659,toneMapped:false}),friendly:new T.MeshBasicMaterial({color:characterId==='lylu'?0x8fd0ff:0xff8ac4,toneMapped:false})};

let arrivalWarmup=null;
function buildEnemyActor(e){
 let model;
   try{model=enemyFactory?.create(e.elite,e.ranged,e.form);}catch(err){console.warn('M09 / modèle ennemi',err);}
   if(!model){model=new T.Group();const body=new T.Mesh(new T.CapsuleGeometry(.39,1.05,5,8),shotMaterial.hostile);body.position.y=1.04;model.add(body);model.userData.n09FallbackGeometry=body.geometry;}
   if(e.boss)model.scale.setScalar(e.n08?1.35:1.25);
   model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 return model;
}
function updateActors(dt){
 const live=new Set();
 for(const e of visibleCampaignEnemies(game)){
  live.add(e.id);let model=enemyMeshes.get(e.id);
  if(!model){model=arrivalWarmup.take(e);enemyMeshes.set(e.id,model);scene.add(model);}
  model.position.set(e.x,e.elevation,e.z);model.rotation.y=e.yaw||0;model.userData.animate?.(clock,e.phase,true,e,game.time);enemyDestructionFX?.mark(e,model,dt);
 }
 for(const [id,o] of enemyMeshes)if(!live.has(id)){
    const dead=game.events?.some(event=>event.type==='kill'&&event.id===id);
    if(dead&&enemyDestructionFX)enemyDestructionFX.kill(o,{id,form:o.userData.form,x:o.position.x,z:o.position.z,groundY:robotFallGround(game,o.position.x,o.position.y,o.position.z)});
    else retireN09Actor(o);
    enemyMeshes.delete(id);
  }
  enemyDestructionFX?.update(dt);arrivalWarmup.tick(game.enemies);
 const active=new Set();
 for(const b of game.bullets){
  active.add(b.id);let mesh=shotMeshes.get(b.id);
  if(!mesh){mesh=new T.Mesh(projectileCore,b.hostile?shotMaterial.hostile:shotMaterial.friendly);shotMeshes.set(b.id,mesh);scene.add(mesh);}
  mesh.position.set(b.x,b.y,b.z);
 }
 for(const [id,o] of shotMeshes)if(!active.has(id)){scene.remove(o);shotMeshes.delete(id);}
 const items=new Set();
 for(const p of game.pickups){
  const id=p.id??(p.x+':'+p.z);items.add(id);let mesh=pickupMeshes.get(id);
  if(!mesh){mesh=createSupplyPickup(T,{kind:p.kind,accent:characterId==='lylu'?0x6fb8ff:0xff6fb4,webgpu:!!renderer.backend?.isWebGPUBackend,low:low()}).root;pickupMeshes.set(id,mesh);scene.add(mesh);}
  mesh.position.set(p.x,p.y??0,p.z);mesh.userData.update(clock,Number(p.id)||0);
 }
 for(const [id,o] of pickupMeshes)if(!items.has(id)){o.userData.dispose?.();scene.remove(o);pickupMeshes.delete(id);}
}

// ---------- Simulation tick ----------
const suitLock=createSuit6TargetLock(T,{traceEnemyHit}),suitLockRay=new T.Vector3();
window.addEventListener('blur',()=>suitLock.clear());
function gameTick(dt){
 const xc=xr?.active?xr.controls:null;
 const controls=xc?{moveX:xc.x,moveZ:xc.z,lookX:0,lookY:0,jump:xc.jump,jumpPressed:xc.jumpPressed,interact:xc.interact,aim:xc.aim,fire:xc.fire,sprint:xc.sprint,melee:xc.melee,charge:xc.charge}
  :pinkControls.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
 if(inReunion()){if(controls.pause){pauseMission();return;}mission.update(dt);missionTime+=dt;if(!inReunion()){snapCamera();updateActors(0);updateHUD();}return;}
 // Reading a document pauses the world; any action button closes it.
 if(reading){playerCover.show(false);if(controls.interact||controls.pause||controls.fire||controls.jump)closeDocument();updateHUD();return;}
 if(controls.companion)skillMenu?.setOpen(!skillMenu.isOpen);
 if(skillMenu?.isOpen){playerCover.show(false);return;}
 if(combatHud?.isOpen){playerCover.show(false);heldFire=false;firePressQueued=false;keys.clear();fireInput.reset();touchControls?.reset();combatHud.update(game);return;}
 const touch=touchControls?.state||{x:0,z:0,lookX:0,lookY:0,fire:false,aim:false};
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 const goldLook=campaignGoldLook(yaw,pitch,{controls,touch,orbit:touchControls?.step(dt)||0,dt,sensitivity});
 yaw=goldLook.yaw;pitch=goldLook.pitch;
 yaw=meleeCameraYaw(game,yaw,dt);
 const goldMove=campaignGoldMove(controls,touch),x=goldMove.x,z=goldMove.z;
 const aiming=!!weaponOptic(game.weapon)&&game.reloadRemaining<=0&&(mouseAim||touch.aim||controls.aim);
 aimBlend+=(Number(aiming)-aimBlend)*(1-Math.exp(-dt*14));document.body.classList.toggle('aiming',aiming);
 const sprint=!aiming&&(controls.sprint||touchSprinting||touch.sprint);
 if(controls.pause){pauseMission();return;}
 if(controls.next)game.cycleWeapon();
 if(controls.reload)game.reload();
 if(controls.interact)interact();
 if(reading||inReunion())return;
 const crouchToggle=controls.crouchToggle||crouchQueued;crouchQueued=false;
 const jumpPressed=jumpQueued||controls.jumpPressed;
 const jump=controls.jump||touch.jump||jumpQueued;jumpQueued=false;
 game.nextWave=Infinity;game.toSpawn=0;
 const coverMove=playerCover.step(game.player,game.obstacles,{dt,x,z,yaw,allow:view==='third'&&!!playerRig&&!xr?.active&&game.grapple?.phase==='idle',jump,aim:mouseAim||touch.aim||controls.aim||heldFire||touch.fire||controls.fire});
 if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
 game.step(dt,{coverMove,x,z,yaw,moveYaw:xc?.moveYaw??yaw,xrRunBlend:xc?.runBlend,xrSprintGrip:xc?.sprintGrip,xrAim:xc?.aim,gamepadMoving:controls.gamepadMoving,gamepadRunBlend:controls.gamepadRunBlend,touchMoving:!xc&&!!(touch.x||touch.z),sprint:!coverMove&&sprint,jump,jumpPressed,crouchToggle});
 art.partner?.step(game,mission.partnerStage,dt,subtitle?.who);
 heroAudio.update(game,enableAudio);
 missionTime+=dt;weaponFeel.update(dt);snapCamera();
 if(meleeQueued||controls.melee){const view=new T.Vector3();camera.getWorldDirection(view);game.melee({x:view.x,z:view.z});}
 if(chargeQueued||controls.charge){const eye=xr?.active?renderer.xr.getCamera():camera,from=new T.Vector3(),dir=new T.Vector3();eye.getWorldPosition(from);eye.getWorldDirection(dir);
  if(view!=='fps'&&!xr?.active)from.set(game.player.x,game.player.elevation+1.5,game.player.z);
  game.throwCharge({x:from.x+dir.x*.45,y:from.y-.18,z:from.z+dir.z*.45},dir);}
 meleeQueued=chargeQueued=false;
 if(firePressQueued)fireInput.press(game.time);
 const firing=fireInput.requested(heldFire||touch.fire||controls.fire,game.weapon,game.time);
 updateSoldier(dt,coverMove?coverMove.moving:(Math.hypot(x,z)>.1),!coverMove&&(sprint),firing,!!(mouseAim||touch.aim||controls.aim));
 if(game.weapon.semiAuto&&firePressQueued)game.triggerHeld=false;firePressQueued=false;
 let lockAim=null;
 if((mouseAim||touch.aim||controls.aim)&&!xr?.active&&game.suitStats?.level>=6&&game.reloadRemaining<=0){
  // The target lock reads the ray without changing the camera or current muzzle.
  lockAim=view==='third'?aimRay():null;
  if(!lockAim)camera.getWorldDirection(suitLockRay);
  suitLock.update({game,camera,origin:lockAim?.origin??camera.position,direction:lockAim?.direction??suitLockRay,viewport:canvas,enemies:activeCampaignEnemies(game)});
 }else suitLock.clear();
 const ammoBefore=game.ammo[game.weaponIndex];
 if(xr?.active&&game.weapon.dual){for(const hand of ['right','left']){const a=xr.aim(hand);game.triggerHand(hand,hand==='right'?xc.fire:xc.leftFire,dt,a.origin,a.direction);}}
 else if(firing||game.charge>0){const aim=lockAim??aimRay();suitLock.fire(game,firing,dt,aim.origin,aim.direction);}
 else{game.triggerHeld=false;game.semiPending=false;}
 if(game.ammo[game.weaponIndex]<ammoBefore)fireInput.consume();
 updateActors(dt);
 for(const e of game.drainEvents()){
  if(enableAudio&&audioCtx&&!document.hidden)playEnemyEvent(audioCtx,e,{game,yaw,head:xr?.active?renderer.xr.getCamera(camera).position:null});
  combatEffects?.event(e);armorFx.handle(e);
  if(e.type==='shot'){shotsFired++;xr?.haptic('shot',e.weapon,e.hand);weaponFeel.fire(e.weapon||game.weapon.id,e.power||1,aimBlend>.5);if(enableAudio&&audioCtx)try{playLaserShot(audioCtx,e,e.power||1,game.weapon.id);}catch{}}
  if(e.type==='partner-shot'&&enableAudio&&audioCtx&&Math.hypot(e.origin.x-game.player.x,e.origin.z-game.player.z)<19)try{playLaserShot(audioCtx,e.weapon,.39);}catch{}
  if(e.type==='hit'&&e.playerSource!==false){hits++;hitUntil=clock+.12;}
  if(e.type==='damage')$('damage').style.boxShadow='inset 0 0 105px #c52c5e77';
  if(e.type==='weapon')weaponFeel.reset();
  if(e.type==='reload'&&!e.nanites&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-out');}catch{}
  if(e.type==='reloaded'&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-ready');}catch{}
  if(e.type==='impact'&&!e.splash&&!e.launcher&&audioCtx)try{playLaserImpact(audioCtx,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});}catch{}
  if(e.type==='over')missionLost();
 }
 if(running)mission.update(dt);
 combatEffects?.update(game,dt,camera);armorFx.update(game,dt);
 companion?.update(dt,{game,camera,active:false,escort:running&&!inReunion(),reloadGun:running?(view==='third'?playerRig?.model.gun:weapon):null});companionSkills?.update(dt,{game});companionSkills?.flushEffects(armorFx);skillMenu?.refresh();
 ambience?.update(dt,{acousticGame:game,active:running&&enableAudio&&!document.hidden,position:game.player,moving:Math.hypot(x,z)>.1,grounded:game.player.grounded,elevation:game.player.elevation,yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor}),head:xr?.active?renderer.xr.getCamera(camera).position:null},surface:()=>walkingSurface(game,{ground:gardenSurface}),shelter:acousticMix(game.player).shelter});
 if(game.player.hp>0)$('damage').style.boxShadow='inset 0 0 '+(100-game.player.hp)*1.2+'px #c52c5e44';
 const ads=flatSightPose(weaponOptic(game.weapon),aimBlend),held=game.weapon.dual?{yaw:0,kick:0,pitch:0}:weaponFeel.state;
 weapon.position.set(ads.x+held.yaw*.15,ads.y-held.kick*.18,ads.z+held.kick);
 weapon.rotation.set(held.pitch,held.yaw+ads.yaw,-held.yaw*.35+ads.roll);
 const strike=meleeKick(game);if(strike){MELEE_POSE.apply(weapon,game);}
 weapon.userData.setSight?.(aimBlend>.55,camera);
 weapon.userData.setCombatState?.({weaponSpec:game.weapon,nanoReload:game.nanoReloading,ammo:game.ammo[game.weaponIndex],capacity:game.weapon.capacity,time:game.time,dualState:game.dual,charge:game.charge,reloading:game.reloadRemaining>0,
  reloadProgress:game.weapon.reload?1-game.reloadRemaining/game.weapon.reload:0,heat:weaponFeel.state.heat,kick:weaponFeel.state.kick,impulse:weaponFeel.state.impulse});
 weapon.userData.setFlash?.(running,game.time);playerRig?.model.gun.userData.setFlash?.(running,game.time);
 weapon.userData.animateHands?.(Number(firing),firing?.34:.18,game.reloadRemaining>0?.8:0,dt);
 if(weapon.userData.index!==game.weaponIndex)weapon.userData.setVariant(game.weaponIndex);
 updateHUD();
}
const armorTouch=(kind,value)=>{if(inReunion())return;if(kind==='sprint'){touchSprinting=!!value;return;}if(!running||paused)return;audioReady();if(kind==='melee')meleeQueued=true;else if(kind==='charge')chargeQueued=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();else if(kind==='interact')interact();else if(kind==='crouch')crouchQueued=true;};
let lastDevices='';
const HOLD_LABEL={control:'ATTAQUE DE DONNÉES',extraction:'LIAISON AEGIS'};
function updateHUD(){
 (combatHud ||= mountCombatHud({aimView:()=>({camera,view,active:running&&!paused&&!reading&&!xr?.active}),characterId,onAction:armorTouch})).update(game);
 const it=reading?null:mission.nearInteraction(),stageInfo=L.STAGES[mission.stage];combatHud.setContext(it?.label);
 const area=L.AREAS.find(a=>a.id===L.areaAt(game.player.x,game.player.z));
 combatHud.setObjective({guided:true,guidance:levelArrow(L.INTERACTIONS,{done:mission.done,available:id=>id===mission.stageId},game.player,yaw),label:'CHAPITRE 09 · '+(area?.label||'Les Jardins suspendus'),detail:stageInfo?.label||''});
 $('prompt').style.display=it?'block':'none';if(it)$('prompt').textContent='F / R1 · '+it.label;
 if(clock>noticeUntil)$('notice').style.display='none';
 $('crosshair').style.filter=clock<hitUntil?'drop-shadow(0 0 7px #ffffff) brightness(3)':'';
 const hold=mission.hold,timer=$('timer');
 missionCountdown(timer,hold?{key:hold.name,title:HOLD_LABEL[hold.name],remaining:hold.remaining}:null,{now:game.time,complete:key=>mission.done.includes(key)});
 // The N-08: health, and how much it has learnt the player's position.
 const g=mission.n08,bar=$('van');
 bar.hidden=!g||completed();
 if(g){$('van-label').textContent=g.name+' · '+Math.ceil(100*Math.max(0,g.hp)/g.maxHp)+' %'+(g.shield<1?' · ADAPTÉE À TA POSITION · CHANGE DE PLACE':'');$('van-bar').style.width=(100*Math.max(0,g.hp)/g.maxHp).toFixed(1)+'%';bar.classList.toggle('danger',true);}
 const available=L.INTERACTIONS.filter(i=>mission.available(i.id)).map(i=>i.id),key=available.join(',')+'|'+mission.done.length+'|'+mission.reads.length+'|'+mission.stage;
 if(key!==lastDevices){lastDevices=key;art.setAvailable(available);syncDevices();}
}

// ---------- Loop, pause, boot ----------
function drawN09Frame(){
 const draw=()=>renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
 // Mobile real shadow maps can see geometry outside the camera, so preserve
 // every caster when the user has selected that mode, even between refreshes.
 const shadowMayRender=localShadowMapsAllowed({},renderer.frameBudget?.stats?.().liveQuality||activeQuality);
 return art?.renderMain?art.renderMain(renderer,camera,draw,{shadowMayRender}):draw();
}
function completeN09Frame(){
 // A few one-shot GL checks after the recovery frame catch deferred shader
 // or texture uploads. Ordinary play has zero readback and zero getError cost.
 if(verifyRestoredFrames>0){verifyRestoredFrames--;verifyN09RestoredGPU(renderer);}
 campaignRecovery?.presented();
}
function scheduleN09Frame(){if(frameRequest===null&&!recovering&&!xr?.active)frameRequest=requestAnimationFrame(animation);}
function cancelN09Frame(){if(frameRequest!==null){cancelAnimationFrame(frameRequest);frameRequest=null;}}
function animation(t,frame){
 if(!frame)frameRequest=null;
 if(recovering)return;
 if(!running||paused||reading||xr?.active||skillMenu?.isOpen||combatHud?.isOpen||inReunion())suitLock.clear();
 if(started)setScreenMusic(running&&!paused&&!reading&&!skillMenu?.isOpen&&game?.state==='playing'?'gameplay':'paused',9,undefined,{game,dialogue:!!subtitle});
 if(xr?.active&&!frame)return;
 if(!xr?.active)scheduleN09Frame();
 const dt=frameDelta(last?(t-last)/1000:1/60,!!xr?.active);last=t;
 if(!renderer||!scene)return;
 if(xr?.active)xr.input(frame,dt);
 skillMenu?.setVisible(started&&running&&!reading&&!inReunion());clock+=dt;
 if(running)try{gameTick(dt);}catch(error){
  console.error('M09 / simulation',error);onRenderFailure(error);
 }
 if(started&&mission)renderReunion(running?dt:0);
 if(started){updateSubtitles(running||completed()?dt:0);updateLamp(dt);
  const area=L.areaAt(game.player.x,game.player.z);
  cityBed?.update(dt,{active:running&&enableAudio,player:game.player,yaw,done:mission?.done||[],obstacles:collisions,trace:segmentBox});}
 arrivalPresentation?.sync(game,clock,(running||paused)&&!completed());
 const eye=xr?.active?renderer.xr.getCamera():camera;
 try{art.update(clock,dt,eye,game?.player);}catch(error){console.warn('M09 / décor animé désactivé',error);art.update=()=>{};}
 if(xr?.active){xr.update(dt,weaponFeel.state,weaponFeel.state.kick>.025?.075:0);xr.renderScope();}
 if(!framePending&&!recovering){
  sunShadows?.update(clock,game.player,{entities:[...visibleCampaignEnemies(game),game.player],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});
  try{updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused&&!recovering&&!reading&&!xr?.active,walls:game?.obstacles||[],floor:game?.player?.elevation});const result=drawN09Frame();
   if(result&&typeof result.then==='function'){framePending=true;result.then(()=>{framePending=false;completeN09Frame();}).catch(err=>{framePending=false;onRenderFailure(err);});}else completeN09Frame();}
  catch(err){onRenderFailure(err);}
 }
}
function suspendN09(){
 if(campaignRecoveryUI)return;
 campaignRecoveryUI={running,paused,docHidden:$('doc').hidden,hudHidden:hud.hidden,
  touchHidden:touchControls?.root?.hidden,actionsHidden:pauseMenu.actions.hidden,pauseOpen:pauseMenu.isOpen,
  shadeDisplay:shade.style.display,shaded:document.body.classList.contains('pw-shaded'),
  status:status.textContent,buttonText:startButton.textContent,buttonDisabled:startButton.disabled,
  resultTitle:$('panel-title').innerHTML,resultText:$('panel-text').textContent,resultSmall:$('panel-small').textContent};
 recovering=true;running=false;cancelN09Frame();last=0;framePending=false;
 keys.clear();heldFire=mouseAim=jumpQueued=crouchQueued=meleeQueued=chargeQueued=firePressQueued=false;touchSprinting=false;
 fireInput.reset();pinkControls.reset();touchControls?.reset();skillMenu?.setOpen(false);skillMenu?.setVisible(false);combatHud?.reset();suitLock.clear();
 playerCover.show(false);heroAudio.stop();robotShutdownAudio.stop();ambience?.pause?.();cityBed?.mute();document.exitPointerLock?.();
 if(started)setScreenMusic('paused',9,undefined,{game});
 pauseMenu.hide(false);pauseMenu.setVisible(false);hud.hidden=true;if(touchControls?.root)touchControls.root.hidden=true;$('doc').hidden=true;
 document.body.classList.add('pw-shaded','m09-render-paused');shade.style.display='grid';
 $('panel-title').textContent='Rendu interrompu';$('panel-text').textContent='La mission est conservée pendant la récupération graphique.';$('panel-small').textContent='';
 startButton.disabled=true;startButton.textContent='ATTENTE DU RENDU…';
 showMissionInterruption({mission:9,characterId,checkpoint:started,waiting:true,reloadLabel:'Récupération du GPU…',description:'L’affichage a été interrompu. Tentative de récupération en cours.'});
}
function resumeN09(){
 const ui=campaignRecoveryUI;if(!ui)return;
 dismissMissionInterruption();campaignRecoveryUI=null;recovering=false;running=ui.running;paused=ui.paused;last=0;framePending=false;verifyRestoredFrames=6;
 $('doc').hidden=ui.docHidden;hud.hidden=ui.hudHidden;if(touchControls?.root)touchControls.root.hidden=ui.touchHidden;
 pauseMenu.setVisible(!ui.actionsHidden);
 document.body.classList.remove('m09-render-paused');document.body.classList.toggle('pw-shaded',ui.shaded);
 shade.style.display=ui.shadeDisplay;status.textContent=ui.status;startButton.textContent=ui.buttonText;startButton.disabled=ui.buttonDisabled;
 $('panel-title').innerHTML=ui.resultTitle;$('panel-text').textContent=ui.resultText;$('panel-small').textContent=ui.resultSmall;
 renderer.frameBudget?.resetTiming?.();if(ui.pauseOpen)pauseMenu.show();scheduleN09Frame();
}
function terminalN09(error){
 suspendN09();console.error('M09 / rendu',error);
 const url=new URL(n09CampaignRecoveryURL(location.href,{checkpoint:started}));
 $('panel-text').textContent=started?'Le dernier checkpoint reste disponible.':'Le niveau n’a pas fini de se charger.';
 status.textContent='Rendu interrompu : '+(error?.message||String(error));
 startButton.textContent=started?'REPRENDRE AU CHECKPOINT →':'RECHARGER →';startButton.disabled=false;
 // A single, deliberate recovery action; never declare death or auto-reload.
 startButton.dataset.n09RecoveryURL=url.href;
 showMissionInterruption({error,mission:9,characterId,checkpoint:started,refresh:true,onReload:()=>location.replace(url.href)});
}
function onRenderFailure(error){
 if(creatorRecovery){creatorRecovery.fail(error);return;}
 if(campaignRecovery){campaignRecovery.fail(error);return;}
 terminalN09(error);
}
function baseN09Profile(qualityId,force){
 return graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},qualityId,force);
}
function resize(){
 if(!renderer||!camera||creatorRecovery&&!creatorRecovery.canResize()||campaignRecovery&&!campaignRecovery.canResize())return;
 const width=innerWidth,height=innerHeight;camera.aspect=width/height;camera.updateProjectionMatrix();
 const live=renderer.frameBudget?.stats?.().liveQuality;
 const profile=baseN09Profile(live||activeQuality,params.get('renderer')==='webgl');
 const selected=n09MobileProfile(compactAutoCanvas(profile,live||activeQuality),{width,height,safe:safeN09()});
 const ratio=renderPixelRatio(selected,devicePixelRatio,width,height);
 renderer.setPixelRatio(creatorRecovery?.pixelRatio(ratio)??ratio);renderer.setSize(width,height,false);
}
function prepareN09Recovery(){
 resetN09RestoredGPU(renderer,scene);
 const live=renderer.frameBudget?.stats?.().liveQuality;
 const p=n09MobileProfile(baseN09Profile(live||activeQuality,true),{width:innerWidth,height:innerHeight,safe:true});
 if(live)renderer.frameBudget?.setLiveProfile({...p,orthographicBudget:true,liveQuality:live});
 else renderer.frameBudget?.configure(p);
 renderer.frameBudget?.resetTiming?.();resize();
 // Rebuild the actual local shadow map on the restored context, at the same
 // player pose and clock. No simulation, checkpoint or enemy step here.
 if(game?.player)sunShadows?.update(clock,game.player,{force:true,entities:[...visibleCampaignEnemies(game),game.player],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});
}
function pauseMission(){playerCover.show(false);heroAudio.stop();
 combatHud?.reset();touchSprinting=false;
 if(!running||paused)return;paused=true;running=false;ambience?.pause?.();cityBed?.mute();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();
 touchControls?.reset();pinkControls.reset();keys.clear();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);document.exitPointerLock?.();pauseMenu.show();
}
function unpauseMission(){
 if(!paused)return;keys.clear();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);touchControls?.reset();pinkControls.reset();paused=false;running=true;shade.style.display='none';pauseMenu.hide(false);
 audioReady();
 if(!touchControls?.root&&!xr?.active)canvas.requestPointerLock?.().catch?.(()=>{});
}
async function boot(){
 bootStep='rendu';status.textContent='Préparation du moteur…';startButton.disabled=true;
 try{
  const creatorModule=creatorMode(params)==='control'?await import('./m09-creator-recovery.js?v=n09-context2'):null;
  if(creatorModule)window.__pwDiag?.metrics(()=>{const s=creatorRecovery?.snapshot();return ['N09 contrôle : '+(s?.phase||'initialisation')+' · images réellement achevées : '+(s?.frames||0)+' · images de reprise : '+(s?.restoredFrames||0)];},{noRepeatedReadback:true,recoveryState:()=>creatorRecovery?.snapshot()??{phase:'initialisation',frames:0}});
  const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu};
  const profile=n09MobileProfile(graphicsProfile(environment,activeQuality,params.get('renderer')==='webgl'||activeQuality==='low'||await immersiveRendererPreferred()),{width:innerWidth,height:innerHeight,safe:safeN09()});
  compactByDefault=compactMissionArt(profile,activeQuality);
  const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:{...profile,antialias:profile.antialias&&!low()}});
  canvas=prepared.canvas;renderer=prepared.renderer;
  installN09MobileBudget(renderer,{isSafe:safeN09});
  renderer.onDeviceLost=info=>onRenderFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  if(creatorModule){
   creatorRecoveryNotice=creatorModule.mountN09RecoveryNotice();
   creatorRecovery=creatorModule.createN09ContextRecovery({canvas,renderer,resize,notify:creatorRecoveryNotice.update,safe:params.get('safe')==='1'});
  }else{
   campaignRecovery=createN09CampaignRecovery({canvas,renderer,safe:safeN09(),suspend:suspendN09,prepare:prepareN09Recovery,
    draw:async()=>{
     const before=renderer.info?.render?.frame;
     await drawN09Frame();
     const after=renderer.info?.render;
     if(renderer.isWebGLRenderer&&Number.isFinite(before)&&(!(after?.frame>before)||!(after?.calls>0)))
      throw new Error('Aucune image WebGL valide après restauration.');
     verifyN09RestoredGPU(renderer);
    },resume:resumeN09,terminal:terminalN09,
    notify:message=>{status.textContent=message;}});
   window.__pwDiag?.metrics(()=>{const s=campaignRecovery?.snapshot(),a=art?.stats();return [...n09MobileMetricLines(renderer),
    'N09 · contexte '+(s?.phase||'initialisation')+' · images achevées '+(s?.frames||0)+' · reprises '+(s?.restoredFrames||0),
    'N09 · sources de texture '+(a?.textureSources?.decoded??'n.d.')+' · vues '+(a?.textureSources?.views??'n.d.')+' · secteurs '+(a?.geometrySectors??'n.d.')];},
    {noReadback:!!profile.phone,noRepeatedReadback:true,recoveryState:()=>campaignRecovery?.snapshot()??{phase:'initialisation',frames:0}});
  }
  if(recovering)return;
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=false;
  bootStep='décor';status.textContent='Chargement des Jardins suspendus de Blender…';
  traversal=L.createTraversal();
  traversal.navigation.rasterizeSolid=makeGardenNavigationRaster(traversal.navigation.surface);
  scene=new T.Scene();camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.06,3600);scene.add(camera);if(creatorMode(params)!=='control')enemyDestructionFX=createEnemyDestructionFX(T,scene,{camera,low:low()||profile.phone||profile.headset,maxDeaths:7,disposeActor:retireN09Actor,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)});
  const baseCollisions=L.buildCollisions();
  createWorld(baseCollisions);
  await art.ready;
  if(recovering)return;
  if(creatorModule){
   resize();
   creatorInspection=creatorModule.startN09CreatorInspection({T,scene,camera,renderer,characterId,layout:L,art,recovery:creatorRecovery});
   return;
  }
  const nativeMaps=!profile.phone&&!profile.headset&&!low();
  sunShadows=createWorldShadows(T,{scene,renderer,light:art.sun,profile:{...profile,localOnly:!nativeMaps,shadowMoveThreshold:2,artQuality:quality.value==='high'?'high':'low',mapsAllowed:()=>nativeMaps||localShadowMapsAllowed(profile,activeQuality)},direction:art.sun.position.clone()});
  bootStep='jouabilité';status.textContent='Armes, commandes et machines…';
  setupPlayer(baseCollisions);
  ordreHumains=mountCampaignGuards(T,scene,game,{level:9,characterId,stage:()=>mission?.stageId??L.STAGES[mission?.stage]?.id,stages:L.STAGES,low:low(),notice,canAct:()=>running&&!paused&&!reading&&!skillMenu?.isOpen});
  await ordreHumains?.ready;
  if(recovering)return;
 resize();
  xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon,soldier:playerRig?.model.root,obstacles:collisions,accent:characterId==='lylu'?'#80baff':'#ef91b4',
   createGun:()=>playerRig?.createGun({sleeve:false})||fallbackGun(),createHand:()=>playerRig?createGlove(playerRig.kit.gloves,{sleeve:false}):fallbackHand()}),
   getYaw:()=>yaw,setYaw:value=>{yaw=value;},onFrame:animation,isPaused:()=>paused||game.state!=='playing',onPause:pauseMission,
   onResume:()=>{unpauseMission();pauseMenu.hide(false);},onHome:()=>location.assign('./index.html'),onExit:()=>{snapCamera();resize();scheduleN09Frame();},skillsInput:args=>skillMenu?.xrInput(args)});
  $('renderer').textContent=rendererLabel(renderer);
  bootStep='premier rendu';status.textContent='Premier rendu…';
  await arrivalPresentation.prepare(renderer,camera);
  if(recovering)return;
  startMission();snapCamera();art.update(0,0,camera,game.player);sunShadows?.update(0,game.player,{force:true});
  await drawN09Frame();
  campaignRecovery?.presented();if(recovering)return;
  const templatePrep=await primeCampaignEnemyTemplates(enemyFactory,game,L,{chapter:9,compact:!!(profile.phone||profile.tablet||profile.headset||navigator.maxTouchPoints>1),headset:!!profile.headset});
  if(params.has('debug'))window.__pwEnemyTemplatePrep=templatePrep;
  if(recovering||campaignRecovery&&!campaignRecovery.activate())return;
  bootStep='prêt';hud.hidden=false;started=true;scheduleN09Frame();
  touchControls=createPinkWarsTouch(canvas,{onAimView:a=>a==='enter'?view==='third'&&!!changeView('fps'):view==='fps'&&!!changeView('third'),onFire:down=>{if(inReunion())return;if(down)audioReady();heldFire=down;if(down)firePressQueued=true;},onJump:()=>{if(!inReunion())jumpQueued=true;},onInteract:()=>interact(),
   onNext:()=>{if(!inReunion())game.cycleWeapon();},onReload:()=>{if(!inReunion())game.reload();},onCrouch:()=>{if(!inReunion())crouchQueued=true;},onView:()=>changeView(),onPause:()=>pauseMission(),onAim:down=>{if(inReunion())return;if(down)audioReady();mouseAim=down;}});
  begin();pauseMenu.setVisible(true);void loadAuthenticSoldier();
 }catch(error){
  console.error('[M09] démarrage impossible ('+bootStep+')',error);
  if(creatorRecovery){creatorRecovery.fail(error);return;}
  if(campaignRecovery){campaignRecovery.fail(error);return;}
  status.textContent='Impossible de lancer ('+bootStep+') : '+(error?.message||error);startButton.textContent='RÉESSAYER →';startButton.disabled=false;
  showMissionInterruption({error,mission:9,characterId,checkpoint:false});
 }
}
function begin(){
 mission.activateCheckpoint();if(params.get('resume')!=='1'){params.set('resume','1');try{const url=new URL(location.href);url.searchParams.set('resume','1');history.replaceState(history.state,'',url.href);}catch{}}
 running=true;paused=false;shade.style.display='none';shade.classList.remove('ended','lost');document.body.classList.remove('pw-shaded');startButton.disabled=false;
 fireInput.reset();heldFire=mouseAim=jumpQueued=crouchQueued=firePressQueued=meleeQueued=chargeQueued=false;aimBlend=0;keys.clear();pinkControls.reset();touchControls?.reset();weaponFeel.reset();
 audioReady();
 if(!touchControls?.root)canvas.requestPointerLock?.().catch?.(()=>{});
}
function retryMissionCheckpoint(){playerCover.show(false);shade.classList.remove('lost');subtitles.length=0;subtitle=null;comms.clear();mission.restoreCheckpoint();art.partner?.sync(game,mission.partnerStage);syncDevices();lookFrom(game.checkpointPosition);lastDevices='';begin();}
startButton.addEventListener('click',()=>{
 if(recovering){if(startButton.dataset.n09RecoveryURL)location.replace(startButton.dataset.n09RecoveryURL);return;}
 audioReady();
 if(!started){startButton.disabled=true;boot();return;}
 if(shade.classList.contains('lost')){retryMissionCheckpoint();return;}
 if(completed()){startMission({fresh:true});}
 begin();
});
$('doc-close').addEventListener('click',()=>closeDocument());
quality.addEventListener('change',()=>{if(!started)return;const next=rememberMissionQuality(quality.value);if(next)location.assign(missionQualityURL(location.href,next));});
window.addEventListener('resize',resize);
window.addEventListener('keydown',e=>{
 if(recovering||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;
 if(reading&&['Escape','KeyF','Space','Enter'].includes(e.code)){e.preventDefault();closeDocument();return;}
 if(e.code==='Escape'){e.preventDefault();if(paused)unpauseMission();else pauseMission();return;}
 if(!running||inReunion())return;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
 keys.add(e.code);if(e.repeat)return;
 if(e.code==='KeyJ'||e.code==='Space')jumpQueued=true;
 if(e.code==='KeyF')interact();
 if(e.code==='KeyE')game.cycleWeapon();
 if(e.code==='KeyR')game.reload();
 if(e.code==='KeyX')meleeQueued=true;
 if(e.code==='KeyB')chargeQueued=true;
 if(e.code==='KeyC')crouchQueued=true;
 if(e.code==='KeyL')toggleLamp();
 if(e.code==='Space')firePressQueued=true;
 if(/^Digit[1-8]$/.test(e.code))game.selectWeapon(Number(e.code.slice(-1))-1);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
const releaseAll=()=>{keys.clear();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();pinkControls.reset();touchControls?.reset();};
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseAll();});
window.addEventListener('contextmenu',e=>{if(e.target===canvas)e.preventDefault();});
window.addEventListener('mousemove',e=>{
 if(!running||reading||inReunion()||document.pointerLockElement!==canvas)return;
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 const goldPointer=campaignGoldPointer(yaw,pitch,e.movementX,e.movementY,sensitivity);yaw=goldPointer.yaw;pitch=goldPointer.pitch;
});
let dragPointer=null,dragX=0,dragY=0;
window.addEventListener('pointerdown',e=>{
 if(!running||inReunion()||e.target!==canvas)return;
 if(reading){closeDocument();return;}
 if(e.button===1&&e.pointerType==='mouse'){meleeQueued=true;e.preventDefault();return;}
 if(e.button!==0||e.pointerType!=='mouse')return;
 heldFire=true;firePressQueued=true;dragPointer=e.pointerId;dragX=e.clientX;dragY=e.clientY;
 if(document.pointerLockElement!==canvas)canvas.requestPointerLock?.().catch?.(()=>{});
});
window.addEventListener('pointermove',e=>{
 if(!running||inReunion()||e.pointerId!==dragPointer||document.pointerLockElement===canvas)return;
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 const goldPointer=campaignGoldPointer(yaw,pitch,e.clientX-dragX,e.clientY-dragY,sensitivity);yaw=goldPointer.yaw;pitch=goldPointer.pitch;dragX=e.clientX;dragY=e.clientY;
});
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{if(e.button===0||e.pointerId===dragPointer){heldFire=false;dragPointer=null;}if(e.button===2)mouseAim=false;});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)heldFire=false;});

window.__PINK_M09=Object.freeze({
 snapshot:()=>({humans:ordreHumains?.stats(),nano:nanoSnapshot(game),level:L.LEVEL_ID,revision:'m09-jardins-rose',aaaRevision:'m09-retrouvailles-v2',reunion:mission?.reunion,cinematic:reunionFilm?.stats(),reunionCastLoaded,acoustics:cityBed?.stats(),running,paused,completed:completed(),stage:mission?.stage,stageId:mission?.stageId,objective:L.STAGES[mission?.stage??0]?.label,characterId,time:game?.time,missionTime,
  area:game&&L.areaAt(game.player.x,game.player.z),health:game?.player.hp,shield:game?.player.shield,charges:game?.charges,
  position:game&&{x:+game.player.x.toFixed(2),z:+game.player.z.toFixed(2),elevation:+game.player.elevation.toFixed(2)},
  weapon:game?.weapon.id,ammo:game?.ammo[game.weaponIndex],enemies:game?.enemies.length,kills:game?.kills,opened:mission?.opened,done:mission?.done,reads:mission?.reads,
  hold:mission?.hold,pending:mission?.pending,groups:mission?.groups(),n08:mission?.n08,reading,vr:!!xr?.active,lamp:lampOn,subtitle:subtitle&&{who:subtitle.who,text:subtitle.text},queued:subtitles.length,
  backend:renderer?rendererBackend(renderer):null,rig:!!playerRig,art:art?.stats(),shadows:sunShadows?.stats(),render:renderer?.info?.render,heroPose:heroPoseGate.stats(),creatorRecovery:creatorRecovery?.snapshot(),campaignRecovery:campaignRecovery?.snapshot(),mobileBudget:n09MobileSnapshot(renderer)}),
 // QA hooks (?debug=1): move the player, look, clear an encounter, fast-forward the mission clock, use an interaction.
 debug:params.has('debug')?{cover:()=>playerCover.snapshot(),advanceReunion:seconds=>{if(!running||!inReunion())return;mission.update(seconds);renderReunion(0);},teleport:(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});snapCamera();if(game.state==='playing'){game.step(1/60,{});mission.update(1/60);}},
  look:(y,p)=>{yaw=y;pitch=p;snapCamera();},clear:(keepBoss=false)=>{game.enemies=game.enemies.filter(e=>keepBoss&&e.n08);mission.update(1/60);},
  interact:()=>{interact();return reading;},close:()=>closeDocument(),skip:seconds=>{game.time+=seconds;mission.update(1/60);},god:()=>{game.invulnerable=1e9;},
  use:id=>{const it=L.INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y||0,grounded:true,verticalSpeed:0});interact();return {reading,stage:mission.stageId};},
  weapon:i=>{game.ownedWeapons?.add(i);game.selectWeapon(i);return game.weaponIndex;},aimRay:()=>{const r=aimRay(),f=new T.Vector3();camera.getWorldDirection(f);return {origin:r.origin.toArray(),direction:r.direction.toArray(),eye:camera.position.toArray(),forward:f.toArray()};},surface:()=>walkingSurface(game,{ground:gardenSurface}),game:()=>game,portal:(x,z)=>art.openPortal(x,0,z,{charge:30}),view:()=>changeView(),lamp:()=>toggleLamp(),vr:()=>xr.enter()}:null
});
// The session pause button and subtitles remain usable during the shot.
const reunionUI=document.createElement('style');reunionUI.textContent='.m09-reunion-active .pw-hud,.m09-reunion-active #m02-touch-controls,.m09-reunion-active #crosshair,.m09-reunion-active #prompt,.m09-reunion-active #objective,.m09-reunion-active #hint,.m09-reunion-active #notice{visibility:hidden!important}';
document.head.append(reunionUI);
const recoveryCSS=document.createElement('style');recoveryCSS.textContent='.m09-render-paused #m02-touch-controls,.m09-render-paused .fracture-session-actions,.m09-render-paused .pw-hud,.m09-render-paused #hud{display:none!important}.m09-render-paused #shade.pwb-wallpaper .pwb-content{visibility:visible!important;pointer-events:auto!important}.m09-render-paused #shade .pwb-gauge{display:none!important}';document.head.append(recoveryCSS);
if(params.get('manual')!=='1'){startButton.disabled=true;void boot();}

window.addEventListener('pagehide',e=>{if(!e.persisted){cancelN09Frame();campaignRecovery?.dispose();creatorRecovery?.dispose();creatorRecoveryNotice?.dispose();creatorInspection?.dispose();arrivalPresentation?.dispose();reunionFilm?.dispose();cityBed?.dispose();ambience?.dispose();}});
