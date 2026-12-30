import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(5);
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {createM05ContactRoute,M05_CONTACT_SECONDS} from './m05-contact-route.js';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js?v=1';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {mountCampaignGuards} from './campaign-human-guards-nano.js?v=nano-v2-2';
let ordreHumains=null;
import {applyWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {shadowsEnabled,shadowAppearance} from './shadow-options.js';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {mergeGeometries} from './vendor/addons/utils/BufferGeometryUtils.js';
import {makeCerbereArena} from './m05-cerbere-arena.js?v=m05-arena-2';
import {makeCerbereModel} from './m05-cerbere-model.js?v=cerbere-1';
import {missionCountdown} from './mission-countdown.js';
import {compactMissionArt} from './mission-quality.js';
import {showMissionFailure} from './mission-failure.js';
import {creatorMode} from './creator-mode.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {prepareMissionQuality,rememberMissionQuality,usesLightMissionArt,missionQualityURL,compactAutoCanvas} from './mission-quality.js';
import {createAcoustics,mix as acousticMix,acousticFlags} from './ligne9-acoustics.js?v=hf-n5-v1';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
let arrivalPresentation=null;
import {addHideoutDebrief} from './hideout-links.js';
import {nanoSnapshot} from './nano-forge.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {campaignHeroMotion} from './campaign-hero-motion.js';
import {createLevelFluidity,writeText} from './level-fluidity.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {rendererBackend,rendererLabel} from './renderer-policy.js';
import {createSupplyPickup} from './power-props.js';
import {createHologramComms} from './hologram-comms.js';
import {levelArrow,arrowGuidance} from './objective-arrow.js';
import {setScreenMusic,screenMusicSnapshot} from './menu-music.js';
import {walkingSurface} from './surface-steps.js';
import {m05GroundSurface} from './m05-floor-finish.js?v=p9-v89';
// PINK WARS — « LIGNE 9 · LA LIGNE NOYÉE », campaign chapter 05 (Tome II M05, Acte II « Sous la ville »).
// Same production simulation as the missions (ArenaGame + armour layer), weapons, gloves, Shadow Unit rig,
// controls, HUD and WebXR as M02 and the Couronne HELIX; new world (ligne9-layout.js / ligne9-art.js), a full
// mission flow (ligne9-mission.js) and a subtitled script with readable documents (ligne9-story.js).
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,segmentBox,traceEnemyHit} from './game-logic.js?v=p9-v84';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {createWeaponFeel} from './weapon-feel.js';
import {playEnemyEvent,loadRealLaserSample,loadCombatSamples,playLaserShot,playWeaponAction,playLaserImpact,setLaserAudioEnabled} from './laser-sound.js';
import {aimSensitivity,magnifiedFov,flatSightPose} from './optics.js';
import {weaponOptic,buildGun,attachViewmodelLight} from './weapons.js';
import {graphicsProfile,renderPixelRatio} from './renderer-policy.js';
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
import * as L from './ligne9-layout.js';
import {createLigne9Art} from './ligne9-art.js?v=pw-water-2-p9-v89-optique-1-hf-n5-v1-p9-cc0-obj-v3-architecture-blender-2-crue';
import {createLigne9Mission,ESCAPE_SECONDS} from './ligne9-mission.js?v=p9-fluidite-1';
import {rasterizeCampaignGround,createArrivalModelWarmup,createArrivalShaderWarmup,primeCampaignEnemyTemplates} from './campaign-encounter-performance.js';
import {linesFor,lineSeconds,LOGS,ENDING,SPEAKERS} from './ligne9-story.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const characterId=params.get('character')==='ghju'?'ghju':'lylu';
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
const shade=$('shade'),startButton=$('start'),status=$('status'),quality=$('quality'),hud=$('hud');
const activeQuality=prepareMissionQuality(quality,params);
let compactByDefault=false;
const low=()=>usesLightMissionArt(activeQuality)||compactByDefault;
let canvas=$('game'),renderer,scene,camera,game,weapon,art,clock=0,running=false,started=false,fluidity,framePending=false,recovering=false,bootStep='modules';
let yaw=0,pitch=0,noticeUntil=0,hitUntil=0,paused=false,view=readPreferredView(),aimBlend=0,mouseAim=false,playerRig=null,touchControls=null;
let jumpQueued=false,crouchQueued=false,firePressQueued=false,heldFire=false,weaponReady=false,audioCtx=null;
let combatEffects=null,companion=null,ambience=null,localAcoustics=null,companionSkills=null,skillMenu=null,enemyFactory=null,armorFx=null,combatHud=null;
let meleeQueued=false,chargeQueued=false,touchSprinting=false,xr=null,fallbackGun=null,fallbackHand=null;
let enemyDestructionFX=null;
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});
let reading=null,lamp=null,lampMode='auto',lampOn=false,subtitlePlane=null,lampMapProfile=null,lampMapAt=-Infinity,lampFlagAt=-Infinity;
const weaponFeel=createWeaponFeel(),pinkControls=createPinkWarsInput(),fireInput=createFireBuffer();
let enableAudio=true;try{enableAudio=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
const heroAudio=createHeroCapabilityAudio(()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null);
let cerbereHUD=null,cerbereArenaArt=null;
function updateCerbereHUD(boss){
 if(!boss){if(cerbereHUD)cerbereHUD.root.hidden=true;return;}
 if(!cerbereHUD){
  const root=document.createElement('section'),name=document.createElement('b'),hint=document.createElement('div'),meter=document.createElement('meter');
  root.setAttribute('aria-label','État du boss CERBÈRE-Ω');
  Object.assign(root.style,{position:'fixed',bottom:'max(1.05rem,env(safe-area-inset-bottom))',left:'50%',transform:'translateX(-50%)',width:'min(300px,50vw)',padding:'.38rem .63rem',background:'#14141bea',color:'#ffe2cb',border:'1px solid #98694a',font:'600 .72rem system-ui',pointerEvents:'none',zIndex:'6'});
  meter.style.width='100%';meter.setAttribute('aria-label','Intégrité de CERBÈRE');root.append(name,meter,hint);document.body.append(root);
  cerbereHUD={root,name,meter,hint};
 }
 const {root,name,meter,hint}=cerbereHUD;root.hidden=false;
 name.textContent=boss.name+' · PHASE '+boss.phase+'/3';meter.max=boss.maxHp;meter.value=Math.max(0,boss.hp);
 hint.textContent=boss.mode==='warn'?'CHARGE IMMINENTE':boss.phase===1?(boss.drones?'Neutralise les drones ('+boss.drones+')':'Vise les deux pattes avant'):boss.mode==='down'?(boss.phase===2?'Ventre exposé':'Cœur exposé'):'Esquive la charge pour ouvrir le blindage';
}
const keys=new Set(),enemyMeshes=new Map(),shotMeshes=new Map(),pickupMeshes=new Map();
const traversal=L.createTraversal();
traversal.navigation={rasterizeSolid:rasterizeCampaignGround};
let arrivalWarmup=null;
let collisions=L.buildCollisions(),mission=null,missionTime=0,shotsFired=0,hits=0;
const completed=()=>!!mission?.completed;
const heroName=characterId==='lylu'?'LYLU':'GHJU';

const pauseMenu=createPauseMenu({title:'05 — LA LIGNE NOYÉE / LIGNE 9',canOpen:()=>started&&!completed()&&!reading,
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
  setLaserAudioEnabled(audioCtx,true);void loadRealLaserSample(audioCtx);void loadCombatSamples(audioCtx);void loadPortalSamples(audioCtx);ambience=createAmbience(audioCtx,{chapter:'ligne9',localVentilation:true});localAcoustics=createAcoustics(audioCtx);

 }catch(error){console.warn('Ligne 9 audio',error);}
}
document.addEventListener('pointerdown',audioReady,{once:true,capture:true,passive:true});
document.addEventListener('keydown',audioReady,{once:true,capture:true});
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
  else if(kind==='cerbere-enter'){tone('triangle',83,38,1.26,0,.62);tone('sawtooth',137,49,.46,.39,.27);}
  else if(kind==='cerbere-warning'){tone('triangle',130,267,.45,0,.53);tone('sine',70,105,.57,0,.50);}
  else if(kind==='cerbere-phase'){tone('triangle',165,48,.65,0,.57);tone('triangle',290,69,.38,.16,.38);}
  else if(kind==='cerbere-defeated'){tone('triangle',100,26,.93,0,.72);}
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
 if(!subtitle&&subtitles.length){const line=subtitles.shift();subtitle={...line,left:lineSeconds(line.text)};drawSubtitle(subtitle);}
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
 const log=LOGS[id];if(!log)return;
 reading=id;heldFire=false;mouseAim=false;fireInput.reset();keys.clear();touchControls?.reset();document.exitPointerLock?.();
 if(xr?.active){xr.showJournal({stamp:'LIGNE 9 · DOCUMENT TROUVÉ',title:log.title,lines:log.body,footer:'Gâchette sur le bouton pour reprendre.'},()=>closeDocument());return;}
 $('doc-title').textContent=log.title;const body=$('doc-body');body.innerHTML='';
 for(const paragraph of log.body){const p=document.createElement('p');p.textContent=paragraph;body.append(p);}
 $('doc').hidden=false;
}
function closeDocument(){
 if(!reading)return;reading=null;$('doc').hidden=true;
 if(!touchControls?.root&&!xr?.active&&running)canvas.requestPointerLock?.().catch?.(()=>{});
}

