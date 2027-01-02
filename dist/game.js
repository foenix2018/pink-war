import {mountSessionOutcomeAppearance,showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {resetShoulderBoom,smoothShoulderBoom,shoulderClearance} from './shoulder-camera-boom.js';
import {readMeleeBodyImpact} from './melee-body-contact.js';
import {meleeCameraYaw} from './melee-camera.js';
import {orderPauseButtons} from './pause-order.js';
import {createSensitivityControl} from './sensitivity-options.js';
import {tpsAimFrame} from './third-person-aim.js?v=1';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {DOTO_CANVAS} from './doto-canvas.js';
import {playWorldControl} from './world-controls-audio.js';
import {loadDoorSamples,playDoorMotion} from './door-audio.js';
import {movingLiftSource} from './environment-machine-mix.js';
import {createShadowControl} from './shadow-options.js';
import {selectedMissionQuality,showMissionQuality,appendMissionQuality} from './mission-quality.js';
import {campaignPortalSites,activeCampaignEnemies,visibleCampaignEnemies} from './campaign-arrivals.js';
import {preloadCompanionCues} from './companion-cue-audio.js';
import {hideoutURL,isRefugeRange} from './hideout-state.js';
import {applyFPSCameraMotion} from './fps-motion.js';
import {visualStance} from './posture-visual.js';
import {createTouchOrbit, TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-edge-v56';
import {frameDelta} from './frame-timing.js';
import {createCameraFeel} from './camera-feel.js';
import {mountFilmLook} from './film-look.js';
const cameraFeel=createCameraFeel();let filmLook=null,filmOn=null;
import {levelArrow,arrowGuidance} from './objective-arrow.js';
import { ArenaGame, PORTAL, MAX_LEVEL, WEAPONS, starterWeaponIndex, weaponCycleOrder, clamp, segmentSphere, segmentBox, COMBO_WINDOW, PICKUP_HEAL, comboMultiplier } from './game-logic.js';
import { createScene } from './scene.js?v=stand-blender-2-hologram';
import { NoxLabGame } from './nox-lab-game.js?v=noxlab-1';
import { speakNox, stopNoxVoice } from './nox-voice.js?v=jeune-1';
import {createRobotShutdownAudio} from './enemy-shutdown-audio.js';
import {loadPortalSamples,createPortalLaserController} from './portal-laser-audio.js';
import { VRController } from './vr.js';
import {createGamepadAid} from './ios-gamepad.js';
import {createControllerGuide} from './desktop-input.js';
import { EQUIPMENT, equipmentForCharacter } from './equipment.js';
import { characterForId, NOX_FORCED } from './characters.js';
import { playLaserShot,playEnemyEvent,loadRealLaserSample,loadCombatSamples,playLaserImpact,setLaserAudioEnabled,disposeLaserAudio,playWeaponAction,setWeaponCharge } from './laser-sound.js';
import { createAmbience } from './ambience.js';
import { ACTIVE_INSTALLATIONS, BRIDGES, BRIDGE_LANDINGS, BRIDGE_APPROACHES, bridgeSegments } from './world-layout.js';
import {setScreenMusic,setMusicEnabled,screenMusicSnapshot} from './menu-music.js';
import { portalIndicators } from './portal-indicator.js';
import { objectiveIndicator, createObjectiveSmoother } from './objective-guidance.js';
import { weaponOptic } from './weapons.js';
import { createWeaponFeel, recoilPose } from './weapon-feel.js';
import { bladeSwingPose } from './blade-combat.js';
import { createSaberSound } from './saber-sound.js';
import { magnifiedFov, aimSensitivity, flatSightPose } from './optics.js';
import {BreachLevel1} from './breach-level1.js';
import {assistedAim,firingView} from './aim-assist.js';
import {walkingSurface} from './surface-steps.js';
import {BREACH_INSTALLATIONS,breachShelter} from './breach-dressing-layout.js';
import {clearHideoutDebrief} from './hideout-links.js';
import { ShootingRangeGame,traceTrainingTarget } from './shooting-range.js?v=hub-fluidite-1-porte-2';
import {sightPoint} from './sight-line.js';
import {GAME_VERSION,showLaunchError} from './launch-ui.js';
import {syncMenuArtwork} from './menu-art.js?v=stand-portrait-1';
import {beginScenarioLoading,setLoadingProgress,endScenarioLoading} from './scenario-loading.js?v=stand-portrait-1';
import {createAICompanion} from './ai-companions.js?v=hero-escort-1';
import {bindViewButton,mountViewControl,readPreferredView,savePreferredView,normalizeView} from './view-options.js?v=3.74.0';
import {mountPauseView,mountPausePad} from './pause-view.js?v=1';
import {companionAvailable} from './companion-escort.js';
import {createCompanionSkills} from './companion-skills.js';
import {createCompanionMenu} from './companion-menu.js';
import {createCompanionSkillFX} from './companion-skill-fx.js';
import {playFieldCue} from './m01-field-audio.js';
import {rangeHoldOffset} from './range-handling.js';
import {createRangeArmoryMenu} from './range-armory-menu.js';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {desktopZoomHeld,grenadeShortcut} from './desktop-modifier-controls.js';
import {createHudContrastControl} from './hud-appearance.js';
import {createArmorFeedback,meleeKick,MELEE_POSE} from './armor-feedback.js';
import {createJetpackAudio} from './jetpack-audio.js';
import {heroFlightFlags} from './hero-capabilities.js';
import {markHeroShown} from './armor-combat.js';
import {jetpackFuel} from './locomotion.js';

const $ = id => document.getElementById(id);
createGamepadAid();
const settings = { sound: true, music: true, sensitivity: 1, quality: 'auto' };
let narrativeCompanion=null,companionScene=null,companionHero=null;
let companionSkills=null,skillMenu=null,skillFX=null,skillGame=null;
try { Object.assign(settings, JSON.parse(localStorage.getItem('rosee-settings') || '{}')); } catch {}
const boot=window.__PINKWAR_BOOT_OPTIONS;
if(boot?.settings)Object.assign(settings,boot.settings);
settings.sensitivity = clamp(Number(settings.sensitivity) || 1, .4, 2);
settings.quality=selectedMissionQuality(location.search,settings);
let phase = 'lobby', view = boot?.view?normalizeView(boot.view):readPreferredView(), yaw = 0, pitch = -.075, game, world, vr;
let optionsViewControl=null,pauseViewControl=null;
let character=characterForId('ghju');
let combatHud=null,armorFx=null,armorFxScene=null,meleeQueued=false,chargeQueued=false,touchSprinting=false;
let rangeArmoryMenu=null;
function syncRangeArmory(){
  if(game?.mode==='training'&&!rangeArmoryMenu)rangeArmoryMenu=createRangeArmoryMenu({getGame:()=>game,
    onChoose(index,{direct=false}={}){if(!(direct?game.takeFromArmory(index):game.selectFromArmory(index)))return false;trainingWeaponIndex=index;try{localStorage.setItem('pink-war-training-weapon',String(index));}catch{}world.setWeapon(index);updateHud();return true;},
    onChange(open){resetInput();if(open){document.dispatchEvent(new CustomEvent('pw-hud-overlay'));if(vr.mode!=='xr')document.exitPointerLock?.();}}
  });
  rangeArmoryMenu?.sync({active:phase==='playing'&&!recovering,xrMode:vr?.mode==='xr'});
}
// Portillon du stand : le battant s'ouvre, l'image s'éteint, on se retrouve dans la planque, même si le stand a été lancé depuis l'accueil.
let rangeLeaving=false;
async function followRangeExit(){
  if(rangeLeaving||!game?.rangeExit)return;
  document.documentElement.style.setProperty('--range-exit',Math.max(0,(game.rangeExit.open-.45)/.55).toFixed(3));document.body.classList.add('range-exit');
  if(game.rangeExit.open<1)return;
  rangeLeaving=true;resetInput();if(vr?.active)await vr.exit();
  try{localStorage.setItem('pink-war-character',character.id);}catch{}
  location.replace(hideoutURL({characterId:character.id,renderer:new URLSearchParams(location.search).get('renderer'),entrance:'range',quality:settings.quality}));
}
// Every session wears the armour layer of 3.63 (shield, strike, impulse charges).
// A hero profile may carry a `mobility` block (NOX-1): extra air jumps, faster legs, quicker slide recovery. Others are untouched.
const applyHeroMobility=session=>{const m=character.mobility;if(m&&session.player)Object.assign(session.player,m);return session;};
const armed=session=>{applyHeroMobility(session);session.enableArmorShield();session.enableProjectedShields();session.configureWeaponAccess({mode:session.mode||'arena',level:session.campaign?.level||session.missionLevel||1});return session;};
const heroAccent=()=>character.id==='nox'?0x5dff8f:character.id==='lylu'?0x80baff:0xef91b4;
function armorFeedback(){
  // The scene changes when the renderer is recovered: rebuild the effects on the live one.
  if(armorFxScene!==world.scene){armorFx?.dispose();armorFxScene=world.scene;
    armorFx=createArmorFeedback({T:world.T,scene:world.scene,camera:world.camera,renderer:world.renderer,getGame:()=>game,getModel:()=>world.soldier,getWeapon:()=>world.fpsGun,getLeftController:()=>vr?.controllers.find(e=>e.ray.userData.source?.handedness==='left'&&e.anchor.visible)?.mount,canControl:()=>phase==='playing'&&!recovering&&!skillMenu?.isOpen&&!rangeArmoryMenu?.isOpen,low:settings.quality==='performance',accent:heroAccent(),haptic:kind=>vr?.haptic(kind),listener:()=>game?.player,
      audio:()=>settings.sound&&audioContext?.state==='running'?audioContext:null});}
  return armorFx;
}
function armorView(){
  const camera=vr?.mode==='xr'?world.renderer.xr.getCamera():world.camera,origin=new world.T.Vector3(),direction=new world.T.Vector3();
  camera.getWorldPosition(origin);camera.getWorldDirection(direction);
  // In third person the camera trails behind: throw from the soldier's chest instead.
  if(vr?.mode!=='xr'&&view!=='fps')origin.set(game.player.x,(game.player.elevation||0)+1.5,game.player.z);
  return {origin,direction};
}
const armorTouch=(kind,value)=>{if(kind==='sprint'){touchSprinting=!!value;return;}if(phase!=='playing')return;audioReady();if(kind==='melee')meleeQueued=true;else if(kind==='charge')chargeQueued=true;else if(kind==='reload')game.reload();else if(kind==='next')game.cycleWeapon();else if(kind==='interact')pickupQueued=true;else if(kind==='crouch')crouchQueued=true;};
function armorActions(input){
  if(meleeQueued||input.melee){const {direction}=armorView();game.melee({x:direction.x,z:direction.z});}
  if(chargeQueued||input.charge){const {origin,direction}=armorView();game.throwCharge({x:origin.x+direction.x*.45,y:origin.y-.18,z:origin.z+direction.z*.45},direction);}
  meleeQueued=chargeQueued=false;
}
let selectedMode=['arena','training','campaign','campaign2','breach','noxlab'].includes(boot?.mode)?boot.mode:'campaign',launchBusy=false;
let trainingWeaponIndex=Number.isInteger(boot?.trainingWeaponIndex)&&boot.trainingWeaponIndex>=0&&boot.trainingWeaponIndex<WEAPONS.length&&boot.trainingWeaponIndex!==5?boot.trainingWeaponIndex:null;
function selectMode(mode){
  if(phase!=='lobby'||launchBusy)return;
  selectedMode=['campaign','campaign2','campaign3','campaign4','ligne9','campaign6','foret','campaign8','arena','training','breach','noxlab'].includes(mode)?mode:'campaign';
  syncMenuArtwork(character.id,selectedMode);
  for(const button of document.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===selectedMode));
  $('mission-title').textContent=selectedMode==='noxlab'?'Laboratoire NOX-1':selectedMode==='foret'?'07 — Mémoires Locales':selectedMode==='campaign6'?'06 — Le Cœur d’Acier':selectedMode==='breach'?'Opération Brèche — mission bonus':selectedMode==='ligne9'?'05 — La Ligne Noyée':selectedMode==='campaign4'?'04 — Le Protocole Interdit':selectedMode==='campaign3'?'03 — Le Convoi des Oubliés':selectedMode==='campaign2'?'02 — Les Profondeurs':selectedMode==='campaign'?'01 — Le Dernier Signal':selectedMode==='arena'?'Survie — Les brèches':'Centre de tir — Qualification';
  $('mission-description').textContent=selectedMode==='noxlab'?'Le monde d’essai de NOX : dix épreuves à la suite, de la marche au diplôme. Il repart de zéro et réapprend chaque mouvement un par un : sprint, sauts, accroupi, glissade, tir, rechargement. Sa progression est sauvegardée.':selectedMode==='campaign6'?'La fonderie automatisée de Vesper-Nord, que nomment les bons P-0 de la Ligne 9 : parc à ferraille, halle de coulée, chaîne lourde des BR-11 et l’unité SY-05 qui apprend de chaque combat. Sauver les techniciens d’AEGIS. Mission longue avec points de contrôle.':selectedMode==='foret'?'Le soir de la fonderie, la forêt des Sources : sous-bois, gué, moulin et aqueduc en ruine, cascade et grotte, sur la piste de l’antenne de recherche de tes parents. Version de travail : décor et histoire, sans combat pour l’instant.':selectedMode==='breach'?'Six secteurs industriels, deux relais, trois stabilisateurs et un gardien avant extraction.':selectedMode==='ligne9'?'Ligne 9 inondée sous les Halles-Basses : rétablir le courant, relancer les pompes P9, ouvrir l’écluse et découvrir ce qu’ORDRE cache sous l’eau. Mission longue avec points de contrôle.':selectedMode==='campaign2'?'Bas-Niveaux de Vesper : marchés, ruelles pluvieuses, enclave de secours et archives HELIX.':selectedMode==='campaign'?'Ancien poste de secours, évacuation interrompue, journal clandestin et relais ORDRE à saboter. Retrouver une trace de votre famille.':selectedMode==='arena'?'Vingt vagues avec les nouveaux châssis ORDRE. Tourelles blindées : sniper à distance ou attaque à moins de 5 m.':'Cibles fixes, proches et lointaines ; trajectoires latérales et avant-arrière ; accélération continue. Mesurez votre précision.';
  if(world)$('play-label').textContent=selectedMode==='noxlab'?'ENTRER DANS LE LABORATOIRE':selectedMode==='foret'?'JOUER LE CHAPITRE 07':selectedMode==='campaign6'?'JOUER LE CHAPITRE 06':selectedMode==='ligne9'?'JOUER LE CHAPITRE 05':selectedMode==='campaign4'?'JOUER LE CHAPITRE 04':selectedMode==='campaign3'?'JOUER LE CHAPITRE 03':selectedMode==='campaign2'?'JOUER LE CHAPITRE 02':selectedMode==='campaign'?'JOUER LE NIVEAU 1':selectedMode==='arena'?'LANCER LA SURVIE':'ENTRER AU STAND DE TIR';
}
for(const button of document.querySelectorAll('[data-mode]'))button.onclick=()=>selectMode(button.dataset.mode);
// Chapter cards (Histoire) pick the campaign mission once this module owns the launch button; the home
// page's own handler still closes the chapter list.
for(const button of document.querySelectorAll('[data-chapter]')){const open=button.onclick;button.onclick=event=>{open?.call(button,event);selectMode(button.dataset.chapter);};}
// The range armory only exists in-game: a touch/click station for the five weapons.
for(const button of document.querySelectorAll('[data-range-weapon]'))button.onclick=()=>{
  if(phase!=='playing'||game?.mode!=='training')return;
  const index=Number(button.dataset.rangeWeapon);
  if(!Number.isInteger(index)||!game.ownedWeapons.has(index))return;
  if(game.selectWeapon(index)){
    trainingWeaponIndex=index;
    try{localStorage.setItem('pink-war-training-weapon',String(index));}catch{}
    world.setWeapon(game.weaponIndex);
    updateHud();
  }
};
try{character=characterForId(localStorage.getItem('pink-war-character'));}catch{}
if(boot?.characterId)character=characterForId(boot.characterId);if(NOX_FORCED)character=characterForId('nox');
let clock = 0, lastTime = 0, hudTimer = 0, flashTimer = 0, recoil = 0, reloadLift = 0, announcementUntil = 0, damageUntil = 0, pickupNotice = null;
let outfitReturn = 'lobby', previewLevel = 1, equipmentUntil = 0;
const touchOrbit=createTouchOrbit({swipe:true});
let canvasPointer = null, lastDrag = null, audioContext = window.__PINKWAR_BOOT_AUDIO||null, ambience = null;
const jetpackAudio=createJetpackAudio(()=>settings.sound?audioContext:null);
const robotShutdownAudio=createRobotShutdownAudio({
  getContext:()=>settings.sound&&audioContext?.state==='running'?audioContext:null,
  getListener:()=>game?.player,getYaw:()=>listenerHeading()
});
function wireRobotShutdownAudio(){world?.setRobotShutdownSound?.((kind,source)=>robotShutdownAudio.play(kind,source));}
const portalAudio=createPortalLaserController({getContext:()=>audioContext,getListener:()=>game?.player,getYaw:()=>listenerHeading(),enabled:()=>settings.sound&&phase==='playing'});
let saberAudio=null,saberSwingSound=false;
let lastWeaponSlot=0,holsterRemaining=0;
let bladeHead=null;
const weaponFeel=createWeaponFeel();
let portalForward=null;
let reloadInserted=false,lastShotAt=-99;
const move = { x: 0, y: 0, id: null }, look = { x: 0, y: 0, id: null };
const keys = new Set(), firingPointers = new Set();
let jumpQueued = false, pickupQueued = false,crouchQueued=false,firePressQueued=false;
const touchJumpPointers=new Set();
let fireZoomBlend=0;
let crouchCameraBlend=0, currentSprinting=false, aimBlend=0, aiming=false, mouseAim=false;
const aimPointers=new Set();
let touchAimLatched=false;
let aimHoldTimer=0,aimFpsMode=false,aimHoldPointer=null,aimTouchId=null;
function cancelArenaAimHold(){clearTimeout(aimHoldTimer);aimHoldTimer=0;aimHoldPointer=null;aimTouchId=null;}
const persist = () => { try { localStorage.setItem('rosee-settings', JSON.stringify(settings)); } catch {} };
const timeString = time => `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(Math.floor(time % 60)).padStart(2, '0')}`;

function audioReady() {
  setScreenMusic(['lobby','outfit'].includes(phase)?'menu':phase==='loading'?'loading':phase==='playing'?'gameplay':'paused',selectedMode==='campaign2'?2:1,settings.music!==false,{game,mode:selectedMode});
  ambience?.setEnabled(settings.sound);
  if(audioContext)setLaserAudioEnabled(audioContext,settings.sound);
  if (!settings.sound && settings.music===false) return;
  try { audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    void preloadCompanionCues(audioContext);
    ambience ||= createAmbience(audioContext,{installations:ACTIVE_INSTALLATIONS,movingLifts:true});
    saberAudio ||= createSaberSound(audioContext);
    ambience.setEnabled(settings.sound);setLaserAudioEnabled(audioContext,settings.sound);
    if(settings.sound){void loadRealLaserSample(audioContext);void loadCombatSamples(audioContext);void loadPortalSamples(audioContext);if(selectedMode==='training')void loadDoorSamples(audioContext);}
  } catch {}
}
function tone(frequency, end, duration = .1, volume = .055, type = 'triangle', delay = 0) {
  if (!settings.sound || !audioContext || audioContext.state !== 'running') return;
  const oscillator = audioContext.createOscillator(), gain = audioContext.createGain(), t = audioContext.currentTime + delay;
  oscillator.type = type; oscillator.frequency.setValueAtTime(frequency, t); oscillator.frequency.exponentialRampToValueAtTime(Math.max(end, 20), t + duration);
  gain.gain.setValueAtTime(volume, t); gain.gain.exponentialRampToValueAtTime(.001, t + duration); oscillator.connect(gain); gain.connect(audioContext.destination);
  oscillator.start(t); oscillator.stop(t + duration + .02); oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
}
function weaponShotSound(weapon,power=1){if(settings.sound)playLaserShot(audioContext,weapon,power);}
function syncSound() {
  $('sound-setting').checked = !!settings.sound;
  $('music-setting').checked=settings.music!==false;
  $('sound-button').ariaLabel = settings.sound ? 'Désactiver le son' : 'Activer le son';
  $('sound-button').title = $('sound-button').ariaLabel;
  $('sound-button').innerHTML = settings.sound ? '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5Zm4 4a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H3v6h3l5 4V5Zm5 4 5 6m0-6-5 6"/></svg>';
}
if(!$('settings-dialog').querySelector('.pw-controller-guide'))$('settings-dialog').querySelector('.mobile-guide').before(createControllerGuide(document));
if(!$('settings-dialog').querySelector('[data-shadow-setting]'))$('settings-dialog').querySelector('.mobile-guide').before(createShadowControl());
if(!$('settings-dialog').querySelector('[data-sensitivity-setting]'))$('settings-dialog').querySelector('.mobile-guide').before(createSensitivityControl());
$('settings-dialog').insertBefore(createHudContrastControl(),$('settings-dialog').querySelector('.close-dialog:last-child'));
syncSound(); $('sensitivity').value = settings.sensitivity; showMissionQuality($('quality'),settings.quality);
$('sound-button').onclick = () => { settings.sound = !settings.sound; if(!settings.sound)robotShutdownAudio.stop();syncSound(); audioReady(); persist(); };
$('sound-setting').onchange = e => { settings.sound = e.target.checked; if(!settings.sound)robotShutdownAudio.stop();syncSound(); audioReady(); persist(); };
$('music-setting').onchange=e=>{settings.music=setMusicEnabled(e.target.checked);audioReady();persist();};
$('sensitivity').oninput = e => { settings.sensitivity = Number(e.target.value); persist(); };
function syncHideoutQualityLink(){
 const link=$('hideout-open');
 if(link)link.href=hideoutURL({characterId:character.id,renderer:new URLSearchParams(location.search).get('renderer'),quality:settings.quality});
}
$('quality').onchange = e => { settings.quality = e.target.value; world?.resize(settings.quality); persist();syncHideoutQualityLink(); };

function selectCharacter(id,save=true){
  if(phase!=='lobby')return;
  const next=characterForId(id),changed=next.id!==character.id;character=next;
  syncMenuArtwork(character.id,selectedMode);
  document.documentElement.dataset.universe=character.universe;
  syncHideoutQualityLink();
  for(const button of document.querySelectorAll('[data-character]')){
    const selected=button.dataset.character===character.id;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
  }
  $('character-choice-status').textContent=`${character.name} · ${character.universeName}`;
  $('lobby-character-name').textContent=$('hud-character-name').textContent=character.name;
  $('character-ready').textContent=character.masculine?'PRÊT AU COMBAT':'PRÊTE AU COMBAT';
  $('character-description').innerHTML=character.robot?'NOX-1. Robot de combat remonté pièce par pièce à l’atelier de la planque.<br class="desktop-break">Le plus mobile du groupe, et le plus grossier.':character.masculine?'LYLU. Avec sa sœur GHJU depuis la chute.<br class="desktop-break">Dans les ruines, les machines veillent encore.':'GHJU. Avec son frère LYLU depuis la chute.<br class="desktop-break">Dans les ruines, les machines veillent encore.';
  $('help-character').textContent=`BRIEFING / ${character.name}`;$('help-color').textContent=`Du ${character.colorWord}.`;
  $('pause-character').textContent=`${character.name} / EN ATTENTE`;
  $('pause-title').textContent='En pause.';
  $('outfit-character').textContent=`ATELIER / ${character.name}`;
  $('outfit-button').ariaLabel=`Voir les armures et accessoires de ${character.name}`;
  $('outfit-rotation').ariaLabel=`Faire tourner ${character.name}`;
  $('arsenal-title').innerHTML=`La puissance<br>en ${character.colorWord}.`;
  world?.setCharacter(character.id);combatHud?.setCharacter(character.id);armorFx?.setAccent(heroAccent());
  if(changed&&game){game.reset(character.id);world.resetDynamic();armorFx?.resetExplosions();world.setWeapon(game.weaponIndex);world.setEquipment(1);resetInput();updateHud();}
  if(save)try{localStorage.setItem('pink-war-character',character.id);}catch{}
}
for(const button of document.querySelectorAll('[data-character]'))button.onclick=()=>selectCharacter(button.dataset.character);
selectCharacter(character.id,false);

function resetInput() {
  combatHud?.reset();armorFx?.clearMeleeTrails?.();touchSprinting=false;
  vr?.desktopGamepads?.reset();
  if(vr&&vr.mode!=='xr'){vr.previous?.clear();vr.desktopPadKey=null;}
  meleeQueued=chargeQueued=false;keys.clear(); firingPointers.clear(); aimPointers.clear();cancelArenaAimHold();touchAimLatched=false; firePressQueued=false; mouseAim=false; aiming=false; aimBlend=0;fireZoomBlend=0; document.body.classList.remove('scoped','aiming'); $('aim-button')?.setAttribute('aria-pressed','false'); jumpQueued = false;touchJumpPointers.clear();jetpackAudio.stop();pickupQueued = false;crouchQueued=false; canvasPointer = null; lastDrag = null;touchOrbit.reset();
  for (const s of [move, look]) { s.x = 0; s.y = 0; s.id = null; }
  for (const id of ['move-stick', 'look-stick']) $(id).querySelector('.joystick-knob').style.transform = '';
  $('fire-button').classList.remove('firing');
  if (game) { game.charge = 0; game.triggerHeld = false;game.semiPending=false; }
}
function attachJoystick(id, state) {
  const area = $(id), ring = area.querySelector('.joystick-ring'), knob = area.querySelector('.joystick-knob');
  const release = e => { if (e.pointerId !== state.id) return; state.x = 0; state.y = 0; state.id = null; knob.style.transform = ''; };
  function update(e) {
    const r = ring.getBoundingClientRect(), radius = r.width * .32;
    let x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2; const distance = Math.hypot(x, y);
    if (distance > radius) { x *= radius / distance; y *= radius / distance; }
    state.x = Math.abs(x / radius) < .08 ? 0 : x / radius; state.y = Math.abs(y / radius) < .08 ? 0 : y / radius;
    knob.style.transform = `translate(${x}px, ${y}px)`;
  }
  area.addEventListener('pointerdown', e => { if (phase !== 'playing' || (e.pointerType === 'mouse' && e.button !== 0)) return; e.preventDefault(); state.id = e.pointerId; /* a new finger takes over a stale one */ try { area.setPointerCapture(e.pointerId); } catch {} update(e); });
  area.addEventListener('pointermove', e => { if (e.pointerId !== state.id) return; if (e.pointerType === 'mouse' && e.buttons === 0) { release(e); return; } e.preventDefault(); update(e); });
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) area.addEventListener(event, release);
  for (const event of ['pointerup', 'pointercancel']) window.addEventListener(event, release);
}
attachJoystick('move-stick', move); attachJoystick('look-stick', look);
// iOS can lose a pointerup (system gesture, notification, second finger, focus loss). Once no finger is on the screen,
// or the page is hidden, every virtual control is released: the stick cannot stay deflected, fire cannot stay held.
function freeTouchControls(){
  for (const s of [move, look]) { s.x = 0; s.y = 0; s.id = null; }
  for (const id of ['move-stick', 'look-stick']) { const knob = $(id)?.querySelector('.joystick-knob'); if (knob) knob.style.transform = ''; }
  if(touchOrbit.active){touchOrbit.reset();canvasPointer=null;lastDrag=null;}
  firingPointers.clear(); aimPointers.clear();cancelArenaAimHold();touchJumpPointers.clear(); $('fire-button')?.classList.remove('firing');
}
// Respect the original touch independently of its PointerEvent ID, even if a second thumb stays on the stick.
document.addEventListener('touchstart',e=>{if(aimTouchId===null){const t=Array.from(e.changedTouches||[]).find(t=>$('aim-button').contains(t.target));if(t)aimTouchId=t.identifier;}},{passive:true,capture:true});
for (const type of ['touchend', 'touchcancel']) document.addEventListener(type, e => { if(aimTouchId!==null&&Array.from(e.changedTouches||[]).some(t=>t.identifier===aimTouchId))cancelArenaAimHold();if (e.touches.length === 0) freeTouchControls(); }, { passive: true, capture: true });
for (const type of ['blur', 'pagehide', 'orientationchange']) window.addEventListener(type, freeTouchControls);
document.addEventListener('visibilitychange', () => { if (document.hidden) freeTouchControls(); });
$('fire-button').addEventListener('pointerdown', e => { if (phase !== 'playing') return; e.preventDefault(); audioReady(); firePressQueued=true; firingPointers.add(e.pointerId); try { e.target.closest('button').setPointerCapture(e.pointerId); } catch {} $('fire-button').classList.add('firing'); });
// Fire + aim with one thumb: while a finger holds the fire button, sliding it INSIDE the button's circle turns the view.
// The rest of the screen keeps its normal swipe/orbit camera (a second finger there still looks around).
const fireDrag=new Map();
$('fire-button').addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')fireDrag.set(e.pointerId,{x:e.clientX,y:e.clientY});});
$('fire-button').addEventListener('pointermove',e=>{
  const last=fireDrag.get(e.pointerId);if(!last||phase!=='playing'||!firingPointers.has(e.pointerId))return;
  const dx=e.clientX-last.x,dy=e.clientY-last.y;fireDrag.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const r=$('fire-button').getBoundingClientRect(),inside=Math.hypot(e.clientX-(r.left+r.width/2),e.clientY-(r.top+r.height/2))<=Math.max(r.width,r.height)/2*1.15;
  if(!inside)return;
  const fine=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend),k=.004*settings.sensitivity*fine*1.5;
  yaw-=Math.max(-90,Math.min(90,dx))*k;pitch=clamp(pitch-Math.max(-90,Math.min(90,dy))*k,-.85,.7);
});
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) $('fire-button').addEventListener(type,e=>fireDrag.delete(e.pointerId));
for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) $('fire-button').addEventListener(type, e => { firingPointers.delete(e.pointerId); if (!firingPointers.size) $('fire-button').classList.remove('firing'); });
// Acts on the press (a second finger's click is unreliable on iOS while the joystick is held); the click that follows is ignored.
$('crouch-button').addEventListener('pointerdown',()=>{if(phase==='playing'){window.__pwCrouchPressAt=performance.now();crouchQueued=true;}});
$('crouch-button').addEventListener('click',()=>{if(phase==='playing'&&performance.now()-(window.__pwCrouchPressAt||-1e4)>=900)crouchQueued=true;});
$('pickup-button').addEventListener('click', () => { if(phase === 'playing')pickupQueued = true; });
// Appui LONG sur le viseur en 3e personne = vue FPS visée ; un nouvel appui = retour à la posture normale (3e personne). Appui bref : inchangé.
// La préférence de vue enregistrée n'est pas touchée (bascule temporaire).
$('aim-button').addEventListener('pointerdown',e=>{if(phase!=='playing')return;e.preventDefault();
  if(e.pointerType==='touch'&&!game.weapon.melee){
    if(aimHoldPointer!==null&&aimHoldPointer!==e.pointerId)return;
    aimHoldPointer=e.pointerId;
    if(aimFpsMode){aimFpsMode=false;if(view==='fps'&&!vr?.active){selectView('third',false);touchAimLatched=false;return;}}
    touchAimLatched=!touchAimLatched;
    clearTimeout(aimHoldTimer);
    aimHoldTimer=setTimeout(()=>{aimHoldTimer=0;if(phase==='playing'&&view==='third'&&!vr?.active&&!game.weapon.melee){selectView('fps',false);aimFpsMode=true;touchAimLatched=true;try{navigator.vibrate?.(18);}catch{}}},420);
  }else aimPointers.add(e.pointerId);
  try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}});
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('aim-button').addEventListener(type,e=>{if(e.pointerId===aimHoldPointer)cancelArenaAimHold();aimPointers.delete(e.pointerId);});
$('jump-button').addEventListener('pointerdown', e => { if (phase !== 'playing') return; e.preventDefault(); audioReady(); jumpQueued=true;touchJumpPointers.add(e.pointerId);try{e.currentTarget.setPointerCapture(e.pointerId);}catch{} });
for(const type of ['pointerup','pointercancel','lostpointercapture'])$('jump-button').addEventListener(type,e=>touchJumpPointers.delete(e.pointerId));
$('jump-button').addEventListener('click', e => { if (e.detail === 0 && phase === 'playing') jumpQueued = true; });

