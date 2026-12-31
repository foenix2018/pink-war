import {campaignVoiceSeconds} from './campaign-voice.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(3);
import {missionReturnURL} from './refuge-mission-cycle.js';
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {campaignGoldLook,campaignGoldPointer,campaignGoldMove} from './campaign-gold-look.js?v=80';
import {m03Wait} from './m03-startup-limits.js?v=1';
import {createLocalBlackout,wantsLocalLamp,blackoutConceals} from './campaign-local-blackout.js?v=infiltration-1';
import {FLOOR_ALERTS} from './campaign-floor-alert.js?v=1';
import {buildCampaignFloorSensors} from './campaign-floor-sensors.js?v=1';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js?v=1';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {mountCampaignGuards} from './campaign-human-guards-nano.js?v=nano-v2-2';
let ordreHumains=null;
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {createLightBudget} from './light-budget.js';
import {createGraphicsRecovery} from './graphics-recovery.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {preloadM01Route} from './m01bis-preload.js?v=desserte-v73';
import {loadM03Ambulance} from './m03-ambulance.js?v=blender-1';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {readM02CampaignChoice} from './m02-campaign-checkpoint.js';
import {missionCountdown} from './mission-countdown.js';
import {compactMissionArt} from './mission-quality.js';
import {showMissionFailure} from './mission-failure.js';
import {creatorMode} from './creator-mode.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {createCampaignRec04} from './campaign-rec04.js';
import {M03_REC04_SITE} from './m03-rec04-site.js';
import {prepareMissionQuality,rememberMissionQuality,usesLightMissionArt,missionQualityURL,compactAutoCanvas} from './mission-quality.js';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
let arrivalPresentation=null;
import {addHideoutDebrief} from './hideout-links.js';
import {nanoSnapshot} from './nano-forge.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {frameDelta} from './frame-timing.js';
import {GAME_VERSION} from './launch-ui.js';
import {applyFPSCameraMotion,resetFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {rendererBackend,rendererLabel} from './renderer-policy.js';
import {createSupplyPickup} from './power-props.js';
import {createHologramComms} from './hologram-comms.js';
import {levelArrow,arrowGuidance} from './objective-arrow.js';
import {createM03Guidance,m03Target} from './m03-guidance.js?v=grille-fluide-1';
import {playEndCinematic} from './end-cinematic.js';
import {createCameraFeel} from './camera-feel.js';
import {mountFilmLook} from './film-look.js';
const cameraFeel=createCameraFeel();let filmLook=null,filmXr=false;
import {setScreenMusic,screenMusicSnapshot} from './menu-music.js';
import {walkingSurface} from './surface-steps.js';
// MISSION 03 — « Le Convoi des Absents » (campaign M03). Night Vesper sector of the visitor map, baked for three.js
// (assets/m03), with the shared combat engine and HUD: escort of Inès's ambulance from the medical annex to the
// freight station of the Anneau logistique line. Built on the Ligne 9 page (same controls, XR, documents, checkpoints).
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,segmentBox,traceEnemyHit} from './game-logic.js?v=infiltration-1-n3-grid-1';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js?v=touch-2-visee-1';
import {createWeaponFeel} from './weapon-feel.js';
import {playEnemyEvent,loadRealLaserSample,loadCombatSamples,playLaserShot,playWeaponAction,playLaserImpact,setLaserAudioEnabled} from './laser-sound.js';
import {aimSensitivity,magnifiedFov,flatSightPose} from './optics.js';
import {weaponOptic,buildGun,attachViewmodelLight} from './weapons.js';
import {createCompatibleRenderer,graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {createM03ArrivalModels} from './m03-arrival-models.js';
import {createEnemyFactory} from './enemies.js';
import {createEnemyDestructionFX,robotFallGround} from './enemy-destruction-nano.js?v=nano-v2-1';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {loadPortalSamples,playPortalLaser} from './portal-laser-audio.js';
import {installPinkWarsSoldier} from './level2-player.js';
import {createCampaignCombatEffects} from './campaign-combat-effects.js';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {createAmbience} from './ambience.js';
import {createM03RecordedAudio,m03RecordedMix} from './m03-recorded-audio.js?v=usine-1';
import {createFireBuffer} from './fire-input.js';
import {createCompanionSkills} from './companion-skills.js';
import {createCompanionMenu} from './companion-menu.js';
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {createMissionXR} from './mission-xr.js';
import {createGlove} from './hands.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createArmorFeedback,meleeKick,MELEE_POSE} from './armor-feedback.js';
import {readM03ReconstructionSave as readDurableM03Save,writeM03ReconstructionSave as writeDurableM03Save,m03RestartIsAuthorized,completeM03Restart as completeDurableM03Restart,isM03Campaign} from './m03-reconstruction-save.js?v=checkpoint-continuity-2';
import {m02bisShadowStorage} from './m02bis-handoff.js';
import {reconstructionTarget} from './m03-reconstruction-layout.js?v=rondes-2';
import {m03NextChapterURL} from './m03-reconstruction-campaign.js?v=ordre-1';
import {createInterchangeAudio} from './m03-interchange-audio.js';
import {createM03Mission} from './m03-mission.js?v=arrival-work-1-rondes-2-detecteurs-1-infiltration-1';
import {linesFor,lineSeconds,logFor,LOGS,ENDING} from './m03-story.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const reconstruction=true;
const [L,{createM03Decor},{sectorObstacles,sectorTraversal,m03SolNuit},{createM18Defenses},{M03_DEFENSES}]=await Promise.all([
 import('./m03-reconstruction-layout.js?v=rondes-2').then(m=>m.reconstructionOpening),
 import('./m03-decor.js?v=blender-1'),
 import('./m03-nuit-world.js?v=blender-1'),
 import('./m18-defenses.js'),
 import('./m03-defense-layout.js?v=blender-1')
]);
const recovery=createGraphicsRecovery({page:'m03'});let heroTextures;
const inspectMission=params.get('drone')==='1'&&params.get('manual')!=='1';
let inspection=null, loadingCheckpoint=false;
const characterId=params.get('character')==='lylu'?'lylu':'ghju';
const durable=(()=>{try{return localStorage;}catch{return null;}})();
const campaignRun=isM03Campaign(location.search,durable),checkpointStorage=params.has('debug')?m02bisShadowStorage(durable):durable;
const readM03ReconstructionSave=hero=>readDurableM03Save(hero,checkpointStorage,campaignRun);
const writeM03ReconstructionSave=(hero,save)=>writeDurableM03Save(hero,save,checkpointStorage,campaignRun);
const completeM03Restart=(hero,token)=>completeDurableM03Restart(hero,token,undefined,checkpointStorage,campaignRun);
let checkpointActive=false;
// Only the accepted, rendered mission owns a durable save. A completed
// mission retains the preceding checkpoint until the last register and ending are shown.
function persistCheckpoint(){
 if(!reconstruction||!mission||!checkpointActive||loadingCheckpoint||mission.completed)return;
 const checkpoint=mission.exportCheckpoint();
 if(checkpoint?.stage>0)writeM03ReconstructionSave(characterId,checkpoint);
}
const choice=(()=>{try{return readM02CampaignChoice(characterId,localStorage);}catch{return null;}})();
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
const shade=$('shade'),startButton=$('start'),status=$('status'),quality=$('quality'),hud=$('hud');
const activeQuality=prepareMissionQuality(quality,params);
let compactByDefault=false;
const low=()=>usesLightMissionArt(activeQuality)||compactByDefault;
let sunShadows=null,mapsAllowed=false;
let canvas=$('game'),renderer,scene,camera,game,weapon,art,clock=0,running=false,started=false,last=0,framePending=false,recovering=false,bootStep='modules';
let yaw=0,pitch=0,noticeUntil=0,paused=false,view=readPreferredView(),aimBlend=0,mouseAim=false,playerRig=null,touchControls=null;
let jumpQueued=false,crouchQueued=false,firePressQueued=false,heldFire=false,weaponReady=false,audioCtx=null;
let combatEffects=null,companion=null,ambience=null,companionSkills=null,skillMenu=null,enemyFactory=null,armorFx=null,combatHud=null;
let meleeQueued=false,chargeQueued=false,touchSprinting=false,xr=null,fallbackGun=null,fallbackHand=null;
let enemyDestructionFX=null;
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});
let reading=null,lamp=null,lampMode='auto',lampOn=false,cityBed=null,subtitlePlane=null,defenses=null,lampes=null;
const weaponFeel=createWeaponFeel(),pinkControls=createPinkWarsInput(),fireInput=createFireBuffer();
let enableAudio=true;try{enableAudio=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
const heroAudio=createHeroCapabilityAudio(()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null);
const keys=new Set(),enemyMeshes=new Map(),pickupMeshes=new Map();
let rec04=null;
let traversal=null,collisions=[],mission=null,missionTime=0,shotsFired=0,hits=0;
const completed=()=>!!mission?.completed;
const heroName=characterId==='lylu'?'LYLU':'GHJU';

const pauseMenu=createPauseMenu({title:'03 — LE CONVOI DES ABSENTS',canOpen:()=>started&&!completed()&&!reading,
 view:{getView:()=>xr?.active?'fps':view,onSelect:next=>changeView(next),canChange:next=>!xr?.active&&(next==='fps'||!!playerRig)},
 onCheckpoint:retryMissionCheckpoint,onPause:()=>pauseMission(),onResume:()=>unpauseMission(),onVR:()=>xr?.enter(),onHome:async()=>{await xr?.exit();location.assign('./index.html');}});
pauseMenu.setVisible(false);

// ---------- Sound ----------
function audioReady(){
 if(inspectMission||!enableAudio)return;
 if(audioCtx){void audioCtx.resume?.().catch?.(()=>{});return;}
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  audioCtx=window.__PINKWAR_BOOT_AUDIO||new Context();void comms.preloadAudio();audioCtx.resume?.().catch?.(()=>{});
  setLaserAudioEnabled(audioCtx,true);void loadRealLaserSample(audioCtx);void loadCombatSamples(audioCtx);void loadPortalSamples(audioCtx);ambience=createAmbience(audioCtx,{chapter:'m03',localVentilation:true});
  cityBed=createM03RecordedAudio(audioCtx);
 }catch(error){console.warn('M03 audio',error);}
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
  else if(kind==='door'){tone('sawtooth',70,55,1.4,0,.5);tone('square',140,120,.2,0,.3);}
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
 persistCheckpoint();
 const total=L.STAGES.length-1;
 $('objective').textContent=Math.min(index+1,total)+'/'+total+' · '+s.label;$('hint').textContent=s.hint;
 document.body.classList.add('pw-objective-open');clearTimeout(window.__pwLigneObjective);
 window.__pwLigneObjective=setTimeout(()=>document.body.classList.remove('pw-objective-open'),6500);
 if(index>0)cue('stage');
}
const subtitles=[];let subtitle=null;
const comms=createHologramComms({getAudioContext:()=>audioCtx,soundEnabled:()=>enableAudio&&running&&!paused});
const collapseAudio=createInterchangeAudio(()=>enableAudio?audioCtx:null);
function say(id){
 if(id==='treuilOk'){art.collapse.trigger(game.time);collapseAudio.play();}
 for(const line of linesFor(id,characterId,choice))subtitles.push(line);}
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
function createWorld(){
 arrivalPresentation?.dispose();arrivalPresentation=createCampaignArrivalPresentation(T,scene,{renderer,low:low()||navigator.maxTouchPoints>1,getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio&&running&&!paused});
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
let floorSensors;
function setupPlayer(){
 floorSensors?.dispose();floorSensors=buildCampaignFloorSensors(T,scene,FLOOR_ALERTS[3].points);
 const base=sectorObstacles();collisions=base;
 game=new ArenaGame(collisions,Math.random,traversal,characterId);game.playerCeiling=createSceneCeilingProbe(T,scene);game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:3});game.campaignArrivalPolicy=true;game.enableArmorShield();game.enableProjectedShields();
 mission=createM03Mission({game,characterId,choice,base,layout:L,hooks:{
  floorSensor:id=>floorSensors?.set(id),setObstacles:list=>{collisions=list;},openPortal:(x,y,z,o)=>{lastPortalSource={x,y,z};},setMovable:(id,open)=>art.setMovable(id,open),setPower:(zone,state)=>art.setPower(zone,state),
  cue,notice:text=>notice(text,4),say,stage:showStage,finish:finishMission,lost:missionLost,clear:clearVisuals,read:id=>{art.markDone('balise');openDocument(id);}}});
 game.campaignVisualCover=player=>blackoutConceals(3,player,false,blackout.zone,lampMode);
 game.campaignPropTarget=(start,end,max,b)=>!b.hostile&&!b.partner&&!b.companion?rec04?.hitbox(start,end,max):null;
 game.onCampaignPropImpact=target=>{if(target.id==='rec04')rec04?.impact(game);};
 const lylu=characterId==='lylu',mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const heroGlow=glow(lylu?0x4da8ff:0xff4fa1);
 const pm={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),
  armor:mat(lylu?0x356fa6:0xb64472,.38,.72),armorLight:mat(lylu?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),rose:heroGlow,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
 const gloves={astraHero:characterId,fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:heroGlow,accent:pm.cyan,metal:pm.iron};
 fallbackGun=()=>buildGun({mats:pm,gloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}});
 fallbackHand=()=>createGlove(gloves,{sleeve:false});
 try{weapon=buildGun({mats:pm,gloves,makeFlash:()=>{const o=new T.Mesh(new T.SphereGeometry(.07,8,6),heroGlow);o.visible=false;return o;}});weapon.userData.setVariant(game.weaponIndex);}
 catch(error){console.warn('M03 / arme simplifiée',error);weapon=new T.Group();Object.assign(weapon.userData,{index:0,setVariant(index){this.index=index;},setCombatState(){}});}
 camera.add(weapon);weapon.position.set(.19,-.24,-.56);
 attachViewmodelLight(camera,{rim:characterId==='lylu'?0x5fb0ff:0xff6fb8});
 combatEffects=createCampaignCombatEffects(T,scene,characterId,{low:low()});
 companion=createCampaignPlayerCompanion(T,scene,characterId);
 companionSkills=createCompanionSkills({characterId,mission:3,mode:'campaign'});
 skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),onUse:id=>companionSkills.use(id,{game,...aimRay()}),
  onChange(open){heldFire=false;keys.clear();fireInput.reset();touchControls?.reset();if(open)document.exitPointerLock?.();}});
 armorFx=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>playerRig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!reading&&!skillMenu?.isOpen,low:low(),accent:lylu?0x80baff:0xef91b4,listener:()=>game.player,
  audio:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
 try{enemyFactory=createEnemyFactory(enemyMaterials());}catch(error){console.warn('M03 / ennemis simplifiés',error);}
}
function lookFrom(cp){yaw=cp.yaw||0;pitch=-.04;}

