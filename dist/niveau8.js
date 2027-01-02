import {campaignVoiceSeconds} from './campaign-voice.js?v=1';
import {installCampaignSupportBudget} from './campaign-support-budget.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(8);
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {updateCampaignOptics,campaignOpticsStats} from './campaign-optics.js?v=1-occlusion-v51';
import {meleeCameraYaw} from './melee-camera.js';
import {campaignGoldLook,campaignGoldPointer,campaignGoldMove} from './campaign-gold-look.js?v=80';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {readTpsMuzzle,tpsAimFrame} from './third-person-aim.js?v=1';
import {shotIntersection} from './world-collision.js';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {JANUS_EXTRA_GUARDS} from './m08-ordre-reinforcements.js?v=1';
import {janusPlayerPulse} from './m08-defender-posts.js';
import {soldierShot} from './campaign-guard-mind.js';
import {createGuardParts} from './m08-guard-neutralization.js?v=2';
import {QUAY_WATCH_ACCESS} from './m08-quay-enclosure.js?v=4';
import {createWatchControls} from './m08-watch-stairs.js?v=acier-1';
const watchControls=createWatchControls(QUAY_WATCH_ACCESS);
import {createJanusInverterAudio} from './m08-inverter-audio.js?v=1-hf-v1';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {missionCountdown} from './mission-countdown.js';
import {compactMissionArt} from './mission-quality.js';
import {showMissionFailure} from './mission-failure.js';
import {creatorMode} from './creator-mode.js';
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {createJanusCamera,JANUS_CAMERA} from './m08-janus-camera.js';
import {prepareMissionQuality,rememberMissionQuality,usesLightMissionArt,missionQualityURL,compactAutoCanvas} from './mission-quality.js';
import {createAcoustics,mix as acousticMix} from './m08-acoustics.js?v=janus-centre-2';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
let arrivalPresentation=null;
import {addHideoutDebrief} from './hideout-links.js';
import {nanoSnapshot} from './nano-forge.js';
import {readPreferredView,savePreferredView,normalizeView} from './view-options.js';
import {heroFlightFlags,createHeroCapabilityAudio} from './hero-capabilities.js';
import {campaignHeroMotion,resetCampaignHeroMotion} from './campaign-hero-motion.js';
import {createCampaignHeroPoseGate} from './campaign-hero-pose-gate.js?v=30';
import {createLevelFluidity,writeText} from './level-fluidity.js';
import {createLightBudget} from './light-budget.js';
import {createGraphicsRecovery} from './graphics-recovery.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {preloadM01Route} from './m01bis-preload.js?v=desserte-v73';
import {mountFilmLook} from './film-look.js';
import {installCineGrade} from './cine-grade.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {applyFPSCameraMotion,resetFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {rendererBackend,rendererLabel} from './renderer-policy.js';
import {createSupplyPickup} from './power-props.js';
import {createHologramComms} from './hologram-comms.js';
import {levelArrow,arrowGuidance} from './objective-arrow.js';
import {setScreenMusic,screenMusicSnapshot} from './menu-music.js';
import {walkingSurface} from './surface-steps.js';
import {m08Collisions,m08Sol,m08Navigation} from './m08-nuit-world.js';
import {createM18Defenses} from './m18-defenses.js';
import {M08_DEFENSES} from './m08-defense-layout.js';
// CHAPITRE 08 — « Les ordres de JANUS » (campagne). Le complexe industriel JANUS / HELIX de Vesper, la nuit, joué avec le
// moteur, le HUD, les commandes et les capacités communes : entrée de service, quai et badges, ateliers et passerelles,
// centre d’interconnexion, salle de sécurité et drones, archives HELIX, chambre de supervision (Kessler, 17/11/2089),
// antenne d’AEGIS, ascenseur de service. Décor : m08-decor.js (Blender, lumière calculée) ; règles : m08-mission.js.
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {ArenaGame,clamp,segmentBox,traceEnemyHit} from './game-logic.js';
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
import {createMissionXR} from './mission-xr.js';
import {createGlove} from './hands.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {createArmorFeedback,meleeKick,MELEE_POSE} from './armor-feedback.js';
import * as L from './m08-layout.js?v=janus-defenders-2';
import {createM08Decor} from './m08-decor.js';
import {createJanusIdentityVisual} from './m08-pweis-render.js?v=1';
import {createM08Mission,janusCollisionSnapshot} from './m08-mission.js?v=janus-guard-access-1-fluidite-1-checkpoint-1-radio-1';
import {m08CheckpointScope,m08ShouldResume,m08MarkResumable} from './m08-checkpoint.js?v=1';
import {createArrivalModelWarmup,createArrivalShaderWarmup,primeCampaignEnemyTemplates} from './campaign-encounter-performance.js';
import {linesFor,lineSeconds,logFor,LOGS,ENDING} from './m08-story.js?v=nox-radio-1';