function selectView(next,remember=true) {
  view = vr?.active ? 'fps' : normalizeView(next);
  if(remember&&!vr?.active)savePreferredView(view);
  for (const button of document.querySelectorAll('[data-view]')) { const selected = button.dataset.view === view; button.classList.toggle('selected', selected); button.setAttribute('aria-pressed', String(selected)); }
  $('game-view-label').textContent = view === 'fps' ? 'VUE FPS' : 'VUE 3e PERSONNE';
  $('view-button').title = view === 'fps' ? 'Passer en troisième personne depuis Pause' : 'Passer en vue FPS depuis Pause';
  optionsViewControl?.refresh();pauseViewControl?.refresh();
  if(world&&game&&['playing','paused'].includes(phase))updateCamera();
}
for (const button of document.querySelectorAll('[data-view]')) button.onclick = () => selectView(button.dataset.view);
selectView(view); $('view-button').onclick = () => selectView(view === 'fps' ? 'third' : 'fps');
pauseViewControl=mountPauseView($('resume-button'),{getView:()=>view,onSelect:selectView,canChange:()=>!vr?.active,resume});mountPausePad($('pause-dialog'),{resume});
optionsViewControl=mountViewControl($('settings-dialog'),{getView:()=>view,onSelect:selectView,canChange:()=>!vr?.active});


