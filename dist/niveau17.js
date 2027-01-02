import {showMissionInterruption} from './mission-outcome.js';
import {campaignVoiceSeconds} from './campaign-voice.js?v=1';
import {awaitM15StartupStage as awaitStage} from './m15-startup-budget.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(17);
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {attachM17DepartPost} from './m17-depart-post-blender.js?v=2';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {campaignGoldLook,campaignGoldPointer,campaignGoldMove} from './campaign-gold-look.js?v=80';
import {createM17ContextRecovery,createM17FlatFrameLoop,m17ContextAvailable,m17ContextCheckpointURL} from './m17-context-recovery.js?v=88';
import {m17IphoneBudget,m17RecoveryURL} from './m17-iphone-budget.js?v=1';
import {installN17GroundIndex,mountN17RenderBudget,createN17HeroPoseGate} from './n17-performance-budget.js?v=pose-v29';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js?v=1';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {mountCampaignGuards} from './campaign-human-guards-nano.js?v=nano-v2-2';
let ordreHumains=null;
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {missionCountdown} from './mission-countdown.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {compactMissionArt} from './mission-quality.js';
import {showMissionFailure} from './mission-failure.js';
import {creatorMode} from './creator-mode.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {prepareMissionQuality,rememberMissionQuality,usesLightMissionArt,missionQualityURL} from './mission-quality.js';
import {createAcoustics,mix as acousticMix} from './m17-acoustics.js?v=hf-n17-stream-1-shared-plan-v76';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
let arrivalPresentation=null;
import {loadDoorSamples,playDoorMotion} from './door-audio.js';
import {addHideoutDebrief,clearHideoutDebrief} from './hideout-links.js';
import {nanoSnapshot} from './nano-forge.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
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
// CHAPITRE 17 — the AEGIS night siege on the shared combat / input / XR engine.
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
import {createArrivalModelBudget} from './m17-arrival-model-budget.js';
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
import * as L from './m17-layout.js?v=shared-navigation-v76';
import {uprisingAt} from './m17-uprising.js';
import {createM17Art} from './m17-art.js?v=pweis-relief-1-shared-plan-v76';
import {attachM17Zones} from './m17-zones.js?v=hf-n17-stream-1';
import {createM17Mission,m17BootCheckpoint,isM17Campaign} from './m17-mission.js?v=pweis-relief-checkpoint-v2-shared-plan-v76';
import {m02bisShadowStorage} from './m02bis-handoff.js';
import {linesFor,lineSeconds,logFor,LOGS,ENDING} from './m17-story.js?v=nox-radio-1-veille-1-v3';
import {createInvestigation} from './investigation-engine.js';
import {ENQUETES} from './investigation-data.js';
import {openVeille} from './investigation-ui.js';
import {buildDepartPost} from './veille-props.js';
import {VEILLE_POST} from './m17-veille.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const characterId=params.get('character')==='lylu'?'lylu':'ghju';
const durable=(()=>{try{return localStorage;}catch{return null;}})();
const campaignRun=isM17Campaign(location.search,durable),sessionOnly=campaignRun?null:m02bisShadowStorage(durable);
const checkpointStorage=params.has('debug')?sessionOnly:durable;
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
const shade=$('shade'),startButton=$('start'),status=$('status'),quality=$('quality'),hud=$('hud');
const activeQuality=prepareMissionQuality(quality,params);
let compactByDefault=false,compactHeroTextures;
const low=()=>usesLightMissionArt(activeQuality)||compactByDefault;
let sunShadows=null,zones=null,localCollisionBudget=null,renderBudget=null;
let retryRecoveredContext=false;
const flatFrames=createM17FlatFrameLoop({draw:animation});
const liveContextRecovery=createM17ContextRecovery({onState:showContextRecovery});
let canvas=$('game'),renderer,scene,camera,game,weapon,art,clock=0,running=false,started=false,last=0,framePending=false,recovering=false,bootStep='modules',bootFailed=false,checkpointStarted=false;
let yaw=0,pitch=0,noticeUntil=0,hitUntil=0,paused=false,view=readPreferredView(),aimBlend=0,mouseAim=false,playerRig=null,touchControls=null;
const heroPoseGate=createN17HeroPoseGate();
let jumpQueued=false,crouchQueued=false,firePressQueued=false,heldFire=false,weaponReady=false,audioCtx=null;
let combatEffects=null,companion=null,ambience=null,companionSkills=null,skillMenu=null,enemyFactory=null,armorFx=null,combatHud=null;
let meleeQueued=false,chargeQueued=false,touchSprinting=false,xr=null,fallbackGun=null,fallbackHand=null;
let enemyDestructionFX=null;
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});
let reading=null,lamp=null,lampMode='auto',lampOn=false,cityBed=null,subtitlePlane=null;
// Poste de désengagement (zone calme, après l'étape « truth ») : enquête partagée entre GHJU et LYLU.
const ENQ17='ch17-guichet',LOCK17='carnet-remises';
const enquete=createInvestigation({storage:campaignRun?durable:sessionOnly});
let postProps=null,postDialog=null,lastClues=[];
const clueNote=fresh=>fresh.length?['Indice noté : '+fresh.map(c=>c.label).join(' · ')+'. Il est sur le tableau du guichet des départs.']:[];
const postLines=()=>enquete.board(ENQ17).map(c=>(c.found?'+ ':'? ')+(c.found?c.label:'à trouver'));
const weaponFeel=createWeaponFeel(),pinkControls=createPinkWarsInput(),fireInput=createFireBuffer();
let enableAudio=true;try{enableAudio=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
const heroAudio=createHeroCapabilityAudio(()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null);
const keys=new Set(),enemyMeshes=new Map(),shotMeshes=new Map(),pickupMeshes=new Map();
let traversal=null,collisions=[],mission=null,missionTime=0,shotsFired=0,hits=0;
const completed=()=>!!mission?.completed;
const heroName=characterId==='lylu'?'LYLU':'GHJU';

const pauseMenu=createPauseMenu({title:'17 — LE SOULÈVEMENT DES HOMMES',canOpen:()=>started&&!completed()&&!reading,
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
  setLaserAudioEnabled(audioCtx,true);void loadRealLaserSample(audioCtx);void loadCombatSamples(audioCtx);void loadPortalSamples(audioCtx);void loadDoorSamples(audioCtx);ambience=createAmbience(audioCtx,{chapter:'m17',localVentilation:true});
  cityBed=createAcoustics(audioCtx);
 }catch(error){console.warn('M17 audio',error);}
}
document.addEventListener('pointerdown',audioReady,{once:true,capture:true,passive:true});
document.addEventListener('keydown',audioReady,{once:true,capture:true});
// Original procedural sound design: a quiet global bed + two nearest spatial sources.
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
  else if(kind==='door'){playDoorMotion(audioCtx,'open',{id:'m17-access',style:'gate',axis:'x',centre:0,fixed:60},{listener:game.player,yaw});}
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
let uprisingLine=null;
function say(id){if(id==='s2-2'){subtitles.length=0;subtitle=null;comms.clear();return;}for(const line of linesFor(id,characterId))subtitles.push(line);}
function renderUprisingSubtitle(){
 const line=uprisingAt({hold:mission?.hold}).beat;
 if(line===uprisingLine)return;
 uprisingLine=line;comms.clear();subtitle=null;
 if(line){
  const who={'GAB-1':'gaby','CAR-14':'cara','VOSS':'voss'}[line.who],color=who==='gaby'?'#ff8fc1':who==='cara'?'#84d1ff':'#e9edd6';
  subtitle={who,text:line.text,left:Math.max(.4,line.end-line.at),speaker:{name:line.who,color}};
  drawSubtitle(subtitle);
 }
}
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
function openDocument(id,extra=[]){
 const log=logFor(id,characterId);if(!log)return;
 reading=id;heldFire=false;mouseAim=false;fireInput.reset();keys.clear();touchControls?.reset();document.exitPointerLock?.();
 if(xr?.active){xr.showJournal({stamp:log.stamp,title:log.title,lines:log.lines,footer:[log.footer,...extra].join(' ')},()=>closeDocument());return;}
 $('doc-stamp').textContent=log.stamp;$('doc-title').textContent=log.title;const body=$('doc-body');body.innerHTML='';
 for(const paragraph of log.lines){const p=document.createElement('p');p.textContent=paragraph;body.append(p);}
 const foot=document.createElement('p');foot.className='foot';foot.textContent=log.footer;body.append(foot);
 for(const line of extra){const n=document.createElement('p');n.className='foot';n.textContent=line;body.append(n);}
 $('doc').hidden=false;
}
function closeDocument(){
 if(!reading||reading==='veille')return;reading=null;$('doc').hidden=true;
 if(!touchControls?.root&&!xr?.active&&running)canvas.requestPointerLock?.().catch?.(()=>{});
}

// ---------- World ----------
function createWorld(profile){
 const phoneBudget=!!profile.iphone&&!params.has('aerial')&&creatorMode(params)!=='control';
 arrivalPresentation?.dispose();arrivalPresentation=createCampaignArrivalPresentation(T,scene,{renderer,low:low()||navigator.maxTouchPoints>1,getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio&&running&&!paused});
 art=createM17Art(T,scene,{webgpu:!!renderer.backend?.isWebGPUBackend,onPortalClose:source=>{if(enableAudio)playPortalLaser(audioCtx,'close',{source,listener:game?.player||{},yaw});},quality:low()?'low':activeQuality==='high'?'high':'normal',mobile:!!profile.phone,spatialBudget:(profile.economy||phoneBudget)&&!params.has('aerial'),compactInstances:phoneBudget,onProgress:(i,n)=>{if(!started)status.textContent='Modèles Blender · '+i+'/'+n;},loadHeroTexture:compactHeroTextures,characterId,reunion:true,accent:characterId==='lylu'?0x6fb8ff:0xff6fb4});
 art.build(L.buildCollisions());
 if(!postProps){postProps=buildDepartPost(T,{x:VEILLE_POST.x,y:VEILLE_POST.y,z:VEILLE_POST.z,yaw:VEILLE_POST.yaw});scene.add(postProps.group);attachM17DepartPost(T,postProps.group,{compact:phoneBudget||low()||(activeQuality!=='high'&&!!profile.phone)});}
 // Décors Blender des neuf zones, chargés autour du joueur (planche « Le soulèvement des hommes »).
 zones=attachM17Zones(T,scene,{floorY:L.Y,compact:phoneBudget||low()||(activeQuality!=='high'&&!!profile.phone),low:low(),renderer});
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
function setupPlayer(){
 collisions=L.buildCollisions();
 game=new ArenaGame(collisions,Math.random,traversal,characterId);game.playerCeiling=createSceneCeilingProbe(T,scene);game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:17});localCollisionBudget=installN17GroundIndex(game);game.campaignArrivalPolicy=true;game.enableArmorShield();game.enableProjectedShields();
 mission=createM17Mission({game,characterId,campaign:campaignRun,storage:checkpointStorage,pweisEnabled:!params.has('aerial')&&art.pweisEnabled(),hooks:{pweis:s=>art.setPweis(s),
  setObstacles:list=>{collisions=list;},openPortal:(x,y,z,o)=>{lastPortalSource={x,y,z};},setDoor:(id,open)=>art.setDoor(id,open),setLine:on=>art.setLine(on),adapt:spot=>art.adapt(spot),
  cue,notice:text=>notice(text,4),say,stage:showStage,finish:finishMission,clear:clearVisuals,resonance:on=>art.setResonance(on),read:id=>{const fresh=enquete.read(id);lastClues=fresh;if(fresh.length&&!L.EXPLORATION_LOGS.some(l=>l.log===id))notice('INDICE NOTÉ · '+fresh.map(c=>c.label).join(' · '),4);}}});
 const lylu=characterId==='lylu',mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const heroGlow=glow(lylu?0x4da8ff:0xff4fa1);
 const pm={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),
  armor:mat(lylu?0x356fa6:0xb64472,.38,.72),armorLight:mat(lylu?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),rose:heroGlow,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
 const gloves={astraHero:characterId,fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:heroGlow,accent:pm.cyan,metal:pm.iron};
 fallbackGun=()=>buildGun({mats:pm,gloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}});
 fallbackHand=()=>createGlove(gloves,{sleeve:false});
 try{weapon=buildGun({mats:pm,gloves,makeFlash:()=>{const o=new T.Mesh(new T.SphereGeometry(.07,8,6),heroGlow);o.visible=false;return o;}});weapon.userData.setVariant(game.weaponIndex);}
 catch(error){console.warn('M17 / arme simplifiée',error);weapon=new T.Group();Object.assign(weapon.userData,{index:0,setVariant(index){this.index=index;},setCombatState(){}});}
 camera.add(weapon);weapon.position.set(.19,-.24,-.56);
 attachViewmodelLight(camera,{rim:characterId==='lylu'?0x5fb0ff:0xff6fb8});
 combatEffects=createCampaignCombatEffects(T,scene,characterId);
 companion=createCampaignPlayerCompanion(T,scene,characterId);
 companionSkills=createCompanionSkills({characterId,mission:17,mode:'campaign'});
 skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),onUse:id=>companionSkills.use(id,{game,...aimRay()}),
  onChange(open){heldFire=false;keys.clear();fireInput.reset();touchControls?.reset();if(open)document.exitPointerLock?.();}});
 armorFx=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>playerRig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!reading&&!skillMenu?.isOpen,low:low(),accent:lylu?0x80baff:0xef91b4,listener:()=>game.player,
  audio:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
 try{enemyFactory=createEnemyFactory(enemyMaterials());}catch(error){console.warn('M17 / ennemis simplifiés',error);}
 // The Brutes being assembled on the heavy chain are the real Brute model, inert.
 try{art.dressLine?.(enemyFactory,{count:low()?3:7});}catch(error){console.warn('M17 / chaîne simplifiée',error);}
}
function lookFrom(cp){yaw=cp.yaw||0;pitch=-.04;}

