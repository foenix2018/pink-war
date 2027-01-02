import {createTilleul} from './m15-tilleul.js';
import {campaignVoiceSeconds} from './campaign-voice.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(15);
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {m15StartupBudget,awaitM15StartupStage} from './m15-startup-budget.js?v=1';
import {prepareN15Residual} from './m15-residual-authored.js?v=99-clinical';
import {attachM15FamilyRegister} from './m15-family-register-blender.js';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {preloadM15SurfaceBake} from './m15-surface-bake.js?v=86';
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
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {compactMissionArt} from './mission-quality.js';
import {showMissionFailure} from './mission-failure.js';
import {creatorMode} from './creator-mode.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {prepareMissionQuality,rememberMissionQuality,usesLightMissionArt,missionQualityURL} from './mission-quality.js';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
let arrivalPresentation=null;
import {createM15Soundscape} from './m15-soundscape.js?v=hf-v1';
import {m15Surface,m15Shelter,m15WorldCollisions} from './m15-environment.js?v=cretes-1-103';
import {loadDoorSamples,playDoorMotion} from './door-audio.js';
import {addHideoutDebrief} from './hideout-links.js';
import {nanoSnapshot} from './nano-forge.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {createCampaignHeroPoseGate} from './campaign-hero-pose-gate.js?v=1';
import {frameDelta} from './frame-timing.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {applyFPSCameraMotion,resetFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {rendererBackend,rendererLabel} from './renderer-policy.js';
import {createSupplyPickup} from './power-props.js';
import {createHologramComms} from './hologram-comms.js';
import {levelArrow,arrowGuidance} from './objective-arrow.js';
import {setScreenMusic,screenMusicSnapshot} from './menu-music.js';
// CHAPITRE 15 — the AEGIS night siege on the shared combat / input / XR engine.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,segmentBox,traceEnemyHit} from './game-logic.js';
import {createPinkWarsInput,createPinkWarsTouch} from './level2-input.js';
import {createWeaponFeel} from './weapon-feel.js';
import {playEnemyEvent,loadRealLaserSample,loadCombatSamples,playLaserShot,playWeaponAction,playLaserImpact,setLaserAudioEnabled} from './laser-sound.js';
import {aimSensitivity,magnifiedFov,flatSightPose} from './optics.js';
import {weaponOptic,buildGun,attachViewmodelLight} from './weapons.js';
import {createCompatibleRenderer,graphicsProfile,renderPixelRatio} from './renderer-policy.js';
import {installN16CollisionBudget as installLocalCollisionBudget} from './n16-collision-budget.js';
import {batchN16StaticArt,singlePassN16Panes,installN16TightDrawCull} from './n16-render-optimization.js';
import {fixedM15Batch,tileM15Terrain} from './n15-performance-budget.js';
import {m17RecoveryURL as campaignRecoveryURL} from './m17-iphone-budget.js';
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
import * as L from './m15-layout.js?v=103-archive-v2';
import {VEILLE_POST} from './m15-veille.js';
import {createM15Art} from './m15-art.js?v=pweis-thermal-1-99-clinical-100-blender-102b-103-archive-v2';
import {createM15Mission} from './m15-mission.js?v=rondes-4-veille-1-fluidite-1-103-archive-v2';
import {makeGardenNavigationRaster as makeHeightfieldNavigationRaster} from './m09-terrain-navigation.js';
import {createArrivalModelWarmup,createArrivalShaderWarmup,primeCampaignEnemyTemplates} from './campaign-encounter-performance.js';
let arrivalWarmup=null;
import {createNyxLabArt} from './m15-nyx-lab-art.js';
import {NYX_ENTRY,NYX_APPROACH} from './m15-nyx-lab-spec.js';
import {createM15NyxArt,playNyxCue} from './m15-nyx-art.js';
import {createFamilyFilm} from './m15-quatre-enfants-film.js?v=2';
import {linesFor,lineSeconds,logFor,LOGS,ENDING,familyTruthLineAt} from './m15-story.js?v=nox-radio-1-veille-1-archive-v2';
import {createInvestigation} from './investigation-engine.js';
import {ENQUETES} from './investigation-data.js';
import {openVeille} from './investigation-ui.js';
import {buildFamilyPost} from './veille-props.js';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const characterId=params.get('character')==='lylu'?'lylu':'ghju';
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
const shade=$('shade'),startButton=$('start'),status=$('status'),quality=$('quality'),hud=$('hud');
const activeQuality=prepareMissionQuality(quality,params);
let compactByDefault=false,compactHeroTextures,startupBudget=null,startupPreferWebGL=false,bootFailed=false,checkpointStarted=false;
let localCollisionBudget,staticDraws,flatPanes,tightDrawCull,terrainTiles;