// Laboratoire NOX-1 : bandeau d'épreuve (le HUD unifié masque la pastille d'objectif), pastilles de progression et chrono.
let noxLabPanel=null,noxLabKey='';
function noxLabHud(lab){
  if(!lab){if(noxLabPanel&&!noxLabPanel.hidden)noxLabPanel.hidden=true;return;}
  if(!noxLabPanel){noxLabPanel=document.createElement('section');noxLabPanel.id='noxlab-hud';noxLabPanel.setAttribute('aria-live','polite');document.body.append(noxLabPanel);}
  const ex=lab.exam,run=lab.run;
  const key=[ex?.id,lab.progress.done,lab.hits,run?Math.floor(run.elapsed*10):'-'].join('|');
  if(key===noxLabKey&&!noxLabPanel.hidden)return;noxLabKey=key;noxLabPanel.hidden=false;
  const pips=Array.from({length:lab.progress.total},(_,i)=>`<i class="${i<lab.progress.done?'done':ex&&i===lab.progress.done?'now':''}"></i>`).join('');
  const timer=run?`<em>${run.elapsed.toFixed(1)} s${ex?.limit?' / '+ex.limit+' s':''}</em>`:'';
  const shots=ex?.id==='shoot'?`<em>${lab.hits}/${lab.plates}</em>`:'';
  noxLabPanel.innerHTML=ex?`<small>ÉPREUVE ${String(ex.n).padStart(2,'0')} / ${lab.progress.total}</small><b>${ex.title}</b><span>${ex.goal}</span><p>${ex.hint}</p>${timer}${shots}<div class="pips">${pips}</div>`
    :`<small>DIPLÔME OBTENU</small><b>Les dix mouvements sont de retour</b><span>Reviens quand tu veux, putain.</span><div class="pips">${pips}</div>`;
}
function pause() { if (phase !== 'playing') return;stopNoxVoice();document.exitPointerLock?.();setScreenMusic('paused');ambience?.pause(); phase = 'paused'; resetInput(); pauseViewControl?.refresh(); $('pause-lab-reset').hidden=game?.mode!=='noxlab'; if (vr?.mode !== 'xr') $('pause-dialog').showModal(); }
function resume() { if (phase !== 'paused') return; for (const d of document.querySelectorAll('dialog[open]')) d.close(); phase = 'playing'; resetInput(); audioReady(); }
function openPanel(id) { document.exitPointerLock?.();if(id==='settings-dialog')optionsViewControl?.refresh(); if (phase === 'playing') { phase = 'paused'; resetInput();setScreenMusic('paused');ambience?.pause(); } for (const d of document.querySelectorAll('dialog[open]')) d.close(); $(id).showModal(); }
function closePanel(dialog) { if(dialog.id==='outfit-dialog'){closeOutfit();return;} dialog.close(); if (phase === 'paused') $('pause-dialog').showModal(); }
$('pause-button').onclick = pause; $('resume-button').onclick = resume;
$('pause-lab-reset').onclick=()=>{if(game?.mode==='noxlab'){game.resetMemory();resume();}};
$('how-button').onclick = () => openPanel('help-dialog'); $('settings-button').onclick = () => openPanel('settings-dialog'); $('pause-help')?.addEventListener('click',()=>openPanel('help-dialog'));
$('lore-button').onclick=()=>openPanel('lore-dialog');
$('pause-lore')?.addEventListener('click',()=>openPanel('lore-dialog'));
$('pause-settings').onclick=()=>openPanel('settings-dialog');
for (const button of document.querySelectorAll('.close-dialog')) button.onclick = () => closePanel(button.closest('dialog'));
for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('cancel', e => { e.preventDefault(); if (dialog.id === 'outfit-dialog') closeOutfit(); else if (dialog.id === 'pause-dialog') resume(); else if (dialog.id !== 'end-dialog') closePanel(dialog); });
  dialog.addEventListener('click', e => { if (e.target !== dialog || ['pause-dialog', 'end-dialog'].includes(dialog.id)) return; const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closePanel(dialog); });
}
function showOutfitLevel(level) {
  previewLevel=level;const equipment=equipmentForCharacter(level,character.id),current=game.equipment.level;
  $('outfit-title').textContent=equipment.name+'.';$('outfit-description').textContent=equipment.description;
  $('outfit-count').textContent=`${String(level).padStart(2,'0')} / ${EQUIPMENT.length}`;
  $('outfit-status').textContent=level===current?'TENUE ACTUELLE':level>(game.nano?.profile.suitStage||1)?`PLAN NIVEAU ${equipment.chapter} · ${equipment.cost} NP`:'TENUE FABRIQUÉE';
  for(const button of $('outfit-levels').children){const selected=Number(button.dataset.level)===level;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));}
}
function openOutfit() {
  if(!world||vr?.active)return;outfitReturn=phase;phase='outfit';resetInput();
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  document.body.classList.add('outfit-mode');world.setInspection(true);$('outfit-rotation').value=165;
  $('outfit-levels').replaceChildren();
  for(const stage of EQUIPMENT){
    const equipment=equipmentForCharacter(stage.level,character.id);
    const button=document.createElement('button');button.dataset.level=equipment.level;
    button.className='outfit-level';button.title=equipment.addition;
    button.innerHTML=`<small>${String(equipment.level).padStart(2,'0')}</small><span>${equipment.name}</span>${equipment.level>game.equipment.level?'<b>◇</b>':'<b>✓</b>'}`;
    button.onclick=()=>showOutfitLevel(equipment.level);$('outfit-levels').append(button);
  }
  showOutfitLevel(game.equipment.level);$('outfit-dialog').showModal();
}
function closeOutfit() {
  $('outfit-dialog').close();document.body.classList.remove('outfit-mode');world.setInspection(false);phase=outfitReturn;
  world.camera.clearViewOffset();world.setEquipment(game.equipment.level);resetInput();lastTime=0;
  if(phase==='lobby')world.lobby(clock,Math.max(1,game.wave));
  else{world.sync(game,clock,0);updateCamera();if(phase==='paused')$('pause-dialog').showModal();else if(phase==='over')openSessionEnd();}
}
$('outfit-button').onclick=$('hud-outfit-button').onclick=openOutfit;
$('outfit-front').onclick=()=>{$('outfit-rotation').value=180;};$('outfit-back').onclick=()=>{$('outfit-rotation').value=0;};

async function home() {
  if (vr?.active) await vr.exit();
  const params=new URLSearchParams(location.search);
  if(isRefugeRange(params)&&selectedMode==='training'){
    location.replace(hideoutURL({characterId:character.id,renderer:params.get('renderer'),entrance:'range',quality:settings.quality}));return;
  }
  // Stand, arène, laboratoire et brèche : on revient à l'accueil d'origine (entry.js), qui connaît tous les chapitres
  // et le mode Histoire. Garder ce lobby-ci laissait JOUER relancer le stand (mode resté « training ») et
  // ramenait tout chapitre choisi au chapitre 1.
  try{const back=new URL('./index.html',location.href);back.searchParams.set('character',character.id);
    if(params.get('renderer')==='webgl')back.searchParams.set('renderer','webgl');
    appendMissionQuality(back.searchParams,settings.quality);
    localStorage.setItem('pink-war-character',character.id);location.replace(back.href);return;}catch{}
  document.exitPointerLock?.();for (const d of document.querySelectorAll('dialog[open]')) d.close(); phase = 'lobby'; resetInput();
  document.body.classList.remove('playing'); $('game-hud').hidden = true; setScreenMusic('paused');ambience?.pause();world.resetDynamic();armorFx?.resetExplosions();
  saberAudio?.update({active:false,equipped:false});
  noxLabHud(null);stopNoxVoice();world.setLabActive(false);world.setRangeActive(false);world.setCampaignActive(false);selectMode(selectedMode);
  $('damage-flash').style.setProperty('--injury', '0'); $('damage-flash').classList.remove('active'); $('wave-announcement').classList.remove('show');
}
$('quit-button').onclick = home; $('end-home').onclick = home;
if(isRefugeRange(new URLSearchParams(location.search)))$('quit-button').textContent='RETOUR AU REFUGE AEGIS';
// Same mission pages and parameters as the first launch from the home page.
function openMissionPage(mission){
  if(mission>=3){
    const page=new URL(mission===5?'./ligne9.html':mission===8?'./niveau8.html':mission===6?'./niveau6.html':mission===4?'./niveau4.html':'./niveau3.html',location.href);if(mission!==5)page.searchParams.set('autostart','1');page.searchParams.set('character',character.id);page.searchParams.set('v',GAME_VERSION);
    if(new URLSearchParams(location.search).get('renderer')==='webgl')page.searchParams.set('renderer','webgl');
    appendMissionQuality(page.searchParams,settings.quality);
    location.assign(page.href);return;
  }
  const url=new URL(mission===2?'./niveau2.html':'./niveau1bis.html',location.href);
  for(const [key,value] of [['source','campaign'],['autostart','1'],['character',character.id],['v',GAME_VERSION]])url.searchParams.set(key,value);
  if(new URLSearchParams(location.search).get('renderer')==='webgl')url.searchParams.set('renderer','webgl');
  appendMissionQuality(url.searchParams,settings.quality);
  if(mission===1)url.searchParams.set('official','1');
  location.assign(url.href);
}
async function start() {
  if(selectedMode==='campaign2'){openMissionPage(2);return;}
  if(selectedMode==='ligne9'){openMissionPage(5);return;}
  if(selectedMode==='campaign6'){openMissionPage(6);return;}
  if(selectedMode==='campaign8'){openMissionPage(8);return;}
  if(selectedMode==='foret'){const page=new URL('./foret.html',location.href);page.searchParams.set('character',character.id);appendMissionQuality(page.searchParams,settings.quality);location.assign(page.href);return;}
  if(selectedMode==='campaign3'){openMissionPage(3);return;}
  if(selectedMode==='campaign4'){openMissionPage(4);return;}
  if(selectedMode==='campaign'){openMissionPage(1);return;}
  if (!world||launchBusy) return;
  if(selectedMode==='noxlab'&&character.id!=='nox')selectCharacter('nox',false);
  launchBusy=true;
  selectView(readPreferredView(),false);
  for (const d of document.querySelectorAll('dialog[open]')) d.close();
  const newCampaign=selectedMode==='breach';
  if(!vr?.active){beginScenarioLoading(selectedMode,character.id,'Préparation du secteur de combat…');setLoadingProgress(51,'Préparation des équipements…');}
  // Stand de tir calculé dans Blender : il se dessine en WebGL 2 et se charge derrière l'écran de chargement.
  if(selectedMode==='training'&&!world.rangeArt?.decor){
    const etape=(n,total)=>setLoadingProgress(51+Math.round(12*n/total),'Stand de tir · décor et lumière…');
    if(!world.renderer.isWebGLRenderer&&!vr?.active&&new URLSearchParams(location.search).get('renderer')!=='webgpu'){
      recovering=true;world.renderer.setAnimationLoop(null);
      try{world=await world.recover({range:true});wireRobotShutdownAudio();window.dispatchEvent(new CustomEvent('rosee-renderer-recovered'));}
      catch(error){console.warn('Passage du stand en WebGL impossible',error);}
      finally{recovering=false;lastTime=0;world.renderer.setAnimationLoop(frame);}
    }else await world.prepareRange(etape);
  }
  world.setCampaignActive(newCampaign,'breach');
  world.setLabActive(selectedMode==='noxlab');if(selectedMode!=='noxlab')world.setRangeActive(selectedMode==='training');
  const checkpoint=selectedMode==='breach'&&game?.state==='over'?game.checkpoint:null;
  game=armed(selectedMode==='breach'?new BreachLevel1(world.obstacles,Math.random,character.id):
    selectedMode==='noxlab'?new NoxLabGame(world.obstacles,Math.random,'nox',{storage:window.localStorage}):
    selectedMode==='training'?new ShootingRangeGame(world.obstacles,Math.random,trainingWeaponIndex??starterWeaponIndex(character.id),character.id):new ArenaGame(world.obstacles,Math.random,null,character.id));
  if(checkpoint)game.resumeCheckpoint(checkpoint);
  portalAudio.reset();world.resetDynamic();armorFx?.resetExplosions(); phase = 'loading'; yaw = 0; pitch = -.075;
  weaponFeel.reset();reloadInserted=false;lastShotAt=-99;flashTimer = 0; recoil = 0; damageUntil = 0; announcementUntil = 0;pickupNotice=null;equipmentUntil=0;crouchCameraBlend=0;currentSprinting=false; resetInput(); audioReady();
  world.setWeapon(game.weaponIndex);world.setEquipment(1);
  lastWeaponSlot=0;holsterRemaining=0;
  try{
    if(!vr?.active){
      if(!['training','arena','noxlab'].includes(selectedMode))$('loading-title').textContent=selectedMode==='breach'?'Opération Brèche':selectedMode==='campaign'?'Le dernier signal':'Les brèches';
      setLoadingProgress(64,'Construction des objets et synchronisation des cibles…');
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      world.campaignArt.update(game,clock);world.sync(game,clock,0);updateCamera();
      setLoadingProgress(82,'Compilation des matériaux et des effets…');
      if(world.rangeArt?.decor?.actif)await world.rangeArt.decor.prechauffer({renderer:world.renderer,camera:world.camera});
      await world.warm();
      world.render();
      setLoadingProgress(96,'Premier rendu graphique terminé…');
    }
    phase='playing';lastTime=0;audioReady();
    document.body.classList.add('playing'); $('game-hud').hidden = false; $('game-tip').style.opacity = '1'; updateHud();
  }catch(error){console.error('Chargement du niveau',error);await recoverGraphics(error,'préparation du niveau');}
  finally{launchBusy=false;if(!vr?.active)await endScenarioLoading({completed:phase==='playing'});}
}
$('play-button').onclick = start; $('retry-button').onclick = start;
function continueSurvival(){
  if(!game.startEndless())return;
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  phase='playing';resetInput();lastTime=0;audioReady();updateHud();
}
$('survival-button').onclick=continueSurvival;
$('reload-button').onclick = () => { if(phase==='playing') game.reload(); };
$('weapon-button').onclick = () => { if(phase==='playing') game.cycleWeapon(); };
$('arsenal-button').onclick = () => {
  $('weapon-list').replaceChildren();
  [...weaponCycleOrder(game.ownedWeapons,game.characterId),...WEAPONS.map((_,i)=>i).filter(i=>!game.ownedWeapons.has(i))].forEach(index => { const w=WEAPONS[index];
    const button = document.createElement('button'), available = game.canEquipWeapon(index);
    button.className = 'weapon-card' + (game.weaponIndex===index ? ' selected' : ''); button.disabled = !available;
    const ready=!!world.fpsGun.userData.weaponModels[index]?.userData.goldVisual;
    button.innerHTML = `<span><strong>${w.name}</strong><small>${w.label} · ${w.melee?'lancer de phase · parade de près':`${w.capacity} charges`}${w.chargeTime?' · tir chargé':''}<br>${ready?'ARMURERIE GOLD · MODÈLE BLENDER': 'CHARGEMENT DU MODÈLE'}</small></span><b>${available?(game.weaponIndex===index?'ÉQUIPÉE':'ÉQUIPER'):`NIVEAU ${w.level}`}</b>`;
    button.onclick = () => { game.selectWeapon(index); world.setWeapon(game.weaponIndex); updateHud(); resume(); };
    $('weapon-list').append(button);
  });
  openPanel('arsenal-dialog');
};
window.addEventListener('keydown', e => {
  if (['INPUT', 'SELECT', 'TEXTAREA'].includes(e.target.tagName)) return;
  if (e.code === 'Escape') { if (phase === 'playing') { e.preventDefault(); pause(); } return; }
  if (phase !== 'playing') return;
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.code === 'KeyR' && !e.repeat) game.reload();
  if (e.code === 'KeyE' && !e.repeat) game.cycleWeapon();
  if (e.code === 'KeyF' && !e.repeat) pickupQueued = true;
  if (e.code === 'KeyC' && !e.repeat) crouchQueued=true;
  if (e.code === 'KeyX' && !e.repeat) meleeQueued=true;
  if (e.code === 'KeyB' && !e.repeat) chargeQueued=true;
  if (grenadeShortcut(e)){e.preventDefault();chargeQueued=true;}
  keys.add(e.code);if((e.code==='Space'||e.code==='KeyJ')&&!e.repeat)jumpQueued=true;
});
window.addEventListener('keyup', e => keys.delete(e.code));
window.addEventListener('pointerup',e=>{firingPointers.delete(e.pointerId);if(e.button===2)mouseAim=false;});
window.addEventListener('pointercancel',e=>{firingPointers.delete(e.pointerId);mouseAim=false;aimPointers.clear();});
window.addEventListener('blur', () => { resetInput(); if (phase === 'playing' && vr?.mode !== 'xr') pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { resetInput(); if (phase === 'playing' && vr?.mode !== 'xr') pause(); } });
window.addEventListener('pagehide',event=>{jetpackAudio.stop();robotShutdownAudio.stop();ambience?.pause();setScreenMusic('paused');saberAudio?.update({active:false,equipped:!!game?.weapon.melee});if(!event.persisted){ambience?.dispose();saberAudio?.dispose();if(audioContext)disposeLaserAudio(audioContext);}});
window.addEventListener('resize', () => { world?.resize(settings.quality); resetInput(); });