// ---------- Mission presentation (rules in m17-mission.js) ----------
function startMission(){playerCover.show(false);checkpointStarted=false;
 subtitles.length=0;subtitle=null;comms.clear();for(const it of [...L.INTERACTIONS,...L.EXPLORATION_LOGS])art.markDone(it.id,false);
 mission.start({resume:params.get('resume')!=='0',deferSave:true});art.partner?.sync?.(game,mission.stage);syncDevices();lookFrom(L.STAGES[mission.stage].checkpoint);missionTime=0;shotsFired=0;hits=0;lastDevices='';clearHideoutDebrief($('panel-text').parentElement);$('home').hidden=true;
}
function clearVisuals(){
 arrivalPresentation?.reset();arrivalModels.reset();
 for(const o of enemyMeshes.values())scene.remove(o);enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();
 for(const o of shotMeshes.values())scene.remove(o);shotMeshes.clear();
 for(const o of pickupMeshes.values()){o.userData.dispose?.();scene.remove(o);}pickupMeshes.clear();
 combatEffects?.reset();companion?.reset?.();
}
function interact(){
 if(!running)return;if(reading){closeDocument();return;}

 lastClues=[];const it=mission.interact();if(!it)return;
 if(it.kind==='veille'){audioReady();openPost();return;}
 audioReady();if(enableAudio&&audioCtx)playWorldControl(audioCtx,it,{layout:L,player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});if(mission.done.includes(it.id))art.markDone(it.id);
 // Documents, and the two proofs and the relay log, open as readable pages.
 if(it.log)openDocument(it.log,clueNote(lastClues));
}
// Guichet des départs : la boîte du poste met le monde en pause (comme un document) et se ferme par ✕ / Échap.
function openPost(){
 reading='veille';heldFire=false;mouseAim=false;fireInput.reset();keys.clear();touchControls?.reset();document.exitPointerLock?.();
 const release=()=>{if(reading==='veille'){reading=null;if(!touchControls?.root&&!xr?.active&&running)canvas.requestPointerLock?.().catch?.(()=>{});}};
 if(xr?.active){
  const e=ENQUETES[ENQ17];reading='veille-xr';
  xr.showJournal({stamp:e.title,title:'Guichet des départs',lines:[e.intro,...e.notes,...postLines()],footer:'Le clavier du poste demande l’écran à plat : retire le casque pour entrer le code.'},()=>{if(reading==='veille-xr')reading=null;});
  return;
 }
 if(!postDialog){postDialog=document.createElement('dialog');postDialog.id='veille-dialog';document.body.append(postDialog);}
 openVeille({dialog:postDialog,engine:enquete,enqueteId:ENQ17,pad:true,
  onReward:r=>{if(game?.grantCharges&&enquete.claim(LOCK17))game.grantCharges(r.charges||1);},onClose:release});
}
function syncDevices(){
 const done=new Set(mission.done),reads=new Set(mission.reads);
 for(const it of [...L.INTERACTIONS,...L.EXPLORATION_LOGS])art.markDone(it.id,it.log?reads.has(it.log):done.has(it.id));
}
function finishMission(){playerCover.show(false);
 cityBed?.mute();running=false;ambience?.pause?.();cityBed?.mute();document.exitPointerLock?.();
 if(campaignRun)try{localStorage.setItem('pink-wars-last-cleared',String(Math.max(Number(localStorage.getItem('pink-wars-last-cleared'))||0,17)));}catch{}
 const minutes=Math.floor(missionTime/60),seconds=String(Math.floor(missionTime%60)).padStart(2,'0');
 $('panel-title').innerHTML='Le soulèvement des hommes';
 $('panel-text').textContent=ENDING.text[characterId];
 const docs=Object.keys(LOGS).filter(id=>mission.reads.includes(id)).length;
 $('panel-small').textContent=`Temps ${minutes}:${seconds} · Machines neutralisées ${game.kills} · Précision ${shotsFired?Math.round(hits/shotsFired*100):0} % · Mission accomplie · Archives secondaires ${docs}/4 · ${ENDING.next}`;
 startButton.textContent='REJOUER LE NIVEAU 17 →';startButton.disabled=false;status.textContent='';shade.style.display='grid';shade.classList.add('ended');document.body.classList.add('pw-shaded');
 $('home').hidden=!campaignRun;const debrief=addHideoutDebrief($('panel-text').parentElement,{level:17,characterId,game:campaignRun?game:null,record:campaignRun});
 if(campaignRun&&debrief)$('home').onclick=()=>location.assign(debrief.href);
 else if(debrief){const q=new URLSearchParams({screen:'chapters',character:characterId,quality:activeQuality});if(params.get('renderer')==='webgl')q.set('renderer','webgl');debrief.href='./index.html?'+q;debrief.textContent='Retour aux chapitres';}
}
function missionLost(){playerCover.show(false);
 if(!running)return;running=false;document.exitPointerLock?.();closeDocument();
 if(xr?.active)void xr.exit().catch(()=>{});
 shade.style.display='none';shade.classList.add('lost');startButton.disabled=false;
 showMissionFailure({onResume:()=>startButton.click(),mission:17,characterId});
}