// ---------- Mission presentation (rules in m03-mission.js) ----------
function startMission({restart=false}={}){playerCover.show(false);
 subtitles.length=0;subtitle=null;comms.clear();for(const it of L.INTERACTIONS)art.markDone(it.id,false);
 const save=reconstruction&&!restart?readM03ReconstructionSave(characterId):null;
 let resumed=false;
 loadingCheckpoint=true;
 try{mission.start();resumed=Boolean(save&&mission.loadCheckpoint(save));}finally{loadingCheckpoint=false;}
 if(resumed){subtitles.length=0;subtitle=null;comms.clear();}
 art.collapse.restore(mission.done.includes('treuil'),game.time);lookFrom(resumed?L.STAGES[mission.stage].checkpoint:L.START);missionTime=0;shotsFired=0;hits=0;
}
function clearVisuals(){
 arrivalModels.clear();
 collapseAudio.stop();
 arrivalPresentation?.reset();rec04?.reset();
 for(const o of enemyMeshes.values())scene.remove(o);enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();
 for(const o of pickupMeshes.values()){o.userData.dispose?.();scene.remove(o);}pickupMeshes.clear();
 combatEffects?.reset();companion?.reset?.();
}
function interact(){
 if(reading){closeDocument();return;}if(!running)return;

 const it=mission.interact();if(!it)return;audioReady();if(enableAudio&&audioCtx)playWorldControl(audioCtx,it,{layout:L,player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});art.markDone(it.id);
 // Documents, and the two proofs and the relay log, open as readable pages.
 if(it.log)openDocument(it.log);
 // A cable already attached and a secondary archive already read are stable progress.
 if(!mission.hold&&!mission.completed)persistCheckpoint();
}
function syncDevices(){
 // Devices already used (checkpoint restarts reset partial progress) and documents already read.
 const done=new Set(mission.done),reads=new Set(mission.reads);
 for(const it of L.INTERACTIONS)art.markDone(it.id,it.log?reads.has(it.log):done.has(it.id)||(it.id==='ines'&&mission.stage>0)||(it.id==='treuil'&&done.has('treuil'))||(it.id==='barriere'&&done.has('barriere')));
}
function finishMission(){playerCover.show(false);
 running=false;ambience?.pause?.();cityBed?.mute();document.exitPointerLock?.();
 const minutes=Math.floor(missionTime/60),seconds=String(Math.floor(missionTime%60)).padStart(2,'0');
 $('panel-title').innerHTML='Le Convoi <em>des Oubliés</em>';
 $('panel-text').textContent=ENDING.text[characterId];
 const docs=Object.keys(LOGS).filter(id=>mission.reads.includes(id)).length;
 $('panel-small').textContent=`Temps ${minutes}:${seconds} · Machines neutralisées ${game.kills} · Précision ${shotsFired?Math.round(hits/shotsFired*100):0} % · Ambulance ${Math.ceil(mission.van.hp)} % · Documents ${docs}/${Object.keys(LOGS).length} · ${ENDING.next}`;
 const showPanel=()=>{startButton.textContent='REJOUER LE NIVEAU 3 →';startButton.disabled=false;status.textContent='';shade.style.display='grid';shade.classList.add('ended');document.body.classList.add('pw-shaded');
  $('home').hidden=!campaignRun;
  const mandatory=campaignRun?missionReturnURL(characterId,{level:3,suit:game.nano?.profile?.equippedSuit,weapon:game.weaponIndex}):null;
  const nextURL=campaignRun&&!mandatory&&reconstruction?m03NextChapterURL(location.href,{characterId,quality:new URLSearchParams(location.search).get('quality')??activeQuality,renderer:params.get('renderer'),revision:GAME_VERSION}).href:null;
  if(nextURL)$('home').onclick=()=>location.assign(nextURL);
  const refuge=addHideoutDebrief($('panel-text').parentElement,{level:3,characterId,game:campaignRun?game:null,record:campaignRun});
  if(refuge&&mission.completed){checkpointActive=false;if(campaignRun)try{const current=Number(localStorage.getItem('pink-wars-last-cleared'))||0;localStorage.setItem('pink-wars-last-cleared',String(Math.max(current,3)));}catch{}writeM03ReconstructionSave(characterId,null);}
  if(!campaignRun&&refuge){const q=new URLSearchParams({screen:'chapters',character:characterId,quality:activeQuality});if(params.get('renderer')==='webgl')q.set('renderer','webgl');refuge.href='./index.html?'+q;refuge.textContent='Retour aux chapitres';}
  const actions=refuge?.closest('.pw-debrief-actions');
  if(nextURL&&actions&&!actions.querySelector('[data-debrief-next]')){
   const next=document.createElement('a');next.dataset.debriefNext='';
   next.href=nextURL;next.textContent='Continuer au niveau 4 →';
   actions.prepend(next);
  }
 };
 // In-engine end scene on the quay (the hero and her sphere, their exchange in the transmission panel), once the
 // regulation register has been read and closed. The headset goes straight to the end panel.
 const stage=()=>{
  if(reading){setTimeout(stage,300);return;}
  if(xr?.active||!scene){showPanel();return;}
  const lines={clear(){subtitles.length=0;subtitle=null;comms.clear();},say(list){subtitles.push(...list);},get current(){return subtitle;},get queued(){return subtitles.length;}};
  try{endCine=playEndCinematic({T,camera,hero:playerRig?.model||null,sphere:companion,player:game.player,yaw,lines:linesFor('fin',characterId,choice),subtitles:lines,firstPerson:[weapon],
   clip:(from,to)=>{let n=1;for(const box of collisions){if(box.walkableSurface)continue;const t=segmentBox(from,to,{...box,hx:box.hx+.25,hz:box.hz+.25});if(t!==null)n=Math.min(n,t-.06);}return n;},
   title:'Chapitre 03 · Le Convoi des Oubliés',onDone:()=>{endCine=null;showPanel();}});}
  catch(error){console.warn('M03 end cinematic skipped:',error);endCine=null;showPanel();}
 };
 setTimeout(stage,700);
}
function missionLost(){playerCover.show(false);
 if(!running)return;running=false;document.exitPointerLock?.();closeDocument();
 if(xr?.active)void xr.exit().catch(()=>{});
 shade.style.display='none';shade.classList.add('lost');startButton.disabled=false;
 showMissionFailure({onResume:()=>startButton.click()});
}