function updateCamera() {
  if(view!=='third'||vr?.mode!=='off'||phase!=='playing'||game.state!=='playing'||combatHud?.isOpen)playerCover.show(false);
  const compactRange=game.mode==='training'&&vr?.mode==='off';
  if(!compactRange||world.camera.view?.enabled)world.camera.clearViewOffset();
  if (vr?.mode === 'xr') { resetShoulderBoom(world.camera);vr.positionRig(); return; }
  const { T, camera, soldier, weapon } = world, p = game.player;
  const oldFov=camera.fov,feel=weaponFeel.state,flatScreen=vr?.mode!=='stereo';
  const hold=game.mode==='training'&&flatScreen?rangeHoldOffset(game.time,{moving:Math.hypot(game.playerVelocity?.x||0,game.playerVelocity?.z||0)>.25,aiming,crouched:p.crouched,heat:feel.heat}):{pitch:0,yaw:0,recoilScale:.2};
  const optic=world.fpsGun.userData.optics?.[game.weaponIndex]?.cfg||weaponOptic(game.weapon),normalFov=view==='fps'?72:64;
  const kickPose=recoilPose(game.weapon.id,feel,{aiming:aimBlend,dual:!!game.weapon.dual,magnification:optic?.magnification||1});
  const trainingRecoil=game.mode==='training'?hold.recoilScale/.28:1;
  const cameraYaw = yaw + hold.yaw + (vr?.mode==='stereo' && vr.sensor ? vr.phoneYaw : 0)+(flatScreen?kickPose.cameraYaw:0), cameraPitch = clamp(pitch + hold.pitch + (vr?.mode==='stereo' && vr.sensor ? vr.phonePitch : 0) + (flatScreen?kickPose.cameraPitch*trainingRecoil:0), -1.2, 1.2);
  camera.fov=normalFov+(optic?(magnifiedFov(normalFov,optic.magnification)-normalFov)*aimBlend:0);
  if(flatScreen)camera.fov=firingView(camera.fov,fireZoomBlend,aimBlend).fov;
  camera.rotation.set(cameraPitch, cameraYaw, 0, 'YXZ');
  const elevation = p.elevation || 0;
  // Camera follows the same crouch transition as the real soldier pelvis, not a sudden teleport.
  const cameraEye=(character.masculine?1.71:1.61)-.55*crouchCameraBlend;
  const cameraShoulder=(character.masculine?1.49:1.41)-.45*crouchCameraBlend;
  if (view === 'fps') { resetShoulderBoom(camera);camera.position.set(p.x, cameraEye + elevation, p.z); world.setPlayerVisible(false); weapon.visible = true; }
  else {
    world.setPlayerVisible(true); weapon.visible = false;
    const distance = 5.1, start = { x: p.x, y: cameraShoulder + elevation, z: p.z };
    const end = { x: p.x + Math.sin(yaw) * distance * Math.cos(pitch) + Math.cos(yaw) * .65,
      y: cameraShoulder + elevation - Math.sin(pitch) * distance, z: p.z + Math.cos(yaw) * distance * Math.cos(pitch) - Math.sin(yaw) * .65 };
    playerCover.cameraEnd(end);
    start.y=Math.max(.35,start.y);end.y=Math.max(.35,end.y);
    const nearest=smoothShoulderBoom(camera,shoulderClearance(start,end,world.obstacles),game.time,start,{reduced:!flatScreen});
    camera.position.set(start.x + (end.x - start.x) * nearest, Math.max(.35, start.y + (end.y - start.y) * nearest), start.z + (end.z - start.z) * nearest);
  }
  const ads=flatSightPose(optic,aimBlend);
  weapon.position.set(ads.x+kickPose.x, ads.y+kickPose.y, ads.z+kickPose.z);
  weapon.rotation.set(kickPose.pitch,kickPose.yaw+ads.yaw,Math.sin(clock * 1.8) * .003+kickPose.roll+ads.roll);
  if(game.weapon.melee){const slash=bladeSwingPose(game.bladePhase,game.bladeSlashSide);weapon.rotation.x=slash.x-.12;weapon.rotation.y=slash.y;weapon.rotation.z=slash.z;}
  else{const strike=meleeKick(game);if(strike){MELEE_POSE.apply(weapon,game);}}
  // The ARES X9 optic is a full-screen sight picture in flat FPS ADS: the
  // 3D tube is not drawn over the line of sight, but the gun/muzzle still exist
  // and the shot ray is derived from this same camera centre.
  if(view==='fps'&&game.weapon.id==='lance'&&aiming&&aimBlend>.97&&vr?.mode==='off')weapon.visible=false;
  if(view==='fps'&&flatScreen)applyFPSCameraMotion(camera,game);
  // Trauma shake on top (hits taken, kills at close range, own shots); walk bob and landing come from fps-motion.
  if(view==='fps'&&flatScreen&&vr?.mode!=='xr'&&game.state==='playing')cameraFeel.apply(camera,{motion:false});
  if(!compactRange||oldFov!==camera.fov)camera.updateProjectionMatrix();
  if(compactRange)camera.updateWorldMatrix(true,false);else camera.updateMatrixWorld(true);
}
function reloadPose() {
  if (!game?.weapon || game.reloadRemaining <= 0) return 0;
  const progress = clamp(1 - game.reloadRemaining / game.weapon.reload, 0, 1), ease = t => t * t * (3 - 2 * t);
  return progress < .2 ? ease(progress / .2) : progress < .58 ? 1 : 1 - ease((progress - .58) / .42);
}
function updateWeaponVisuals(dt, firing, moving) {
  const reloading = game.reloadRemaining > 0, reloadProgress = reloading ? clamp(1 - game.reloadRemaining / game.weapon.reload, 0, 1) : 0;
  reloadLift = game.nanoReloading?0:reloadPose();
  const state = { ammo: game.ammo[game.weaponIndex], capacity: game.weapon.capacity, charge: game.weapon.chargeTime ? game.charge : 0,
    reloadProgress, reloading,nanoReload:game.nanoReloading,weaponSpec:game.weapon,time: game.time,heat:weaponFeel.state.heat,kick:weaponFeel.state.kick,impulse:weaponFeel.state.impulse,
    bladeHeld:!!game.weapon.melee&&!!firing,dualState:game.dual };
  const hiddenRangeBody=game.mode==='training'&&view==='fps'&&vr?.mode==='off';
  world.fpsGun.userData.setCombatState?.(state);
  if(!hiddenRangeBody)world.soldier.gun.userData.setCombatState?.(state);
  const trigger = firing && !reloading && game.state === 'playing' ? 1 : 0;
  // In the range only, skip the invisible body in FPS but keep the hands live.
  // TPS still updates before its shot ray; tracked controllers remain unchanged.
  if (vr?.mode !== 'xr') {
    if(!hiddenRangeBody)world.soldier.animate(clock, moving, recoil, reloadLift, trigger, dt, {
      airborne: !game.player.grounded, verticalSpeed: game.player.verticalSpeed,...heroFlightFlags(game.player), // full on the ground, spent once released in the air,
      velocity:game.playerVelocity,
      ground:(x,z,y)=>game.footGroundHeight(x,z,y),
      crouched: game.player.crouched, airJumps: game.player.airJumps||0, firing: trigger>0,
      sprint: currentSprinting, aim: !!(aiming||firing||game.charge>0),...tpsAimFrame(world.T,{camera:world.camera,enabled:view==='third'&&vr?.mode==='off',aiming:aiming||firing||game.charge>0,game}),saberSwing:game.weapon.melee?bladeSwingPose(game.bladePhase,game.bladeSlashSide):null,melee:meleeBlowFlight(game)
    });
    if (view === 'fps') world.fpsGun.userData.animateHands?.(trigger, trigger ? .34 : .18, reloadLift, dt);
  }
}
// Converge the muzzle on the surface actually under the reticle. A silhouette outside that eye ray never
// attracts a shot.
// Coup au corps à corps en cours (crosse, pied, poing libre) pour le héros vu de l'extérieur : secondes depuis le début du coup.
function meleeBlowFlight(g){
  markHeroShown(g.player);return g.player.meleeBlow||null;
}
function sightTarget(eye,forward){
  return sightPoint(world.T,eye,forward,{obstacles:world.obstacles,enemies:activeCampaignEnemies(game),turrets:game.turrets,plates:game.mode==='training'?game.targets.filter(t=>!t.hologram):[],tracePlate:traceTrainingTarget,time:game.time});
}
function aim(hand=game.weapon.dual?game.nextDualHand:'right') {
  if (vr?.mode==='xr') {
    // Behind a raised optic the line of sight is the eye's: the shot meets it where the reticle rests.
    const shot=vr.aim(hand),sight=shot&&vr.sightLine?.(hand);
    if(sight)shot.direction.copy(sightTarget(sight.eye,sight.forward)).sub(shot.origin).normalize();
    return shot;
  }
  const { T, camera } = world, forward = new T.Vector3(); camera.getWorldDirection(forward);
  // Shots leave the muzzle of the weapon the hand is holding.
  const origin = new T.Vector3(), gun = view === 'fps' ? world.fpsGun : world.soldier.gun;
  if (view !== 'fps') world.soldier.root.updateMatrixWorld(true);
  const muzzle=gun.userData.flashFor?.(hand)||gun.userData.flash;
  muzzle.updateWorldMatrix(true, false); muzzle.getWorldPosition(origin);
  let direction = sightTarget(camera.position,forward).sub(origin).normalize();
  if(game.mode!=='training'&&aimBlend<.3)direction=new T.Vector3().copy(assistedAim({camera:camera.position,forward,origin,direction,enemies:activeCampaignEnemies(game),obstacles:world.obstacles,touch:!!navigator.maxTouchPoints,enabled:settings.aimAssist!==false}));
  return { origin, direction };
}