// ---------- Camera, weapon and rig ----------
function snapCamera(){
 if(view!=='third'||xr?.active){playerCover.show(false);resetShoulderBoom(camera);}
 if(params.has('aerial')&&!xr?.active){camera.fov=57;camera.position.set(230,165,280);camera.lookAt(0,20,-40);camera.updateProjectionMatrix();camera.updateMatrixWorld(true);if(weapon)weapon.visible=false;return;}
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
 if(xr?.active)return false;
 const selected=normalizeView(next);
 if(!playerRig&&selected==='third'){notice('PERSONNAGE SHADOW UNIT EN COURS DE CHARGEMENT');return false;}
 const prior=view;if(view!==selected){resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);}view=selected;savePreferredView(view);snapCamera();
 // A paused view switch can render before another game tick. Pose once at the
 // actual current location; never advance the physics clock or a hidden stride.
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
  const model=await installPinkWarsSoldier(T,scene,characterId,enemyMaterials(),{loadHeroTexture:compactHeroTextures});
  playerRig=model;heroPoseGate.reset();model.model.root.visible=view==='third';model.model.setWeapon(game.weaponIndex);
  const canonicalGun=model.createGun();canonicalGun.userData.setVariant(game.weaponIndex);
  weapon.removeFromParent();weapon=canonicalGun;camera.add(weapon);weapon.position.set(.19,-.24,-.56);snapCamera();
 }catch(error){console.warn('M17 / personnage Shadow Unit optionnel',error);}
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
  const pose=heroPoseGate.sample({view,tracked:!!xr?.active,visible:model.root.visible});
  if(!pose.evaluate)return;
  model.animate(game.time,travel.moving,weaponFeel.state.pitch,0,Number(firing),dt,{...heroFlightFlags(game.player),...travel,presentationSnap:travel.presentationSnap||pose.snap,firing:!!firing,aim:aimBlend>.2,...tpsAimFrame(T,{camera,enabled:view==='third'&&!xr?.active,aiming:aiming3P||firing,game,enemies:activeCampaignEnemies(game)})});
 }catch(error){console.warn('M17 / animation',error);scene.remove(model.root);playerRig=null;}
}
function aimRay(){
 if(xr?.active)return xr.aim();
 const forward=new T.Vector3();camera.getWorldDirection(forward);
 const far=camera.position.clone().addScaledVector(forward,220);let near=1,target=far;
 for(const box of collisions){const hit=shotIntersection(camera.position,far,box);if(hit!==null&&hit<near){near=hit;target=camera.position.clone().lerp(far,hit);}}
 for(const e of activeCampaignEnemies(game)){const hit=traceEnemyHit(camera.position,far,e);if(hit&&hit.t<near){near=hit.t;target=camera.position.clone().lerp(far,hit.t);}}
 const gun=view==='third'?playerRig?.model?.gun:weapon,muzzle=gun?.userData?.flashFor?.(game.nextDualHand)||gun?.userData?.flash,origin=new T.Vector3();
 if(view==='third'&&readTpsMuzzle(T,playerRig?.model,game.nextDualHand,origin)){}
 else if(muzzle){try{muzzle.updateWorldMatrix(true,false);muzzle.getWorldPosition(origin);}catch{origin.copy(camera.position).addScaledVector(forward,.23);}}
 else origin.copy(camera.position).addScaledVector(forward,.23);
 const aim=target.clone().sub(origin);return {origin,direction:aim.dot(forward)>.02?aim.normalize():forward};
}