// ---------- World ----------
function createWorld(){
 cerbereArenaArt=makeCerbereArena(T,mergeGeometries);cerbereArenaArt.visible=false;scene.add(cerbereArenaArt);
 arrivalPresentation?.dispose();arrivalPresentation=createCampaignArrivalPresentation(T,scene,{renderer,low:low()||navigator.maxTouchPoints>1,getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio&&running&&!paused});
 art=createLigne9Art(T,scene,{webgpu:!!renderer.backend?.isWebGPUBackend,onPortalClose:source=>{if(enableAudio)playPortalLaser(audioCtx,'close',{source,listener:game?.player||{},yaw});},quality:low()?'low':'normal',camera});
 art.build(collisions);
 // Head lamp of the AEGIS helmet: on automatically in the dark, L to force it.
 lamp=new T.SpotLight(0xf4f1e6,0,36,.46,.6,1.15);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);camera.add(lamp);camera.add(lamp.target);
 lamp.shadow.mapSize.set(768,768);lamp.shadow.camera.near=.15;lamp.shadow.camera.far=23;lamp.shadow.normalBias=.023;lamp.shadow.autoUpdate=false;
 const sc=document.createElement('canvas');sc.width=1024;sc.height=200;const tex=new T.CanvasTexture(sc);tex.colorSpace=T.SRGBColorSpace;
 subtitlePlane=new T.Mesh(new T.PlaneGeometry(.62,.121),new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
 subtitlePlane.userData.canvas=sc;subtitlePlane.position.set(0,-.16,-1.05);subtitlePlane.renderOrder=101;subtitlePlane.visible=false;subtitlePlane.frustumCulled=false;camera.add(subtitlePlane);
}
function enemyMaterials(){
 const m=(c,r=.6,me=.4)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me}),g=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 return {monster:m(0x3d4955,.62,.48),monsterFace:m(0x0b1119,.5,.4),cyan:g(0x3acddd),rose:g(0xff4fa1),violet:g(0x4ba8ff),pale:g(0xc2e5eb)};
}
function setupPlayer(){
 game=new ArenaGame(collisions,Math.random,traversal,characterId);game.playerCeiling=createSceneCeilingProbe(T,scene);game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:5});game.campaignArrivalPolicy=true;game.contactPath=createM05ContactRoute();game.contactMemory=M05_CONTACT_SECONDS;game.enableArmorShield();game.enableProjectedShields();
 mission=createLigne9Mission({game,characterId,tide:!!art.watch,hooks:{
  setObstacles:list=>{collisions=list;},openPortal:(x,y,z,o)=>{lastPortalSource={x,y,z};},
  setDoor:(id,state)=>art.setDoor(id,state),setWater:(id,state,progress)=>art.setWater(id,state,progress),setValve:(id,v)=>art.setValve(id,v),setTrolley:(enabled,state,progress)=>art.setTrolley(enabled,state,progress),hasTrolley:()=>art.hasTrolley(),setPower:(zone,state)=>art.setPower(zone,state),
  reveal:on=>art.reveal(on),flood:on=>art.flood(on,clock),emerge:()=>{},
  cue,notice:text=>notice(text,4),say,stage:showStage,finish:finishMission,clear:clearVisuals}});
 const lylu=characterId==='lylu',mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const heroGlow=glow(lylu?0x4da8ff:0xff4fa1);
 const pm={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),
  armor:mat(lylu?0x356fa6:0xb64472,.38,.72),armorLight:mat(lylu?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),rose:heroGlow,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
 const gloves={astraHero:characterId,fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:heroGlow,accent:pm.cyan,metal:pm.iron};
 fallbackGun=()=>buildGun({mats:pm,gloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}});
 fallbackHand=()=>createGlove(gloves,{sleeve:false});
 try{weapon=buildGun({mats:pm,gloves,makeFlash:()=>{const o=new T.Mesh(new T.SphereGeometry(.07,8,6),heroGlow);o.visible=false;return o;}});weapon.userData.setVariant(game.weaponIndex);}
 catch(error){console.warn('Ligne 9 / arme simplifiée',error);weapon=new T.Group();Object.assign(weapon.userData,{index:0,setVariant(index){this.index=index;},setCombatState(){}});}
 camera.add(weapon);weapon.position.set(.19,-.24,-.56);
 attachViewmodelLight(camera,{rim:characterId==='lylu'?0x5fb0ff:0xff6fb8});
 combatEffects=createCampaignCombatEffects(T,scene,characterId);
 companion=createCampaignPlayerCompanion(T,scene,characterId);
 companionSkills=createCompanionSkills({characterId,mission:5,mode:'campaign'});
 skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),onUse:id=>companionSkills.use(id,{game,...aimRay()}),
  onChange(open){heldFire=false;keys.clear();fireInput.reset();touchControls?.reset();if(open)document.exitPointerLock?.();}});
 armorFx=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>playerRig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!reading&&!skillMenu?.isOpen,low:low(),accent:lylu?0x80baff:0xef91b4,listener:()=>game.player,
  audio:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
 try{enemyFactory=createEnemyFactory(enemyMaterials());}catch(error){console.warn('Ligne 9 / ennemis simplifiés',error);}
 arrivalWarmup=createArrivalModelWarmup(buildEnemyActor,o=>{
  if(o.userData.dispose)o.userData.dispose();else o.dispatchEvent({type:'removed'});
 },{limit:navigator.maxTouchPoints>1?4:8,prepare:createArrivalShaderWarmup(renderer,scene,camera)});
}
function lookFrom(cp){yaw=cp.yaw||0;pitch=-.04;}