const $=id=>document.getElementById(id);
const params=new URLSearchParams(location.search);
const characterId=params.get('character')==='lylu'?'lylu':'ghju';
document.documentElement.dataset.universe=characterId==='lylu'?'blue':'pink';
const shade=$('shade'),startButton=$('start'),status=$('status'),quality=$('quality'),hud=$('hud');
const activeQuality=prepareMissionQuality(quality,params);
let compactByDefault=false;
const low=()=>usesLightMissionArt(activeQuality)||compactByDefault;
let sunShadows=null,fluide=null,lampes=null,defenses=null,filmLook=null,filmXr=false,heroTextures,mapsAllowed=false;
const recovery=createGraphicsRecovery({page:'m08'});
let canvas=$('game'),renderer,scene,camera,game,weapon,art,clock=0,running=false,started=false,framePending=false,recovering=false,bootStep='modules';
let yaw=0,pitch=0,noticeUntil=0,hitUntil=0,paused=false,view=readPreferredView(),aimBlend=0,mouseAim=false,playerRig=null,touchControls=null;
let jumpQueued=false,crouchQueued=false,firePressQueued=false,heldFire=false,weaponReady=false,audioCtx=null;
let combatEffects=null,companion=null,ambience=null,companionSkills=null,skillMenu=null,enemyFactory=null,armorFx=null,combatHud=null;
let meleeQueued=false,chargeQueued=false,touchSprinting=false,xr=null,fallbackGun=null,fallbackHand=null;
let enemyDestructionFX=null,janusCamera=null;
const robotShutdownAudio=createRobotShutdownAudio({getContext:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,getListener:()=>game?.player,getYaw:()=>yaw});
let reading=null,lamp=null,lampMode='auto',lampOn=false,cityBed=null,inverter=null,subtitlePlane=null;
const heroPoseGate=createCampaignHeroPoseGate();
let supportBudget=null;
const weaponFeel=createWeaponFeel(),pinkControls=createPinkWarsInput(),fireInput=createFireBuffer();
let enableAudio=true;try{enableAudio=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
const heroAudio=createHeroCapabilityAudio(()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null);
const keys=new Set(),enemyMeshes=new Map(),shotMeshes=new Map(),pickupMeshes=new Map();
let arrivalWarmup=null;
let traversal=null,collisions=[],mission=null,missionTime=0,shotsFired=0,hits=0;
let identityVisual=null;
const completed=()=>!!mission?.completed;
const janusParts=createGuardParts(characterId,undefined,JANUS_EXTRA_GUARDS.map(p=>p.id));
let guardToastUntil=0,guardThreatUntil=0;
function guardToast(text,seconds){
 const o=$('guard-toast');if(!o)return;o.textContent=text;o.hidden=false;guardToastUntil=clock+seconds;
}
const guardOccluded=(a,b)=>game?.blockedByShot(a,b);
const heroName=characterId==='lylu'?'LYLU':'GHJU';

const pauseMenu=createPauseMenu({title:'08 — LES ORDRES DE JANUS',canOpen:()=>started&&!completed()&&!reading,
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
  setLaserAudioEnabled(audioCtx,true);void loadRealLaserSample(audioCtx);void loadCombatSamples(audioCtx);void loadPortalSamples(audioCtx);ambience=createAmbience(audioCtx,{chapter:'m08',localVentilation:true});
  cityBed=createAcoustics(audioCtx);inverter=createJanusInverterAudio(audioCtx);
 }catch(error){console.warn('M06 audio',error);}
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
 const total=L.STAGES.length-1;
 $('objective').textContent=Math.min(index+1,total)+'/'+total+' · '+s.label;$('hint').textContent=s.hint;
 document.body.classList.add('pw-objective-open');clearTimeout(window.__pwLigneObjective);
 window.__pwLigneObjective=setTimeout(()=>document.body.classList.remove('pw-objective-open'),6500);
 if(index>0)cue('stage');
}
const subtitles=[];let subtitle=null;
const comms=createHologramComms({getAudioContext:()=>audioCtx,soundEnabled:()=>enableAudio&&running&&!paused});
function say(id){
 const lines=linesFor(id,characterId);
 // Keep the lift announcement and verified exchange together and in order.
 // Do not interrupt the line currently playing or discard unrelated dialogue.
 if(id==='ascenseur')subtitles.unshift(...lines.map(line=>({...line,extractionBeat:'ascenseur'})));
 else if(id==='fin'){
  let offset=0;
  while(subtitles[offset]?.extractionBeat==='ascenseur')offset++;
  subtitles.splice(offset,0,...lines.map(line=>({...line,extractionBeat:'fin'})));
 }else subtitles.push(...lines);
}
function extractionRadioReady(){
 // Actual displayed line durations (including recorded voice metadata) are
 // consumed by updateSubtitles; never depend on an audio fetch/speech callback.
 return !subtitle?.extractionBeat&&!subtitles.some(line=>line.extractionBeat);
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
function createWorld(baseCollisions,profile){
 arrivalPresentation?.dispose();arrivalPresentation=createCampaignArrivalPresentation(T,scene,{renderer,low:low()||navigator.maxTouchPoints>1,getContext:()=>audioCtx,getListener:()=>game?.player,getYaw:()=>yaw,enabled:()=>enableAudio&&running&&!paused});
 art.finir(baseCollisions);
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
 collisions=janusCollisionSnapshot(baseCollisions);
 game=new ArenaGame(collisions,Math.random,traversal,characterId);game.playerCeiling=createSceneCeilingProbe(T,scene);game.reset(characterId);game.configureWeaponAccess({mode:'campaign',level:8});game.campaignArrivalPolicy=true;game.enableArmorShield();game.enableProjectedShields();
 supportBudget?.dispose();supportBudget=installCampaignSupportBudget(game,{isDynamic:shape=>shape.kind==='quay-watch-door'});
 const settle=game.settle.bind(game);
 game.settle=(actor,dt,isPlayer)=>{if(actor!==game.player||!watchControls.climbing)settle(actor,dt,isPlayer);};
 game.campaignPropTarget=(start,end,max,b)=>{
  if(b.hostile||b.partner||b.companion)return null;
  const guard=art.guardHitbox(start,end,max);
  const vigie=janusCamera?.hitbox(start,end,guard?.t??max)??guard??null;
  return defenses?.findHit(start,end,vigie?.t??max)??vigie;
 };
 (game.meleeLayers??=new Set()).add(()=>art.guardBodies?.()??[]);
 game.onCampaignPropImpact=(target,{at,bullet}={})=>{
  if(target?.net)defenses?.impact(target,game);
  else if(target.id==='janus-vigie')janusCamera?.impact(game);
  else if(bullet){
   const fell=art.neutralizeGuard(target,{...bullet,damage:game.projectileDamageOf(bullet,at)},clock);
   if(fell?.wounded)game.event('hit',{...at,zone:target.zone==='haut'?'head':target.zone==='jambes'?'legs':'torso',playerSource:true});
   else if(fell){game.event('hit',{...at,playerSource:true,neutralized:true});guardToast('Garde neutralisé · pièce sur son équipement',2.2);}
  }
 };
 mission=createM08Mission({game,characterId,baseCollisions,campaign:m08CheckpointScope(params),hooks:{
  setObstacles:list=>{collisions=list;art.updateWatchAccess(watchControls.sync(list));},openPortal:(x,y,z,o)=>{lastPortalSource={x,y,z};},setDoor:(id,open)=>art.setDoor(id,open),adapt:spot=>art.adapt({...spot,y:traversal.height(spot.x,spot.z)}),
  cue,notice:text=>notice(text,4),say,stage:showStage,finish:finishMission,extractionRadioReady,clear:clearVisuals,hasIdentityAsset:()=>!!identityVisual,setIdentity:s=>identityVisual?.set(s)}});
 const lylu=characterId==='lylu',mat=(c,r=.5,m=.5)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m}),glow=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
 const heroGlow=glow(lylu?0x4da8ff:0xff4fa1);
 const pm={dark:mat(0x121a25,.58,.62),iron:mat(0x3b4752,.45,.76),black:mat(0x071019,.69,.32),cyan:glow(0x3acddd),white:glow(0xc2e5eb),
  armor:mat(lylu?0x356fa6:0xb64472,.38,.72),armorLight:mat(lylu?0xb6d9e8:0xdec3cf,.35,.68),steel:mat(0x3b4752,.45,.76),rose:heroGlow,pale:glow(0xc2e5eb),violet:glow(0x4ba8ff)};
 const gloves={astraHero:characterId,fabric:mat(0x222736,.9,.08),plate:pm.armor,trim:pm.armorLight,glow:heroGlow,accent:pm.cyan,metal:pm.iron};
 fallbackGun=()=>buildGun({mats:pm,gloves,sleeve:false,makeFlash:parent=>{const f=new T.Mesh(new T.SphereGeometry(.06,8,6),heroGlow);parent.add(f);return f;}});
 fallbackHand=()=>createGlove(gloves,{sleeve:false});
 try{weapon=buildGun({mats:pm,gloves,makeFlash:()=>{const o=new T.Mesh(new T.SphereGeometry(.07,8,6),heroGlow);o.visible=false;return o;}});weapon.userData.setVariant(game.weaponIndex);}
 catch(error){console.warn('M08 / arme simplifiée',error);weapon=new T.Group();Object.assign(weapon.userData,{index:0,setVariant(index){this.index=index;},setCombatState(){}});}
 camera.add(weapon);weapon.position.set(.19,-.24,-.56);
 attachViewmodelLight(camera,{rim:characterId==='lylu'?0x5fb0ff:0xff6fb8});
 combatEffects=createCampaignCombatEffects(T,scene,characterId);
 companion=createCampaignPlayerCompanion(T,scene,characterId);
 companionSkills=createCompanionSkills({characterId,mission:4,mode:'campaign'});
 skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),onUse:id=>companionSkills.use(id,{game,...aimRay()}),
  onChange(open){heldFire=false;keys.clear();fireInput.reset();touchControls?.reset();if(open)document.exitPointerLock?.();}});
 armorFx=createArmorFeedback({T,scene,camera,renderer,getGame:()=>game,getModel:()=>playerRig?.model,getWeapon:()=>weapon,getLeftController:()=>xr?.entries.find(e=>e.source?.handedness==='left'&&e.tracked)?.mount,canControl:()=>running&&!paused&&!reading&&!skillMenu?.isOpen,low:low(),accent:lylu?0x80baff:0xef91b4,listener:()=>game.player,
  audio:()=>enableAudio&&audioCtx?.state==='running'?audioCtx:null,haptic:kind=>xr?.active&&xr.haptic(kind)});
 try{enemyFactory=createEnemyFactory(enemyMaterials());}catch(error){console.warn('M08 / ennemis simplifiés',error);}
 arrivalWarmup=createArrivalModelWarmup(buildEnemyActor,o=>{
  if(o.userData.dispose)o.userData.dispose();else o.dispatchEvent({type:'removed'});
 },{limit:navigator.maxTouchPoints>1?4:8,prepare:createArrivalShaderWarmup(renderer,scene,camera)});
}
function lookFrom(cp){yaw=cp.yaw||0;pitch=-.04;}