// ---------- Rendering of the simulation ----------
const projectileCore=new T.SphereGeometry(.07,6,4);
const shotMaterial={hostile:new T.MeshBasicMaterial({color:0xff4659,toneMapped:false}),friendly:new T.MeshBasicMaterial({color:characterId==='lylu'?0x8fd0ff:0xff8ac4,toneMapped:false})};

// Keep the capsule fallback shared; even a broken asset shouldn't generate a
// new geometry for every arriving unit.
const m17FallbackBody=new T.CapsuleGeometry(.39,1.05,5,8);
function makeM17EnemyModel(e){
 let model;
 try{model=enemyFactory?.create(e.elite,e.ranged,e.form);}catch(err){console.warn('M17 / modèle ennemi',err);}
 if(!model){model=new T.Group();const body=new T.Mesh(m17FallbackBody,shotMaterial.hostile);body.position.y=1.04;model.userData.form=e.form;model.add(body);}
 if(e.boss)model.scale.setScalar(e.n08?1.35:1.25);
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 return model;
}
function discardM17DetachedModel(model){
 if(model.userData.dispose){model.userData.dispose();return;}
 // Standard rigs release unique skeleton/optics through their removal
 // handler. Do not dispose shared geometry or chassis materials here.
 model.dispatchEvent({type:'removed'});
}
const arrivalModels=createArrivalModelBudget(makeM17EnemyModel,discardM17DetachedModel);
const prebuildM17=!params.has('debug')||params.get('prewarm')!=='0';
let m17LoadPrepareMs=0;
function primeM17Rigs(){
 if(!prebuildM17||!enemyFactory)return;
 const t=performance.now();
 // Prime only the shared baked templates used by the authored encounters.
 // Do this behind the existing loading screen, not during the first firefight.
 for(const [form,elite] of [['stalker',false],['probe',false],['brute',false],['synth',false],['brute',true]]){
  const model=makeM17EnemyModel({form,elite,ranged:true});
  discardM17DetachedModel(model);
 }
 m17LoadPrepareMs=performance.now()-t;
}
function updateActors(dt){
 arrivalModels.begin();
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
  if(prebuildM17)arrivalModels.prepare(game.enemies);
 arrivalModels.end();
 enemyDestructionFX?.update(dt);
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
 if(reading)return;
 const crouchToggle=controls.crouchToggle||crouchQueued;crouchQueued=false;
 const jumpPressed=jumpQueued||controls.jumpPressed;
 const jump=controls.jump||touch.jump||jumpQueued;jumpQueued=false;
 game.nextWave=Infinity;game.toSpawn=0;
 const coverMove=playerCover.step(game.player,game.obstacles,{dt,x,z,yaw,allow:view==='third'&&!!playerRig&&!xr?.active&&game.grapple?.phase==='idle',jump,aim:mouseAim||touch.aim||controls.aim||heldFire||touch.fire||controls.fire});
 if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
 game.step(dt,{coverMove,x,z,yaw,moveYaw:xc?.moveYaw??yaw,xrRunBlend:xc?.runBlend,xrSprintGrip:xc?.sprintGrip,xrAim:xc?.aim,gamepadMoving:controls.gamepadMoving,gamepadRunBlend:controls.gamepadRunBlend,touchMoving:!xc&&!!(touch.x||touch.z),sprint:!coverMove&&sprint,jump,jumpPressed,crouchToggle});
 art.partner?.step(game,mission.stage,dt,subtitle?.who);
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
 if((mouseAim||touch.aim||controls.aim)&&game.reloadRemaining<=0&&!xr?.active&&game.suitStats?.level>=6){
  const lockAim=view==='third'?aimRay():null;
  if(!lockAim)camera.getWorldDirection(suitLockRay);
  suitLock.update({game,camera,origin:lockAim?.origin??camera.position,direction:lockAim?.direction??suitLockRay,viewport:canvas,enemies:activeCampaignEnemies(game)});
 }else suitLock.clear();
 const ammoBefore=game.ammo[game.weaponIndex];
 if(xr?.active&&game.weapon.dual){for(const hand of ['right','left']){const a=xr.aim(hand);game.triggerHand(hand,hand==='right'?xc.fire:xc.leftFire,dt,a.origin,a.direction);}}
 else if(firing||game.charge>0){const aim=aimRay();suitLock.fire(game,firing,dt,aim.origin,aim.direction);}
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
 companion?.update(dt,{game,camera,active:false,escort:running,reloadGun:running?(view==='third'?playerRig?.model.gun:weapon):null});companionSkills?.update(dt,{game});companionSkills?.flushEffects(armorFx);skillMenu?.refresh();
 ambience?.update(dt,{acousticGame:game,active:running&&enableAudio&&!document.hidden,position:game.player,moving:Math.hypot(x,z)>.1,grounded:game.player.grounded,elevation:game.player.elevation,yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor}),head:xr?.active?renderer.xr.getCamera(camera).position:null},surface:()=>walkingSurface(game),shelter:acousticMix(game.player).shelter});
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
const HOLD_LABEL={'gen-a':'GÉNÉRATEUR A','gen-b':'GÉNÉRATEUR B','gen-c':'GÉNÉRATEUR C',breche:'DÉFENSE DE LA BRÈCHE',noyau:'NOYAU DE CONTRÔLE',resonance:'RÉSONANCE',assaut:'ASSAUT ORDRE',relais:'NEUTRALISATION DU RELAIS',extraction:'EMBARQUEMENT DES CIVILS',evacuation:'ÉVACUATION FINALE'};
function updateHUD(){
 (combatHud ||= mountCombatHud({aimView:()=>({camera,view,active:running&&!paused&&!reading&&!xr?.active}),characterId,onAction:armorTouch})).update(game);
 const it=reading?null:mission.nearInteraction(),stageInfo=L.STAGES[mission.stage];combatHud.setContext(it?.label);
 const area=L.AREAS.find(a=>a.id===L.areaAt(game.player.x,game.player.z));
 combatHud.setObjective({guided:true,guidance:levelArrow([{...L.INTERACTIONS[mission.stage],...(mission.pweis?.guide||L.guideTarget(mission.stage,game.player))}].filter(i=>i.id),{done:[],available:()=>true},game.player,yaw),label:'CHAPITRE 17 · '+(area?.label||'Complexe ORDRE'),detail:mission.pweis?.barrier==='pushing'?'Marchez latéralement pour déplacer le barrage':mission.stageId==='s0-1'&&mission.pweis?.barrier==='released'?'Rejoignez la poignée du barrage':mission.stageId==='s1-1'&&mission.pweis?.kit==='ready'?'Récupérez les secours':mission.stageId==='s3-1'&&mission.pweis?.kit==='carried'?'Déposez la caisse à l’abri des civils':stageInfo?.label||''});
 $('prompt').style.display=it?'block':'none';if(it)$('prompt').textContent='F / R1 · '+it.label;
 if(clock>noticeUntil)$('notice').style.display='none';
 $('crosshair').style.filter=clock<hitUntil?'drop-shadow(0 0 7px #ffffff) brightness(3)':'';
 const hold=mission.hold,timer=$('timer');
 missionCountdown(timer,hold?{key:hold.name,title:(HOLD_LABEL[hold.name]||L.INTERACTIONS.find(i=>i.id===hold.name)?.label||'OBJECTIF'),remaining:hold.remaining}:null,{now:game.time,complete:key=>mission.done.includes(key)});
 // The N-08: health, and how much it has learnt the player's position.
 const g=mission.n08,bar=$('van');
 bar.hidden=!g||completed();
 if(g){$('van-label').textContent=g.name+' · '+Math.ceil(100*Math.max(0,g.hp)/g.maxHp)+' %'+(g.shield<1?' · ADAPTÉE À TA POSITION · CHANGE DE PLACE':'');$('van-bar').style.width=(100*Math.max(0,g.hp)/g.maxHp).toFixed(1)+'%';bar.classList.toggle('danger',true);}
 const available=L.INTERACTIONS.filter(i=>mission.available(i.id)).map(i=>i.id),key=available.join(',')+'|'+mission.done.length+'|'+mission.reads.length+'|'+mission.stage;
 if(key!==lastDevices){lastDevices=key;art.setAvailable(available);syncDevices();}
}