// ---------- Mission presentation (rules in ligne9-mission.js) ----------
function startMission(){playerCover.show(false);
 subtitles.length=0;subtitle=null;comms.clear();for(const it of L.INTERACTIONS)art.markDone(it.id,false);
 art.watch?.reset();mission.start();lookFrom(L.START);missionTime=0;shotsFired=0;hits=0;
}
function clearVisuals(){
 arrivalPresentation?.reset();arrivalWarmup?.reset();
 for(const o of enemyMeshes.values())scene.remove(o);enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();
 for(const o of shotMeshes.values())scene.remove(o);shotMeshes.clear();
 for(const o of pickupMeshes.values()){o.userData.dispose?.();scene.remove(o);}pickupMeshes.clear();
 combatEffects?.reset();companion?.reset?.();
}
function interact(){
 if(!running)return;if(reading){closeDocument();return;}
 if(!paused&&ordreHumains?.collectNearby())return;
 const it=mission.interact();if(!it)return;audioReady();if(enableAudio&&audioCtx)playWorldControl(audioCtx,it,{layout:L,player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});if(!it.id.startsWith('vanne'))art.markDone(it.id);
 // Documents, and the two proofs and the relay log, open as readable pages.
 const log=it.log||(LOGS[it.id]?it.id:null);if(log)openDocument(log);
}
function syncDevices(){
 // Devices already used (checkpoint restarts reset partial progress) and those usable now.
 const done=new Set([...mission.done,...mission.reads]);
 for(const it of L.INTERACTIONS){const isDone=it.log?mission.reads.includes(it.log):done.has(it.id)||(it.id==='tableau'&&mission.stage>L.STAGE_INDEX.courant)||(it.id==='pompe-a'&&mission.done.includes('pompeA'))||(it.id==='pupitre-p9'&&mission.done.includes('pompes'))||(it.id==='ecluse'&&mission.done.includes('ecluse'));art.markDone(it.id,isDone);}
}
function finishMission(){playerCover.show(false);
 running=false;ambience?.pause?.();localAcoustics?.mute();document.exitPointerLock?.();closeDocument();
 status.textContent='';shade.style.display='grid';shade.classList.add('ended');document.body.classList.add('pw-shaded');
 addHideoutDebrief($('panel-text').parentElement,{level:5,characterId,game});
}
function missionLost(){playerCover.show(false);
 running=false;document.exitPointerLock?.();closeDocument();
 if(xr?.active)void xr.exit().catch(()=>{});
 shade.style.display='none';shade.classList.add('lost');startButton.disabled=false;
 showMissionFailure({onResume:()=>startButton.click()});
}