// ---------- Camera, weapon and rig ----------
function snapCamera(){
 if(view!=='third'||xr?.active){playerCover.show(false);resetShoulderBoom(camera);}
 if(xr?.active){xr.syncPose();return;}
 if(debugCam){camera.fov=debugCam.fov;camera.position.set(debugCam.x,debugCam.y,debugCam.z);camera.up.set(0,debugCam.top?0:1,debugCam.top?-1:0);camera.lookAt(debugCam.lx,debugCam.ly,debugCam.lz);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);weapon.visible=false;return;}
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
 if(view==='fps')applyFPSCameraMotion(camera,game,{tracked:!!xr?.active});
 // Living camera (bob, lean, landing dip, trauma shake): first person on screen only, never during the end scene.
 if(view==='fps'&&!xr?.active&&running&&!endCine)cameraFeel.apply(camera,{motion:false});
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 weapon.visible=view==='fps';if(playerRig?.model)playerRig.model.root.visible=view==='third';
}
function changeView(next=view==='fps'?'third':'fps'){
 if(xr?.active)return false;
 const selected=normalizeView(next);
 if(!playerRig&&selected==='third'){notice('PERSONNAGE SHADOW UNIT EN COURS DE CHARGEMENT');return false;}
 if(view!==selected){resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);}view=selected;savePreferredView(view);snapCamera();return true;
}
const blackout=createLocalBlackout(T);
const blackoutSwitch=$('blackout-lamp');
blackoutSwitch?.addEventListener('click',()=>toggleLamp());
function toggleLamp(){lampMode=lampMode==='auto'?(lampOn?'off':'on'):lampMode==='on'?'off':'on';notice(lampMode==='on'?'LAMPE FRONTALE ALLUMÉE':'LAMPE FRONTALE ÉTEINTE',1.6);}
function updateLamp(dt){
 const changed=blackout.update(3,game.player,false);
 if(changed&&blackout.zone&&running&&!paused)notice('COURANT COUPÉ · LAMPE ÉTEINTE POUR RESTER CACHÉ',2.8);
 const want=wantsLocalLamp(lampMode,!!L.AREAS.find(a=>a.id===L.areaAt(game.player.x,game.player.z))?.roof,!!blackout.zone);
 if(blackoutSwitch){
  blackoutSwitch.hidden=!blackout.zone||!running||paused||!!reading||!touchControls?.root;
  blackoutSwitch.setAttribute('aria-pressed',String(want));
 }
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
  const model=await installPinkWarsSoldier(T,scene,characterId,enemyMaterials(),{loadHeroTexture:heroTextures});
  playerRig=model;model.model.root.visible=view==='third';model.model.setWeapon(game.weaponIndex);
  const canonicalGun=model.createGun();canonicalGun.userData.setVariant(game.weaponIndex);
  weapon.removeFromParent();weapon=canonicalGun;camera.add(weapon);weapon.position.set(.19,-.24,-.56);snapCamera();
 }catch(error){console.warn('M03 / personnage Shadow Unit optionnel',error);}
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
  model.animate(game.time,travel.moving,weaponFeel.state.pitch,0,Number(firing),dt,{...heroFlightFlags(game.player),...travel,firing:!!firing,aim:aimBlend>.2,...tpsAimFrame(T,{camera,enabled:view==='third'&&!xr?.active,aiming:aiming3P||firing,game,enemies:activeCampaignEnemies(game)})});
 }catch(error){console.warn('M03 / animation',error);scene.remove(model.root);playerRig=null;}
}
function aimRay(){
 if(xr?.active)return xr.aim();
 const forward=new T.Vector3();camera.getWorldDirection(forward);
 const far=camera.position.clone().addScaledVector(forward,220);let near=1;
 for(const box of collisions){const hit=shotIntersection(camera.position,far,box);if(hit!==null&&hit<near)near=hit;}
 const appareil=defenses?.findHit(camera.position,far,near);if(appareil)near=appareil.t;
 for(const e of activeCampaignEnemies(game)){const hit=traceEnemyHit(camera.position,far,e);if(hit&&hit.t<near)near=hit.t;}
 const sensorHit=rec04?.hitbox(camera.position,far,near);
 const depth=sensorHit?sensorHit.t:near;
 const target=!sensorHit&&depth===1?far:camera.position.clone().lerp(far,depth);
 const gun=view==='third'?playerRig?.model?.gun:weapon,muzzle=gun?.userData?.flashFor?.(game.nextDualHand)||gun?.userData?.flash,origin=new T.Vector3();
 if(view==='third'&&readTpsMuzzle(T,playerRig?.model,game.nextDualHand,origin)){}
 else if(muzzle){try{muzzle.updateWorldMatrix(true,false);muzzle.getWorldPosition(origin);}catch{origin.copy(camera.position).addScaledVector(forward,.23);}}
 else origin.copy(camera.position).addScaledVector(forward,.23);
 const aim=target.clone().sub(origin);return {origin,direction:aim.dot(forward)>.02?aim.normalize():forward};
}