function announce(title, subtitle) {
  $('wave-announcement').innerHTML = `<small>${subtitle}</small><strong>${title}</strong>`;
  $('wave-announcement').classList.add('show'); announcementUntil = clock + 2.6;
}
function handleEvents() {
  for (const event of game.drainEvents()) {
    if(event.type==='damage'){cameraFeel.shake(.45);filmLook?.hit(.55);}
    else if(event.type==='kill')cameraFeel.shake(Math.max(.06,.55-Math.hypot((event.x||0)-game.player.x,(event.z||0)-game.player.z)/16));
    else if(event.type==='shot'&&!event.companion)cameraFeel.shake(.045);
    if(game.mode==='campaign'&&settings.sound&&audioContext&&['circuit-isolated','workshop-power'].includes(event.type))playFieldCue(audioContext,'isolate',{source:event,listener:game.player,yaw:listenerHeading()});
    armorFeedback().handle(event);
    const meleeBodyVisual=readMeleeBodyImpact(event);if(meleeBodyVisual)world.impact?.(meleeBodyVisual);
    if(event.type==='campaign'){
      if(event.nox&&settings.sound!==false)speakNox(event.subtitle);
      if(vr.mode!=='xr')announce(event.title,event.subtitle);
      tone(410,680,.16,.025,'sine');
    }
    if (event.type === 'shot') {
      world.laserShot?.(event);
      const feel=weaponFeel.fire(event.weapon,event.power,game.player.crouched||aiming);
      lastShotAt=clock;recoil=feel.pitch;flashTimer=feel.flash;vr.haptic('shot', event.weapon,event.hand); weaponShotSound(event, event.power);
    }
    if(event.type==='enemy-shot'||event.type==='turret-shot'||event.type==='partner-shot')world.laserShot?.(event);
    if(event.type==='companion-shot'){
      world.laserShot?.(event);
      if(settings.sound&&audioContext)playLaserShot(audioContext,'r9',.35);
    }
    if(event.type==='training-hit'){
      // Permanent marks belong to the articulated plate, not the empty world
      // coordinates it leaves behind when folding into its carrier.
      world.impact?.({...event,type:'impact',noDecal:true});
      if(!event.launcher&&!event.splash)world.burst(event.x,event.y,event.z,event.hologram?0x65e5ff:0xffce83,event.weapon==='m12'?18:9);
      if(settings.sound&&audioContext&&!event.launcher&&!event.splash){
        const distance=Math.hypot(event.x-game.player.x,event.z-game.player.z);
        const heading=listenerHeading(),pan=((event.x-game.player.x)*Math.cos(heading)-(event.z-game.player.z)*Math.sin(heading))/Math.max(1,distance);
        playLaserImpact(audioContext,{surface:'metal',distance,pan,power:event.power});
      }
      const marker=$('hit-marker');marker.classList.remove('hit');void marker.offsetWidth;marker.classList.add('hit');
      vr.haptic('hit');
    }
    if(event.type==='lab-hit'){world.impact?.({...event,noDecal:true});world.burst(event.x,event.y,event.z,0x3dff7a,event.bullseye?20:10);tone(event.bullseye?980:720,520,.12,.04,'triangle');const marker=$('hit-marker');marker.classList.remove('hit');void marker.offsetWidth;marker.classList.add('hit');}
    if(event.type==='lab-learned'){
      tone(520,1040,.32,.05,'sine');setTimeout(()=>tone(780,1300,.28,.04,'sine'),160);
      if(event.id==='diploma'&&game.mode==='noxlab'&&game.snapshot().lab.diploma&&vr?.mode!=='xr')showDiplomaResult();
    }
    if(event.type==='lab-fail'){tone(260,120,.22,.04,'sawtooth');}
    if(event.type==='hideout-prepared')world.setEquipment(event.armorLevel);
    if(event.type==='range-exit'&&settings.sound&&audioContext)playDoorMotion(audioContext,'open',{id:'refuge-door',style:'gate',axis:'x',centre:event.x,fixed:event.z},{listener:game.player,yaw:listenerHeading()});
    if(event.type==='training-control'&&settings.sound&&audioContext)playWorldControl(audioContext,event,{player:game.player,yaw:listenerHeading(),blocked:(a,b)=>game.blocked(a,b)});
    if(event.type==='training-stage'){if(vr.mode!=='xr')announce(event.label,'NOUVEL EXERCICE · VITESSE CROISSANTE');tone(460,820,.24,.03,'sine');}
    if(event.type==='training-escaped'){tone(240,130,.09,.01,'triangle');}
    if(event.type==='blade-swing'){saberSwingSound=true;vr.haptic('shot','aurora');}
    if(event.type==='blade-hit'||event.type==='blade-parry'){world.impact({...event,enemy:event.type==='blade-hit'});if(settings.sound)saberAudio?.impact();vr.haptic(event.type==='blade-parry'?'parry':'hit');}
    if (event.type === 'weapon-offer') { tone(360, 820, .45, .03, 'sine'); }
    if (event.type === 'wave') { const offered=WEAPONS.find((w,i)=>w.level===event.wave&&!game.ownedWeapons.has(i)); if(game.mode!=='campaign')announce(game.endless?`SURVIE / VAGUE ${event.wave}`:`NIVEAU ${String(event.wave).padStart(2, '0')} / ${MAX_LEVEL}`, offered && event.wave>1 ? `${offered.name} DISPONIBLE AU FAISCEAU · APPROCHEZ-VOUS` : `${event.count} MACHINES · LA BRÈCHE S’OUVRE`); /* The portals now produce their own spatial, non-beep opening laser sound. */ }
    if (event.type === 'equipment') { const equipment=equipmentForCharacter(event.level,character.id);world.setEquipment(event.level);$('equipment-unlock-title').textContent=`${equipment.name} · NIV. ${event.level}`;$('equipment-unlock-detail').textContent=equipment.addition;equipmentUntil=clock+4;$('equipment-unlock').hidden=false; }
    if (event.type === 'clear'&&game.mode!=='campaign') { portalAudio.closeAll();announce('NIVEAU TERMINÉ', '+ BONUS · LA BRÈCHE SE RECHARGE'); }
    if (event.type === 'weapon') { touchAimLatched=false;weaponFeel.reset();recoil=0;flashTimer=0;world.setWeapon(game.weaponIndex); vr.haptic('weapon'); tone(510, 760, .1, .03); }
    if (event.type === 'jump') {if(event.kind!=='double')tone(event.kind==='wall'?240:165,110,.075,.012);vr.haptic('jump');}
    if (event.type === 'land') tone(105, 55, .075, .013);
    if (event.type === 'reload') { reloadInserted=false;if(!event.nanites)vr.startReloadGesture(); vr.haptic('reload');if(settings.sound){if(game.ammo[game.weaponIndex]===0)playWeaponAction(audioContext,game.weapon.id,'empty');if(!event.nanites)playWeaponAction(audioContext,game.weapon.id,'reload-out');} }
    if (event.type === 'reloaded') { vr.haptic('reloaded');if(settings.sound)playWeaponAction(audioContext,game.weapon.id,'reload-ready'); }
    if (event.type === 'spawn') world.burst(event.x, event.y??1, event.z, world.palette.violet, 7);
    if(event.type==='turret-armoured'){pickupNotice={text:'TOURELLE BLINDÉE · SNIPER OU MOINS DE 5 M',until:clock+2};tone(210,140,.08,.018);}
    if(event.type==='turret-hit'){vr.haptic('hit');world.burst(event.x,event.y,event.z,0xffb66b,5);tone(420,180,.07,.025);}
    if(event.type==='turret-destroyed'){vr.haptic('kill');pickupNotice={text:'TOURELLE DÉTRUITE · +300',until:clock+2};}
    if(event.type==='probe-rotor-destroyed'){tone(500,80,.24,.055,'sawtooth');vr.haptic('hit');}
    if (event.type === 'probe-charge') { const d=Math.hypot(event.x-game.player.x,event.z-game.player.z);tone(760,1300,.35,.022/(1+d*.065),'sine'); }
    if(settings.sound&&audioContext&&!document.hidden)playEnemyEvent(audioContext,event,{game,yaw:listenerHeading(),head:vr.mode==='xr'?world.renderer.xr.getCamera(world.camera).position:null});
    if (event.type === 'impact') {
      world.impact?.(event);
      if(settings.sound&&!event.splash&&!event.launcher){
        const dx=event.x-game.player.x,dz=event.z-game.player.z;
        const distance=Math.hypot(dx,dz,event.y-game.player.elevation-1.3);
        const heading=listenerHeading(),pan=(dx*Math.cos(heading)-dz*Math.sin(heading))/Math.max(1,distance);
        playLaserImpact(audioContext,{surface:event.surface,distance,pan,splash:event.splash,power:event.power});
      }
    }
    if (event.type === 'hit') { vr.haptic('hit'); if(event.zone==='head')tone(1300,680,.075,.032); tone(300, 190, .06, .035); }
    if (event.type === 'kill') {world.beginDeath(event.id,game,event);vr.haptic('kill');}
    if (event.type === 'combo') {
      vr.haptic('combo',event.count);tone(380+event.count*80,760+event.count*110,.13,.03,'triangle');
    }
    if (event.type === 'pickup-drop') { world.burst(event.x, event.y + .6, event.z, event.kind==='heal'?world.palette.rose:world.palette.pale, 10); tone(620, 980, .14, .018, 'sine'); }
    if (event.type === 'pickup') {
      world.burst(event.x, event.y, event.z, event.kind==='heal'?world.palette.rose:world.palette.pale, 18); vr.haptic('pickup');
      tone(event.kind==='heal'?520:700, event.kind==='heal'?1040:1400, .2, .035, 'sine');
      pickupNotice={text:event.kind==='heal'?`SOIN +${PICKUP_HEAL}`:'CELLULE · ARME RECHARGÉE',until:clock+1.6};
    }
    if (event.type === 'damage') { damageUntil = clock + .25; vr.haptic('damage'); tone(80, 35, .18, .08, 'triangle'); }
    if (event.type === 'over') gameOver(false);
    if (event.type === 'win'){portalAudio.closeAll();gameOver(true);}
  }
}
function showDiplomaResult(){
  if(phase!=='playing')return;
  phase='paused';resetInput();document.exitPointerLock?.();setScreenMusic('paused');ambience?.pause();
  showMissionResult({kind:'success',mission:'noxlab',characterId:character.id,title:'Diplôme obtenu',description:'Les dix épreuves du laboratoire sont validées. La progression de NOX-1 est sauvegardée.',actions:[
    {label:'Continuer librement',action:resume,primary:true},{label:'Retour à l’accueil',action:home}
  ]});
}
function gameOver(won = false) {
  if(phase==='over')return;
  portalAudio.closeAll();world.closePortals();
  clearHideoutDebrief($('end-dialog'));
  setScreenMusic('paused');ambience?.pause(); phase = 'over'; resetInput(); let best = game.score;
  try { best = Math.max(game.score, Number(localStorage.getItem('rosee-best')) || 0); localStorage.setItem('rosee-best', String(best)); } catch {}
  $('end-eyebrow').textContent = won ? `MISSION ACCOMPLIE / NIVEAU ${MAX_LEVEL}` : 'TRANSMISSION INTERROMPUE';
  $('end-title').innerHTML = won ? `La brèche est fermée.<br>Le ${character.colorWord} a gagné.` : 'Chaque aube<br>est un nouveau départ.';
  $('end-message').textContent = won ? `Vous avez survécu aux ${MAX_LEVEL} niveaux. Continuez en survie ou rejouez la campagne.` : 'La brèche a gagné cette bataille. La prochaine est à vous.';
  $('survival-button').hidden=!won;
  $('retry-button').textContent = won ? 'REJOUER LA CAMPAGNE →' : 'UNE NOUVELLE AUBE →';
  if(game.mode==='campaign'){
    $('end-eyebrow').textContent=won?'NIVEAU 1 TERMINÉ / ARCHIVE SAUVEGARDÉE':'LE DERNIER SIGNAL / ESSAI INTERROMPU';
    $('end-title').innerHTML=won?'Une trace.<br>Un espoir.':'Le signal<br>vous attend.';
    $('end-message').textContent=won?`Une intervention récente porte l’indicatif ${character.id==='ghju'?'LYLU':'GHJU'}. Destination suivante : les Bas-Niveaux de Vesper. Le niveau 2 est désormais accessible.`:'Reprenez depuis l’entrée du laboratoire. Activez le courant, consultez l’archive, puis rejoignez le relais en hauteur.';
    $('survival-button').hidden=true;$('retry-button').textContent='REJOUER LE NIVEAU 1 →';
    if(selectedMode==='breach'){$('end-eyebrow').textContent='OPÉRATION BRÈCHE';$('end-title').textContent=won?'Extraction réussie.':'Opération interrompue.';$('end-message').textContent=won?'Les relais sont activés et le complexe neutralisé.':`Reprise au dernier secteur sécurisé : ${game.checkpoint}.`;$('retry-button').textContent=won?'REJOUER L’OPÉRATION':'REPRENDRE AU POINT DE CONTRÔLE';}
  }
  $('end-score').textContent = game.score; $('end-wave').textContent = game.wave; $('end-time').textContent = timeString(game.time); $('best-label').textContent = best;
  if(game.mode==='arena'){
    $('end-eyebrow').textContent=won?'ARÈNE · SURVIE RÉUSSIE':'ARÈNE · HORS DE COMBAT';
    $('end-title').textContent=won?'Les vingt vagues sont terminées.':'Hors de combat';
    $('end-message').textContent=won?'Votre score est enregistré. Continuez en survie ou relancez l’arène.':'Votre score de cette partie est enregistré. Rejouez quand vous êtes prêt.';
    $('retry-button').textContent='REJOUER L’ARÈNE';
    $('survival-button').textContent='CONTINUER EN SURVIE';
  }
  if (vr?.mode !== 'xr') openSessionEnd();
}
function openSessionEnd(){
  const dialog=$('end-dialog');
  if(!dialog.open)dialog.showModal();
  const mode=game?.mode;
  if(mode==='arena'||mode==='training'||mode==='noxlab')mountSessionOutcomeAppearance(dialog,{mission:mode==='training'?'range':mode,characterId:character.id,kind:game.state==='won'?'success':'failure',title:$('end-title').textContent});
}
function updateHud() {
  const train=game?.mode==='training';
  $('training-hud').hidden=!train;
  for(const button of document.querySelectorAll('[data-range-weapon]')){
    const selected=train&&Number(button.dataset.rangeWeapon)===game.weaponIndex;
    button.setAttribute('aria-pressed',String(selected));
    button.classList.toggle('selected',selected);
  }
  if(train){
    const stage=game.trainingLevel;
    $('training-stage').textContent=game.trainingActive?`EXERCICE ${stage.number}/5 · ${stage.label}`:'STAND EN ATTENTE · COMMANDE DANS VOTRE BOX';
    $('training-score').textContent=String(game.score).padStart(5,'0');
    $('training-accuracy').textContent=game.trainingAccuracy+' %';
    $('training-hits').textContent=`${game.trainingHits} / ${game.trainingShots}`;
    $('training-arsenal').textContent=game.hologramError?'HOLOGRAMMES INDISPONIBLES · RELANCEZ LE STAND':game.trainingActive?(game.trainingDrill==='enemies'&&!game.hologramProfiles.length?'CHARGEMENT DES HOLOGRAMMES…':game.trainingDrill==='enemies'?'ENNEMIS HOLOGRAPHIQUES ACTIFS':'CIBLES ACTIVES')+' · INTERRUPTEUR POUR ARRÊTER':'INTERRUPTEUR AMBRÉ · F / R1 / ACTION POUR CHOISIR';
    $('training-combo').textContent=`×${game.trainingCombo}`;
    $('training-speed').textContent=!game.trainingActive?'Chronomètre arrêté':game.trainingLevel.number===5?`×${game.trainingMotionSpeed.toFixed(1)}`:`${Math.ceil(stage.remaining)} s avant la suite`;
  }
  updatePortalHUD();
  const equipment=equipmentForCharacter(game.equipment.level,character.id);
  $('gear-label').textContent=`TENUE ${String(equipment.level).padStart(2,'0')} · ${equipment.name.toUpperCase()}`;
  // Shared combat HUD (same panels as M01 and M02); the legacy readouts below stay for their own logic.
  (combatHud ||= mountCombatHud({aimView:()=>({camera:world?.camera,view,active:phase==='playing'&&vr?.mode!=='xr'}),characterId:character.id,lobbyPage:true,onAction:armorTouch})).update(game);
  $('health-label').textContent = Math.ceil(game.player.hp); $('health-bar').style.width = `${game.player.hp}%`;
  $('health-status').textContent = game.regenerating?'RÉGÉNÉRATION':'SANTÉ';
  document.querySelector('.vitals').classList.toggle('regenerating', game.regenerating);
  document.querySelector('.vitals').classList.toggle('critical', game.player.hp<30);
  $('wave-label').textContent = game.endless?`SURVIE / VAGUE ${game.wave}`:`NIVEAU ${String(Math.max(1, game.wave)).padStart(2, '0')} / ${MAX_LEVEL}`;
  $('weapon-button').innerHTML = `${game.weapon.name} <span>⌄</span>`;
  $('weapon-button').disabled = game.unlockedWeapons.length < 2;
  $('crouch-button').setAttribute('aria-pressed',String(!!game.player.crouched));
  $('crouch-button').classList.toggle('active',!!game.player.crouched);
  const nearby=game.nearbyWeapon();const pickup=$('pickup-button');
  pickup.hidden=!nearby;pickup.textContent=nearby?`RÉCUPÉRER ${WEAPONS[nearby.index].name} · F / R1`:'';
  const interaction=game.getInteraction?.();
  combatHud.setContext(interaction?.label||(nearby?'Récupérer '+WEAPONS[nearby.index].name:null));
  if(game.mode==='noxlab'){const lab=game.snapshot().lab,ex=lab.exam;noxLabHud(lab);combatHud.setObjective({guided:false,guidance:null,label:ex?'LABORATOIRE · ÉPREUVE '+String(ex.n).padStart(2,'0')+'/10 · '+ex.title.toUpperCase():'LABORATOIRE · DIPLÔME OBTENU',detail:ex?(ex.goal+(lab.run?' · '+lab.run.elapsed.toFixed(1)+' s'+(ex.limit?' / '+ex.limit+' s':''):'')+(ex.id==='shoot'?' · '+lab.hits+'/'+lab.plates:'')):'Les dix mouvements sont de retour. Reviens quand tu veux, putain.'});}else{noxLabHud(null);combatHud.setObjective({guided:game.mode==='campaign',guidance:game.mode==='campaign'?arrowGuidance(game.player,game.guidance?.(),game.player.yaw):null,label:game.mode==='training'?(game.trainingActive?'STAND · '+game.trainingLevel.number+'/05':'STAND · EN ATTENTE'):game.mode==='campaign'?(selectedMode==='breach'?'OPÉRATION BRÈCHE':'MISSION 01'):'VAGUE '+String(Math.max(1,game.wave)).padStart(2,'0')+'/20',detail:game.mode==='training'?(game.trainingActive?game.trainingLevel.label+' · Score '+game.score+' · Précision '+game.trainingAccuracy+' %':'Choisissez CIBLES ou ENNEMIS au bouton ambré · F / R1 / ACTION'):game.mode==='campaign'?(game.campaign?.subtitle||'Rejoindre le relais des archives.'):(game.fortressArena?`${game.turrets.filter(t=>t.hp>0).length}/8 tourelles · Sniper ou attaque à moins de 5 m`:'Repousser les machines et récupérer les armes des brèches.')});}
  if(interaction){pickup.hidden=false;pickup.textContent=`${interaction.label} · F / R1`;pickup.ariaLabel=interaction.label;}
  $('ammo-label').textContent = game.weapon.melee?'∞':game.ammo[game.weaponIndex];
  $('ammo-capacity').textContent = game.weapon.melee?'':`/ ${game.weapon.capacity}`;
  $('ammo-state').textContent = game.weapon.melee?(game.triggerHeld?'LAME ACTIVE':'LAME RÉTRACTÉE'):game.reloadRemaining>0?'RECHARGE':'CELLULES';
  document.body.classList.toggle('blade-equipped',!!game.weapon.melee);document.body.classList.toggle('blade-guard',!!game.bladeGuard);
  document.querySelector('.weapon-tag').classList.toggle('ammo-low',!game.weapon.melee&&game.ammo[game.weaponIndex]<=game.weapon.capacity*.25);
  $('aim-button').ariaLabel=game.weapon.melee?'Parer avec la lame':'Viser avec l’optique';$('aim-button').title=game.weapon.melee?'Parade : touche O / gâchette gauche':'Visée : touche O / gâchette gauche';
  const reloading = game.reloadRemaining>0;
  document.querySelector('.fire-area').classList.toggle('reloading', reloading);
  $('reload-button').disabled = reloading || game.ammo[game.weaponIndex]===game.weapon.capacity;
  $('fire-caption').innerHTML = game.weapon.melee?'MAINTENIR LA LAME <small>CLIC GAUCHE / GÂCHETTE DROITE</small>':reloading ? `RECHARGE ${game.reloadRemaining.toFixed(1)} S` : game.weapon.chargeTime ? 'TIR CHARGÉ <small>MAINTENIR · RELÂCHER</small>' : 'TIR LASER <small>MAINTENIR · CLIC GAUCHE</small>';
  $('charge-bar').style.width = `${(reloading ? 1-game.reloadRemaining/game.weapon.reload : game.charge)*100}%`;
  const pending=game.weaponOffers[0];
  const distanceToWeapon=pending?Math.round(Math.hypot(pending.x-game.player.x,pending.z-game.player.z)):0;
  $('enemy-label').textContent=pending
    ? `ARME ${WEAPONS[pending.index].name} · FAISCEAU À ${distanceToWeapon} M`
    : game.nextWave > 0 && game.wave > 0 ? `NIVEAU SUIVANT DANS ${Math.ceil(game.nextWave)} S`
    : `${game.enemies.length + game.toSpawn} CRÉATURES À REPOUSSER`;
  $('score-label').textContent = String(game.score).padStart(5, '0');
  // Streak badge: a just-collected pickup takes it over for a moment, then the kill streak and its fading window.
  const streak=game.time<=game.comboUntil?game.combo:0,badge=$('combo-label'),notice=pickupNotice&&clock<pickupNotice.until;
  badge.hidden=!notice&&streak<2;badge.classList.toggle('pickup',!!notice);
  if(notice)badge.textContent=pickupNotice.text;
  else if(streak>=2){badge.textContent=`SÉRIE ×${streak} · POINTS ×${comboMultiplier(streak).toLocaleString('fr-FR')}`;badge.style.setProperty('--left',String(Math.max(0,game.comboUntil-game.time)/COMBO_WINDOW));} $('time-label').textContent = timeString(train?game.trainingElapsed:game.time);
  const radar = $('radar'), c = radar.getContext('2d'), size = radar.width, scale = .7, cx = size / 2, cy = size / 2;
  const radarTheme=character.radar;
  c.clearRect(0, 0, size, size); c.fillStyle = radarTheme.background; c.fillRect(0, 0, size, size);
  c.strokeStyle = radarTheme.frame; c.lineWidth = 1; c.strokeRect(20, 20, 140, 140);
  c.strokeStyle = radarTheme.grid; for (let n = 20; n <= 160; n += 35) { c.beginPath(); c.moveTo(n, 20); c.lineTo(n, 160); c.moveTo(20, n); c.lineTo(160, n); c.stroke(); }
  // Tactical map: 25 m sectors, industrial area names and a short-range sweep.
  c.save();c.lineWidth=.7;c.strokeStyle=radarTheme.frame;c.setLineDash([3,4]);
  for(const [wx,wz,ww,dd] of [[-55,7,31,40],[61,10,39,37],[45,54,36,20],[-30,-55,23,30]]){
    c.strokeRect(cx+(wx-ww/2)*scale,cy+(wz-dd/2)*scale,ww*scale,dd*scale);
  }
  c.setLineDash([]);c.strokeStyle=radarTheme.grid;
  c.beginPath();c.arc(cx+game.player.x*scale,cy+game.player.z*scale,24,0,Math.PI*2);c.stroke();
  c.font='bold 9px '+DOTO_CANVAS;c.textAlign='center';c.fillStyle=radarTheme.player;
  c.fillText('N',cx,14);c.fillText('S',cx,175);
  c.fillText('FRET',cx-55*scale,cy+7*scale-12);
  c.fillText('INDUS',cx+61*scale,cy+10*scale-12);
  c.fillText('TECH',cx+45*scale,cy+54*scale-12);
  c.restore();
  // Distinguish solid ground cover from elevated, walkable steel: raised
  // bridges must not look like impassable walls on the tactical radar.
  c.fillStyle=radarTheme.wall;
  for(const b of world.obstacles){
    if(b.walkableSurface||b.bridgeRail||(b.y||0)>2.2)continue;
    c.fillRect(cx+(b.x-b.hx)*scale,cy+(b.z-b.hz)*scale,b.hx*2*scale,b.hz*2*scale);
  }
  c.save();c.fillStyle=character.accent;c.globalAlpha=.47;
  for(const deck of BRIDGE_LANDINGS)
    c.fillRect(cx+(deck.x-deck.hx)*scale,cy+(deck.z-deck.hz)*scale,deck.hx*2*scale,deck.hz*2*scale);
  for(const ramp of BRIDGE_APPROACHES)
    c.fillRect(cx+(ramp.x-ramp.halfWidth)*scale,cy+ramp.topZ*scale,ramp.halfWidth*2*scale,(ramp.bottomZ-ramp.topZ)*scale);
  for(const bridge of BRIDGES)for(const [a,b] of bridgeSegments(bridge)){
    const x1=bridge.x1+(bridge.x2-bridge.x1)*a,x2=bridge.x1+(bridge.x2-bridge.x1)*b;
    c.fillRect(cx+Math.min(x1,x2)*scale,cy+(bridge.z-bridge.halfWidth)*scale,Math.abs(x2-x1)*scale,bridge.halfWidth*2*scale);
  }
  c.restore();
  // Every opened breach gets its own tactical marker, including emerging ones.
  for(const gate of campaignPortalSites(game,{includeAuthored:true})){
    const px=cx+gate.x*scale,pz=cy+gate.z*scale,active=game.time>=gate.openedAt;
    c.save();c.strokeStyle=active?'#fa8fd5':'#85758e';c.lineWidth=active?2:1;
    c.beginPath();c.arc(px,pz,active?5:3,0,Math.PI*2);c.stroke();
    if(active){c.fillStyle='#ffd1f0';c.font='bold 8px '+DOTO_CANVAS;c.fillText('BRÈCHE',px,pz-9);}
    c.restore();
  }
  // Weapon beacons are marked on the tactical radar until deliberately collected.
  for(const offer of game.weaponOffers){
    const x=cx+offer.x*scale,z=cy+offer.z*scale,pulse=4+2*Math.sin(clock*6);
    c.save();c.strokeStyle='#ffe8a9';c.fillStyle='#fff7c2';c.lineWidth=2;
    c.beginPath();c.arc(x,z,pulse,0,Math.PI*2);c.stroke();
    c.fillRect(x-2,z-2,4,4);c.font='bold 9px '+DOTO_CANVAS;c.fillText('ARME',x,z-10);
    c.restore();
  }
  for (const e of visibleCampaignEnemies(game)) { c.fillStyle = e.elite ? radarTheme.elite : radarTheme.enemy; c.beginPath(); c.arc(cx + e.x * scale, cy + e.z * scale, 2.6, 0, Math.PI * 2); c.fill(); }
  c.save(); c.translate(cx + game.player.x * scale, cy + game.player.z * scale); c.rotate(-yaw); c.fillStyle = radarTheme.player; c.beginPath(); c.moveTo(0, -6); c.lineTo(4, 4); c.lineTo(0, 2); c.lineTo(-4, 4); c.closePath(); c.fill(); c.restore();
  if (game.time > 9) $('game-tip').style.opacity = '0';
}
const objectiveSmoother=createObjectiveSmoother();
function updatePortalHUD(){
  if(!world||!game)return;
  const heading=listenerHeading();
  const raw=phase==='playing'?objectiveIndicator(game.guidance?.(),game.player,heading,game.state):null,hint=phase==='playing'?objectiveSmoother.update(raw,performance.now()/1000):(objectiveSmoother.reset(),null);
  const guide=$('objective-guide');guide.hidden=!hint||vr.mode==='xr';
  if(hint){
    guide.style.setProperty('--direction',String(hint.offset));
    guide.classList.toggle('behind',hint.behind);guide.classList.toggle('arrived',hint.arrived);
    guide.querySelector('b').textContent=hint.behind?(hint.turn<0?'‹':'›'):hint.elevation>0?'↑':hint.elevation<0?'↓':'';
    guide.setAttribute('aria-label',`${hint.label} · ${Math.round(hint.distance)} mètres${hint.behind?' · derrière vous':''}`);
    guide.title=guide.getAttribute('aria-label');
  }
  const dots=portalIndicators(campaignPortalSites(game,{includeAuthored:true}),game.player,heading,game.time,game.state),strip=$('portal-indicator');
  strip.hidden=!!hint||!dots.length;
  while(strip.children.length<dots.length){const dot=document.createElement('i');dot.className='portal-dot';strip.append(dot);}
  [...strip.children].forEach((dot,i)=>{
    const marker=dots[i];dot.hidden=!marker;if(!marker)return;
    dot.style.left=`${50+marker.offset*46}%`;dot.style.opacity=String(marker.opacity);
    dot.style.marginTop=`${i*2}px`;dot.classList.toggle('behind',marker.behind);dot.classList.toggle('pending',marker.pending);
    dot.title=`${marker.pending?'Brèche en formation':'Brèche active'}${marker.behind?' · derrière':''}`;
  });
}
function listenerHeading(){
  portalForward ||= new world.T.Vector3();world.camera.getWorldDirection(portalForward);
  return Math.atan2(-portalForward.x,-portalForward.z);
}
let frames = 0, recovering = false,recoveryPromise=null,recoveryAttempts=0;
function showSessionInterruption(error,stage='rendu',backend=world?.backend,afterXR=false){
  if(!afterXR&&vr?.mode==='xr'){void Promise.resolve(vr.exit()).catch(()=>{}).finally(()=>showSessionInterruption(error,stage,backend,true));return;}
  const mode=['arena','training','noxlab'].includes(selectedMode)?selectedMode:null;
  if(!mode){showLaunchError(error,stage,backend);return;}
  document.exitPointerLock?.();
  $('loading-screen').hidden=true;$('loading-error').hidden=true;
  const relaunch=safe=>{
    const url=new URL(location.href);url.searchParams.set('mode',mode);url.searchParams.set('character',character.id);url.searchParams.set('retry-session','1');url.searchParams.set('weapon',String(game?.weaponIndex??trainingWeaponIndex??0));
    if(safe){url.searchParams.set('renderer','webgl');url.searchParams.set('quality','low');}
    url.searchParams.delete('resume');location.replace(url.href);
  };
  const returning=mode==='training'&&isRefugeRange(new URLSearchParams(location.search));
  showMissionInterruption({error,mission:mode==='training'?'range':mode,characterId:character.id,checkpoint:false,
    description:'L’affichage 3D a été interrompu. Il ne s’agit pas d’une défaite. Aucun résultat de cette session n’a été validé.',reloadLabel:'Relancer la session',onReload:()=>relaunch(false),
    safeReloadLabel:'Relancer en mode sûr',onSafeReload:()=>relaunch(true),onHome:home,homeLabel:returning?'Retour au refuge AEGIS':'Retour à l’accueil',
    diagnostics:{version:GAME_VERSION,stage,backend:backend||'inconnu'}});
}
async function recoverGraphics(error,stage='rendu'){
  if(recoveryPromise)return recoveryPromise;
  if(!world||!game||recoveryAttempts>=2){
    recovering=false;phase='error';resetInput();setScreenMusic('paused');ambience?.pause();
    showSessionInterruption(error,stage,world?.backend);return false;
  }
  recoveryAttempts++;recovering=true;
  const returnPhase=phase==='loading'?'playing':phase;
  resetInput();saberAudio?.update({active:false,equipped:false});
  if(!vr.active){beginScenarioLoading(selectedMode,character.id,'Rétablissement automatique du rendu…');setLoadingProgress(15,'Réinitialisation des ressources graphiques…');}
  recoveryPromise=(async()=>{
    try{
      if(vr.mode==='xr')await vr.exit();
      const next=await world.recover({quality:'low'});world=next;wireRobotShutdownAudio();
      // Scene recovery restored the active mode, not the lobby's selected card.
      game.replaceObstacles(world.obstacles);
      window.dispatchEvent(new CustomEvent('rosee-renderer-recovered'));
      if(vr.mode==='stereo'){vr.removeHUD();vr.makeHUD();}
      world.campaignArt.update(game,clock);
      if(returnPhase==='playing'||returnPhase==='paused'||returnPhase==='over'){world.sync(game,clock,0);updateCamera();}
      else if(returnPhase==='outfit')world.outfit(clock,previewLevel,Number($('outfit-rotation').value)*Math.PI/180);
      else world.lobby(clock,Math.max(1,game.wave));
      setLoadingProgress(78,'Recompilation des effets…');
      await world.warm();world.render();setLoadingProgress(96,'Rendu restauré…');
      phase=returnPhase;lastTime=0;recovering=false;$('loading-error').hidden=true;
      if(phase==='playing'){document.body.classList.add('playing');$('game-hud').hidden=false;audioReady();}
      updateHud();world.renderer.setAnimationLoop(frame);return true;
    }catch(failure){
      console.error('Rétablissement 3D',failure);recovering=false;phase='error';setScreenMusic('paused');ambience?.pause();
      showSessionInterruption(failure,'rétablissement',world?.backend);return false;
    }finally{$('loading-screen').hidden=true;recoveryPromise=null;}
  })();
  return recoveryPromise;
}
window.addEventListener('pink-war-context-lost',()=>{if(world&&!recovering)void recoverGraphics(new Error('Le contexte graphique a été perdu.'));});
function bindCanvas() {
  // Rebind drag input after a graphics recovery replaces the canvas context.
  const canvas = $('world');
  if (canvas.dataset.controlsBound) return;
  canvas.dataset.controlsBound = 'true';
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  // The range terminal takes a tap, not a camera gesture that starts on its screen.
  const rangeReady=()=>phase==='playing'&&game?.mode==='training'&&vr.mode!=='xr'&&!rangeArmoryMenu?.isOpen;
  const openRangeAt=e=>{
    const rect=canvas.getBoundingClientRect(),locked=document.pointerLockElement===canvas;
    const pointer=new world.T.Vector2(locked?0:(e.clientX-rect.left)/rect.width*2-1,locked?0:1-(e.clientY-rect.top)/rect.height*2);
    const ray=new world.T.Raycaster();world.camera.updateMatrixWorld();ray.setFromCamera(pointer,world.camera);
    const hit=game.terminalTarget(ray.ray.origin,ray.ray.direction);
    if(hit&&game.openRangeTerminal(hit.terminal.id)){e.preventDefault();e.stopImmediatePropagation();syncRangeArmory();}
  };
  let rangeTap=null;
  canvas.addEventListener('pointerdown',e=>{
    if(!rangeReady()||e.button>0)return;
    if(e.pointerType==='mouse')openRangeAt(e);
    else if(!rangeTap)rangeTap={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,moved:false};
  },{capture:true});
  canvas.addEventListener('pointermove',e=>{
    if(rangeTap?.id===e.pointerId&&Math.hypot(e.clientX-rangeTap.x,e.clientY-rangeTap.y)>8)rangeTap.moved=true;
  },{capture:true});
  canvas.addEventListener('pointerup',e=>{
    if(rangeTap?.id!==e.pointerId)return;
    const tap=rangeTap;rangeTap=null;
    if(rangeReady()&&!tap.moved&&e.timeStamp-tap.time<320&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)<=8)openRangeAt(e);
  },{capture:true});
  for(const name of ['pointercancel','lostpointercapture'])canvas.addEventListener(name,e=>{if(rangeTap?.id===e.pointerId)rangeTap=null;});
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===0&&phase==='playing'){firingPointers.add(e.pointerId);firePressQueued=true;audioReady();if(vr.mode==='off'&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.().catch(()=>{});}});
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===1&&phase==='playing'){e.preventDefault();meleeQueued=true;}});
  canvas.addEventListener('mousedown',e=>{if(e.button===1)e.preventDefault();});
  canvas.addEventListener('pointerdown',e=>{
    if((e.pointerType==='mouse'&&e.button!==0)||phase!=='playing'||canvasPointer!==null||
       (e.pointerType!=='mouse'&&e.clientX<window.innerWidth*.5))return;
    e.preventDefault();canvasPointer=e.pointerId;lastDrag={x:e.clientX,y:e.clientY};
    if(e.pointerType!=='mouse')touchOrbit.start(e.pointerId,e.clientX,e.clientY,innerWidth);
    try{canvas.setPointerCapture(e.pointerId);}catch{}
   });
  canvas.addEventListener('pointermove',e=>{
    if(phase!=='playing'||document.pointerLockElement===canvas||e.pointerId!==canvasPointer||!lastDrag)return;
    const fine=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
    if(touchOrbit.active){
     const m=touchOrbit.move(e.pointerId,e.clientX,e.clientY);
     yaw-=m.fineX*TOUCH_LOOK_YAW*settings.sensitivity*fine;
     pitch=clamp(pitch-m.deltaY*TOUCH_LOOK_PITCH*settings.sensitivity*fine,-.85,.7);
    }else{
     yaw-=(e.clientX-lastDrag.x)*.004*settings.sensitivity*fine;
     pitch=clamp(pitch-(e.clientY-lastDrag.y)*.004*settings.sensitivity*fine,-.85,.7);
    }
    lastDrag={x:e.clientX,y:e.clientY};
   });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) canvas.addEventListener(type, e => { if(e.pointerId===canvasPointer){touchOrbit.end(e.pointerId);canvasPointer=null;lastDrag=null;} });
   // PC: smooth continuous mouse-look with free aiming even with no button held.
   window.addEventListener('mousemove',e=>{
     if(phase!=='playing'||document.pointerLockElement!==canvas||vr.mode!=='off')return;
     const factor=aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend);
     yaw-=e.movementX*.004*settings.sensitivity*factor;
     pitch=clamp(pitch-e.movementY*.004*settings.sensitivity*factor,-.85,.7);
   });
}
window.addEventListener('rosee-renderer-recovered', () => { $('world').removeAttribute('data-controls-bound'); bindCanvas(); $('renderer-label').textContent = `${world.backend.toUpperCase()} · CONÇU POUR LE TACTILE`; });
function frame(timestamp, xrFrame) {
  try{stepFrame(timestamp,xrFrame);}catch(error){console.error('Rendu interrompu',error);void recoverGraphics(error);}
}
function stepFrame(timestamp, xrFrame) {
  if(recovering||phase==='error'){rangeArmoryMenu?.sync({active:false,xrMode:vr?.mode==='xr'});return;}
  const elapsed=lastTime?(timestamp-lastTime)/1000:.016;lastTime=timestamp;
  const dt=vr.mode==='xr'?Math.max(0,Math.min(elapsed,.05)):frameDelta(elapsed);clock+=dt;
  const feel=weaponFeel.update(dt);recoil=feel.pitch;flashTimer=feel.flash;
  // The standard Bluetooth/USB gamepad is available outside VR as well.
  syncRangeArmory();const vrInput = vr.input(xrFrame);
  skillMenu?.setVisible(phase==='playing');
  if(vr.mode!=='xr')skillMenu?.xrInput({enabled:false});
  if(phase==='over'&&vr.mode!=='xr'&&$('end-dialog').open)return;
  // Illustrated menus do not need a full city render behind their opaque image.
  // Keep polling the controllers so the same entry actions remain responsive.
  if((phase==='lobby'||phase==='loading')&&!vr.active)return;
  world.animatePortal(clock);
  if (phase === 'lobby') world.lobby(clock,Math.max(1,game.wave));
  if (phase === 'outfit') world.outfit(clock,previewLevel,Number($('outfit-rotation').value)*Math.PI/180);
  if(touchOrbit.active&&(phase!=='playing'||skillMenu?.isOpen||rangeArmoryMenu?.isOpen||combatHud?.isOpen)){touchOrbit.reset();canvasPointer=null;lastDrag=null;}
  if(phase==='playing'&&combatHud?.isOpen){keys.clear();firingPointers.clear();firePressQueued=false;touchJumpPointers.clear();jumpQueued=false;}
  if (phase === 'playing' && !recovering && !skillMenu?.isOpen && !rangeArmoryMenu?.isOpen && !combatHud?.isOpen) {
    const sensitivity = settings.sensitivity*(vr.mode==='xr'?1:aimSensitivity(weaponOptic(game.weapon)?.magnification,aimBlend));
    yaw -= (look.x * 1.8 + vrInput.turn * 1.6) * sensitivity * dt;
    yaw -= vrInput.snap;
    if(vr.mode!=='xr')yaw-=touchOrbit.step(dt)*TOUCH_LOOK_HOLD*sensitivity;
    if(vr.mode==='off')yaw=meleeCameraYaw(game,yaw,dt);
    pitch = clamp(pitch + (-look.y * 1.35 - vrInput.tilt * 1.35) * sensitivity * dt, -.85, .7);
    yaw %= Math.PI * 2;
    const x = move.x + vrInput.x + ((keys.has('KeyD')||keys.has('ArrowRight')) ? 1 : 0) - ((keys.has('KeyA') || keys.has('KeyQ') || keys.has('ArrowLeft')) ? 1 : 0);
    const z = move.y + vrInput.z + ((keys.has('KeyS')||keys.has('ArrowDown')) ? 1 : 0) - ((keys.has('KeyW') || keys.has('KeyZ') || keys.has('ArrowUp')) ? 1 : 0);
    const facing = yaw + (vr.mode==='stereo' && vr.sensor ? vr.phoneYaw : 0);
    let moveYaw = facing;
    if(vr.mode==='xr')moveYaw=vr.movementYaw(facing);
    const jumpPressed=jumpQueued||vrInput.jump;
    const jump = jumpQueued || touchJumpPointers.size>0 || vrInput.jumpHeld || vrInput.jump || keys.has('Space') || keys.has('KeyJ'); jumpQueued = false;
    const crouchToggle=crouchQueued||vrInput.crouchToggle;crouchQueued=false;
    aiming=!!weaponOptic(game.weapon)&&!game.reloadRemaining&&(vr.mode==='xr'?vrInput.aim:desktopZoomHeld(keys)||mouseAim||touchAimLatched||aimPointers.size>0||vrInput.precision);
    aimBlend+=(Number(aiming)-aimBlend)*(1-Math.exp(-dt*14));
    document.body.classList.toggle('aiming',aiming);document.body.classList.toggle('scoped',aiming&&game.weapon.id==='lance'&&view==='fps'&&vr.mode==='off');
    $('aim-button').setAttribute('aria-pressed',String(aiming));
    currentSprinting=!aiming&&(touchSprinting||vrInput.sprint||keys.has('ShiftLeft')||keys.has('ShiftRight')||(move.id!==null&&Math.hypot(move.x,move.y)>=.88));
    game.precisionAiming=aimBlend>.55;
    const coverMove=playerCover.step(game.player,game.obstacles,{dt,x,z,yaw:facing,
      allow:view==='third'&&vr.mode==='off'&&game.grapple?.phase==='idle',jump,aim:aiming||mouseAim||touchAimLatched||aimPointers.size>0||vrInput.precision||keys.has('MouseLeft')});
    if(coverMove?.newYaw!=null)yaw=moveYaw=coverMove.newYaw;
    if(coverMove){currentSprinting=false;coverMove.bodyYaw=playerCover.yaw(yaw);coverMove.bodyOffset=playerCover.pose();}
    game.step(dt, { coverMove,x,z,yaw:coverMove?yaw:facing, moveYaw, xrRunBlend:vr.mode==='xr'?vrInput.runBlend:undefined, xrSprintGrip:vrInput.sprintGrip, gamepadMoving:vrInput.gamepadMoving, gamepadRunBlend:aiming?0:vrInput.gamepadRunBlend, touchMoving:vr.mode!=='xr'&&move.id!==null&&!!(move.x||move.y), sprint: currentSprinting, jump,jumpPressed,crouchToggle });
    currentSprinting=!!game.movement?.sprint;
    jetpackAudio.update(!!game.player.jetpackActive&&settings.sound,jetpackFuel(game.player));
    cameraFeel.update(dt,{speed:Math.hypot(game.playerVelocity.x,game.playerVelocity.z),grounded:game.player.grounded,verticalSpeed:game.player.verticalSpeed,strafe:x,sprint:currentSprinting,aim:aimBlend});
    try{filmLook ||= mountFilmLook({canvas:document.getElementById('world'),graded:()=>!!world?.renderer?.fpsPresentation?.stats?.().enabled});const on=game.state==='playing'&&vr?.mode!=='xr'&&vr?.mode!=='stereo';if(on!==filmOn){filmOn=on;filmLook.setEnabled(on);}filmLook.update(dt,{health:game.player.hp/100});}catch{}
    portalAudio.sync(campaignPortalSites(game,{includeAuthored:true}),game.time);
    crouchCameraBlend=visualStance(world.camera,game.player,game.time,{obstacles:game.obstacles,tracked:vr.mode==='xr',standing:character.masculine?1.71:1.61});
    if(pickupQueued||vrInput.pickup){game.collectWeapon(game.mode==='training'?{chooseDrill:true}:undefined);pickupQueued=false;syncRangeArmory();}
    if(game.rangeExit)void followRangeExit();
    armorActions(vrInput);
    const moving = Math.hypot(x, z) > .1;
    // Cover release is presentation-only; the engine's active cover state is unchanged.
    if(!coverMove&&view==='third'&&vr.mode==='off'){const offset=playerCover.pose();if(offset){game.player.tpsCoverOffset=offset;game.player.tpsCoverYaw=playerCover.yaw(yaw);}}
    world.sync(game, clock, dt);
    world.campaignArt.update(game,clock);armorFeedback().update(game,dt);
    // Track the outgoing saber separately from the new firearm. The player sees
    // AURORA descend to the bottom-left before the new weapon appears.
    if(game.weaponIndex!==lastWeaponSlot){
      if(lastWeaponSlot===5&&game.weaponIndex!==5&&world.holsterGun){
        holsterRemaining=.48;
        const blade=world.holsterGun.userData.blade;
        blade?.deployInstant(game.time);
      }
      lastWeaponSlot=game.weaponIndex;
    }
    if(world.holsterGun){
      holsterRemaining=Math.max(0,holsterRemaining-dt);
      const t=1-holsterRemaining/.48,active=holsterRemaining>0&&(vr.mode==='xr'||view==='fps');
      world.holsterGun.visible=active;
      if(active){
        world.holsterGun.position.set(-.25-.27*t,-.24-.56*t,-.56+.09*t);
        world.holsterGun.rotation.set(.12+.28*t,0,-.22-1.3*t);
        world.holsterGun.userData.setCombatState({time:game.time,bladeHeld:false});
      }
    }
    fireZoomBlend+=(Number(flashTimer>0&&!game.weapon.melee)-fireZoomBlend)*(1-Math.exp(-dt*14));
    const firing = vr.mode==='xr' ? vrInput.fire : !!(firingPointers.size || vrInput.fire || game.weapon.semiAuto&&firePressQueued);
    // Pose the authentic IK skeleton BEFORE raycasting. In 3P the projectile now leaves the
    // current crouched/armed muzzle instead of the preceding frame's hand positions.
    updateWeaponVisuals(dt, firing, moving); updateCamera();
    // XR muzzle must match the controller pose this frame, not the previous.
    if(vr.mode==='xr')vr.update(dt,flashTimer,recoil,weaponFeel.state);
    // Firearms appear once the outgoing hilt has passed the belt line.
    if(vr.mode!=='xr'&&view==='fps')world.fpsGun.visible=holsterRemaining<=.21;
    if(game.weapon.semiAuto&&firePressQueued)game.triggerHeld=false;firePressQueued=false;
    // Release is a real state transition for AURORA: never leave a sword active
    // after the trigger, headset tracking or scene focus is released.
    if(game.state==='playing'&&vr.mode==='xr'&&game.weapon.dual){
      for(const hand of ['right','left']){const target=aim(hand);game.triggerHand(hand,vrInput.fireHands[hand],dt,target.origin,target.direction);}
    }
    else if (game.state==='playing' && (firing || game.charge>0)) { const target=aim(); game.trigger(firing,dt,target.origin,target.direction); }
    else if(game.weapon.melee){game.trigger(false,dt,null,null);}
    else {game.triggerHeld=false;game.semiPending=false;}
    const presentationChanged=game.events.length>0;
    handleEvents();if(game.mode!=='training'||vr.mode!=='off'||presentationChanged)updateCamera();
    if(game.weapon.melee){
      const gun=vr.mode==='xr'?vr.heldGun():view==='fps'?world.fpsGun:world.soldier.gun;
      if(vr.mode==='xr')gun?.userData.setCombatState?.({time:game.time,bladeHeld:!!game.triggerHeld});
      bladeHead ||=new world.T.Vector3();world.camera.getWorldPosition(bladeHead);
      game.updateBlade(gun?.userData.getBladeSegment?.(),dt,vr.mode==='xr'?vrInput.aim:mouseAim||aimPointers.size>0||vrInput.precision,bladeHead);
      handleEvents();
    }
    world.fpsGun.userData.setSight?.(aiming,world.camera);
    hudTimer -= dt; if (hudTimer <= 0) { if (vr.mode !== 'xr') updateHud(); hudTimer = .1; }
  }
  if(phase!=='playing'&&world?.holsterGun){world.holsterGun.visible=false;holsterRemaining=0;lastWeaponSlot=game.weaponIndex;}
  const audioActive=phase==='playing'&&!recovering&&!document.hidden&&!rangeArmoryMenu?.isOpen;
  if(!audioActive)jetpackAudio.stop();
  saberAudio?.update({active:audioActive,equipped:!!game.weapon.melee,extended:!!game.weapon.melee&&!!game.triggerHeld,
    sound:settings.sound,speed:game.bladeSpeed,swing:saberSwingSound});saberSwingSound=false;
  const heading=listenerHeading();
  ambience?.update(dt,{acousticGame:game,active:audioActive,position:game.player,yaw:heading,indoorRange:game.mode==='training',
    moving:phase==='playing',elevation:game.player.elevation,onLift:!!game.player.onLift,liftSource:audioActive?movingLiftSource(game.lifts,game.time,game.player):null,
    grounded:game.player.grounded,crouched:game.player.crouched,probes:activeCampaignEnemies(game),enemyContext:{time:game.time,blocked:(a,b)=>game.blocked(a,b),surfaceAt:actor=>walkingSurface(game,{actor}),head:vr.mode==='xr'?world.renderer.xr.getCamera(world.camera).position:null},surface:()=>walkingSurface(game),
    ...(selectedMode==='breach'?{installations:BREACH_INSTALLATIONS,shelter:breachShelter(game.player),alarm:game.stage==='extraction'}:{})});
  setScreenMusic(['lobby','outfit'].includes(phase)?'menu':phase==='loading'?'loading':phase==='playing'?'gameplay':'paused',selectedMode==='campaign2'?2:1,settings.music!==false,{game,mode:selectedMode});
  if(audioContext)setWeaponCharge(audioContext,game.weapon.id,game.charge,audioActive&&settings.sound&&game.charge>.015);
  if(audioActive&&!game.nanoReloading&&game.reloadRemaining>0&&!reloadInserted&&1-game.reloadRemaining/game.weapon.reload>=.58){reloadInserted=true;if(settings.sound)playWeaponAction(audioContext,game.weapon.id,'reload-in');}
  for(const gun of [world.soldier.gun,world.fpsGun])gun.userData.setFlash(phase === 'playing' && flashTimer > 0,game.time);
  $('crosshair').classList.toggle('shooting', flashTimer > 0); $('damage-flash').classList.toggle('active', phase!=='lobby' && damageUntil > clock);
  $('damage-flash').style.setProperty('--injury',phase==='lobby'?0:Math.max(0,(100-game.player.hp)/100*.65));
  if(vr.mode!=='xr')vr.update(dt,flashTimer,recoil,weaponFeel.state);
  if(clock>equipmentUntil)$('equipment-unlock').hidden=true;
  if (clock > announcementUntil) $('wave-announcement').classList.remove('show');
  if (world.lost && !recovering) {
    void recoverGraphics(new Error('Le périphérique graphique a été perdu.'));return;
  }
  if(!recovering){
    if(companionScene!==world.scene||companionHero!==character.id||skillGame!==game){
      narrativeCompanion?.dispose();narrativeCompanion=createAICompanion(world.T,world.scene,character.id);
      skillMenu?.dispose();skillFX?.dispose();
      if(skillGame!==game||companionHero!==character.id){
        companionSkills=createCompanionSkills({characterId:character.id,mission:game.campaign?.level||1,mode:game.mode==='campaign'?'campaign':'arena'});
      }
      skillGame=game;
      skillMenu=createCompanionMenu({getStatus:()=>companionSkills.snapshot(game),
        onUse:id=>{const used=companionSkills.use(id,{game,...aim('right'),emitter:narrativeCompanion.root.position});if(used)narrativeCompanion.react({type:'companion-assist',name:companionSkills.name,kind:id,audioContext,sound:settings.sound!==false});return used;},
        onChange(open){resetInput();if(open&&vr.mode!=='xr')document.exitPointerLock?.();}});
      skillFX=companionSkills.unlocked?createCompanionSkillFX(world.T,world.scene,companionSkills):null;
      companionScene=world.scene;companionHero=character.id;
    }
    const active=['playing','paused'].includes(phase)&&companionAvailable({mission:game.campaign?.level||1,mode:game.mode});
    const companionCamera=vr.mode==='xr'?world.renderer.xr.getCamera(world.camera):world.camera;
    const companionDt=phase==='playing'&&!rangeArmoryMenu?.isOpen&&!skillMenu.isOpen?dt:0;
    narrativeCompanion.update(companionDt,{game,camera:companionCamera,active,formation:game.mode==='campaign'?'campaign':null,reloadGun:vr.mode==='xr'?vr.heldGun():view==='third'?world.soldier.gun:world.fpsGun,tracked:vr.mode==='xr',audioContext,sound:settings.sound!==false});
    skillMenu.setVisible(phase==='playing');skillMenu.refresh();
    if(active&&!skillMenu.isOpen)companionSkills.update(dt,{game});
    skillFX?.update();
    for(const event of companionSkills.drainEvents()){
      if(settings.sound&&audioContext&&event.type==='companion-phase')playLaserShot(audioContext,'nova',.55);
      if(event.type==='companion-explosion')armorFeedback().handle(event);
    }
    vr.renderScope();if(vr.mode==='stereo')world.renderStereo();else world.render();frames++;
  }
}