// ---------- Camera, weapon and rig ----------
function snapCamera(){
 if(view!=='third'||xr?.active){playerCover.show(false);resetShoulderBoom(camera);}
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
  const room=L.ROOMS.find(r=>r.id===L.roomAt(p.x,p.z)),ceiling=room&&room.id!=='rue'?room.ceiling-.3:Infinity;
  start.y=Math.max(p.elevation+.35,start.y);end.y=Math.max(p.elevation+.35,end.y);
  const nearest=smoothShoulderBoom(camera,shoulderClearance(start,end,collisions),game.time,start);
  camera.position.set(start.x+(end.x-start.x)*nearest,Math.min(ceiling,Math.max(p.elevation+.35,start.y+(end.y-start.y)*nearest)),start.z+(end.z-start.z)*nearest);
 }
 if(view==='fps')applyFPSCameraMotion(camera,game,{tracked:!!xr?.active});camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
 weapon.visible=view==='fps';if(playerRig?.model)playerRig.model.root.visible=view==='third';
}
function changeView(next=view==='fps'?'third':'fps'){
 if(xr?.active)return false;
 const selected=normalizeView(next);
 if(!playerRig&&selected==='third'){notice('PERSONNAGE SHADOW UNIT EN COURS DE CHARGEMENT');return false;}
 view=selected;savePreferredView(view);snapCamera();return true;
}
function toggleLamp(){lampMode=lampMode==='auto'?(lampOn?'off':'on'):lampMode==='on'?'off':'on';notice(lampMode==='on'?'LAMPE FRONTALE ALLUMÉE':'LAMPE FRONTALE ÉTEINTE',1.6);}
function updateLamp(dt){
 const want=lampMode==='on'||(lampMode==='auto'&&art.dark(game.player.x,game.player.z));
 if(want!==lampOn&&lampMode==='auto'&&want)notice('LAMPE FRONTALE · L POUR L’ÉTEINDRE',2.2);
 lampOn=want;lamp.intensity+=((lampOn?70:0)-lamp.intensity)*Math.min(1,dt*8);
 // In the headset, the lamp follows the head.
 const eye=xr?.active?renderer.xr.getCamera():null;
 if(eye&&lamp.parent!==scene){scene.add(lamp);scene.add(lamp.target);}
 if(!eye&&lamp.parent!==camera){camera.add(lamp);camera.add(lamp.target);lamp.position.set(.12,.05,0);lamp.target.position.set(0,-.4,-6);}
 if(eye){const f=new T.Vector3();eye.getWorldPosition(lamp.position);eye.getWorldDirection(f);lamp.target.position.copy(lamp.position).addScaledVector(f,6);lamp.target.updateMatrixWorld();}
 const cast=!!(lampOn&&lampMapProfile&&localShadowMapsAllowed(lampMapProfile,activeQuality)&&shadowsEnabled()&&!eye&&!renderer.frameBudget?.stats?.().shadowsSuppressed);
 const switched=cast!==lamp.castShadow;
 lamp.castShadow=renderer.shadowMap.enabled=cast;
 if(cast&&(switched||clock-lampFlagAt>.9)){applyWorldShadows(scene);lampFlagAt=clock;}
 if(cast&&(switched||clock-lampMapAt>.18)){
  const style=shadowAppearance();lamp.shadow.intensity=style.intensity;lamp.shadow.radius=style.radius;
  lamp.shadow.needsUpdate=renderer.shadowMap.needsUpdate=true;lampMapAt=clock;
 }
}
async function loadAuthenticSoldier(){
 if(weaponReady)return;weaponReady=true;
 try{
  const model=await installPinkWarsSoldier(T,scene,characterId,enemyMaterials());
  playerRig=model;model.model.root.visible=view==='third';model.model.setWeapon(game.weaponIndex);
  const canonicalGun=model.createGun();canonicalGun.userData.setVariant(game.weaponIndex);
  weapon.removeFromParent();weapon=canonicalGun;camera.add(weapon);weapon.position.set(.19,-.24,-.56);snapCamera();
 }catch(error){console.warn('Ligne 9 / personnage Shadow Unit optionnel',error);}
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
 }catch(error){console.warn('Ligne 9 / animation',error);scene.remove(model.root);playerRig=null;}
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