// ---------- Loop, pause, boot ----------
function animation(t,frame){
 if(recovering)return;
 if(!running||paused||reading||xr?.active||skillMenu?.isOpen||combatHud?.isOpen)suitLock.clear();
 if(started)setScreenMusic(running&&!paused&&!reading&&!skillMenu?.isOpen&&game?.state==='playing'?'gameplay':'paused',17,undefined,{game,dialogue:!!subtitle,finale:['arena','wave-b','extract'].includes(mission?.stageId)});
 if(xr?.active&&!frame)return;
 if(!xr?.active)flatFrames.schedule();
 const dt=frameDelta(last?(t-last)/1000:1/60,!!xr?.active);last=t;
 if(!renderer||!scene)return;
 if(xr?.active)xr.input(frame,dt);
 skillMenu?.setVisible(started&&running&&!reading);clock+=dt;
 if(running)try{gameTick(dt);}catch(error){
  console.error('M17 / simulation',error);onRenderFailure(error);
 }
 if(started){renderUprisingSubtitle();updateSubtitles(running||completed()?dt:0);updateLamp(dt);
  const area=L.areaAt(game.player.x,game.player.z);
  cityBed?.update(dt,{active:running&&enableAudio&&!paused,player:game.player,yaw,done:mission?.done||[],obstacles:collisions,trace:segmentBox});}
 arrivalPresentation?.sync(game,clock,(running||paused)&&!completed());
 const eye=xr?.active?renderer.xr.getCamera():camera;
 if(game?.player)zones?.update(game.player.x,game.player.z,dt,{all:params.has('aerial')});
 postProps?.update(mission?.done?.includes('truth'),clock,postLines());
 try{art.update(clock,paused?0:dt,eye,game?.player,{stageId:mission?.stageId,hold:mission?.hold,time:game?.time});}catch(error){console.warn('M17 / décor animé désactivé',error);art.update=()=>{};}
 if(xr?.active){xr.update(dt,weaponFeel.state,weaponFeel.state.kick>.025?.075:0);xr.renderScope();}
 if(!framePending&&!recovering){
  sunShadows?.update(clock,game.player,{entities:[...visibleCampaignEnemies(game),game.player],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});
  try{zones?.renderReflections(camera,dt);updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused&&!recovering&&!reading&&!xr?.active,walls:game?.obstacles||[],floor:game?.player?.elevation});renderBudget?.begin(!xr?.active);const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(result&&typeof result.then==='function'){framePending=true;result.then(()=>{framePending=false;retryRecoveredContext=false;}).catch(err=>{framePending=false;onRenderFailure(err);});}else retryRecoveredContext=false;}
  catch(err){onRenderFailure(err);}
 }
}
function freezeForRenderFailure(error){
 if(recovering)return false;console.error('M17 / rendu',error);recovering=true;running=false;paused=true;shade.style.display='grid';
 flatFrames.stop();framePending=false;pauseMenu?.hide(false);document.exitPointerLock?.();
 playerCover?.show(false);heroAudio.stop();cityBed?.mute();ambience?.pause?.();combatHud?.reset();touchControls?.reset();pinkControls.reset();fireInput.reset();
 heldFire=mouseAim=firePressQueued=jumpQueued=crouchQueued=meleeQueued=chargeQueued=touchSprinting=false;keys.clear();
 document.body.classList.add('pw-shaded');shade.classList.remove('lost','ended');return true;
}
function showContextRecovery(state){
 window.__pwDiag?.phase?.('GPU · '+state);
 if(state==='idle')return;
 if(state==='waiting'){status.textContent='Affichage interrompu. Récupération du GPU…';startButton.textContent='RÉCUPÉRATION …';startButton.disabled=true;}
 else if(state==='restored'){status.textContent='Affichage restauré. Reprends exactement au même point.';startButton.textContent='REPRENDRE AU MÊME POINT →';startButton.disabled=false;}
 else if(state==='checkpoint'){status.textContent='GPU indisponible. Le dernier point de contrôle est conservé.';startButton.textContent=activeQuality==='low'?'REPRENDRE AU CHECKPOINT →':'REPRENDRE AU CHECKPOINT EN QUALITÉ BASSE →';startButton.disabled=false;}
 const waiting=state==='waiting',live=state==='restored';
 showMissionInterruption({mission:17,characterId,checkpoint:checkpointStarted,refresh:true,waiting,live,reloadLabel:waiting?'Récupération du GPU…':live?'Reprendre au même point':'Reprendre au dernier checkpoint',description:waiting?'Le GPU a interrompu l’affichage. Tentative de récupération en cours.':undefined,onReload:()=>{resumeRecoveredM17Context();}});
}
function onM17ContextLost(event){
 event.preventDefault();
 const error=new Error('Contexte WebGL perdu');
 if(!started||!checkpointStarted||!game||completed()||xr?.active||params.has('aerial')){onRenderFailure(error);return;}
 if(recovering&&liveContextRecovery.state!=='idle'){liveContextRecovery.lost();return;}
 if(!freezeForRenderFailure(error))return;
 if(retryRecoveredContext){retryRecoveredContext=false;liveContextRecovery.failed();return;}
 liveContextRecovery.lost();
}
function onM17ContextRestored(){
 // Three's own restoration handler was registered while creating the renderer.
 // The player can resume only once the actual WebGL context is usable again.
 if(recovering)liveContextRecovery.restored(m17ContextAvailable(renderer));
}
function resumeRecoveredM17Context(){
 if(liveContextRecovery.state==='idle')return false;
 const choice=liveContextRecovery.take(m17ContextAvailable(renderer));
 if(!choice)return true;
 if(choice==='checkpoint'){location.replace(m17ContextCheckpointURL(location.href,{checkpointStarted,quality:activeQuality}));return true;}
 recovering=false;framePending=false;last=0;retryRecoveredContext=true;
 try{resize();resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);begin();window.__pwDiag?.phase?.('prêt · GPU restauré');flatFrames.schedule();}
 catch(error){onRenderFailure(error);}
 return true;
}
function onRenderFailure(error){
 if(!freezeForRenderFailure(error))return;
 if(retryRecoveredContext){retryRecoveredContext=false;liveContextRecovery.failed();return;}
 showMissionInterruption({error,mission:17,characterId,checkpoint:checkpointStarted,onReload:()=>location.replace(m17RecoveryURL(location.href,{checkpointStarted}))});
}
function resize(){
 if(!renderer)return;const width=innerWidth,height=innerHeight;camera.aspect=width/height;camera.updateProjectionMatrix();
 const profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},activeQuality);
 renderer.setPixelRatio(renderPixelRatio(m17IphoneBudget(profile,params.has('aerial')||creatorMode(params)==='control'),devicePixelRatio,width,height));renderer.setSize(width,height,false);
}
function pauseMission(){playerCover.show(false);heroAudio.stop();cityBed?.mute();
 combatHud?.reset();touchSprinting=false;
 if(!running||paused)return;paused=true;running=false;ambience?.pause?.();cityBed?.mute();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();
 touchControls?.reset();pinkControls.reset();keys.clear();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);document.exitPointerLock?.();pauseMenu.show();
}
function unpauseMission(){
 if(recovering||!paused)return;keys.clear();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);touchControls?.reset();pinkControls.reset();paused=false;running=true;shade.style.display='none';pauseMenu.hide(false);
 audioReady();
 if(!touchControls?.root&&!xr?.active)canvas.requestPointerLock?.().catch?.(()=>{});
}
async function boot(){
 bootStep='rendu';status.textContent='Préparation du moteur…';startButton.disabled=true;
 try{
  const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu};
  const profile=graphicsProfile(environment,activeQuality,params.get('renderer')==='webgl'||activeQuality==='low'||await immersiveRendererPreferred());
  compactByDefault=compactMissionArt(profile,activeQuality);
  if((profile.economy||profile.iphone)&&!params.has('aerial')&&creatorMode(params)!=='control')compactHeroTextures??=createRefugeHeroTextureLoader(T,512);
  const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:{...profile,antialias:profile.antialias&&!low()}});
  canvas=prepared.canvas;renderer=prepared.renderer;
  if(profile.iphone&&renderer.frameBudget?.setLiveProfile&&!params.has('aerial')&&creatorMode(params)!=='control'){
   const budget=renderer.frameBudget, apply=budget.setLiveProfile;
   budget.setLiveProfile=next=>apply.call(budget,m17IphoneBudget(next));
  }
  renderer.onDeviceLost=info=>onRenderFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  canvas.addEventListener('webglcontextlost',onM17ContextLost);
  canvas.addEventListener('webglcontextrestored',onM17ContextRestored);
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=false;
  bootStep='décor';status.textContent='Chargement du Soulèvement des hommes…';
  traversal=L.createTraversal();
  scene=new T.Scene();camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.06,3600);scene.add(camera);resize();enemyDestructionFX=createEnemyDestructionFX(T,scene,{camera,low:low()||profile.phone||profile.headset,maxDeaths:7,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)});
  createWorld(profile);
  await awaitStage(art.ready,'Décor du Soulèvement');if(recovering)return;
  if(profile.phone&&!profile.headset&&renderer.isWebGLRenderer&&!params.has('aerial')&&creatorMode(params)!=='control')renderBudget=mountN17RenderBudget(T,renderer,art.root,camera);
  await awaitStage(postProps?.group?.userData?.departPostReady,'Poste de départ',18000);if(recovering)return;
  const inspection=params.has('aerial')||creatorMode(params)==='control';
  const checkpoint=m17BootCheckpoint(checkpointStorage,{characterId,campaign:campaignRun,resume:params.get('resume')!=='0',inspection});
  status.textContent='Préparation du point de contrôle…';
  // On resume, never stream the beginning of Vesper and reveal an empty final sector.
  try{await awaitStage(zones.whenReady(checkpoint.x,checkpoint.z,{all:params.has('aerial'),includeDetails:true}),'Zone du point de contrôle',30000);}
  catch(error){if(!zones.readyAt(checkpoint.x,checkpoint.z))throw error;console.warn('N17 : finitions encore en chargement',error.message);}
  if(recovering)return;
  if(!inspection&&!zones.readyAt(checkpoint.x,checkpoint.z))throw Error('Zone du point de contrôle indisponible');
  if(creatorMode(params)==='control'){
   resize();
   const {startCreatorInspection}=await import('./creator-inspection.js');
   startCreatorInspection({T,scene,camera,renderer,chapter:17,characterId,layout:L,art:{update(t,dt,c,p,state){zones?.update(p.x,p.z,dt);art.update(t,dt,c,p,state);zones?.renderReflections(c,dt);}},onError:onRenderFailure});
   return;
  }
  const nativeMaps=!profile.phone&&!profile.headset&&!low();
  sunShadows=createWorldShadows(T,{scene,renderer,light:art.sun,profile:{...profile,localOnly:!nativeMaps,shadowMoveThreshold:2,artQuality:quality.value==='high'?'high':'low',mapsAllowed:()=>nativeMaps||localShadowMapsAllowed(profile,activeQuality)},direction:art.sun.position.clone()});
  bootStep='jouabilité';status.textContent='Armes, commandes et machines…';
  setupPlayer();
  ordreHumains=mountCampaignGuards(T,scene,game,{level:17,characterId,stage:()=>mission?.stageId??L.STAGES[mission?.stage]?.id,stages:L.STAGES,low:low(),notice,canAct:()=>running&&!paused&&!reading&&!skillMenu?.isOpen});
  await ordreHumains?.ready;if(recovering)return;
 resize();
  xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon,soldier:playerRig?.model.root,obstacles:collisions,accent:characterId==='lylu'?'#80baff':'#ef91b4',
   createGun:()=>playerRig?.createGun({sleeve:false})||fallbackGun(),createHand:()=>playerRig?createGlove(playerRig.kit.gloves,{sleeve:false}):fallbackHand()}),
   getYaw:()=>yaw,setYaw:value=>{yaw=value;},onFrame:animation,isPaused:()=>paused||game.state!=='playing',onPause:pauseMission,
   onResume:()=>{unpauseMission();pauseMenu.hide(false);},onHome:()=>location.assign('./index.html'),onExit:()=>{snapCamera();resize();flatFrames.schedule();},skillsInput:args=>skillMenu?.xrInput(args)});
  $('renderer').textContent=rendererLabel(renderer);
  bootStep='premier rendu';status.textContent='Premier rendu…';
  await arrivalPresentation.prepare(renderer,camera);if(recovering)return;
  primeM17Rigs();
  startMission();snapCamera();updateActors(0);art.update(0,0,camera,game.player);sunShadows?.update(0,game.player,{force:true});
  zones?.renderReflections(camera,1);renderBudget?.begin();if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
  if(recovering)return;
  bootStep='prêt';window.__pwDiag?.phase?.('prêt');window.__pwDiag?.metrics?.(()=>{const m=renderer.info?.memory,b=renderer.frameBudget?.stats?.();return ['zone : '+(game&&L.areaAt(game.player.x,game.player.z))+' · étape '+(mission?.stageId||'?'),'GPU : '+(m?.geometries??0)+' géométries · '+(m?.textures??0)+' textures','budget : DPR '+(b?.pixelRatio?.toFixed(2)??'?')+' · '+(b?.average?.toFixed(1)??'?')+' ms','récupération : '+liveContextRecovery.state];},{noRepeatedReadback:!!profile.iphone});hud.hidden=false;started=true;flatFrames.schedule();
  touchControls=createPinkWarsTouch(canvas,{onAimView:a=>a==='enter'?view==='third'&&!!changeView('fps'):view==='fps'&&!!changeView('third'),onFire:down=>{if(down)audioReady();heldFire=down;if(down)firePressQueued=true;},onJump:()=>{jumpQueued=true;},onInteract:()=>interact(),
   onNext:()=>game.cycleWeapon(),onReload:()=>game.reload(),onCrouch:()=>{crouchQueued=true;},onView:()=>changeView(),onPause:()=>pauseMission(),onAim:down=>{if(down)audioReady();mouseAim=down;}});
  if(params.has('aerial')){shade.style.display='none';hud.hidden=true;running=false;pauseMenu.setVisible(false);touchControls?.root?.setAttribute?.('hidden','');}else{begin();pauseMenu.setVisible(true);void loadAuthenticSoldier();}
 }catch(error){
  if(recovering)return;
  bootFailed=true;window.__pwDiag?.phase?.('échec : '+bootStep);
  console.error('[M17] démarrage impossible ('+bootStep+')',error);
  status.textContent='Impossible de lancer ('+bootStep+') : '+(error?.message||error);startButton.textContent='RÉESSAYER →';startButton.disabled=false;
  showMissionInterruption({error,mission:17,characterId,checkpoint:checkpointStarted});
 }
}
function begin(){
 // Consume a fresh launch only once the prewarm and first real draw succeeded.
 if(!checkpointStarted){mission.activateCheckpoint();checkpointStarted=true;if(params.get('resume')!=='1'){params.set('resume','1');try{const url=new URL(location.href);url.searchParams.set('resume','1');history.replaceState(history.state,'',url.href);}catch{}}}
 running=true;paused=false;shade.style.display='none';shade.classList.remove('ended','lost');document.body.classList.remove('pw-shaded');startButton.disabled=false;
 fireInput.reset();heldFire=mouseAim=jumpQueued=crouchQueued=firePressQueued=meleeQueued=chargeQueued=false;aimBlend=0;keys.clear();pinkControls.reset();touchControls?.reset();weaponFeel.reset();
 audioReady();
 if(!touchControls?.root)canvas.requestPointerLock?.().catch?.(()=>{});
}
function retryMissionCheckpoint(){playerCover.show(false);shade.classList.remove('lost');subtitles.length=0;subtitle=null;comms.clear();mission.restoreCheckpoint();art.partner?.sync?.(game,mission.stage);syncDevices();lookFrom(L.STAGES[mission.stage].checkpoint);lastDevices='';begin();}
startButton.addEventListener('click',()=>{
 if(resumeRecoveredM17Context())return;
 if(bootFailed||recovering){location.replace(m17RecoveryURL(location.href,{checkpointStarted}));return;}
 audioReady();
 if(!started){startButton.disabled=true;boot();return;}
 if(shade.classList.contains('lost')){retryMissionCheckpoint();return;}
 if(completed()){const q=new URL(location.href);q.searchParams.set('source','replay');q.searchParams.set('resume','0');q.searchParams.delete('official');q.searchParams.delete('route');location.assign(q.href);return;}
 begin();
});
$('doc-close').addEventListener('click',()=>closeDocument());
quality.addEventListener('change',()=>{if(!started)return;const next=rememberMissionQuality(quality.value);if(next)location.assign(missionQualityURL(location.href,next));});
window.addEventListener('resize',resize);
window.addEventListener('keydown',e=>{
 if(recovering)return;
 if(['INPUT','SELECT','TEXTAREA'].includes(e.target?.tagName))return;
 if(reading==='veille'){if(e.code==='Escape'){e.preventDefault();postDialog?.close?.();}return;} // le poste gère lui-même ses touches (chiffres, Entrée, Espace, Échap)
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
 if(/^Digit[1-8]$/.test(e.code))game.selectWeapon(Number(e.code.slice(-1))-1);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
const releaseAll=()=>{keys.clear();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();pinkControls.reset();touchControls?.reset();};
window.addEventListener('blur',releaseAll);
document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseAll();cityBed?.mute();}});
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