// ---------- Rendering of the simulation ----------
const fallbackEnemyMaterial=new T.MeshBasicMaterial({color:0xff4659,toneMapped:false});

function makeEnemyVisual(e, fallback) {
 let model;
 try{model=enemyFactory?.create(e.elite,e.ranged,e.form);}catch(err){console.warn('M03 / modèle ennemi',err);}
 if(!model && !fallback)return null;
 if(!model){model=new T.Group();const body=new T.Mesh(new T.CapsuleGeometry(.39,1.05,5,8),fallbackEnemyMaterial);body.position.y=1.04;model.add(body);}
 if(e.boss)model.scale.setScalar(1.25);
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 return model;
}
const arrivalModels=createM03ArrivalModels({
 create:makeEnemyVisual,
 dispose:model=>{if(model.userData.dispose)model.userData.dispose();else model.dispatchEvent({type:'removed'});}
});
function updateActors(dt){
 const live=new Set();
 for(const e of visibleCampaignEnemies(game)){
  live.add(e.id);let model=enemyMeshes.get(e.id);
  if(!model){model=arrivalModels.take(e);enemyMeshes.set(e.id,model);scene.add(model);}
  model.position.set(e.x,e.elevation,e.z);model.rotation.y=e.yaw||0;model.userData.animate?.(clock,e.phase,true,e,game.time);enemyDestructionFX?.mark(e,model,dt);
 }
 for(const [id,o] of enemyMeshes)if(!live.has(id)){
    const dead=game.events?.some(event=>event.type==='kill'&&event.id===id);
    if(dead&&enemyDestructionFX)enemyDestructionFX.kill(o,{id,form:o.userData.form,x:o.position.x,z:o.position.z,groundY:robotFallGround(game,o.position.x,o.position.y,o.position.z)});
    else scene.remove(o);
    enemyMeshes.delete(id);
  }
  enemyDestructionFX?.update(dt);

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
 if(controls.interact){if(blackout.zone&&!mission?.nearInteraction?.())toggleLamp();else interact();}
 if(reading)return;
 const crouchToggle=controls.crouchToggle||crouchQueued;crouchQueued=false;
 const jumpPressed=jumpQueued||controls.jumpPressed;
 const jump=controls.jump||touch.jump||jumpQueued;jumpQueued=false;
 game.nextWave=Infinity;game.toSpawn=0;
 const coverMove=playerCover.step(game.player,game.obstacles,{dt,x,z,yaw,allow:view==='third'&&!!playerRig&&!xr?.active&&game.grapple?.phase==='idle',jump,aim:mouseAim||touch.aim||controls.aim||heldFire||touch.fire||controls.fire});
 if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
 game.step(dt,{coverMove,x,z,yaw,moveYaw:xc?.moveYaw??yaw,xrRunBlend:xc?.runBlend,xrSprintGrip:xc?.sprintGrip,xrAim:xc?.aim,gamepadMoving:controls.gamepadMoving,gamepadRunBlend:controls.gamepadRunBlend,touchMoving:!xc&&!!(touch.x||touch.z),sprint:!coverMove&&sprint,jump,jumpPressed,crouchToggle});
 heroAudio.update(game,enableAudio);
 missionTime+=dt;weaponFeel.update(dt);cameraFeel.update(dt,{speed:Math.hypot(game.playerVelocity.x,game.playerVelocity.z),grounded:game.player.grounded,verticalSpeed:game.player.verticalSpeed,strafe:x,sprint,aim:aimBlend});snapCamera();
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
  // The target lock reads but does not mutate the origin/direction.
  // Pose, camera and the active muzzle are unchanged until the shot below.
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
  if(e.type==='hit'&&e.playerSource!==false&&e.damage>0)hits++;
  if(e.type==='damage')$('damage').style.boxShadow='inset 0 0 105px #c52c5e77';
  if(e.type==='damage'){cameraFeel.shake(.45);filmLook?.hit(.55);}
  if(e.type==='kill')cameraFeel.shake(Math.max(.06,.55-Math.hypot((e.x||0)-game.player.x,(e.z||0)-game.player.z)/16));
  if(e.type==='shot'&&!e.companion)cameraFeel.shake(.045);
  if(e.type==='land')cameraFeel.shake(.05);
  if(e.type==='weapon')weaponFeel.reset();
  if(e.type==='reload'&&!e.nanites&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-out');}catch{}
  if(e.type==='reloaded'&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-ready');}catch{}
  if(e.type==='impact'&&!e.splash&&!e.launcher&&audioCtx)try{playLaserImpact(audioCtx,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});}catch{}
  if(e.type==='over')missionLost();
 }
 if(running){
  mission.update(dt);
  const site=M03_REC04_SITE,active=true,neutralized=mission.done.includes('balise');
  if(!rec04&&Math.hypot(game.player.x-site.x,game.player.z-site.z)<26)
   rec04=createCampaignRec04(T,scene,site,{notice});
  defenses?.update(game,{stageId:mission.stageId,done:L.STAGES.slice(0,mission.stage).map(s=>s.id)});
  rec04?.update(game,{active,neutralized,ground:(x,z)=>traversal.height(x,z,game.time,site.flightHeight)});
 }
 combatEffects?.update(game,dt,camera);armorFx.update(game,dt);
 companion?.update(dt,{game,camera,active:false,escort:running,reloadGun:running?(view==='third'?playerRig?.model.gun:weapon):null});companionSkills?.update(dt,{game});companionSkills?.flushEffects(armorFx);skillMenu?.refresh();
 ambience?.update(dt,{acousticGame:game,active:running&&enableAudio&&!document.hidden,position:game.player,moving:Math.hypot(x,z)>.1,grounded:game.player.grounded,elevation:game.player.elevation,yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor}),extras:[rec04?.audioSource()],head:xr?.active?renderer.xr.getCamera(camera).position:null},weather:{rain:.72,cover:L.m03RainCover(game.player.x,game.player.z)?1:0},surface:()=>walkingSurface(game,{ground:m03SolNuit}),shelter:m03RecordedMix(game.player).shelter});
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
const armorTouch=(kind,value)=>{if(kind==='sprint'){touchSprinting=!!value;return;}if(reading&&kind==='interact'){closeDocument();return;}if(!running||paused)return;audioReady();if(kind==='melee')meleeQueued=true;else if(kind==='charge')chargeQueued=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();else if(kind==='interact')interact();else if(kind==='crouch')crouchQueued=true;};
let lastDevices='';
const HOLD_LABEL={balise:'BROUILLAGE DE LA BALISE D’ORDRE',barriere:'LEVÉE DE LA BARRIÈRE',treuil:'TRACTION DU TREUIL',arrimage:'ARRIMAGE DE L’AMBULANCE AU TRAIN'};
const VAN_WAIT={passage:'dégage le passage',escorte:'attend son escorte',machines:'machines devant',stop:'à l’arrêt',stage:'à l’arrêt'};
let debugCam=null,endCine=null,webgpuFinish=null,m03Guide=null,m03GuideAt=0,m03Waypoint=null;
function updateHUD(){
 (combatHud ||= mountCombatHud({aimView:()=>({camera,view,active:running&&!paused&&!reading&&!xr?.active}),characterId,onAction:armorTouch})).update(game);
 const it=reading?null:mission.nearInteraction(),stageInfo=L.STAGES[mission.stage];combatHud.setContext(it?.label);
 const area=L.AREAS.find(a=>a.id===L.areaAt(game.player.x,game.player.z));
 // Path-following arrow (doors, stairway, around containers), refreshed five times a second; bearing follows the view.
 if(!m03Guide)m03Guide=createM03Guidance({traversal,...(reconstruction?{grid:{x0:-57,z0:-227,w:117,h:249,cell:1}}:{})});
 if(clock>=m03GuideAt||!m03Waypoint){m03GuideAt=clock+.2;const target=reconstruction?reconstructionTarget(mission,game.player):m03Target(mission,game);m03Waypoint=target&&{target,point:m03Guide.waypoint(game.player,target,collisions)||target};}
 const guidance=m03Waypoint?{...arrowGuidance(game.player,m03Waypoint.point,yaw),route:Math.ceil(Math.hypot(m03Waypoint.target.x-game.player.x,m03Waypoint.target.z-game.player.z))+' m',title:m03Waypoint.target.label}:levelArrow(L.INTERACTIONS,mission,game.player,yaw);
 combatHud.setObjective({guided:true,guidance,label:'MISSION 03 · '+(area?.label||'Le Convoi des Oubliés'),detail:stageInfo?.label||''});
 $('prompt').style.display=it?'block':'none';if(it)$('prompt').textContent='F / R1 · '+it.label;
 if(clock>noticeUntil)$('notice').style.display='none';
 // Hold countdowns.
 const hold=mission.hold,timer=$('timer');
 missionCountdown(timer,hold?{key:hold.name,title:HOLD_LABEL[hold.name],remaining:hold.remaining}:null,{now:game.time,complete:key=>mission.done.includes(key)});
 // The van: integrity and state, shown once it is on the road.
 const van=mission.van,vanBox=$('van');
 vanBox.hidden=mission.stage<L.STAGE_INDEX.escorte||completed();
 if(!vanBox.hidden){$('van-label').textContent='AMBULANCE · '+Math.ceil(van.hp)+' %'+(van.moving?' · en route':van.waiting?' · '+VAN_WAIT[van.waiting]:'');$('van-bar').style.width=van.hp.toFixed(1)+'%';vanBox.classList.toggle('danger',van.hp<40);}
 const available=L.INTERACTIONS.filter(i=>!i.log&&mission.available(i.id)).map(i=>i.id),key=available.join(',')+'|'+mission.done.length+'|'+mission.reads.length+'|'+mission.stage;
 if(key!==lastDevices){lastDevices=key;art.setAvailable([...available,...L.INTERACTIONS.filter(i=>i.log&&mission.available(i.id)).map(i=>i.id)]);syncDevices();}
}