function buildEnemyActor(e){
 let model;
 try{model=e.cerbere?makeCerbereModel(T):enemyFactory?.create(e.elite,e.ranged,e.form);}catch(err){console.warn('Ligne 9 / modèle ennemi',err);}
 if(!model){model=new T.Group();const body=new T.Mesh(new T.CapsuleGeometry(.39,1.05,5,8),shotMaterial.hostile);body.position.y=1.04;model.add(body);}
 if(e.boss&&!e.cerbere)model.scale.setScalar(1.25);
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 return model;
}
function updateActors(dt){
 if(cerbereArenaArt){
  const p=game.player;cerbereArenaArt.visible=p.x>37.5&&p.z>68.5&&p.z<94.5;
 }
 const live=new Set();
 for(const e of visibleCampaignEnemies(game)){
  live.add(e.id);let model=enemyMeshes.get(e.id);
  if(!model){model=arrivalWarmup.take(e);enemyMeshes.set(e.id,model);scene.add(model);}
  model.position.set(e.x,e.elevation,e.z);model.rotation.y=e.yaw||0;model.userData.animate?.(clock,e.phase,true,e,game.time);enemyDestructionFX?.mark(e,model,dt);
 }
 for(const [id,o] of enemyMeshes)if(!live.has(id)){
    const dead=game.events?.some(event=>event.type==='kill'&&event.id===id);
    if(dead&&enemyDestructionFX)enemyDestructionFX.kill(o,{id,form:o.userData.form,x:o.position.x,z:o.position.z,groundY:robotFallGround(game,o.position.x,o.position.y,o.position.z)});
    else scene.remove(o);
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
 // Reading a document pauses the world; any action button closes it.
 if(reading){playerCover.show(false);if(controls.interact||controls.pause||controls.fire||controls.jump)closeDocument();updateHUD();return;}
 if(controls.companion)skillMenu?.setOpen(!skillMenu.isOpen);
 if(skillMenu?.isOpen){playerCover.show(false);return;}
 if(combatHud?.isOpen){playerCover.show(false);heldFire=false;firePressQueued=false;keys.clear();fireInput.reset();touchControls?.reset();combatHud.update(game);return;}
 const touch=touchControls?.state||{x:0,z:0,lookX:0,lookY:0,fire:false,aim:false};
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 yaw-=(controls.lookX*1.8+touch.lookX*1.8)*sensitivity*dt;
 pitch=clamp(pitch-(controls.lookY+touch.lookY)*1.35*sensitivity*dt,-.85,.7);
 yaw-=(touch.lookDX||0)*TOUCH_LOOK_YAW*sensitivity;pitch=clamp(pitch-(touch.lookDY||0)*TOUCH_LOOK_PITCH*sensitivity,-.85,.7);touch.lookDX=touch.lookDY=0;
 yaw-=(touchControls?.step(dt)||0)*TOUCH_LOOK_HOLD*sensitivity; // Rotation continue, controle tactile iPhone
 yaw=meleeCameraYaw(game,yaw,dt);
 const x=controls.moveX+touch.x,z=controls.moveZ+touch.z;
 const aiming=!!weaponOptic(game.weapon)&&game.reloadRemaining<=0&&(mouseAim||touch.aim||controls.aim);
 aimBlend+=(Number(aiming)-aimBlend)*(1-Math.exp(-dt*14));document.body.classList.toggle('aiming',aiming);
 const sprint=!aiming&&(controls.sprint||touchSprinting||touch.sprint);
 if(controls.pause){pauseMission();return;}
 if(controls.next)game.cycleWeapon();
 if(controls.reload)game.reload();
 if(controls.interact)interact();
 if(reading)return;
 const crouchToggle=controls.crouchToggle||crouchQueued;crouchQueued=false;
 const jumpPressed=jumpQueued||controls.jumpPressed;
 const jump=controls.jump||touch.jump||jumpQueued;jumpQueued=false;
 game.nextWave=Infinity;game.toSpawn=0;
 const coverMove=playerCover.step(game.player,game.obstacles,{dt,x,z,yaw,allow:view==='third'&&!!playerRig&&!xr?.active&&game.grapple?.phase==='idle',jump,aim:mouseAim||touch.aim||controls.aim||heldFire||touch.fire||controls.fire});
 if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
 game.step(dt,{coverMove,x,z,yaw,moveYaw:xc?.moveYaw??yaw,xrRunBlend:xc?.runBlend,xrSprintGrip:xc?.sprintGrip,xrAim:xc?.aim,gamepadMoving:controls.gamepadMoving,gamepadRunBlend:controls.gamepadRunBlend,touchMoving:!xc&&!!(touch.x||touch.z),sprint:!coverMove&&sprint,jump,jumpPressed,crouchToggle});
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
  if(e.type==='hit'){hits++;hitUntil=clock+.12;}
  if(e.type==='damage')$('damage').style.boxShadow='inset 0 0 105px #c52c5e77';
  if(e.type==='weapon')weaponFeel.reset();
  if(e.type==='reload'&&!e.nanites&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-out');}catch{}
  if(e.type==='reloaded'&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-ready');}catch{}
  if(e.type==='impact'&&!e.splash&&!e.launcher&&audioCtx)try{playLaserImpact(audioCtx,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});}catch{}
  if(e.type==='over')missionLost();
 }
 if(running){mission.update();art.watch?.update(game,mission,notice);}
 combatEffects?.update(game,dt,camera);armorFx.update(game,dt);
 companion?.update(dt,{game,camera,active:false,escort:running,reloadGun:running?(view==='third'?playerRig?.model.gun:weapon):null});companionSkills?.update(dt,{game});companionSkills?.flushEffects(armorFx);skillMenu?.refresh();
 ambience?.update(dt,{acousticGame:game,active:running&&enableAudio&&!document.hidden,position:game.player,moving:Math.hypot(x,z)>.1,grounded:game.player.grounded,elevation:game.player.elevation,yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor,ground:m05GroundSurface}),head:xr?.active?renderer.xr.getCamera(camera).position:null},surface:()=>walkingSurface(game,{ground:m05GroundSurface}),shelter:acousticMix(game.player).shelter});
 localAcoustics?.update(dt,{active:running&&enableAudio,player:game.player,yaw,done:acousticFlags(mission,art.stats().flooding),obstacles:collisions,trace:segmentBox});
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
const armorTouch=(kind,value)=>{if(kind==='sprint'){touchSprinting=!!value;return;}if(!running||paused)return;audioReady();if(kind==='melee')meleeQueued=true;else if(kind==='charge')chargeQueued=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();else if(kind==='interact')interact();else if(kind==='crouch')crouchQueued=true;};
let lastDevices='';
function updateHUD(){
 updateCerbereHUD(running&&!reading?mission.boss:null);
 (combatHud ||= mountCombatHud({aimView:()=>({camera,view,active:running&&!paused&&!reading&&!xr?.active}),characterId,onAction:armorTouch})).update(game);
 const it=reading?null:mission.nearInteraction(),stageInfo=L.STAGES[mission.stage];combatHud.setContext(it?.label);
 combatHud.setObjective({guided:true,guidance:levelArrow(L.INTERACTIONS,mission,game.player,yaw),label:'LIGNE 9 · '+(L.ROOMS.find(r=>r.id===L.roomAt(game.player.x,game.player.z))?.label||'La Ligne Noyée'),detail:mission.mechanic?.type==='valve'?'MANŒUVRE VANNE · '+Math.round(mission.mechanic.progress*100)+' %':mission.mechanic?.type==='trolley'?'CHARIOT · '+Math.round(mission.mechanic.progress*100)+' %':stageInfo?.label||''});
 $('prompt').style.display=it?'block':'none';if(it)writeText($('prompt'),'F / R3 · '+it.label);
 if(clock>noticeUntil)$('notice').style.display='none';
 $('crosshair').style.filter=clock<hitUntil?'drop-shadow(0 0 7px #ffffff) brightness(3)':'';
 // Hold and escape countdowns.
 const hold=mission.hold,escape=mission.escape,timer=$('timer');
 const title=hold?{pompeA:'AMORÇAGE POMPE A',pompes:'DÉMARRAGE POMPES P9',ecluse:'OUVERTURE DE L’ÉCLUSE'}[hold.name]:'L’EAU REMONTE · POSTE ORME';
 missionCountdown(timer,hold||escape!==null?{key:hold?.name??'escape',title,remaining:hold?.remaining??escape,danger:!hold}:null,
  {now:game.time,complete:key=>key==='escape'?game.state!=='playing':mission.done.includes(key)});
 const available=L.INTERACTIONS.filter(i=>!i.log&&mission.available(i.id)).map(i=>i.id),key=available.join(',')+'|'+mission.done.length+'|'+mission.reads.length+'|'+mission.stage;
 if(key!==lastDevices){lastDevices=key;art.setAvailable(available);syncDevices();
  art.setPumps(mission.done.includes('pompes')?'running':hold?.name==='pompes'?'starting':'off');}
}