const low=()=>usesLightMissionArt(activeQuality)||compactByDefault;
let sunShadows=null;
let canvas=$('game'),renderer,scene,camera,game,weapon,art,clock=0,running=false,started=false,last=0,framePending=false,recovering=false,bootStep='modules';
let yaw=0,pitch=0,noticeUntil=0,hitUntil=0,paused=false,view=readPreferredView(),aimBlend=0,mouseAim=false,playerRig=null,touchControls=null;
const heroPoseGate=createCampaignHeroPoseGate();
let jumpQueued=false,crouchQueued=false,firePressQueued=false,heldFire=false,weaponReady=false,audioCtx=null;
let combatEffects=null,companion=null,ambience=null,companionSkills=null,skillMenu=null,enemyFactory=null,armorFx=null,combatHud=null;
let meleeQueued=false,chargeQueued=false,touchSprinting=false,xr=null,fallbackGun=null,fallbackHand=null;
let enemyDestructionFX=null;
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});
let reading=null,lamp=null,lampMode='auto',lampOn=false,cityBed=null,subtitlePlane=null;
// Poste du registre familial (zone calme, après l'archive familiale) : enquête partagée entre GHJU et LYLU.
const ENQ15='ch15-quatre',LOCK15='coffre-famille';
const enquete=createInvestigation({storage:(()=>{try{return localStorage;}catch{return null;}})()});
let postProps=null,postDialog=null,lastClues=[],n15Residual=null;
const clueNote=fresh=>fresh.length?['Indice noté : '+fresh.map(c=>c.label).join(' · ')+'. Il est sur le tableau du poste du registre familial.']:[];
const postLines=()=>enquete.board(ENQ15).map(c=>(c.found?'+ ':'? ')+(c.found?c.label:'à trouver'));
const weaponFeel=createWeaponFeel(),pinkControls=createPinkWarsInput(),fireInput=createFireBuffer();
let enableAudio=true;try{enableAudio=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
const heroAudio=createHeroCapabilityAudio(()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null);
const keys=new Set(),enemyMeshes=new Map(),shotMeshes=new Map(),pickupMeshes=new Map();
let nyxArt=null,nyxLabArt=null,nyxLow=true;
let traversal=null,collisions=[],mission=null,missionTime=0,shotsFired=0,hits=0;
const completed=()=>!!mission?.completed;
const heroName=characterId==='lylu'?'LYLU':'GHJU';

const pauseMenu=createPauseMenu({title:'15 — LES QUATRE ENFANTS',canOpen:()=>started&&!completed()&&!reading,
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
  setLaserAudioEnabled(audioCtx,true);void loadRealLaserSample(audioCtx);void loadCombatSamples(audioCtx);void loadPortalSamples(audioCtx);void loadDoorSamples(audioCtx);ambience=createAmbience(audioCtx,{chapter:'m15',localVentilation:true});
  cityBed=createM15Soundscape(audioCtx);
 }catch(error){console.warn('M15 audio',error);}
}
document.addEventListener('pointerdown',audioReady,{once:true,capture:true,passive:true});
document.addEventListener('keydown',audioReady,{once:true,capture:true});
let lastPortalSource=null;
function cue(kind){
 if(!enableAudio||audioCtx?.state!=='running')return;
 if(kind==='portal')return;
 cityBed?.cue(kind);
}

// ---------- Text: notices, objective, subtitles ----------
function notice(message,seconds=3.6){$('notice').textContent=message;$('notice').style.display='block';noticeUntil=clock+seconds;}
function showStage(index,s){
 const total=L.STAGES.length-1;
 $('objective').textContent=Math.min(index+1,total)+'/'+total+' · '+s.label;$('hint').textContent=s.hint;
 // The next objective remains available from the mission button; no new-objective
 // banner or chime interrupts the player getting control back after the archive.
 if(s.id==='data'&&familyActive){clearTimeout(window.__pwLigneObjective);document.body.classList.remove('pw-objective-open');return;}
 document.body.classList.add('pw-objective-open');clearTimeout(window.__pwLigneObjective);
 window.__pwLigneObjective=setTimeout(()=>document.body.classList.remove('pw-objective-open'),6500);
 if(index>0)cue('stage');
}
const subtitles=[];let subtitle=null;
const comms=createHologramComms({getAudioContext:()=>audioCtx,soundEnabled:()=>enableAudio&&running&&!paused&&mission?.hold?.name!=='truth'});
let familyLine=null,familyActive=false;
const familyFilm=createFamilyFilm({onPause:()=>pauseMission(),onSkip:()=>mission.finishTruth(),onLeave:()=>{
 releaseAll();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;
 if(started&&running&&!xr?.active&&!touchControls?.root)canvas.requestPointerLock?.().catch?.(()=>{});
}});
function say(id){
 if(id==='truth'){subtitles.length=0;subtitle=null;familyLine=null;comms.clear();
  if(!xr?.active){releaseAll();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;document.exitPointerLock?.();cityBed?.mute();ambience?.pause?.();familyFilm.start();familyFilm.sync({time:0,line:null,paused:paused||!running,hidden:document.hidden});}
  return;}
 for(const line of linesFor(id,characterId))subtitles.push(line);
}
function updateSubtitles(dt){
 const hold=mission?.hold,truth=hold?.name==='truth';
 if(truth){
  const line=reading?null:familyTruthLineAt(hold.total-hold.remaining);
  const showing=familyFilm.sync({time:hold.total-hold.remaining,line,paused:paused||!running,hidden:document.hidden||!!xr?.active});
  if(showing||(familyFilm.requested&&(paused||!running||document.hidden))){familyLine=null;subtitle=null;familyActive=true;comms.update(dt,{xr:false,hidden:true});if(subtitlePlane)subtitlePlane.visible=false;return;}
  if(line!==familyLine){familyLine=line;subtitle=line;if(line)drawSubtitle(line);}
  familyActive=true;comms.update(dt,{xr:!!xr?.active,hidden:!line});
  if(subtitlePlane)subtitlePlane.visible=!!(line&&xr?.active);
  return;
 }
 if(familyFilm.requested)familyFilm.reset();
 if(familyActive){familyActive=false;familyLine=null;subtitle=null;}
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

let tilleul=null;
// ---------- World ----------
function createWorld(profile,surfaceBake=null){
 arrivalPresentation?.dispose();arrivalPresentation=createCampaignArrivalPresentation(T,scene,{renderer,low:low()||navigator.maxTouchPoints>1,getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio&&running&&!paused});
 art=createM15Art(T,scene,{surfaceBake,renderer,patrolLOD:profile.phone&&startupBudget.compactArt&&!params.has('aerial')&&creatorMode(params)!=='control',webgpu:!!renderer.backend?.isWebGPUBackend,onPortalClose:source=>{if(enableAudio)playPortalLaser(audioCtx,'close',{source,listener:game?.player||{},yaw});},quality:startupBudget.artQuality,mobile:!!profile.phone,spatialBudget:(profile.economy||profile.phone&&startupBudget.compactArt)&&!params.has('aerial')&&creatorMode(params)!=='control',loadHeroTexture:compactHeroTextures,characterId,reunion:true,accent:characterId==='lylu'?0x6fb8ff:0xff6fb4});
 art.build(m15WorldCollisions());
 if(!postProps){postProps=buildFamilyPost(T,{x:VEILLE_POST.x,y:VEILLE_POST.y,z:VEILLE_POST.z,yaw:VEILLE_POST.yaw});scene.add(postProps.group);}
 if(!nyxLabArt)nyxLabArt=createNyxLabArt(T,scene);
 if(!tilleul)tilleul=createTilleul(T,scene,{low:low()||profile.phone});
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
function setupPlayer(profile){
 collisions=m15WorldCollisions();
 game=new ArenaGame(collisions,Math.random,traversal,characterId);game.playerCeiling=createSceneCeilingProbe(T,scene);game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:15});localCollisionBudget=installLocalCollisionBudget(game);game.campaignArrivalPolicy=true;game.enableArmorShield();game.enableProjectedShields();
 nyxLow=low()||profile.phone;
 mission=createM15Mission({game,characterId,campaign:!params.has('aerial'),thermalEnabled:!params.has('aerial')&&art.thermalEnabled(),hooks:{thermal:s=>art.setThermal(s),
  setObstacles:list=>{collisions=list;},openPortal:(x,y,z,o)=>{lastPortalSource={x,y,z};},setDoor:(id,open)=>art.setDoor(id,open),setLine:on=>art.setLine(on),adapt:spot=>art.adapt(spot),
  cue,nyxCue:(kind,source)=>{if(enableAudio&&!document.hidden)playNyxCue(audioCtx,kind,source,game.player,yaw,(a,b)=>game.blockedByShot(a,b));},notice:text=>notice(text,4),say,stage:showStage,finish:finishMission,clear:clearVisuals,resonance:on=>art.setResonance(on),read:id=>{const fresh=enquete.read(id);lastClues=fresh;if(fresh.length&&!L.EXPLORATION_LOGS.some(l=>l.log===id))notice('INDICE NOTÉ · '+fresh.map(c=>c.label).join(' · '),4);}}});
 const lylu=characterId==='lylu',mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const heroGlow=glow(lylu?0x4da8ff:0xff4fa1);
 const pm={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),
  armor:mat(lylu?0x356fa6:0xb64472,.38,.72),armorLight:mat(lylu?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),rose:heroGlow,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
 const gloves={astraHero:characterId,fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:heroGlow,accent:pm.cyan,metal:pm.iron};
 fallbackGun=()=>buildGun({mats:pm,gloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}});
 fallbackHand=()=>createGlove(gloves,{sleeve:false});
 try{weapon=buildGun({mats:pm,gloves,makeFlash:()=>{const o=new T.Mesh(new T.SphereGeometry(.07,8,6),heroGlow);o.visible=false;return o;}});weapon.userData.setVariant(game.weaponIndex);}
 catch(error){console.warn('M15 / arme simplifiée',error);weapon=new T.Group();Object.assign(weapon.userData,{index:0,setVariant(index){this.index=index;},setCombatState(){}});}
 camera.add(weapon);weapon.position.set(.19,-.24,-.56);
 attachViewmodelLight(camera,{rim:characterId==='lylu'?0x5fb0ff:0xff6fb8});
 combatEffects=createCampaignCombatEffects(T,scene,characterId);
 companion=createCampaignPlayerCompanion(T,scene,characterId);
 companionSkills=createCompanionSkills({characterId,mission:13,mode:'campaign'});
 skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),onUse:id=>companionSkills.use(id,{game,...aimRay()}),
  onChange(open){heldFire=false;keys.clear();fireInput.reset();touchControls?.reset();if(open)document.exitPointerLock?.();}});
 armorFx=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>playerRig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!reading&&!skillMenu?.isOpen,low:low(),accent:lylu?0x80baff:0xef91b4,listener:()=>game.player,
  audio:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
 try{enemyFactory=createEnemyFactory(enemyMaterials());}catch(error){console.warn('M15 / ennemis simplifiés',error);}
 // The Brutes being assembled on the heavy chain are the real Brute model, inert.
 try{art.dressLine?.(enemyFactory,{count:low()?3:7});}catch(error){console.warn('M15 / chaîne simplifiée',error);}
}
function lookFrom(cp){yaw=cp.yaw||0;pitch=-.04;}