vr = new VRController({
  home,
  rangeArmoryInput:input=>rangeArmoryMenu?.input(input),
  toggleSkills:()=>skillMenu?.setOpen(!skillMenu.isOpen),
  skillsInput:controller=>skillMenu?.xrInput({T:world.T,scene:world.scene,camera:world.renderer.xr.getCamera(world.camera),
    left:controller.controllers.find(c=>c.tracked&&c.ray.userData.source?.handedness==='left')?.anchor,
    right:controller.controllers.find(c=>c.tracked&&c.ray.userData.source?.handedness==='right')?.ray,
    trigger:!controller.triggerBlocked&&controller.controllers.some(c=>c.ray.userData.source?.handedness==='right'&&(c.ray.userData.source.gamepad?.buttons[0]?.pressed||(c.ray.userData.source.gamepad?.buttons[0]?.value||0)>.15)),
    enabled:phase==='playing'}),
  world:()=>world, game:()=>game, phase:()=>phase, openPanel, pause, resume,
  quality:()=>settings.quality,
  togglePause:()=>{ if(phase==='playing')pause();else if(phase==='paused')resume(); },
  begin:()=>{ if(phase==='over'&&game.state==='won'&&game.mode!=='campaign')continueSurvival();else if(phase==='lobby'||phase==='over')start();else resume();selectView('fps');resetInput(); },
  webGL:async()=>{ if(!world.renderer.isWebGLRenderer){recovering=true;world.renderer.setAnimationLoop(null);try{world=await world.recover();wireRobotShutdownAudio();game?.replaceObstacles(world.obstacles);window.dispatchEvent(new CustomEvent('rosee-renderer-recovered'));}finally{recovering=false;lastTime=0;world.renderer.setAnimationLoop(frame);}} },
  afterExit:()=>{ resetInput();lastTime=0;updateHud();updateCamera();if(phase==='paused')$('pause-dialog').showModal();else if(phase==='over')openSessionEnd(); }
});
$('pause-vr').onclick=()=>vr.open();
try {
  setLoadingProgress(18,'Initialisation du rendu WebGPU / WebGL…');
  const startInRange=boot?.intent==='play'&&selectedMode==='training';
  const fastArena=selectedMode==='arena'&&/OculusBrowser|\bQuest(?: 3S?)?\b/i.test(navigator.userAgent);
  world = await createScene($('world'), settings.quality,fastArena,character.id,{startInRange,fastArena,...(startInRange&&{chargement:(n,total)=>setLoadingProgress(18+Math.round(24*n/total),'Stand de tir · décor et lumière…')})});setLoadingProgress(45,'Rendu 3D prêt · préparation du secteur…');world.setCharacter(character.id);game = armed(new ArenaGame(world.obstacles,Math.random,null,character.id));wireRobotShutdownAudio();
  $('renderer-label').textContent = `${world.backend.toUpperCase()} · CONÇU POUR LE TACTILE`;
  $('loading-status').textContent='Préparation du laboratoire et des équipements…';
  if(boot?.intent!=='play'){
    world.lobby(0);
    // Quest Arena launches into an opaque menu, not a flat 3D lobby. Do not compile
    // its extra shader variants before making the WebXR permission button available.
    if(!(fastArena&&boot?.intent==='vr'))try{await world.warm();world.render();}catch(error){world=await world.recover({quality:'low'});wireRobotShutdownAudio();game.replaceObstacles(world.obstacles);world.lobby(0);await world.warm();world.render();}
  }
  selectMode(selectedMode);if(boot?.intent!=='play')$('loading-screen').hidden=true;$('play-button').disabled = false;$('outfit-button').disabled=false;
  if(/(?:^|[?&])labdebug=1(?:&|$)/.test(location.search))window.__PINKWAR_LAB=Object.freeze({game:()=>game,world:()=>world});
  window.__PINKWAR = window.__ROSEE = Object.freeze({ snapshot: () => ({ version:GAME_VERSION,companion:narrativeCompanion?.snapshot(),skills:companionSkills?.snapshot(game),skillsMenuOpen:skillMenu?.isOpen||false,phase, view, frames,recovering,recoveryAttempts,graphics:world.graphics, vr:vr.mode, vrHand:vr.settings.hand,vrFrameRate:vr.frameRate,vrFoveation:vr.perf?.foveation||0,vrTurn:vr.settings.turn,vrPrecision:vr.precision,arenaPrepared:world.arenaPrepared,aiming,aimBlend,cameraFov:world.camera.fov,laserEffects:world.laserStats?.(),city:world.cityStats?.(),vrTrackingLost:vr.trackingLost,vrSightVisible:vr.sight?.group.visible||false,vrHelpVisible:vr.hud?.help?.plane.visible||false, sensor:vr.sensor,characterId:character.id,characterName:character.name,universe:world.character.universe,modelCharacter:world.soldier.root.name,environmentAccent:world.palette.rose,modelEquipmentLevel:world.soldier.equipmentLevel,modelVisibleParts:world.soldier.visibleParts,modelBatches:world.soldier.batchCount,modelSource:world.soldier.actor?.data.source,modelNativeMotion:world.soldier.nativeMotion,modelNativeBones:world.soldier.nativeSkeleton?.bones.length,modelShadowUnit:world.soldier.shadowUnit?{profile:world.soldier.shadowUnit.profile,helmet:world.soldier.shadowUnit.armour.helmet.name,cape:world.soldier.shadowUnit.cape.anchor.visible,tabard:false}:null,modelCrouchBlend:world.soldier._low??0,modelGaitWeight:world.soldier._gaitWeight??0,modelHipHeight:world.soldier.hips.position.y,cameraCrouchBlend:crouchCameraBlend,musicEnabled:settings.music!==false,musicPlaying:screenMusicSnapshot().playing,musicSection:screenMusicSnapshot().surface,musicVoices:screenMusicSnapshot().voices||0,audioState:audioContext?.state||'idle',weaponFeedback:{...weaponFeel.state},previewLevel,coverCount:world.obstacles.filter(b=>b.cover).length, backend: world.backend, camera: world.camera.position.toArray(), yaw, pitch,
    selectedMode,guidance:game.guidance?.()||null,weaponModels:{...world.fpsGun.userData.kenneyAssets},training:game.mode==='training'?game.snapshot().training:null,rangeTargets:world.rangeArt?.targetCount??0,rangeHolograms:world.rangeArt?.hologramStats?.()??null,rangeShadows:world.rangeArt?.shadows.stats()??null,shadowCoverage:armorFx?.shadowStats(),campaignArt:world.campaignArt.stats(),inputs: { move: { ...move }, look: { ...look }, firing: firingPointers.size > 0 || keys.has('Space') }, drawCalls: world.renderer.info.render.calls, ...game.snapshot(),equipment:equipmentForCharacter(game.wave,character.id) }) });
  bindCanvas();world.renderer.setAnimationLoop(frame);
  $('launch-status').textContent=`V. ${GAME_VERSION} · prêt à lancer`;
  if(boot?.intent==='play')await start();
  else if(boot?.intent==='vr')await vr.open();
  else if(boot?.intent==='outfit')openOutfit();
} catch (error) {
  phase='error';console.error('Initialisation 3D', error);showSessionInterruption(error,'initialisation',world?.backend);
}

orderPauseButtons(document.querySelector('#pause-dialog .fracture-choices'));