// ---------- Mission presentation (rules in m08-mission.js) ----------
function startMission({resume=false}={}){playerCover.show(false);
 subtitles.length=0;subtitle=null;comms.clear();for(const it of L.INTERACTIONS)art.markDone(it.id,false);
 guardToastUntil=0;guardThreatUntil=0;if($('guard-toast'))$('guard-toast').hidden=true;
 watchControls.reset();art.resetGuards();defenses?.reset();mission.start({resume});lookFrom(L.STAGES[mission.stage].checkpoint);syncDevices();missionTime=0;shotsFired=0;hits=0;
 // Once the requested fresh start has been honored, reloads and quality
 // changes resume this run instead of repeating resume=0 indefinitely.
 try{history.replaceState(history.state,'',m08MarkResumable(params,location.href));}catch{}
}
function clearVisuals(){
 arrivalPresentation?.reset();arrivalWarmup?.reset();janusCamera?.reset();
 for(const o of enemyMeshes.values())scene.remove(o);enemyMeshes.clear();enemyDestructionFX?.reset();robotShutdownAudio.stop();
 for(const o of shotMeshes.values())scene.remove(o);shotMeshes.clear();
 for(const o of pickupMeshes.values()){o.userData.dispose?.();scene.remove(o);}pickupMeshes.clear();
 combatEffects?.reset();companion?.reset?.();
}
function interact(){
 if(!running)return;if(reading){closeDocument();return;}
 if(watchControls.use(game)){heldFire=false;fireInput.reset();return;}

 const it=mission.interact();if(!it)return;audioReady();if(enableAudio&&audioCtx)playWorldControl(audioCtx,it,{layout:L,player:game.player,yaw,blocked:(a,b)=>game.blocked(a,b)});art.markDone(it.id);
 // Documents, and the two proofs and the relay log, open as readable pages.
 if(it.log)openDocument(it.log);
}
function syncDevices(){
 const done=new Set(mission.done),reads=new Set(mission.reads);
 for(const it of L.INTERACTIONS)art.markDone(it.id,it.log?reads.has(it.log):done.has(it.id));
}
function finishMission(){playerCover.show(false);
 running=false;ambience?.pause?.();cityBed?.mute();inverter?.mute();document.exitPointerLock?.();
 try{const current=Number(localStorage.getItem('pink-wars-last-cleared'))||0;localStorage.setItem('pink-wars-last-cleared',String(Math.max(current,8)));}catch{}
 const minutes=Math.floor(missionTime/60),seconds=String(Math.floor(missionTime%60)).padStart(2,'0');
 $('panel-title').innerHTML='Les ordres <em>de JANUS</em>';
 $('panel-text').textContent=ENDING.text[characterId];
 const docs=Object.keys(LOGS).filter(id=>mission.reads.includes(id)).length;
 $('panel-small').textContent=`Temps ${minutes}:${seconds} · Machines neutralisées ${game.kills} · Précision ${shotsFired?Math.round(hits/shotsFired*100):0} % · Documents ${docs}/${Object.keys(LOGS).length} · ${ENDING.next}`;
 startButton.textContent='REJOUER LE CHAPITRE 08 →';startButton.disabled=false;status.textContent='';shade.style.display='grid';shade.classList.add('ended');document.body.classList.add('pw-shaded');
 $('home').hidden=false;addHideoutDebrief($('panel-text').parentElement,{level:8,characterId,game});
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
  const model=await installPinkWarsSoldier(T,scene,characterId,enemyMaterials(),{loadHeroTexture:heroTextures});
  playerRig=model;heroPoseGate.reset();model.model.root.visible=view==='third';model.model.setWeapon(game.weaponIndex);
  const canonicalGun=model.createGun();canonicalGun.userData.setVariant(game.weaponIndex);
  weapon.removeFromParent();weapon=canonicalGun;camera.add(weapon);weapon.position.set(.19,-.24,-.56);snapCamera();
 }catch(error){console.warn('M08 / personnage Shadow Unit optionnel',error);}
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
  const pausedPreview=suppressed&&!running&&!watchControls.climbing;
  const previewGround=pausedPreview&&view==='third'&&!xr?.active?{ground:(x,z,y)=>game.footGroundHeight(x,z,y)}:{};
  model.animate(game.time,travel.moving,weaponFeel.state.pitch,0,Number(firing),dt,{...heroFlightFlags(game.player),...travel,...previewGround,presentationSnap:travel.presentationSnap||pose.snap||pausedPreview,firing:!!firing,aim:aimBlend>.2,...tpsAimFrame(T,{camera,enabled:view==='third'&&!xr?.active,aiming:aiming3P||firing,game,enemies:activeCampaignEnemies(game)})});
 }catch(error){console.warn('M08 / animation',error);scene.remove(model.root);playerRig=null;}
}
function aimRay(){
 if(xr?.active)return xr.aim();
 const forward=new T.Vector3();camera.getWorldDirection(forward);
 const far=camera.position.clone().addScaledVector(forward,220);let near=1;
 for(const box of collisions){const hit=shotIntersection(camera.position,far,box);if(hit!==null&&hit<near)near=hit;}
 for(const e of activeCampaignEnemies(game)){const hit=traceEnemyHit(camera.position,far,e);if(hit&&hit.t<near)near=hit.t;}
 const vigie=janusCamera?.hitbox(camera.position,far,near),cameraHit=defenses?.findHit(camera.position,far,vigie?.t??near)??vigie;
 const target=cameraHit?camera.position.clone().lerp(far,cameraHit.t):near===1?far:camera.position.clone().lerp(far,near);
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
 try{model=enemyFactory?.create(e.elite,e.ranged,e.form);}catch(err){console.warn('M08 / modèle ennemi',err);}
 if(!model){model=new T.Group();const body=new T.Mesh(new T.CapsuleGeometry(.39,1.05,5,8),shotMaterial.hostile);body.position.y=1.04;model.add(body);}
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
    else scene.remove(o);
    enemyMeshes.delete(id);
  }
  enemyDestructionFX?.update(dt);arrivalWarmup.tick(game.enemies);
 const active=new Set();
 for(const b of game.bullets){
  if(b.phaseKnife)continue;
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
 const climbing=watchControls.climbing;
 art.updateWatchAccess(watchControls.step(dt,game));
 const coverMove=playerCover.step(game.player,game.obstacles,{dt,x,z,yaw,allow:view==='third'&&!!playerRig&&!xr?.active&&game.grapple?.phase==='idle'&&!climbing,jump,aim:mouseAim||touch.aim||controls.aim||heldFire||touch.fire||controls.fire});
 if(coverMove?.newYaw!=null)yaw=coverMove.newYaw;
 game.step(dt,{coverMove,x:climbing?0:x,z:climbing?0:z,yaw,moveYaw:xc?.moveYaw??yaw,xrRunBlend:xc?.runBlend,xrSprintGrip:xc?.sprintGrip,xrAim:xc?.aim,gamepadMoving:controls.gamepadMoving,gamepadRunBlend:controls.gamepadRunBlend,touchMoving:!xc&&!!(touch.x||touch.z),sprint:!coverMove&&!climbing&&sprint,jump:!climbing&&jump,jumpPressed:!climbing&&jumpPressed,crouchToggle:!climbing&&crouchToggle});
 art.stepGuardDefense(dt,clock,{stage:mission?.stageId,player:game.player,active:running&&!paused&&!reading&&game.state==='playing',
  climbing:watchControls.climbing,wall:guardOccluded,obstacles:game.obstacles,
  playerThreatened:clock<guardThreatUntil,game,fire:(a,b,ai)=>ai?.damage?soldierShot(game,a,b,{...ai,form:'ordre-janus'}):janusPlayerPulse(game,a,b),
  onNotice:p=>guardToast(p.kind==='alerte'?'Guérite · alerte transmise':p.label+' · présence repérée',1.8)});
 heroAudio.update(game,enableAudio);
 missionTime+=dt;weaponFeel.update(dt);snapCamera();
 weapon.visible=view==='fps'&&!climbing;
 if(!climbing&&(meleeQueued||controls.melee)){const view=new T.Vector3();camera.getWorldDirection(view);game.melee({x:view.x,z:view.z});}
 if(!climbing&&(chargeQueued||controls.charge)){const eye=xr?.active?renderer.xr.getCamera():camera,from=new T.Vector3(),dir=new T.Vector3();eye.getWorldPosition(from);eye.getWorldDirection(dir);
  if(view!=='fps'&&!xr?.active)from.set(game.player.x,game.player.elevation+1.5,game.player.z);
  game.throwCharge({x:from.x+dir.x*.45,y:from.y-.18,z:from.z+dir.z*.45},dir);}
 meleeQueued=chargeQueued=false;
 if(firePressQueued)fireInput.press(game.time);
 const firing=!climbing&&fireInput.requested(heldFire||touch.fire||controls.fire,game.weapon,game.time);
 updateSoldier(dt,coverMove?coverMove.moving:(!climbing&&Math.hypot(x,z)>.1),!coverMove&&(!climbing&&sprint),firing,!!(mouseAim||touch.aim||controls.aim),!!climbing);
 if(game.weapon.semiAuto&&firePressQueued)game.triggerHeld=false;firePressQueued=false;
 let lockAim=null;
 if((mouseAim||touch.aim||controls.aim)&&!xr?.active&&game.suitStats?.level>=6&&game.reloadRemaining<=0){
  // The target lock reads the ray without changing the camera or current muzzle.
  lockAim=view==='third'?aimRay():null;
  if(!lockAim)camera.getWorldDirection(suitLockRay);
  suitLock.update({game,camera,origin:lockAim?.origin??camera.position,direction:lockAim?.direction??suitLockRay,viewport:canvas,enemies:activeCampaignEnemies(game)});
 }else suitLock.clear();
 const ammoBefore=game.ammo[game.weaponIndex];
 if(!climbing&&xr?.active&&game.weapon.dual){for(const hand of ['right','left']){const a=xr.aim(hand);game.triggerHand(hand,hand==='right'?xc.fire:xc.leftFire,dt,a.origin,a.direction);}}
 else if(!climbing&&(firing||game.charge>0)){const aim=lockAim??aimRay();suitLock.fire(game,firing,dt,aim.origin,aim.direction);}
 else{game.triggerHeld=false;game.semiPending=false;}
 if(game.ammo[game.weaponIndex]<ammoBefore)fireInput.consume();
 updateActors(dt);
 for(const e of game.drainEvents()){
  if(enableAudio&&audioCtx&&!document.hidden)playEnemyEvent(audioCtx,e,{game,yaw,head:xr?.active?renderer.xr.getCamera(camera).position:null});
  combatEffects?.event(e);armorFx.handle(e);
  if(e.type==='shot'){guardThreatUntil=clock+1.2;shotsFired++;xr?.haptic('shot',e.weapon,e.hand);weaponFeel.fire(e.weapon||game.weapon.id,e.power||1,aimBlend>.5);if(enableAudio&&audioCtx)try{playLaserShot(audioCtx,e,e.power||1,game.weapon.id);}catch{}}
  if(e.type==='hit'){hits++;hitUntil=clock+.12;}
  if(e.type==='damage')filmLook?.hit(.55);
  if(e.type==='damage')$('damage').style.boxShadow='inset 0 0 105px #c52c5e77';
  if(e.type==='weapon')weaponFeel.reset();
  if(e.type==='reload'&&!e.nanites&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-out');}catch{}
  if(e.type==='reloaded'&&audioCtx)try{playWeaponAction(audioCtx,game.weapon.id,'reload-ready');}catch{}
  if(e.type==='impact'&&!e.splash&&!e.launcher&&audioCtx)try{playLaserImpact(audioCtx,{surface:e.surface,distance:Math.hypot(e.x-game.player.x,e.z-game.player.z),power:e.power});}catch{}
  if(e.type==='over')missionLost();
 }
 if(running){
  mission.update(dt);
  if(art.collectNeutralizedGuardParts(janusParts))guardToast('Pièce électronique récupérée · Total : '+janusParts.total(),3);
  const p=game.player,sector=L.areaAt(p.x,p.z);
  if(!janusCamera&&Math.hypot(p.x-JANUS_CAMERA.x,p.z-JANUS_CAMERA.z)<29)
   janusCamera=createJanusCamera(T,scene,{notice});
  janusCamera?.update(game,{active:!mission.done.includes('surveillance')});
  defenses?.update(game,{stageId:mission.stageId,done:L.STAGES.slice(0,mission.stage).map(s=>s.id)});
 }
 combatEffects?.update(game,dt,camera);armorFx.update(game,dt);
 companion?.update(dt,{game,camera,active:false,escort:running,reloadGun:running?(view==='third'?playerRig?.model.gun:weapon):null});companionSkills?.update(dt,{game});companionSkills?.flushEffects(armorFx);skillMenu?.refresh();
 ambience?.update(dt,{acousticGame:game,active:running&&enableAudio&&!document.hidden,position:game.player,moving:Math.hypot(x,z)>.1,grounded:game.player.grounded,elevation:game.player.elevation,yaw,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor}),head:xr?.active?renderer.xr.getCamera(camera).position:null},surface:()=>walkingSurface(game,{ground:m08Sol}),shelter:acousticMix(game.player).shelter});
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
const HOLD_LABEL={noeud:'CONNEXION AU NŒUD JANUS',extraction:'COPIE DES ARCHIVES HELIX',transmission:'TRANSMISSION À AEGIS',appel:'ASCENSEUR DE SERVICE'};
function updateHUD(){
 (combatHud ||= mountCombatHud({aimView:()=>({camera,view,active:running&&!paused&&!reading&&!xr?.active}),characterId,onAction:armorTouch})).update(game);
 const it=reading?null:watchControls.climbing?null:watchControls.near(game.player)??mission.nearInteraction(),stageInfo=L.STAGES[mission.stage];combatHud.setContext(it?.label);
 const area=L.AREAS.find(a=>a.id===L.areaAt(game.player.x,game.player.z));
 combatHud.setObjective({guided:true,guidance:levelArrow(mission.identityGuide?[mission.identityGuide,...L.INTERACTIONS]:L.INTERACTIONS,mission,game.player,yaw),label:'CHAPITRE 08 · '+(area?.label||'Les ordres de JANUS'),detail:mission.waitingRadio?'CABINE · ÉCOUTER LE CANAL AEGIS':mission.identity?.progress!==null&&mission.identity?.progress!==undefined?'DÉTOURNEMENT JANUS · '+Math.round(mission.identity.progress*100)+' %':mission.identityGuide?.label||(mission.identity?.state==='carried'&&mission.stageId==='securite'?'INSÉRER L’IDENTITÉ AU PUPITRE':stageInfo?.label)||''});
 $('prompt').style.display=it?'block':'none';if(it)writeText($('prompt'),'F / R1 · '+it.label);
 if(clock>guardToastUntil&&$('guard-toast'))$('guard-toast').hidden=true;
 if(clock>noticeUntil)$('notice').style.display='none';
 $('crosshair').style.filter=clock<hitUntil?'drop-shadow(0 0 7px #ffffff) brightness(3)':'';
 const hold=mission.hold,timer=$('timer');
 missionCountdown(timer,hold?{key:hold.name,title:HOLD_LABEL[hold.name],remaining:hold.remaining}:null,{now:game.time,complete:key=>mission.done.includes(key)});
 // The N-08: health, and how much it has learnt the player's position.
 const g=mission.n08,bar=$('van');
 bar.hidden=!g||completed();
 if(g){writeText($('van-label'),g.name+' · '+Math.ceil(100*Math.max(0,g.hp)/g.maxHp)+' %'+(g.shield<1?' · ADAPTÉE À TA POSITION · CHANGE DE PLACE':''));$('van-bar').style.width=(100*Math.max(0,g.hp)/g.maxHp).toFixed(1)+'%';bar.classList.toggle('danger',true);}
 const available=L.INTERACTIONS.filter(i=>mission.available(i.id)).map(i=>i.id),key=available.join(',')+'|'+mission.done.length+'|'+mission.reads.length+'|'+mission.stage;
 if(key!==lastDevices){lastDevices=key;art.setAvailable(available);syncDevices();}
}