// ---------- Loop, pause, boot ----------
function animation(t,frame){
 if(!running||paused||reading||xr?.active||skillMenu?.isOpen||combatHud?.isOpen)suitLock.clear();
 if(started&&!inspectMission)setScreenMusic(running&&!paused&&!reading&&!skillMenu?.isOpen&&game?.state==='playing'?'gameplay':'paused',3,undefined,{game,dialogue:!!subtitle});
 if(xr?.active&&!frame)return;
 if(!xr?.active)requestAnimationFrame(animation);
 const dt=frameDelta(last?(t-last)/1000:1/60,!!xr?.active);last=t;
 if(!renderer||!scene)return;
 if(!framePending)inspection?.update(dt);
 if(xr?.active)xr.input(frame,dt);
 skillMenu?.setVisible(started&&running&&!reading);clock+=dt;
 if(running||reading)try{gameTick(dt);}catch(error){
  console.error('M03 / simulation',error);running=false;shade.style.display='grid';status.textContent='Erreur : '+(error?.message||String(error));
  startButton.disabled=false;startButton.textContent='RECOMMENCER →';
 }
 if(started){updateSubtitles(running||endCine?dt:0);updateLamp(dt);
  const area=L.areaAt(game.player.x,game.player.z);
  cityBed?.update(dt,{active:running&&enableAudio,player:game.player,yaw,done:mission?.done||[],reconstruction,obstacles:collisions,trace:segmentBox});}
 if(reconstruction&&running&&!paused&&!reading&&!framePending&&!recovering&&game.state==='playing'){
  const keys=mission.upcomingArrivalModels();
  arrivalModels.prepare(clock,keys,mission.describeArrivalModel);
 }
 arrivalPresentation?.sync(game,clock,(running||paused)&&!completed());
 const eye=xr?.active?renderer.xr.getCamera():camera;
 floorSensors?.update(clock);
 try{art.update(clock,dt,eye,inspectMission?null:game?.player,{van:mission?.van,beaconOff:!!mission?.done.includes('balise'),crank:mission?.hold?.name==='treuil',hold:mission?.hold,missionId:mission?.stageId,attached:mission?.done.includes('arrimage'),winchAttached:mission?.done.includes('accrochage'),departure:completed()&&!reading,collapseTime:game.time,collapseBroken:mission?.done.includes('treuil'),collapsePaused:paused||!!reading});}catch(error){console.warn('M03 / décor animé désactivé',error);art.update=()=>{};}
 if(xr?.active){xr.update(dt,weaponFeel.state,weaponFeel.state.kick>.025?.075:0);if(!blackout.zone)xr.renderScope();}
 if(filmLook){if(filmXr!==!!xr?.active){filmXr=!!xr?.active;filmLook.setEnabled(!filmXr);}filmLook.update(dt,{health:(game?.player.hp??100)/100});}
 if(endCine)try{endCine.update(dt);}catch(error){console.warn('M03 end cinematic frame:',error);endCine.skip();}
 if(!framePending&&!recovering){
  try{lampes?.tenir();recovery.battre(art?.zone);if(!blackout.zone)sunShadows?.update(clock,game?.player,{maps:true});updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused&&!recovering&&!reading&&!xr?.active&&!blackout.zone,walls:game?.obstacles||[],floor:game?.player?.elevation});const result=blackout.render(renderer,scene,camera,lamp,lampOn);
   if(result&&typeof result.then==='function'){framePending=true;result.then(()=>{framePending=false;inspection?.afterRender();}).catch(err=>{framePending=false;onRenderFailure(err);});}
   else inspection?.afterRender();}
  catch(err){onRenderFailure(err);}
 }
}
function onRenderFailure(error){
 if(recovering)return;recovery.fermer();console.error('M03 / rendu',error);recovering=true;running=false;shade.style.display='grid';
 const url=new URL(location.href);
 if(url.searchParams.get('renderer')!=='webgl'){status.textContent='Le rendu WebGPU a échoué. Relance en mode compatible WebGL…';url.searchParams.set('renderer','webgl');location.replace(url.href);return;}
 status.textContent='Échec du rendu : '+(error?.message||String(error));startButton.textContent='RECHARGER →';startButton.disabled=false;startButton.onclick=()=>location.reload();
}
function resize(){
 if(!renderer)return;const width=innerWidth,height=innerHeight;camera.aspect=width/height;camera.updateProjectionMatrix();
 let profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},activeQuality);
 renderer.setPixelRatio(renderPixelRatio(compactAutoCanvas(profile,activeQuality),devicePixelRatio,width,height));renderer.setSize(width,height,false);
}
function pauseMission(){playerCover.show(false);collapseAudio.stop();heroAudio.stop();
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
  const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu};
  // Le décor cuit est dessiné par WebGL, sur tous les appareils.
  const profile={...graphicsProfile(environment,activeQuality,true),preferWebGL:true};
  compactByDefault=compactMissionArt(profile,activeQuality);
  if(profile.phone||profile.economy===true)heroTextures=createRefugeHeroTextureLoader(T,512);
  const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
  canvas=prepared.canvas;renderer=prepared.renderer;
  renderer.onDeviceLost=info=>onRenderFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  recovery.surveiller(canvas,{sauver:()=>persistCheckpoint(),echec:onRenderFailure});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=false;
  bootStep='décor';status.textContent='Chargement du secteur 03 de Vesper…';
  traversal=sectorTraversal();
  scene=new T.Scene();camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.06,820);scene.add(camera);enemyDestructionFX=createEnemyDestructionFX(T,scene,{camera,low:low()||profile.phone||profile.headset,maxDeaths:7,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)});
  // Un secteur manquant est annoncé et relancé, jamais remplacé par du vide.
  art=createM03Decor(T,scene,{compact:low()||(profile.phone||profile.headset)&&!profile.mac,renderer,economie:recovery.economie,ambulance:await loadM03Ambulance()});
  await preloadM01Route(art.travaux.map(z=>({label:z.nom,load:()=>art.charger(z.id),isReady:()=>art.pret(z.id)})),{limit:low()?2:3,onProgress:({ready,total})=>{status.textContent='Décors · '+ready+' / '+(total??art.travaux.length);}});
  await art.finir();
  createWorld();
  mapsAllowed=!profile.phone&&!profile.headset&&profile.shadows&&!low();
  sunShadows=createWorldShadows(T,{scene,renderer,light:art.sun,profile:{...profile,localOnly:!mapsAllowed,shadowMoveThreshold:2,mapsAllowed:()=>mapsAllowed||localShadowMapsAllowed(profile,activeQuality)},direction:art.sun.position.clone()});
  if(creatorMode(params)==='control'){
   resize();
   const {startCreatorInspection}=await import('./creator-inspection.js');
   startCreatorInspection({T,scene,camera,renderer,chapter:3,characterId,layout:L,art:{update(t,dt,cam,point,state){art.update(t,dt,cam,point,state);sunShadows.update(t,point,{maps:true});}},onError:onRenderFailure});
   return;
  }
  bootStep='jouabilité';status.textContent='Armes, commandes et machines…';
  setupPlayer();
  ordreHumains=mountCampaignGuards(T,scene,game,{level:3,characterId,stage:()=>mission?.stageId??L.STAGES[mission?.stage]?.id,stages:L.STAGES,low:low(),notice,canAct:()=>running&&!paused&&!reading&&!skillMenu?.isOpen});
  defenses=createM18Defenses(T,scene,{notice,nets:M03_DEFENSES});
  {const avant=game.campaignPropTarget,impact=game.onCampaignPropImpact;
   game.campaignPropTarget=(a,b,max,bullet)=>{const prior=avant?.call(game,a,b,max,bullet)??null;return bullet?.hostile||bullet?.partner||bullet?.companion?prior:defenses.findHit(a,b,prior?.t??max)??prior;};
   game.onCampaignPropImpact=(target,hit)=>target?.net?defenses.impact(target,game):impact?.call(game,target,hit);}
  if(ordreHumains?.ready)await m03Wait(ordreHumains.ready,4800,'Modèles de garde différés').catch(error=>console.warn('M03 · gardes',error));
 resize();
  xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon,soldier:playerRig?.model.root,obstacles:collisions,accent:characterId==='lylu'?'#80baff':'#ef91b4',
   createGun:()=>playerRig?.createGun({sleeve:false})||fallbackGun(),createHand:()=>playerRig?createGlove(playerRig.kit.gloves,{sleeve:false}):fallbackHand()}),
   getYaw:()=>yaw,setYaw:value=>{yaw=value;},onFrame:animation,isPaused:()=>paused||game.state!=='playing',onPause:pauseMission,
   onResume:()=>{unpauseMission();pauseMenu.hide(false);},onHome:()=>location.assign('./index.html'),onExit:()=>{snapCamera();resize();requestAnimationFrame(animation);},skillsInput:args=>skillMenu?.xrInput(args)});
  $('renderer').textContent=rendererLabel(renderer);
  bootStep='premier rendu';status.textContent='Premier rendu…';
  // Grilles de plafond préparées ici, une fois par salle : sinon le premier saut dans chaque salle figerait l'image.
  for(const {checkpoint:q} of L.STAGES)if(q){const g=traversal.height(q.x,q.z);game.playerCeiling(q.x,q.z,g+1.8,g+12,.4);}
  // Une zone à la fois, avant toute image entière : d'un seul bloc, le décor complet dépassait ce qu'un téléphone accepte.
  lampes=createLightBudget(T,scene,{ignorer:[art.root]});lampes.tenir();
  await art.prechauffer({renderer,camera,etape:(i,n)=>{status.textContent='Préparation de l’image · '+i+' / '+n;}});
  await arrivalPresentation.prepare(renderer,camera);
  if(inspectMission){
   const {mountM02Inspection}=await import('./m02-inspection.js');
   art.setPower('annexe',true);art.setPower('viaduc',true);
   const layoutWaypoints=[
    {x:0,y:2,z:-1,yaw:0,label:'Avenue des Secours'},
    {x:-14,y:1.75,z:-19.4,yaw:Math.PI/2,label:'Annexe médicale'},
    {x:-7,y:3,z:-18.5,yaw:Math.PI/2,label:'Ambulance d’Inès'},
    {x:15,y:1.75,z:-19.4,yaw:-Math.PI/2,label:'Atelier technique'},
    {x:14,y:1.75,z:-32.1,yaw:-Math.PI/2,label:'Dépôt logistique'},
    {x:38,y:1.75,z:-19.4,yaw:-Math.PI/2,label:'Cour de rétention'},
    {x:10,y:5,z:-81.8,yaw:-Math.PI/2,label:'Relais A3'},
    {x:-14,y:1.75,z:-71.3,yaw:Math.PI/2,label:'Poste électrique'},
    {x:-14,y:1.75,z:-84.2,yaw:Math.PI/2,label:'Usine du Directoire'},
    {x:1.50,y:1.77,z:-117.04,yaw:0,label:'Échangeur effondré'},
    {x:0.36,y:3.54,z:-168.23,yaw:0,label:'Train sanitaire et arrimage'},
    {x:5.70,y:2.82,z:-190.2,yaw:-Math.PI/2,label:'Cabine du registre'}
   ].map(({label,x,y,z,yaw})=>[label,[x,y,z],[x-8*Math.sin(yaw),y,z-8*Math.cos(yaw)]]);
   inspection=mountM02Inspection({view:camera,renderer,chapter:3,waypoints:layoutWaypoints});
   weapon.visible=false;hud.hidden=true;shade.style.display='none';document.body.classList.remove('pw-shaded');
   started=true;requestAnimationFrame(animation);
   return;
  }
  const token=reconstruction?params.get('restart'):null;
  const pauseRestart=params.get('pause-restart')==='level',previewFresh=!campaignRun&&params.get('resume')==='0';
  const restart=m03RestartIsAuthorized(characterId,token)||pauseRestart||previewFresh;
  startMission({restart});snapCamera();art.update(0,0,camera,game.player,{van:mission.van});
  updateLamp(1);await blackout.render(renderer,scene,camera,lamp,lampOn);
  if(pauseRestart||previewFresh)writeM03ReconstructionSave(characterId,null);
  if(token){
   if(restart)completeM03Restart(characterId,token);
  }
  checkpointActive=true;persistCheckpoint();
  params.delete('restart');params.delete('pause-restart');params.set('resume','1');
  const clean=new URL(location.href);clean.searchParams.delete('restart');clean.searchParams.delete('pause-restart');clean.searchParams.set('resume','1');
  try{history.replaceState(history.state,'',clean.href);}catch{}
  try{filmLook=mountFilmLook({canvas,low:low(),graded:()=>!!renderer?.fpsPresentation?.stats?.().enabled});}catch(error){console.warn('film look skipped',error);}
  bootStep='prêt';hud.hidden=false;started=true;requestAnimationFrame(animation);
  touchControls=createPinkWarsTouch(canvas,{swipeLook:true,onAimView:a=>a==='enter'?view==='third'&&!!changeView('fps'):view==='fps'&&!!changeView('third'),onFire:down=>{if(down)audioReady();heldFire=down;if(down)firePressQueued=true;},onJump:()=>{jumpQueued=true;},onInteract:()=>interact(),
   onNext:()=>game.cycleWeapon(),onReload:()=>game.reload(),onCrouch:()=>{crouchQueued=true;},onView:()=>changeView(),onPause:()=>pauseMission(),onAim:down=>{if(down)audioReady();mouseAim=down;}});
  begin();recovery.ouvrir(art.zone);pauseMenu.setVisible(true);void loadAuthenticSoldier();
 }catch(error){
  console.error('[M03] démarrage impossible ('+bootStep+')',error);
  status.textContent='Impossible de lancer ('+bootStep+') : '+(error?.message||error);startButton.textContent='RÉESSAYER →';startButton.disabled=false;
  if(params.get('renderer')!=='webgl'){const retry=new URL(location.href);retry.searchParams.set('renderer','webgl');status.textContent+=' · Mode compatible…';location.replace(retry.href);}
 }
}
function begin(){
 syncDevices();lastDevices='';m03Waypoint=null;
 running=true;paused=false;shade.style.display='none';shade.classList.remove('ended','lost');document.body.classList.remove('pw-shaded');startButton.disabled=false;
 fireInput.reset();heldFire=mouseAim=jumpQueued=crouchQueued=firePressQueued=meleeQueued=chargeQueued=false;aimBlend=0;keys.clear();pinkControls.reset();touchControls?.reset();weaponFeel.reset();
 audioReady();
 if(!touchControls?.root)canvas.requestPointerLock?.().catch?.(()=>{});
}
function retryMissionCheckpoint(){playerCover.show(false);shade.classList.remove('lost');subtitles.length=0;subtitle=null;comms.clear();defenses?.reset();mission.restoreCheckpoint();art.collapse.restore(mission.done.includes('treuil'),game.time);lookFrom(L.STAGES[mission.stage].checkpoint);lastDevices='';begin();}
startButton.addEventListener('click',()=>{
 audioReady();
 if(!started){startButton.disabled=true;boot();return;}
 if(shade.classList.contains('lost')){retryMissionCheckpoint();return;}
 if(completed()){const q=new URL(location.href);q.searchParams.set('source','replay');q.searchParams.set('resume','0');q.searchParams.delete('official');q.searchParams.delete('route');q.searchParams.delete('restart');q.searchParams.delete('pause-restart');location.assign(q.href);return;}
 begin();
});
$('doc-close').addEventListener('click',()=>closeDocument());
quality.addEventListener('change',()=>{if(!started)return;const next=rememberMissionQuality(quality.value);if(next){const url=new URL(missionQualityURL(location.href,next));if(checkpointActive){url.searchParams.delete('restart');url.searchParams.delete('pause-restart');url.searchParams.set('resume','1');}location.assign(url.href);}});
window.addEventListener('resize',resize);
window.addEventListener('keydown',e=>{
 if(inspectMission||['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;
 if(reading&&['Escape','KeyF','Space','Enter'].includes(e.code)){e.preventDefault();closeDocument();return;}
 if(e.code==='Escape'){e.preventDefault();if(paused)unpauseMission();else pauseMission();return;}
 if(!running)return;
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
 if(!running||reading||document.pointerLockElement!==canvas)return;
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 const goldPointer=campaignGoldPointer(yaw,pitch,e.movementX,e.movementY,sensitivity);yaw=goldPointer.yaw;pitch=goldPointer.pitch;
});
let dragPointer=null,dragX=0,dragY=0;
window.addEventListener('pointerdown',e=>{
 if(!running||e.target!==canvas)return;
 if(reading){closeDocument();return;}
 if(e.button===1&&e.pointerType==='mouse'){meleeQueued=true;e.preventDefault();return;}
 if(e.button!==0||e.pointerType!=='mouse')return;
 heldFire=true;firePressQueued=true;dragPointer=e.pointerId;dragX=e.clientX;dragY=e.clientY;
 if(document.pointerLockElement!==canvas)canvas.requestPointerLock?.().catch?.(()=>{});
});
window.addEventListener('pointermove',e=>{
 if(!running||e.pointerId!==dragPointer||document.pointerLockElement===canvas)return;
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 const goldPointer=campaignGoldPointer(yaw,pitch,e.clientX-dragX,e.clientY-dragY,sensitivity);yaw=goldPointer.yaw;pitch=goldPointer.pitch;dragX=e.clientX;dragY=e.clientY;
});
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{if(e.button===0||e.pointerId===dragPointer){heldFire=false;dragPointer=null;}if(e.button===2)mouseAim=false;});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)heldFire=false;});