// ---------- Loop, pause, boot ----------
function animation(t,frame){
 if(!running||paused||reading||xr?.active||skillMenu?.isOpen||combatHud?.isOpen)suitLock.clear();
 if(started)setScreenMusic(running&&!paused&&!reading&&!skillMenu?.isOpen&&game?.state==='playing'?'gameplay':'paused',5,undefined,{game,dialogue:!!subtitle});
 if(xr?.active&&!frame)return;
 if(!xr?.active)requestAnimationFrame(animation);
 const dt=fluidity.tick(t,!!xr?.active);
 if(!renderer||!scene)return;
 if(xr?.active)xr.input(frame,dt);
 skillMenu?.setVisible(started&&running&&!reading);clock+=dt;
 if(running)try{
  const slice=fluidity.slices(dt);
  for(let i=0;running&&i<slice.count;i++)gameTick(slice.dt);
 }catch(error){
  console.error('Ligne 9 / simulation',error);running=false;shade.style.display='grid';status.textContent='Erreur : '+(error?.message||String(error));
  startButton.disabled=false;startButton.textContent='RECOMMENCER →';
 }
 if(started){updateSubtitles(running?dt:0);updateLamp(dt);
 }
 arrivalPresentation?.sync(game,clock,(running||paused)&&!completed());
 const eye=xr?.active?renderer.xr.getCamera():camera;
 try{art.update(clock,dt,eye,game?.player,{left:mission?.escape,total:ESCAPE_SECONDS});}catch(error){console.warn('Ligne 9 / décor animé désactivé',error);art.update=()=>{};}
 if(xr?.active){xr.update(dt,weaponFeel.state,weaponFeel.state.kick>.025?.075:0);xr.renderScope();}
 if(!framePending&&!recovering){
  try{updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused&&!recovering&&!reading&&!xr?.active,walls:game?.obstacles||[],floor:game?.player?.elevation});const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(result&&typeof result.then==='function'){framePending=true;result.then(()=>{framePending=false;}).catch(err=>{framePending=false;onRenderFailure(err);});}}
  catch(err){onRenderFailure(err);}
 }
}
function onRenderFailure(error){
 if(recovering)return;console.error('Ligne 9 / rendu',error);recovering=true;running=false;shade.style.display='grid';
 const url=new URL(location.href);
 if(url.searchParams.get('renderer')!=='webgl'){status.textContent='Le rendu WebGPU a échoué. Relance en mode compatible WebGL…';url.searchParams.set('renderer','webgl');location.replace(url.href);return;}
 status.textContent='Échec du rendu : '+(error?.message||String(error));startButton.textContent='RECHARGER →';startButton.disabled=false;startButton.onclick=()=>location.reload();
}
function resize(){
 if(!renderer)return;const width=innerWidth,height=innerHeight;camera.aspect=width/height;camera.updateProjectionMatrix();
 const profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},activeQuality);
 renderer.setPixelRatio(renderPixelRatio(compactAutoCanvas(profile,activeQuality),devicePixelRatio,width,height));renderer.setSize(width,height,false);
}
function pauseMission(){playerCover.show(false);heroAudio.stop();
 combatHud?.reset();touchSprinting=false;
 if(!running||paused)return;paused=true;running=false;ambience?.pause?.();localAcoustics?.mute();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();
 touchControls?.reset();pinkControls.reset();document.exitPointerLock?.();pauseMenu.show();
}
function unpauseMission(){
 if(!paused)return;paused=false;running=true;shade.style.display='none';pauseMenu.hide(false);
 audioReady();
 if(!touchControls?.root&&!xr?.active)canvas.requestPointerLock?.().catch?.(()=>{});
}
async function boot(){
 bootStep='rendu';status.textContent='Préparation du moteur…';startButton.disabled=true;
 try{
  const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu};
  const profile=graphicsProfile(environment,activeQuality,params.get('renderer')==='webgl'||activeQuality==='low'||await immersiveRendererPreferred());
  lampMapProfile=profile;
  compactByDefault=compactMissionArt(profile,activeQuality);
  const prepared=fluidity=await createLevelFluidity({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
  canvas=prepared.canvas;renderer=prepared.renderer;
  renderer.onDeviceLost=info=>onRenderFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();onRenderFailure(new Error('Contexte WebGL perdu'));});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=false;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;renderer.pwLocalShadowBudget=true;
  bootStep='décor';status.textContent='Construction de la station Halles-Basses…';
  scene=new T.Scene();camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.06,400);scene.add(camera);enemyDestructionFX=createEnemyDestructionFX(T,scene,{camera,low:low()||profile.phone||profile.headset,maxDeaths:7,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)});
  createWorld();
  if(creatorMode(params)==='control'){
   resize();
   const {startCreatorInspection}=await import('./creator-inspection.js');
   startCreatorInspection({T,scene,camera,renderer,chapter:5,characterId,layout:L,art,onError:onRenderFailure});
   return;
  }
  bootStep='jouabilité';status.textContent='Armes, commandes et machines…';
  await art.objectUpgradeReady;
  setupPlayer();
  art.watch?.bind(game,scene,notice);
  ordreHumains=mountCampaignGuards(T,scene,game,{level:5,characterId,stage:()=>mission?.stageId??L.STAGES[mission?.stage]?.id,stages:L.STAGES,low:low(),notice,canAct:()=>running&&!paused&&!reading&&!skillMenu?.isOpen});
  await ordreHumains?.ready;
 resize();
  xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon,soldier:playerRig?.model.root,obstacles:collisions,accent:characterId==='lylu'?'#80baff':'#ef91b4',
   createGun:()=>playerRig?.createGun({sleeve:false})||fallbackGun(),createHand:()=>playerRig?createGlove(playerRig.kit.gloves,{sleeve:false}):fallbackHand()}),
   getYaw:()=>yaw,setYaw:value=>{yaw=value;},onFrame:animation,isPaused:()=>paused||game.state!=='playing',onPause:pauseMission,
   onResume:()=>{unpauseMission();pauseMenu.hide(false);},onHome:()=>location.assign('./index.html'),onExit:()=>{snapCamera();resize();requestAnimationFrame(animation);},skillsInput:args=>skillMenu?.xrInput(args)});
  $('renderer').textContent=rendererLabel(renderer);
  bootStep='premier rendu';status.textContent='Premier rendu…';
  await arrivalPresentation.prepare(renderer,camera);
  startMission();snapCamera();art.update(0,0,camera,game.player);
  await fluidity.prewarm(art.root,camera,scene);
  if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
  const templatePrep=await primeCampaignEnemyTemplates(enemyFactory,game,L,{chapter:5,compact:!!(profile.phone||profile.tablet||profile.headset||navigator.maxTouchPoints>1),headset:!!profile.headset});
  if(params.has('debug'))window.__pwEnemyTemplatePrep=templatePrep;
  bootStep='prêt';hud.hidden=false;started=true;requestAnimationFrame(animation);
  touchControls=createPinkWarsTouch(canvas,{onAimView:a=>a==='enter'?view==='third'&&!!changeView('fps'):view==='fps'&&!!changeView('third'),onFire:down=>{if(down)audioReady();heldFire=down;if(down)firePressQueued=true;},onJump:()=>{jumpQueued=true;},onInteract:()=>interact(),
   onNext:()=>game.cycleWeapon(),onReload:()=>game.reload(),onCrouch:()=>{crouchQueued=true;},onView:()=>changeView(),onPause:()=>pauseMission(),onAim:down=>{if(down)audioReady();mouseAim=down;}});
  begin();pauseMenu.setVisible(true);void loadAuthenticSoldier();
 }catch(error){
  console.error('[Ligne 9] démarrage impossible ('+bootStep+')',error);
  status.textContent='Impossible de lancer ('+bootStep+') : '+(error?.message||error);startButton.textContent='RÉESSAYER →';startButton.disabled=false;
  if(params.get('renderer')!=='webgl'){const retry=new URL(location.href);retry.searchParams.set('renderer','webgl');status.textContent+=' · Mode compatible…';location.replace(retry.href);}
 }
}
function begin(){
 running=true;paused=false;shade.style.display='none';shade.classList.remove('ended','lost');document.body.classList.remove('pw-shaded');startButton.disabled=false;
 fireInput.reset();heldFire=mouseAim=jumpQueued=crouchQueued=firePressQueued=meleeQueued=chargeQueued=false;aimBlend=0;keys.clear();pinkControls.reset();touchControls?.reset();weaponFeel.reset();
 audioReady();
 if(!touchControls?.root)canvas.requestPointerLock?.().catch?.(()=>{});
}
function retryMissionCheckpoint(){playerCover.show(false);shade.classList.remove('lost');subtitles.length=0;subtitle=null;comms.clear();art.watch?.reset();mission.restoreCheckpoint();lookFrom(L.STAGES[mission.stage].checkpoint);lastDevices='';begin();}
startButton.addEventListener('click',()=>{
 audioReady();
 if(!started){startButton.disabled=true;boot();return;}
 if(shade.classList.contains('lost')){retryMissionCheckpoint();return;}
 if(completed()){startMission();}
 begin();
});
$('doc-close').addEventListener('click',()=>closeDocument());
quality.addEventListener('change',()=>{if(!started)return;const next=rememberMissionQuality(quality.value);if(next)location.assign(missionQualityURL(location.href,next));});
window.addEventListener('resize',resize);
window.addEventListener('keydown',e=>{
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;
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
 yaw-=e.movementX*.004*sensitivity;pitch=clamp(pitch-e.movementY*.004*sensitivity,-.85,.7);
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
 yaw-=(e.clientX-dragX)*.004*sensitivity;pitch=clamp(pitch-(e.clientY-dragY)*.004*sensitivity,-.85,.7);dragX=e.clientX;dragY=e.clientY;
});
for(const name of ['pointerup','pointercancel'])window.addEventListener(name,e=>{if(e.button===0||e.pointerId===dragPointer){heldFire=false;dragPointer=null;}if(e.button===2)mouseAim=false;});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement)heldFire=false;});