// ---------- Loop, pause, boot ----------
function animation(t,frame){
 if(!running||paused||reading||xr?.active||skillMenu?.isOpen||combatHud?.isOpen)suitLock.clear();
 if(started)setScreenMusic(running&&!paused&&!reading&&!skillMenu?.isOpen&&game?.state==='playing'?'gameplay':'paused',8,undefined,{game,dialogue:!!subtitle});
 if(xr?.active&&!frame)return;
 if(!xr?.active)requestAnimationFrame(animation);
 if(!renderer||!scene||!fluide)return;
 const dt=fluide.tick(t,!!xr?.active);
 if(xr?.active)xr.input(frame,dt);
 skillMenu?.setVisible(started&&running&&!reading);clock+=dt;
 if(running)try{const S=fluide.slices(dt);for(let i=0;running&&i<S.count;i++)gameTick(S.dt);}catch(error){
  console.error('M08 / simulation',error);running=false;shade.style.display='grid';status.textContent='Erreur : '+(error?.message||String(error));
  startButton.disabled=false;startButton.textContent='RECOMMENCER →';
 }
 if(started){updateSubtitles(running?dt:0);updateLamp(dt);
  const area=L.areaAt(game.player.x,game.player.z);
  cityBed?.update(dt,{active:running&&enableAudio,player:game.player,yaw,done:mission?.done||[],obstacles:collisions,trace:segmentBox});
  if(inverter)inverter.update({x:game.player.x,z:game.player.z,yaw},running&&!paused&&!reading&&enableAudio&&!document.hidden&&area==='centre');}
 arrivalPresentation?.sync(game,clock,(running||paused)&&!completed());
 const eye=xr?.active?renderer.xr.getCamera():camera;
 try{art.setGuardView({stage:mission?.stageId,player:game?.player,climbing:watchControls.climbing,wall:guardOccluded});art.update(clock,dt,eye,game?.player);if(game?.player)identityVisual?.update(dt,game.player);}catch(error){console.warn('M08 / décor animé désactivé',error);art.update=()=>{};}
 if(xr?.active){xr.update(dt,weaponFeel.state,weaponFeel.state.kick>.025?.075:0);xr.renderScope();}
 if(filmLook){if(filmXr!==!!xr?.active){filmXr=!!xr?.active;filmLook.setEnabled(!filmXr);}filmLook.update(dt,{health:(game?.player.hp??100)/100});}
 if(!framePending&&!recovering){
  lampes?.tenir();recovery.battre(art?.zone);
  sunShadows?.update(clock,game.player,{maps:true,entities:[...visibleCampaignEnemies(game),game.player],heightAt:e=>game.surfaceHeight(e.x,e.z,game.time,(e.elevation||0)+.3)});
  try{updateCampaignOptics(T,renderer,scene,camera,{enabled:running&&!paused&&!recovering&&!reading&&!xr?.active,walls:game?.obstacles||[],wallCandidates:game?.localObstacleCandidates,floor:game?.player?.elevation});const result=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(result&&typeof result.then==='function'){framePending=true;result.then(()=>{framePending=false;}).catch(err=>{framePending=false;onRenderFailure(err);});}}
  catch(err){onRenderFailure(err);}
 }
}
function onRenderFailure(error){
 if(recovering)return;recovery.fermer();console.error('M08 / rendu',error);recovering=true;running=false;shade.style.display='grid';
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
 if(!running||paused)return;paused=true;running=false;ambience?.pause?.();cityBed?.mute();inverter?.mute();heldFire=false;mouseAim=false;firePressQueued=false;fireInput.reset();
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
  const prepared=fluide=await createLevelFluidity({canvas,WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
  canvas=prepared.canvas;renderer=prepared.renderer;
  renderer.onDeviceLost=info=>onRenderFailure(new Error('Périphérique graphique perdu : '+(info?.message||info?.reason||'WebGPU')));
  recovery.surveiller(canvas,{sauver(){},echec:onRenderFailure});
  renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;installCineGrade(renderer);
  renderer.shadowMap.enabled=false;
  bootStep='décor';status.textContent='Les niveaux scellés de JANUS…';
  traversal=L.createTraversal();traversal.navigation={rasterizeSolid:m08Navigation};
  const baseCollisions=m08Collisions();
  scene=new T.Scene();camera=new T.PerspectiveCamera(70,innerWidth/innerHeight,.06,460);scene.add(camera);enemyDestructionFX=createEnemyDestructionFX(T,scene,{camera,low:low()||profile.phone||profile.headset,maxDeaths:7,onSound:(kind,source)=>robotShutdownAudio.play(kind,source)});
  // Une zone manquante est annoncée et relancée, jamais remplacée par du vide.
  art=createM08Decor(T,scene,{compact:low()||(profile.phone||profile.headset)&&!profile.mac,renderer,economie:recovery.economie,low:low()});
  await preloadM01Route(art.travaux.map(z=>({label:z.nom,load:()=>art.charger(z.id),isReady:()=>art.pret(z.id)})),{limit:low()?2:3,onProgress:({ready,total})=>{status.textContent='Niveaux scellés · '+ready+' / '+(total??art.travaux.length);}});
  createWorld(baseCollisions,profile);identityVisual=await createJanusIdentityVisual(T,scene);
  mapsAllowed=!profile.phone&&!profile.headset&&profile.shadows&&!low();
  sunShadows=createWorldShadows(T,{scene,renderer,light:art.sun,profile:{...profile,localOnly:!mapsAllowed,shadowMoveThreshold:2,mapsAllowed:()=>mapsAllowed||localShadowMapsAllowed(profile,activeQuality)},direction:art.sun.position.clone()});
  if(creatorMode(params)==='control'){
   resize();
   const {startCreatorInspection}=await import('./creator-inspection.js');
   startCreatorInspection({T,scene,camera,renderer,chapter:8,characterId,layout:L,art:{update(t,dt,cam,point){art.update(t,dt,cam,point);sunShadows.update(t,point,{maps:true});}},onError:onRenderFailure});
   return;
  }
  bootStep='jouabilité';status.textContent='Armes, commandes et machines…';
  setupPlayer(baseCollisions);defenses=createM18Defenses(T,scene,{notice,nets:M08_DEFENSES});resize();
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
  startMission({resume:m08ShouldResume(params)});snapCamera();art.update(0,0,camera,game.player);sunShadows?.update(0,game.player,{force:true,maps:true});
  if(renderer.renderAsync)await renderer.renderAsync(scene,camera);else renderer.render(scene,camera);
  const templatePrep=await primeCampaignEnemyTemplates(enemyFactory,game,L,{chapter:8,compact:!!(profile.phone||profile.tablet||profile.headset||navigator.maxTouchPoints>1),headset:!!profile.headset});
  if(params.has('debug'))window.__pwEnemyTemplatePrep=templatePrep;
  try{filmLook=mountFilmLook({canvas,low:low(),graded:()=>!!renderer?.fpsPresentation?.stats?.().enabled});}catch(error){console.warn('film look skipped',error);}
  bootStep='prêt';hud.hidden=false;started=true;requestAnimationFrame(animation);
  touchControls=createPinkWarsTouch(canvas,{onAimView:a=>a==='enter'?view==='third'&&!!changeView('fps'):view==='fps'&&!!changeView('third'),onFire:down=>{if(down)audioReady();heldFire=down;if(down)firePressQueued=true;},onJump:()=>{jumpQueued=true;},onInteract:()=>interact(),
   onNext:()=>game.cycleWeapon(),onReload:()=>game.reload(),onCrouch:()=>{crouchQueued=true;},onView:()=>changeView(),onPause:()=>pauseMission(),onAim:down=>{if(down)audioReady();mouseAim=down;}});
  begin();recovery.ouvrir(art.zone);pauseMenu.setVisible(true);void loadAuthenticSoldier();
 }catch(error){
  console.error('[M08] démarrage impossible ('+bootStep+')',error);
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
function retryMissionCheckpoint(){playerCover.show(false);shade.classList.remove('lost');subtitles.length=0;subtitle=null;comms.clear();defenses?.reset();mission.restoreCheckpoint();lookFrom(L.STAGES[mission.stage].checkpoint);lastDevices='';begin();}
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

window.__PINK_M08=Object.freeze({
 snapshot:()=>({opticsBudget:campaignOpticsStats(renderer),supportBudget:supportBudget?.stats(),nano:nanoSnapshot(game),piecesElectroniques:janusParts.total(),level:L.LEVEL_ID,revision:'3.80.0',aaaRevision:'m08-sols-v1',acoustics:cityBed?.stats(),inverter:inverter?.stats(),janusCamera:janusCamera?.snapshot(),running,paused,completed:completed(),stage:mission?.stage,stageId:mission?.stageId,objective:L.STAGES[mission?.stage??0]?.label,characterId,time:game?.time,missionTime,
  area:game&&L.areaAt(game.player.x,game.player.z),health:game?.player.hp,shield:game?.player.shield,charges:game?.charges,
  position:game&&{x:+game.player.x.toFixed(2),z:+game.player.z.toFixed(2),elevation:+game.player.elevation.toFixed(2)},
  weapon:game?.weapon.id,ammo:game?.ammo[game.weaponIndex],enemies:game?.enemies.length,kills:game?.kills,opened:mission?.opened,done:mission?.done,reads:mission?.reads,
  identity:mission?.identity,identityVisual:identityVisual?.stats(),hold:mission?.hold,pending:mission?.pending,groups:mission?.groups(),n08:mission?.n08,reading,vr:!!xr?.active,lamp:lampOn,subtitle:subtitle&&{who:subtitle.who,text:subtitle.text},queued:subtitles.length,
  backend:renderer?rendererBackend(renderer):null,rig:!!playerRig,art:art?.stats(),shadows:sunShadows?.stats(),render:renderer?.info?.render,heroPose:heroPoseGate.stats()}),
 // QA hooks (?debug=1): move the player, look, clear an encounter, fast-forward the mission clock, use an interaction.
 debug:params.has('debug')?{audioState:()=>({state:audioCtx?.state??'locked',steps:ambience?.stats.steps??0,recordedSteps:ambience?.stats.recordedSteps??0,landings:ambience?.stats.landings??0,surface:walkingSurface(game,{ground:m08Sol})}),arrivalWarmup:()=>arrivalWarmup?.stats(),cover:()=>playerCover.snapshot(),watchSnapshot:()=>({climbing:watchControls.climbing,prompt:watchControls.near(game.player)?.label}),teleport:(x,z)=>{Object.assign(game.player,{x,z,elevation:traversal.height(x,z),grounded:true,verticalSpeed:0});snapCamera();if(game.state==='playing'){game.step(1/60,{});mission.update(1/60);}},
  look:(y,p)=>{yaw=y;pitch=p;snapCamera();},clear:(keepBoss=false)=>{game.enemies=game.enemies.filter(e=>keepBoss&&e.n08);mission.update(1/60);},
  interact:()=>{interact();return reading;},close:()=>closeDocument(),skip:seconds=>{game.time+=seconds;mission.update(1/60);},god:()=>{game.invulnerable=1e9;},
  get scene(){return scene;},get art(){return art;},get renderer(){return renderer;},get camera(){return camera;},collisions:()=>collisions,defenses:()=>defenses?.snapshot(),perdre:()=>renderer.forceContextLoss?.(),
  use:id=>{const it=L.INTERACTIONS.find(i=>i.id===id);Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y||0,grounded:true,verticalSpeed:0});interact();return {reading,stage:mission.stageId};},
  weapon:i=>{game.ownedWeapons?.add(i);game.selectWeapon(i);return game.weaponIndex;},aimRay:()=>{const r=aimRay(),f=new T.Vector3();camera.getWorldDirection(f);return {origin:r.origin.toArray(),direction:r.direction.toArray(),eye:camera.position.toArray(),forward:f.toArray()};},surface:()=>walkingSurface(game,{ground:m08Sol}),game:()=>game,view:()=>changeView(),lamp:()=>toggleLamp(),vr:()=>xr.enter()}:null
});
if(params.get('manual')!=='1'){startButton.disabled=true;void boot();}

document.addEventListener('visibilitychange',()=>{if(document.hidden)inverter?.mute();});
window.addEventListener('pagehide',e=>{inverter?.mute();if(!e.persisted){supportBudget?.dispose();defenses?.dispose();inverter?.dispose();arrivalPresentation?.dispose();janusCamera?.dispose();cityBed?.dispose();ambience?.dispose();}});