// ---------- Mission presentation (rules in m15-mission.js) ----------
function startMission(){
 familyFilm.reset();playerCover.show(false);
 subtitles.length=0;subtitle=null;comms.clear();for(const it of [...L.INTERACTIONS,...L.EXPLORATION_LOGS])art.markDone(it.id,false);
 mission.start({resume:params.get('resume')!=='0'});checkpointStarted=true;art.partner?.sync?.(game,mission.stage);lookFrom(game.player);missionTime=0;shotsFired=0;hits=0;
}
function clearVisuals(){
 arrivalPresentation?.reset();arrivalWarmup?.reset();nyxArt?.reset();
 for(const o of enemyMeshes.values())scene.remove(o);enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();
 for(const o of shotMeshes.values())scene.remove(o);shotMeshes.clear();spareShotMeshes.length=0;
 for(const o of pickupMeshes.values()){o.userData.dispose?.();scene.remove(o);}pickupMeshes.clear();
 combatEffects?.reset();companion?.reset?.();
}
function interact(){
 if(!running)return;if(familyFilm.active){familyFilm.skip();return;}if(reading){closeDocument();return;}

 lastClues=[];const it=mission.interact();if(!it)return;
 if(it.kind==='veille'){audioReady();openPost();return;}
 audioReady();if(enableAudio&&audioCtx)playWorldControl(audioCtx,it,{layout:L,player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});if(mission.done.includes(it.id))art.markDone(it.id);
 // Documents, and the two proofs and the relay log, open as readable pages.
 if(it.log)openDocument(it.log,clueNote(lastClues));
}
// Poste du registre familial : la boîte du poste met le monde en pause (comme un document) et se ferme par ✕ / Échap.
function openPost(){
 reading='veille';heldFire=false;mouseAim=false;fireInput.reset();keys.clear();touchControls?.reset();document.exitPointerLock?.();
 const release=()=>{if(reading==='veille'){reading=null;if(!touchControls?.root&&!xr?.active&&running)canvas.requestPointerLock?.().catch?.(()=>{});}};
 if(xr?.active){
  const e=ENQUETES[ENQ15];reading='veille-xr';
  xr.showJournal({stamp:e.title,title:'Poste du registre familial',lines:[e.intro,...e.notes,...postLines()],footer:'Le clavier du poste demande l’écran à plat : retire le casque pour entrer le code.'},()=>{if(reading==='veille-xr')reading=null;});
  return;
 }
 if(!postDialog){postDialog=document.createElement('dialog');postDialog.id='veille-dialog';document.body.append(postDialog);}
 openVeille({dialog:postDialog,engine:enquete,enqueteId:ENQ15,pad:true,
  onReward:r=>{if(game?.grantCharges&&enquete.claim(LOCK15))game.grantCharges(r.charges||1);},onClose:release});
}
function syncDevices(){
 const done=new Set(mission.done),reads=new Set(mission.reads);
 for(const it of [...L.INTERACTIONS,...L.EXPLORATION_LOGS])art.markDone(it.id,it.log?reads.has(it.log):done.has(it.id));
}
function finishMission(){playerCover.show(false);
 cityBed?.mute();running=false;ambience?.pause?.();document.exitPointerLock?.();
 if(!params.has('aerial'))try{const current=Number(localStorage.getItem('pink-wars-last-cleared'))||0;localStorage.setItem('pink-wars-last-cleared',String(Math.max(current,15)));}catch{}
 const minutes=Math.floor(missionTime/60),seconds=String(Math.floor(missionTime%60)).padStart(2,'0');
 $('panel-title').innerHTML='Les quatre <em>enfants</em>';
 $('panel-text').textContent=ENDING.text[characterId];
 const docs=Object.keys(LOGS).filter(id=>mission.reads.includes(id)).length;
 $('panel-small').textContent=`Temps ${minutes}:${seconds} · Machines neutralisées ${game.kills} · Précision ${shotsFired?Math.round(hits/shotsFired*100):0} % · Données transmises · Archives secondaires ${docs}/4 · ${ENDING.next}`;
 startButton.textContent='REJOUER LE NIVEAU 15 →';startButton.disabled=false;status.textContent='';shade.style.display='grid';shade.classList.add('ended');document.body.classList.add('pw-shaded');
 $('home').hidden=false;const debrief=addHideoutDebrief($('panel-text').parentElement,{level:15,characterId,game});$('home').onclick=()=>location.assign(debrief.href);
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
 if(view==='fps')applyFPSCameraMotion(camera,game,{tracked:!!xr?.active});camera.updateProjectionMatrix();camera.updateWorldMatrix(true,false);
 weapon.visible=view==='fps';if(playerRig?.model)playerRig.model.root.visible=view==='third';
 // The N19 reference only illuminates the FPS viewmodel when it is visible.
 for(const light of Object.values(camera.userData.viewmodelLight||{}))light.visible=weapon.visible;
}
function changeView(next=view==='fps'?'third':'fps'){
 if(xr?.active)return false;
 const selected=normalizeView(next);
 if(!playerRig&&selected==='third'){notice('PERSONNAGE SHADOW UNIT EN COURS DE CHARGEMENT');return false;}
 const prior=view;if(view!==selected){resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);}view=selected;savePreferredView(view);snapCamera();
 // A revealed body must show the committed stance before the pause menu resumes.
 if(prior!==view&&view==='third'&&!running)updateSoldier(1/60,false,false,false,false,true);
 return true;
}
function toggleLamp(){lampMode=lampMode==='auto'?(lampOn?'off':'on'):lampMode==='on'?'off':'on';notice(lampMode==='on'?'LAMPE FRONTALE ALLUMÉE':'LAMPE FRONTALE ÉTEINTE',1.6);}
function updateLamp(dt){
 const area=L.areaAt(game.player.x,game.player.z),enclosed=area==='nyx-lab'||area==='nyx-sas'||!!L.AREAS.find(a=>a.id===area)?.roof;
 const want=lampMode==='on'||(lampMode==='auto'&&enclosed);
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
 }catch(error){console.warn('M15 / personnage Shadow Unit optionnel',error);}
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
  // Paused preview uses the same exact floor probes but does not advance physics.
  const previewGround=suppressed&&view==='third'&&!xr?.active?{ground:(x,z,y)=>game.footGroundHeight(x,z,y)}:{};
  model.animate(game.time,travel.moving,weaponFeel.state.pitch,0,Number(firing),dt,{...heroFlightFlags(game.player),...travel,...previewGround,presentationSnap:travel.presentationSnap||pose.snap||suppressed,firing:!!firing,aim:aimBlend>.2,...tpsAimFrame(T,{camera,enabled:view==='third'&&!xr?.active,aiming:aiming3P||firing,game,enemies:activeCampaignEnemies(game)})});
 }catch(error){console.warn('M15 / animation',error);scene.remove(model.root);playerRig=null;}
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