window.__PINK_LIGNE9=Object.freeze({
 snapshot:()=>({watch:art?.watch?.snapshot(),humans:ordreHumains?.stats(),nano:nanoSnapshot(game),level:L.LEVEL_ID,aaaRevision:'m05-sols-v2',acoustics:localAcoustics?.stats(),running,paused,completed:completed(),stage:mission?.stage,stageId:L.STAGES[mission?.stage??0]?.id,objective:L.STAGES[mission?.stage??0]?.label,characterId,time:game?.time,missionTime,
  room:game&&L.roomAt(game.player.x,game.player.z),health:game?.player.hp,shield:game?.player.shield,charges:game?.charges,
  position:game&&{x:+game.player.x.toFixed(2),z:+game.player.z.toFixed(2),elevation:+game.player.elevation.toFixed(2)},
  weapon:game?.weapon.id,ammo:game?.ammo[game.weaponIndex],enemies:game?.enemies.length,kills:game?.kills,opened:mission?.opened,drained:mission?.drained,done:mission?.done,reads:mission?.reads,
  mechanic:mission?.mechanic,trolley:mission?.trolley,boss:mission?.boss,hold:mission?.hold,escape:mission?.escape,pending:mission?.pending,groups:mission?.groups(),reading,vr:!!xr?.active,subtitlePlane:!!subtitlePlane?.visible,lamp:lampOn,subtitle:subtitle&&{who:subtitle.who,text:subtitle.text},queued:subtitles.length,
  backend:renderer?rendererBackend(renderer):null,rig:!!playerRig,art:art?.stats(),render:renderer?.info?.render}),
 // QA hooks: move the player, look, clear an encounter, fast-forward the mission clock.
 debug:params.has('debug')?{arrivalWarmup:()=>arrivalWarmup?.stats(),cover:()=>playerCover.snapshot(),game:()=>game,aim:()=>({yaw,pitch}),surface:()=>walkingSurface(game,{ground:m05GroundSurface}),teleport:(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});snapCamera();},look:(y,p)=>{yaw=y;pitch=p;snapCamera();},clear:()=>{game.enemies.length=0;},
  interact:()=>{interact();return reading;},close:()=>closeDocument(),skip:seconds=>{game.time+=seconds;mission.update();},god:()=>{game.invulnerable=1e9;},
  portal:(x,z)=>art.openPortal(x,0,z,{charge:30}),emerge:(x,z)=>art.emerge(x,z),view:()=>changeView(),lamp:()=>toggleLamp(),vr:()=>xr.enter()}:null
});
if(params.get('manual')!=='1'){startButton.disabled=true;void boot();}

window.addEventListener('pagehide',e=>{if(!e.persisted){arrivalPresentation?.dispose();localAcoustics?.dispose();ambience?.dispose();}});