window.__PINK_M03=Object.freeze({
 snapshot:()=>({humans:ordreHumains?.stats(),defenses:defenses?.snapshot(),nano:nanoSnapshot(game),level:L.LEVEL_ID,revision:GAME_VERSION,aaaRevision:'m03-blender-1',variant:'reconstruction',recordedAudio:cityBed?.stats(),running,paused,view,completed:completed(),stage:mission?.stage,stageId:mission?.stageId,objective:L.STAGES[mission?.stage??0]?.label,characterId,choice,time:game?.time,missionTime,
  area:game&&L.areaAt(game.player.x,game.player.z),health:game?.player.hp,shield:game?.player.shield,charges:game?.charges,
  position:game&&{x:+game.player.x.toFixed(2),z:+game.player.z.toFixed(2),elevation:+game.player.elevation.toFixed(2)},
  grapple:game?.grapple&&{...game.grapple},weapon:game?.weapon.id,ammo:game?.ammo[game.weaponIndex],enemies:game?.enemies.length,kills:game?.kills,opened:mission?.opened,done:mission?.done,reads:mission?.reads,
  hold:mission?.hold,floorSensor:mission?.floorSensor,pending:mission?.pending,groups:mission?.groups(),van:mission?.van,reading,vr:!!xr?.active,subtitlePlane:!!subtitlePlane?.visible,lamp:lampOn,blackout:blackout.zone,subtitle:subtitle&&{who:subtitle.who,text:subtitle.text},queued:subtitles.length,
  arrivalVisualWork:params.has('debug')?arrivalModels.stats():undefined,backend:renderer?rendererBackend(renderer):null,renderBudget:renderer?.frameBudget?.stats(),quality:quality.value,rig:!!playerRig,webgpuFinish,art:art?.stats(),rec04:rec04?.snapshot(),render:renderer?.info?.render}),
 // QA hooks (?debug=1): move the player, look, clear an encounter, fast-forward the mission clock, use an interaction, move the van.
 debug:params.has('debug')?{cover:()=>playerCover.snapshot(),fpsWeaponVisible:()=>!!weapon?.visible,game:()=>game,audio:()=>ambience?.stats.enemyAudio,weather:()=>ambience?.stats.weather,get scene(){return scene;},get art(){return art;},aim:()=>({yaw,pitch}),surface:()=>walkingSurface(game,{ground:m03SolNuit}),cam:(x,y,z,lx,ly,lz,fov=60,top=false)=>{debugCam=x===null?null:{x,y,z,lx,ly,lz,fov,top};if(scene.fog)scene.fog.density=debugCam?.top?0:.0050;snapCamera();},teleport:(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});snapCamera();if(game.state==='playing'){game.step(1/60,{});mission.update(1/60);}},
  look:(y,p)=>{yaw=y;pitch=p;snapCamera();},clear:()=>{game.enemies.length=0;mission.update(1/60);},
  interact:()=>{interact();return reading;},close:()=>closeDocument(),skip:seconds=>{game.time+=seconds;mission.update(1/60);},god:()=>{game.invulnerable=1e9;},
  use:id=>{const it=L.INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y||0,grounded:true,verticalSpeed:0});interact();return {reading,stage:mission.stageId};},
  van:index=>{mission.placeVan(index);},drive:seconds=>{for(let t=0;t<seconds;t+=1/30){const v=mission.van;game.enemies.length=0;Object.assign(game.player,{x:v.x+3,z:v.z+3,elevation:0});game.step(1/30,{});mission.update(1/30);}return mission.stageId;},
  endScene:()=>finishMission(),cine:()=>endCine,portal:(x,z)=>art.openPortal(x,0,z,{charge:30}),view:()=>changeView(),lamp:()=>toggleLamp(),vr:()=>xr.enter()}:null
});
if(params.get('manual')!=='1'){startButton.disabled=true;void boot();}

window.addEventListener('pagehide',e=>{if(!e.persisted){arrivalModels.clear();defenses?.dispose();collapseAudio.stop();art?.collapse.dispose();arrivalPresentation?.dispose();rec04?.dispose();cityBed?.dispose();ambience?.dispose();}});