function buildEnemyActor(e){
 let model;
 try{model=enemyFactory?.create(e.elite,e.ranged,e.form);}catch(err){console.warn('M15 / modèle ennemi',err);}
 if(!model){model=new T.Group();const body=new T.Mesh(new T.CapsuleGeometry(.39,1.05,5,8),shotMaterial.hostile);body.position.y=1.04;model.add(body);}
 if(e.boss)model.scale.setScalar(e.n08?1.35:1.25);
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;}});
 return model;
}
// Meshes use one shared geometry and two shared materials; never recycle NPC rigs or effects.
const spareShotMeshes=[],liveActorIds=new Set(),liveShotIds=new Set(),livePickupIds=new Set();
function updateActors(dt){
 arrivalWarmup?.tick(game.enemies);
 const live=liveActorIds;live.clear();
 if(!nyxLabArt)nyxLabArt=createNyxLabArt(T,scene);nyxLabArt.update(mission.nyxGate,dt);
 const nyxStage=mission.stageId==='wave-b';if(nyxStage&&!nyxArt)nyxArt=createM15NyxArt(T,scene,{low:nyxLow});
 nyxArt?.update(mission.nyx,clock,game.time,nyxStage);
 for(const e of visibleCampaignEnemies(game)){
  if(e.m15Nyx)continue;
  live.add(e.id);let model=enemyMeshes.get(e.id);
  if(!model){model=arrivalWarmup?.take(e)??buildEnemyActor(e);enemyMeshes.set(e.id,model);scene.add(model);}
  model.position.set(e.x,e.elevation,e.z);model.rotation.y=e.yaw||0;model.userData.animate?.(clock,e.phase,true,e,game.time);enemyDestructionFX?.mark(e,model,dt);
 }
 for(const [id,o] of enemyMeshes)if(!live.has(id)){
    const dead=game.events?.some(event=>event.type==='kill'&&event.id===id);
    if(dead&&enemyDestructionFX)enemyDestructionFX.kill(o,{id,form:o.userData.form,x:o.position.x,z:o.position.z,groundY:robotFallGround(game,o.position.x,o.position.y,o.position.z)});
    else scene.remove(o);
    enemyMeshes.delete(id);
  }
  enemyDestructionFX?.update(dt);
 const active=liveShotIds;active.clear();
 for(const b of game.bullets){
  active.add(b.id);let mesh=shotMeshes.get(b.id);
  if(!mesh){const mat=b.hostile?shotMaterial.hostile:shotMaterial.friendly;mesh=spareShotMeshes.pop()||new T.Mesh(projectileCore,mat);mesh.material=mat;shotMeshes.set(b.id,mesh);scene.add(mesh);}
  mesh.position.set(b.x,b.y,b.z);
 }
 for(const [id,o] of shotMeshes)if(!active.has(id)){scene.remove(o);shotMeshes.delete(id);if(spareShotMeshes.length<96)spareShotMeshes.push(o);}
 const items=livePickupIds;items.clear();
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
 localCollisionBudget?.sync();
 const xc=xr?.active?xr.controls:null;
 const controls=xc?{moveX:xc.x,moveZ:xc.z,lookX:0,lookY:0,jump:xc.jump,jumpPressed:xc.jumpPressed,interact:xc.interact,aim:xc.aim,fire:xc.fire,sprint:xc.sprint,melee:xc.melee,charge:xc.charge}
  :pinkControls.read(dt,keys,navigator.getGamepads?.()||[],{focused:!document.hidden});
 // The film is driven by the existing simulator; no world mutation, clock fast-forward or stage advance.
 if(familyFilm.active&&!paused){if(controls.pause){pauseMission();return;}if(controls.interact){familyFilm.skip();return;}
  if(!familyFilm.ready)return; // Wait for the first image while the GPU scene stays suspended.
  game.step(dt,{x:0,z:0,yaw,moveYaw:yaw});missionTime+=dt;mission.update(dt);updateHUD();return;
 }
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
 if((mouseAim||touch.aim||controls.aim)&&!xr?.active&&game.suitStats?.level>=6&&game.reloadRemaining<=0){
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
 ambience?.update(dt,{acousticGame:game,active:running&&enableAudio&&!document.hidden,position:game.player,moving:Math.hypot(x,z)>.1,grounded:game.player.grounded,elevation:game.player.elevation,yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>m15Surface(actor.x,actor.z),head:xr?.active?renderer.xr.getCamera(camera).position:null},surface:()=>m15Surface(game.player.x,game.player.z),shelter:m15Shelter(game.player.x,game.player.z)});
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
const armorTouch=(kind,value)=>{if(familyFilm.active)return;if(kind==='sprint'){touchSprinting=!!value;return;}if(!running||paused)return;audioReady();if(kind==='melee')meleeQueued=true;else if(kind==='charge')chargeQueued=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();else if(kind==='interact')interact();else if(kind==='crouch')crouchQueued=true;};
let lastDevices='';
const HOLD_LABEL={'thermal-gate':'DÉGIVRAGE DU SAS','thermal-lab-scan':'STABILISATION THERMIQUE B2','gen-a':'GÉNÉRATEUR A','gen-b':'GÉNÉRATEUR B','gen-c':'GÉNÉRATEUR C',breche:'DÉFENSE DE LA BRÈCHE',noyau:'NOYAU DE CONTRÔLE',resonance:'RÉSONANCE',assaut:'ASSAUT ORDRE',relais:'NEUTRALISATION DU RELAIS',extraction:'EMBARQUEMENT DES CIVILS',evacuation:'ÉVACUATION FINALE'};
const deckById=new Map(L.DECKS.map(d=>[d.id,d]));
let areaX=NaN,areaZ=NaN,areaId;
function areaForPlayer(){const {x,z}=game.player;if(x!==areaX||z!==areaZ){areaX=x;areaZ=z;areaId=L.areaAt(x,z);}return areaId;}
function updateHUD(){
 (combatHud ||= mountCombatHud({aimView:()=>({camera,view,active:running&&!paused&&!reading&&!xr?.active}),characterId,onAction:armorTouch})).update(game);
 const it=reading?null:mission.nearInteraction(),stageInfo=L.STAGES[mission.stage];combatHud.setContext(it?.label);
 const area=deckById.get(areaForPlayer()),gate=mission.nyxGate;
 const heat=mission.thermal,detail=heat?.active==='gate'?'Restez au sélecteur jusqu’au dégel':heat?.active==='lab-scan'?'Restez au poste jusqu’à stabilisation':gate.cleared?'Retraverser le sas et rejoindre l’héliport':gate.ready?(mission.nyx?'Neutraliser NYX-9':'Entrer dans le laboratoire par le sas ouest'):stageInfo?.label||'';
 const destination=gate.cleared?NYX_APPROACH:gate.ready&&!mission.nyx?(game.player.x>96?NYX_APPROACH:NYX_ENTRY):L.guideTarget(mission.stage,game.player);
 combatHud.setObjective({guided:!mission.nyx,guidance:mission.nyx?null:levelArrow([{...L.INTERACTIONS[mission.stage],...destination}].filter(i=>i.id),{done:[],available:()=>true},game.player,yaw),label:'CHAPITRE 15 · '+(area?.label||'Complexe ORDRE'),detail});
 $('prompt').style.display=it?'block':'none';if(it)$('prompt').textContent='F / R1 · '+it.label;
 if(clock>noticeUntil)$('notice').style.display='none';
 $('crosshair').style.filter=clock<hitUntil?'drop-shadow(0 0 7px #ffffff) brightness(3)':'';
 const hold=mission.hold,timer=$('timer');art.setFamilyProgress?.(hold?.name==='truth'?hold.total-hold.remaining:null);
 missionCountdown(timer,hold?{key:hold.name,title:(HOLD_LABEL[hold.name]||L.INTERACTIONS.find(i=>i.id===hold.name)?.label||'OBJECTIF'),remaining:hold.remaining}:null,{now:game.time,complete:key=>mission.done.includes(key)});
 // The N-08: health, and how much it has learnt the player's position.
 const g=mission.nyx??mission.n08,bar=$('van');
 bar.hidden=!g||completed();
 if(g){$('van-label').textContent=g.name+' · '+Math.ceil(100*Math.max(0,g.hp)/g.maxHp)+' %'+(g.phase===1?' · ÉCHOS HOLOGRAPHIQUES':g.phase===2?' · ALIMENTATIONS ISOLÉES '+g.isolated.length+'/3':g.phase===3?(g.coreOpen?' · NOYAU OUVERT':' · ATTENDS SA FENTE'):g.shield<1?' · ADAPTÉE À TA POSITION · CHANGE DE PLACE':'');$('van-bar').style.width=(100*Math.max(0,g.hp)/g.maxHp).toFixed(1)+'%';bar.classList.toggle('danger',true);}
 const available=L.INTERACTIONS.filter(i=>mission.available(i.id)).map(i=>i.id),key=available.join(',')+'|'+mission.done.length+'|'+mission.reads.length+'|'+mission.stage;
 if(key!==lastDevices){lastDevices=key;art.setAvailable(available);syncDevices();}
}

// ---------- Loop, pause, boot ----------
function animation(t,frame){
 if(recovering)return;
 if(!running||paused||reading||xr?.active||skillMenu?.isOpen||combatHud?.isOpen)suitLock.clear();
 if(started)setScreenMusic(running&&!paused&&!reading&&!skillMenu?.isOpen&&mission?.hold?.name!=='truth'&&game?.state==='playing'?'gameplay':'paused',15,undefined,{game,dialogue:!!subtitle,finale:['arena','wave-b','extract'].includes(mission?.stageId)});
 if(xr?.active&&!frame)return;
 if(!xr?.active)requestAnimationFrame(animation);
 const dt=frameDelta(last?(t-last)/1000:1/60,!!xr?.active);last=t;
 if(!renderer||!scene)return;
 if(xr?.active)xr.input(frame,dt);
 skillMenu?.setVisible(started&&running&&!reading);clock+=dt;
 if(running)try{gameTick(dt);}catch(error){
  console.error('M15 / simulation',error);running=false;shade.style.display='grid';status.textContent='Erreur : '+(error?.message||String(error));
  startButton.disabled=false;startButton.textContent='RECOMMENCER →';
 }
 if(started){updateSubtitles(running||completed()?dt:0);updateLamp(dt);
  const area=areaForPlayer();
  cityBed?.update(dt,{active:running&&enableAudio&&!paused&&mission?.hold?.name!=='truth',area,indoor:m15Shelter(game.player.x,game.player.z)>.7,player:game.player,yaw,done:mission?.done||[],resonance:!!mission?.resonance,stage:mission?.stageId,obstacles:collisions,trace:segmentBox});}
 if(familyFilm.active)return; // Decoder and timed captions continue; suspend nonvisible rendering and props.
 arrivalPresentation?.sync(game,clock,(running||paused)&&!completed());
 const eye=xr?.active?renderer.xr.getCamera():camera;
 postProps?.update(mission?.done?.includes('truth'),clock,postLines());
 try{art.update(clock,dt,eye,game?.player);}catch(error){console.warn('M15 / décor animé désactivé',error);art.update=()=>{};}
 if(xr?.active){xr.update(dt,weaponFeel.state,weaponFeel.state.kick>.025?.075:0);xr.renderScope();}
 if(!framePending&&!recovering&&!familyFilm.active){
  sunShadows?.update(clock,game.player,{entities:[...visibleCampaignEnemies(game),game.player],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});
  try{updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused&&!recovering&&!reading&&!xr?.active,walls:game?.obstacles||[],floor:game?.player?.elevation});tightDrawCull?.begin(!xr?.active);const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(result&&typeof result.then==='function'){framePending=true;result.then(()=>{framePending=false;}).catch(err=>{framePending=false;onRenderFailure(err);});}}
  catch(err){onRenderFailure(err);}
 }
}
function onRenderFailure(error){
 familyFilm.reset();if(recovering)return;console.error('M15 / rendu',error);recovering=true;running=false;paused=true;shade.style.display='grid';
 playerCover?.show(false);heroAudio.stop();cityBed?.mute();ambience?.pause?.();combatHud?.reset();touchControls?.reset();pinkControls.reset();fireInput.reset();
 document.body.classList.add('pw-shaded');shade.classList.remove('lost','ended');
 if(params.get('renderer')!=='webgl'&&rendererBackend(renderer)==='webgpu'){status.textContent='Rendu interrompu · reprise du point de contrôle en WebGL…';location.replace(campaignRecoveryURL(location.href,{checkpointStarted}));return;}
 status.textContent='Rendu interrompu : '+(error?.message||String(error))+(checkpointStarted?' · Point de contrôle conservé.':'');
 startButton.textContent=checkpointStarted?'REPRENDRE AU POINT DE CONTRÔLE →':'RECHARGER →';startButton.disabled=false;
}
function resize(){
 if(!renderer||!camera)return;const width=innerWidth,height=innerHeight;camera.aspect=width/height;camera.updateProjectionMatrix();
 const profile=graphicsProfile({userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu},activeQuality);
 renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,width,height));renderer.setSize(width,height,false);
}
function pauseMission(){if(familyFilm.active){const h=mission?.hold;familyFilm.sync({time:h?h.total-h.remaining:null,line:null,paused:true});}playerCover.show(false);heroAudio.stop();cityBed?.mute();
 combatHud?.reset();touchSprinting=false;
 if(!running||paused)return;paused=true;running=false;ambience?.pause?.();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();
 touchControls?.reset();pinkControls.reset();keys.clear();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);document.exitPointerLock?.();pauseMenu.show();
}
function unpauseMission(){
 if(!paused)return;keys.clear();jumpQueued=crouchQueued=meleeQueued=chargeQueued=false;resetFPSCameraMotion(camera);resetShoulderBoom(camera);resetCampaignHeroMotion(game);touchControls?.reset();pinkControls.reset();paused=false;running=true;shade.style.display='none';pauseMenu.hide(false);
 audioReady();
 if(!touchControls?.root&&!xr?.active&&!familyFilm.requested)canvas.requestPointerLock?.().catch?.(()=>{});
}
async function startupPhase(step,label){
 bootStep=step;status.textContent=label;window.__pwDiag?.phase?.(step);
 // Allow Safari to repaint the loading screen and release temporary allocations.
 await new Promise(resolve=>setTimeout(resolve,0));
}
async function boot(){
 startButton.disabled=true;await startupPhase('rendu','Préparation du moteur…');
 try{
  const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu};
  const profile=graphicsProfile(environment,activeQuality,params.get('renderer')==='webgl'||activeQuality==='low'||await immersiveRendererPreferred());
  startupPreferWebGL=profile.preferWebGL;
  compactByDefault=compactMissionArt(profile,activeQuality);
  startupBudget=m15StartupBudget(profile,activeQuality,{inspection:params.has('aerial')||creatorMode(params)==='control'});
  if(startupBudget.heroTextureEdge)compactHeroTextures??=createRefugeHeroTextureLoader(T,startupBudget.heroTextureEdge);
  // Prepare the renderer before decoding the authored PBR image batch.
  const prepared=await createCompatibleRenderer({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile:{...profile,celRefuge:profile.phone&&startupBudget.compactArt&&!params.has('aerial')&&creatorMode(params)!=='control',antialias:profile.antialias&&!low()}});
  canvas=prepared.canvas;renderer=prepared.renderer;
  renderer.onDeviceLost=info=>onRenderFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  canvas.addEventListener('webglcontextlost',event=>{event.preventDefault();onRenderFailure(new Error('Contexte WebGL perdu'));});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
  renderer.shadowMap.enabled=false;
  await startupPhase('textures PBR','Préparation des textures du BIO-LAB…');
  let surfacesLoaded=0,surfacesTotal=15,surfaceMode='chargement';
  window.__pwDiag?.metrics?.(()=>{const info=renderer?.info,m=info?.memory,b=renderer?.frameBudget?.stats?.();return [
   'textures PBR : '+surfacesLoaded+'/'+surfacesTotal+' · '+surfaceMode,
   'zone : '+(game&&L.areaAt(game.player.x,game.player.z)||'chargement')+' · étape '+(mission?.stageId||'?'),
   'GPU : '+(m?.geometries??0)+' géométries · '+(m?.textures??0)+' textures · '+(info?.programs?.length??'?')+' programmes',
   'budget : DPR '+(b?.pixelRatio?.toFixed(2)??'?')+' · '+(b?.average?.toFixed(1)??'?')+' ms'];},{noRepeatedReadback:!!profile.iphone});
  const surfaceTask=preloadM15SurfaceBake(T,{compact:startupBudget.compactArt,concurrency:profile.phone?3:6,onProgress:({ready,total})=>{surfacesLoaded=ready;surfacesTotal=total;status.textContent='Textures PBR · '+ready+'/'+total;}});
  traversal=L.createTraversal();
  traversal.navigation.rasterizeSolid=makeHeightfieldNavigationRaster(traversal.navigation.surface);
  scene=new T.Scene();camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.06,3600);scene.add(camera);resize();enemyDestructionFX=createEnemyDestructionFX(T,scene,{camera,low:low()||profile.phone||profile.headset,maxDeaths:7,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)});
  const surfaceBake=await surfaceTask;surfaceMode=surfaceBake?'cartes PBR précalculées':'générateur natif (secours)';
  if(recovering)return;
  await startupPhase('décor','Construction du complexe BIO-LAB…');
  createWorld(profile,surfaceBake);
  await startupPhase('matériaux et personnages','Chargement des matériaux et personnages…');
  await awaitM15StartupStage(art.ready,'Matériaux et personnages');
  await startupPhase('registre familial','Chargement du registre familial…');
  await attachM15FamilyRegister(T,postProps.group,{compact:startupBudget.compactArt});
  await startupPhase('géométrie Blender','Chargement des modèles Blender…');
  n15Residual=await prepareN15Residual(T,scene,{low:startupBudget.compactArt,onProgress:(i,n)=>{status.textContent='Modèles Blender · '+i+'/'+n;}});if(n15Residual&&!n15Residual.apply())n15Residual.dispose();
  if(profile.phone&&startupBudget.compactArt&&!params.has('aerial')&&creatorMode(params)!=='control'){
   flatPanes=singlePassN16Panes(T,art.root);staticDraws=batchN16StaticArt(T,art.root,{eligible:fixedM15Batch,prefix:'N15'});terrainTiles=tileM15Terrain(T,art.root);tightDrawCull=installN16TightDrawCull(T,renderer,art.root,camera,{eligible:fixedM15Batch});
  }
  if(creatorMode(params)==='control'){
   resize();
   const {startCreatorInspection}=await import('./creator-inspection.js');
   startCreatorInspection({T,scene,camera,renderer,chapter:15,characterId,layout:L,art,onError:onRenderFailure});
   return;
  }
  const nativeMaps=!profile.phone&&!profile.headset&&!low();
  sunShadows=createWorldShadows(T,{scene,renderer,light:art.sun,profile:{...profile,localOnly:!nativeMaps,shadowMoveThreshold:2,artQuality:quality.value==='high'?'high':'low',mapsAllowed:()=>nativeMaps||localShadowMapsAllowed(profile,activeQuality)},direction:art.sun.position.clone()});
  await startupPhase('jouabilité','Armes, commandes et machines…');
  setupPlayer(profile);
  arrivalWarmup=createArrivalModelWarmup(e=>e.m15Nyx?null:buildEnemyActor(e),o=>{if(o.userData.dispose)o.userData.dispose();else o.dispatchEvent({type:'removed'});},{limit:navigator.maxTouchPoints>1?4:8,prepare:createArrivalShaderWarmup(renderer,scene,camera)});
  ordreHumains=mountCampaignGuards(T,scene,game,{level:15,characterId,stage:()=>mission?.stageId??L.STAGES[mission?.stage]?.id,stages:L.STAGES,low:low(),notice,canAct:()=>running&&!paused&&!reading&&!skillMenu?.isOpen});
  await startupPhase('gardiens','Préparation des gardiens…');
  await ordreHumains?.ready;
 resize();
  xr=createMissionXR({getWorld:()=>({T,scene,camera,renderer,game,weapon,soldier:playerRig?.model.root,obstacles:collisions,accent:characterId==='lylu'?'#80baff':'#ef91b4',
   createGun:()=>playerRig?.createGun({sleeve:false})||fallbackGun(),createHand:()=>playerRig?createGlove(playerRig.kit.gloves,{sleeve:false}):fallbackHand()}),
   getYaw:()=>yaw,setYaw:value=>{yaw=value;},onFrame:animation,isPaused:()=>paused||game.state!=='playing',onPause:pauseMission,
   onResume:()=>{unpauseMission();pauseMenu.hide(false);},onHome:()=>location.assign('./index.html'),onExit:()=>{snapCamera();resize();requestAnimationFrame(animation);},skillsInput:args=>skillMenu?.xrInput(args)});
  $('renderer').textContent=rendererLabel(renderer);
  await startupPhase('premier rendu','Premier rendu…');
  await arrivalPresentation.prepare(renderer,camera);
  if(recovering)return;
  startMission();snapCamera();art.update(0,0,camera,game.player);sunShadows?.update(0,game.player,{force:true});tightDrawCull?.begin();
  if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
  if(recovering)return;
  const templatePrep=await primeCampaignEnemyTemplates(enemyFactory,game,L,{chapter:15,compact:!!(profile.phone||profile.tablet||profile.headset||navigator.maxTouchPoints>1),headset:!!profile.headset});
  if(recovering)return;
  if(params.has('debug'))window.__pwEnemyTemplatePrep=templatePrep;
  bootStep='prêt';window.__pwDiag?.phase?.('prêt');hud.hidden=false;started=true;requestAnimationFrame(animation);
  touchControls=createPinkWarsTouch(canvas,{onAimView:a=>a==='enter'?view==='third'&&!!changeView('fps'):view==='fps'&&!!changeView('third'),onFire:down=>{if(down)audioReady();heldFire=down;if(down)firePressQueued=true;},onJump:()=>{jumpQueued=true;},onInteract:()=>interact(),
   onNext:()=>game.cycleWeapon(),onReload:()=>game.reload(),onCrouch:()=>{crouchQueued=true;},onView:()=>changeView(),onPause:()=>pauseMission(),onAim:down=>{if(down)audioReady();mouseAim=down;}});
  if(params.has('aerial')){shade.style.display='none';hud.hidden=true;running=false;pauseMenu.setVisible(false);touchControls?.root?.setAttribute?.('hidden','');}else{begin();pauseMenu.setVisible(true);if(!n15Residual?.report?.active)notice('Décor de secours chargé · tu peux jouer ou réessayer depuis Pause.',6);void loadAuthenticSoldier();}
 }catch(error){
  if(recovering)return;
  bootFailed=true;window.__pwDiag?.phase?.('échec : '+bootStep);
  console.error('[M15] démarrage impossible ('+bootStep+')',error);
  status.textContent='Impossible de lancer ('+bootStep+') : '+(error?.message||error);startButton.textContent='RÉESSAYER →';startButton.disabled=false;
  if(params.get('renderer')!=='webgl'&&!startupPreferWebGL&&rendererBackend(renderer)!=='webgl'){status.textContent+=' · Mode compatible…';location.replace(campaignRecoveryURL(location.href,{checkpointStarted}));}
 }
}
function begin(){
 running=true;paused=false;shade.style.display='none';shade.classList.remove('ended','lost');document.body.classList.remove('pw-shaded');startButton.disabled=false;
 fireInput.reset();heldFire=mouseAim=jumpQueued=crouchQueued=firePressQueued=meleeQueued=chargeQueued=false;aimBlend=0;keys.clear();pinkControls.reset();touchControls?.reset();weaponFeel.reset();
 audioReady();
 if(!touchControls?.root)canvas.requestPointerLock?.().catch?.(()=>{});
}
function retryMissionCheckpoint(){familyFilm.reset();playerCover.show(false);shade.classList.remove('lost');subtitles.length=0;subtitle=null;comms.clear();mission.restoreCheckpoint();lookFrom(game.player);lastDevices='';begin();}
startButton.addEventListener('click',()=>{
 if(bootFailed||recovering){location.replace(campaignRecoveryURL(location.href,{checkpointStarted}));return;}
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
 if(reading==='veille'){if(e.code==='Escape'){e.preventDefault();postDialog?.close?.();}return;} // le poste gère lui-même ses touches (chiffres, Entrée, Espace, Échap)
 if(reading&&['Escape','KeyF','Space','Enter'].includes(e.code)){e.preventDefault();closeDocument();return;}
 if(e.code==='Escape'){e.preventDefault();if(paused)unpauseMission();else pauseMission();return;}
 if(!running)return;
 if(familyFilm.active){if(e.code==='KeyF'&&!e.repeat){e.preventDefault();familyFilm.skip();}return;}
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
window.addEventListener('pagehide',e=>{if(!e.persisted)cityBed?.dispose();});
document.addEventListener('visibilitychange',()=>{if(document.hidden){releaseAll();cityBed?.mute();if(familyFilm.requested&&running)pauseMission();}});
window.addEventListener('contextmenu',e=>{if(e.target===canvas)e.preventDefault();});
window.addEventListener('mousemove',e=>{
 if(!running||reading||familyFilm.active||document.pointerLockElement!==canvas)return;
 const sensitivity=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
 const goldPointer=campaignGoldPointer(yaw,pitch,e.movementX,e.movementY,sensitivity);yaw=goldPointer.yaw;pitch=goldPointer.pitch;
});
let dragPointer=null,dragX=0,dragY=0;
window.addEventListener('pointerdown',e=>{
 if(!running||familyFilm.active||e.target!==canvas)return;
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

window.__PINK_M15=Object.freeze({
 snapshot:()=>({humans:ordreHumains?.stats(),nano:nanoSnapshot(game),level:L.LEVEL_ID,revision:'m15-quatre-enfants-v3',bootStep,startupBudget,running,paused,completed:completed(),stage:mission?.stage,stageId:mission?.stageId,objective:L.STAGES[mission?.stage??0]?.label,characterId,time:game?.time,missionTime,
  area:game&&L.areaAt(game.player.x,game.player.z),health:game?.player.hp,shield:game?.player.shield,charges:game?.charges,
  position:game&&{x:+game.player.x.toFixed(2),z:+game.player.z.toFixed(2),elevation:+game.player.elevation.toFixed(2)},
  weapon:game?.weapon.id,ammo:game?.ammo[game.weaponIndex],enemies:game?.enemies.length,kills:game?.kills,opened:mission?.opened,done:mission?.done,reads:mission?.reads,
  hold:mission?.hold,thermal:mission?.thermal,nyx:mission?.nyx,nyxGate:mission?.nyxGate,pending:mission?.pending,groups:mission?.groups(),n08:mission?.n08,reading,vr:!!xr?.active,lamp:lampOn,subtitle:subtitle&&{who:subtitle.who,text:subtitle.text},queued:subtitles.length,
  backend:renderer?rendererBackend(renderer):null,rig:!!playerRig,art:art?.stats(),blenderResidual:n15Residual?.report??null,familyRegister:postProps?.group?.userData?.familyRegisterBlender,soundscape:cityBed?.stats(),shadows:sunShadows?.stats(),localCollision:localCollisionBudget?.stats(),tightDrawCull:tightDrawCull?.stats(),mobileRendering:{staticDraws:staticDraws?.stats(),flatPanes:flatPanes?.stats(),terrain:terrainTiles?.stats()},render:renderer?.info?.render,heroPose:heroPoseGate.stats()}),
 // QA hooks (?debug=1): move the player, look, clear an encounter, fast-forward the mission clock, use an interaction.
 debug:params.has('debug')?{cover:()=>playerCover.snapshot(),architectureAudit:()=>art?.auditArchitecture?.(),teleport:(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});snapCamera();if(game.state==='playing'){game.step(1/60,{});mission.update(1/60);}},
  look:(y,p)=>{yaw=y;pitch=p;snapCamera();},clear:(keepBoss=false)=>{game.enemies=game.enemies.filter(e=>e.m15Nyx||(keepBoss&&e.n08));mission.update(1/60);},
  interact:()=>{interact();return reading;},close:()=>closeDocument(),skip:seconds=>{game.time+=seconds;mission.update(1/60);},god:()=>{game.invulnerable=1e9;},
  use:id=>{const it=L.INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y||0,grounded:true,verticalSpeed:0});interact();return {reading,stage:mission.stageId};},
  weapon:i=>{game.ownedWeapons?.add(i);game.selectWeapon(i);return game.weaponIndex;},aimRay:()=>{const r=aimRay(),f=new T.Vector3();camera.getWorldDirection(f);return {origin:r.origin.toArray(),direction:r.direction.toArray(),eye:camera.position.toArray(),forward:f.toArray()};},game:()=>game,portal:(x,z)=>art.openPortal(x,0,z,{charge:30}),view:()=>changeView(),lamp:()=>toggleLamp(),vr:()=>xr.enter()}:null
});
if(params.get('manual')!=='1'){startButton.disabled=true;void boot();}

window.addEventListener('pagehide',e=>{if(!e.persisted){arrivalWarmup?.reset();arrivalPresentation?.dispose();localCollisionBudget?.dispose();tightDrawCull?.dispose();staticDraws?.dispose();flatPanes?.dispose();terrainTiles?.dispose();}});