window.__PINK_M17=Object.freeze({
 snapshot:()=>({humans:ordreHumains?.stats(),nano:nanoSnapshot(game),level:L.LEVEL_ID,revision:'m17-fret-v1',aaaRevision:'m17-recorded-v1',acoustics:cityBed?.stats(),running,paused,completed:completed(),stage:mission?.stage,stageId:mission?.stageId,objective:L.STAGES[mission?.stage??0]?.label,characterId,time:game?.time,missionTime,
  area:game&&L.areaAt(game.player.x,game.player.z),health:game?.player.hp,shield:game?.player.shield,charges:game?.charges,
  position:game&&{x:+game.player.x.toFixed(2),z:+game.player.z.toFixed(2),elevation:+game.player.elevation.toFixed(2)},
  weapon:game?.weapon.id,ammo:game?.ammo[game.weaponIndex],enemies:game?.enemies.length,kills:game?.kills,opened:mission?.opened,done:mission?.done,reads:mission?.reads,
  hold:mission?.hold,pweis:mission?.pweis,pending:mission?.pending,groups:mission?.groups(),n08:mission?.n08,reading,vr:!!xr?.active,lamp:lampOn,subtitle:subtitle&&{who:subtitle.who,text:subtitle.text},queued:subtitles.length,
  backend:renderer?rendererBackend(renderer):null,rig:!!playerRig,art:art?.stats(),departPost:postProps?.group?.userData?.departPostBlender,zones:zones?.stats(),shadows:sunShadows?.stats(),render:renderer?.info?.render,localCollision:localCollisionBudget?.stats(),heroPose:heroPoseGate.stats(),...renderBudget?.stats()}),
 // QA hooks (?debug=1): move the player, look, clear an encounter, fast-forward the mission clock, use an interaction.
 debug:params.has('debug')?{arrivalPerf:()=>({...arrivalModels.stats(),loadPrepareMs:m17LoadPrepareMs}),resetArrivalPerf:()=>arrivalModels.resetStats(),cover:()=>playerCover.snapshot(),architectureAudit:()=>art?.auditArchitecture?.(),teleport:(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});snapCamera();if(game.state==='playing'){game.step(1/60,{});mission.update(1/60);}},
  look:(y,p)=>{yaw=y;pitch=p;snapCamera();},clear:(keepBoss=false)=>{game.enemies=game.enemies.filter(e=>keepBoss&&e.n08);mission.update(1/60);},
  interact:()=>{interact();return reading;},close:()=>closeDocument(),skip:seconds=>{game.time+=seconds;mission.update(1/60);},god:()=>{game.invulnerable=1e9;},
  use:id=>{const it=L.objectiveStations().find(i=>i.id===id);Object.assign(game.player,{x:it.face.x,z:it.face.z,elevation:it.y||0,grounded:true,verticalSpeed:0});interact();return {reading,stage:mission.stageId};},
  weapon:i=>{game.ownedWeapons?.add(i);game.selectWeapon(i);return game.weaponIndex;},aimRay:()=>{const r=aimRay(),f=new T.Vector3();camera.getWorldDirection(f);return {origin:r.origin.toArray(),direction:r.direction.toArray(),eye:camera.position.toArray(),forward:f.toArray()};},game:()=>game,scene:()=>scene,portal:(x,z)=>art.openPortal(x,0,z,{charge:30}),view:()=>changeView(),lamp:()=>toggleLamp(),vr:()=>xr.enter()}:null
});
if(params.get('manual')!=='1'){startButton.disabled=true;void boot();}

window.addEventListener('pagehide',e=>{if(!e.persisted){liveContextRecovery.cancel();flatFrames.stop();arrivalModels.reset();arrivalPresentation?.dispose();cityBed?.dispose();ambience?.dispose();localCollisionBudget?.dispose();renderBudget?.dispose();}});
