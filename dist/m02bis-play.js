import {showMissionInterruption,showMissionResult} from './mission-outcome.js';
import {createCampaignVoicePlayer} from './campaign-voice.js?v=1';
import {requireMissionCycleEntry} from './refuge-mission-entry.js';
await requireMissionCycleEntry(2);
import {frameDelta} from './frame-timing.js';
import {createMissionFootfallAudio} from './mission-footfall-audio.js';
import {m02FootfallMaterial,m02AcousticRoom} from './rebuilt-footfall-materials.js';
import {resetShoulderBoom,smoothShoulderBoom} from './shoulder-camera-boom.js';
import {visualStance} from './posture-visual.js';
import {CELL_SOURCE,createCellState,cellInteraction,stepCell,loadCell} from './m02-pweis-cell.js?v=1';
import {updateCampaignOptics} from './campaign-optics.js?v=1';
import {meleeCameraYaw} from './melee-camera.js';
import {TOUCH_LOOK_YAW, TOUCH_LOOK_PITCH, TOUCH_LOOK_HOLD} from './touch-orbit.js?v=rotation-continue-1';
import {findPlayerMantle,stepPlayerMantle,wantsPlayerMantle} from './player-mantle.js?v=nox-3-escalade-1';
import {createSceneCeilingProbe} from './player-ceiling.js?v=1';
import {addMissionRestartActions,navigateMissionRestart,finishMissionRestart} from './mission-restart.js?v=1';
import {m02PauseCheckpoint} from './m02bis-pause-checkpoint.js?v=1';
import {createCampaignPlayerCompanion} from './campaign-player-companion.js?v=hero-escort-1';
import {tpsShotRay,tpsAimFrame} from './third-person-aim.js?v=1';
import {createPlayerCover} from './player-cover.js?v=aim-3';
const playerCover=createPlayerCover();
import {createM02OrdreGuards} from './m02-ordre-guards.js?v=7-nano-v2';
import {xrTravelSpeed} from './xr-stick-motion.js';
import {createPauseGraphics} from './pause-graphics.js?v=1';
import {readMissionQuality} from './mission-quality.js';
import {createProjectedShieldFX} from './projected-shield-fx.js';
import {createM02Grounding,m02GroundShadowSurface} from './m02bis-grounding.js?v=ombres-1-sas-lateral-1';
import {m02RouteEdges} from './m02bis-preload.js?v=blender-1';
import {preloadM01Route} from './m01bis-preload.js';
import {createM02Decor,m02ZoneAt} from './m02-decor.js?v=blender-1-optique-1';
import {createGraphicsRecovery} from './graphics-recovery.js';
import {createLightBudget} from './light-budget.js';
import {createRefugeHeroTextureLoader} from './refuge-hero-textures.js';
import {createM01Defenses} from './m01-defenses.js';
import {createCampaignArrivalPresentation} from './campaign-arrival-presentation.js';
import {activeCampaignEnemies} from './campaign-arrivals.js';
import {M02_DEFENSES} from './m02-defense-layout.js?v=blender-1';
import {compactMissionArt} from './mission-quality.js';
import {bindGuideWorld,publishGuide} from './guide-point.js';
import {createM02RouteGuide,m02GuideGoal} from './m02bis-guide.js?v=route-1-sas-lateral-1';
import {recoverM02ServicePosition} from './m02bis-service-furniture.js?v=usages-1';
import {createShadowControl} from './shadow-options.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {createSoftShadowCoverage} from './soft-shadow-coverage.js';
import {createPinkWarsTouch} from './level2-input.js?v=touch-2-visee-1';
import {createRebuiltCombatFeedback} from './rebuilt-combat-feedback-nano.js?v=nano-v2-1';
import {createHitFeedback} from './hit-feedback.js';
import {createStationRange} from './m01bis-range.js?v=recup-eclipse-1';
import {mountRebuiltViewmodel} from './rebuilt-fps-viewmodel.js';
import {arcBusy} from './arc-logic.js';
import {grappleAttached} from './grapple-logic.js';
import {touchAnalogSprint,playerTravelSpeed,travelScale,autoCoverCrouch} from './locomotion.js';
import {gamepadRunning} from './gamepad-travel.js';
import {CROUCH_DROP,mobilityCeiling,createM02bisMobility,resetM02bisMobility,rehearsalSuit,recordM02bisTravel,m02bisImpulse,m02bisMoveClear,updateM02bisMobility,xrCrouch} from './m02bis-mobility.js?v=paroi-2-sas-lateral-1-plafond-1-vault-horloge-1';
import {createHeroCapabilityAudio,heroFlightFlags} from './hero-capabilities.js';
import {createLocalHeroMotion} from './campaign-hero-motion.js';
import {markHeroShown} from './armor-combat.js';
import {m02bisKit} from './m02bis-kit-data.js';
import {captureM02bisKit,restoreM02bisKit,isolateM02bisSelection} from './m02bis-kit.js';
import {ArenaGame,traceEnemyHit,segmentBox} from './game-logic.js';
import {updateNanoForge} from './nano-forge.js';
import {createNanoForgeFX} from './nano-forge-fx.js?v=recherche-1';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {m02bisRadioPower} from './m02bis-radio-detail.js';
import {marketWheelAngle} from './m02bis-market-detail.js';
import {bindViewButton} from './view-options.js';
import {resolveM01View,keepM01View,m01Shoulder} from './m01bis-view.js';
import {mountMissionPause} from './mission-pause.js';
import {missionVRRequested} from './mission-view-continuity.js';
import {createM02bisPad} from './m02bis-gamepad.js?v=neutral-v58';
import {DOCK_CONTROL} from './m02bis-dock.js?v=usages-1';
import {showBisFinale,showBisXRFinale} from './m02bis-finale.js?v=gold-route-2-cycle-1';
import {M02_CAMPAIGN_KEY,M02_PREVIEW_KEY,readM02CampaignCheckpoint,validateM02CampaignSave} from './m02-campaign-checkpoint.js?v=usages-1-sas-lateral-1';
import {showMissionFailure} from './mission-failure.js';
import {TOWER_BADGE,TOWER_TRIGGER,VAULT_READER,VAULT_MODULE} from './m02bis-tower.js?v=usages-1';
import {TRANSIT_CONSOLE,transitRestore,transitSurface} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
import {createMissionCountdown,missionCountdown} from './mission-countdown.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {vesperGraphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {linesFor,LOGS} from './m02-extension-story.js';
import {START,STAGES,BATTERY,RADIO,CRANK,CUISINE,VEILLE,STREET_CLINIC,STREET_TERMINAL,MARKET_PROPS,near,canOccupy,canRead,step,move} from './m02bis-world.js?v=usages-1-sas-lateral-1-veille-1-vault';
import {createInvestigation} from './investigation-engine.js';
import {ENQUETES} from './investigation-data.js';
import {openVeille} from './investigation-ui.js';
import {buildVeilleProps} from './veille-props.js';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const pauseRestart=query.get('pause-restart');let leavingForRestart=false;
const official=location.pathname.endsWith('/niveau2.html');
const storage=(()=>{try{return localStorage;}catch{return null;}})();
const hero=query.get('character')==='lylu'?'lylu':'ghju';
const officialState=official?await import('./m02-campaign-state.js?v=gold-route-2'):null;
const equipped=official?(await import('./nano-forge.js')).readNanoProfile(hero,storage).equippedSuit:1;
const p={...START,y:0}, keys=new Set(), stick={x:0,z:0};
const padInput=createM02bisPad(),motion=createM02bisMobility();
let mobilitySuit=official?equipped:rehearsalSuit(query);
const feet=()=>p.y+motion.elevation, eyeDrop=stance=>CROUCH_DROP*stance;
let jumpPressed=false,crouchToggle=false,touchJump=false,vrLow=false,grappleSystem=null,grappleFX=null,arcFX=null,arcControl=null,bindArc=null;
function clearMobilityInput(){jumpPressed=crouchToggle=touchJump=false;}
let screenView=resolveM01View(location.search),changeView=()=>{},xr=null,pausedXR=false;
let rig=null,rigTask=null,standby,traceSight,gloves,shoulderClear=()=>()=>true;
let combatHud=null,touchControls=null,fireEdge=false,routeHint=null,routeHintStage=-1;
const pauseDialog=$('m02-pause-panel');
const hudGame=()=>encounter?.game??standby;

const saveKey=(official?M02_CAMPAIGN_KEY:M02_PREVIEW_KEY)+hero;
const energyCell=createCellState();let cellVisual=null;
let stage=0,gate=0,seenIntro=false,ready=false,checkpointKit=null,preparation=null,verifiedMobility=null,failureUI=null;
let radioGate=0,radioReady=false,radioFailed=false;
let marketReady=false,marketFailed=false,marketGate=0,marketExit=0,encounter=null,combatFailed=false,firing=false;
let streetReady=false,streetFailed=false,patrolCleared=false;
let transitReady=false,transitFailed=false,transitGate=0;
let dockReady=false,dockFailed=false,convoyGate=0,convoyTarget=false,choice=null,finalShown=false;
let vaultReady=false,vaultFailed=false,vaultGate=0,vaultTarget=false;
let towerReady=false,towerFailed=false,towerGate=0,towerGateTarget=false;
const shotDirection=new T.Vector3(),shotOrigin=new T.Vector3();
const countdown=createMissionCountdown(document);
const targetAim=()=>{
 if(xr?.active)return xr.aim();
 camera.updateMatrixWorld();camera.getWorldDirection(shotDirection);
 if(screenView==='third'&&rig){
  const g=encounter?.game;
  return tpsShotRay(T,{camera,model:rig.model,hand:g?.nextDualHand,obstacles:g?.obstacles,enemies:g?.enemies,
   fallback:shotOrigin.set(p.x,feet()+(motion.crouched?.90:1.28),p.z),origin:shotOrigin,direction:shotDirection});
 }else shotOrigin.copy(camera.position).addScaledVector(shotDirection,.045);
 return {origin:shotOrigin,direction:shotDirection};
};
try{
 if(query.get('resume')!=='0'){
  let s=null;
  if(official&&pauseRestart==='checkpoint'){
   const raw=JSON.parse(storage?.getItem(saveKey)||'null'),safe=raw?.hero===hero&&m02PauseCheckpoint(raw.stage);
   if(safe)s=validateM02CampaignSave({...raw,...safe},hero);
  }
  s??=official?readM02CampaignCheckpoint(hero,storage):JSON.parse(storage?.getItem(saveKey));
  if(s&&Number.isInteger(s.stage)&&s.stage>=0&&s.stage<STAGES.length&&Number.isFinite(s.yaw)){
   const authored=pauseRestart==='checkpoint'?m02PauseCheckpoint(s.stage):null;
   const place=authored??recoverM02ServicePosition(s.x,s.z,(x,z)=>canOccupy(x,z,true,.27,s.stage>=3,s.stage>=6,s.stage>=9,s.stage>=10,s.stage>=12,s.stage>=14,s.stage>=14,s.stage>=15,s.stage>=18,s.stage>=19));
   if(place||validHighSave(s)){
    Object.assign(p,{x:place?.x??s.x,z:place?.z??s.z,yaw:authored?.yaw??s.yaw,y:authored?.y??(s.stage>=10?transitRestore(s.x,s.z,s.y):0)});
    stage=authored?.stage??s.stage;gate=stage?1:0;seenIntro=Boolean(s.seenIntro);patrolCleared=Boolean(s.patrolCleared);checkpointKit=m02bisKit(s.kit,hero);choice=['escort','proof'].includes(s.choice)?s.choice:null;if(stage===22&&!choice)stage=21;
   }
  }
 }
}catch{}
function validHighSave(s){return s.stage>=10&&transitRestore(s.x,s.z,s.y)>0;}
function checkpointSnapshot(){
 const combatHold=stage===20||stage===19&&encounter?.hold;
 return {version:1,hero,x:combatHold?10:p.x,z:combatHold?-88.8:p.z,yaw:p.yaw,y:combatHold?0:p.y,stage:stage===20?19:stage,seenIntro,patrolCleared,choice,kit:checkpointKit,savedAt:Date.now()};
}
const save=()=>{
 if(!ready||leavingForRestart||combatFailed||!official&&mobilitySuit>1)return false;
 if(official&&encounter?.hold&&!preparation)return false; // Don’t replace the safe checkpoint during a defence.
 if(encounter?.game.player.hp>0)checkpointKit=encounter.captureKit();
 else if(!encounter&&official&&standby)checkpointKit=captureM02bisKit(standby,hero);
 const snapshot=checkpointSnapshot();
 if(official){
  const valid=validateM02CampaignSave(snapshot,hero);
  if(!valid)return false;
  const ok=officialState.writeM02Changes(storage,{[saveKey]:JSON.stringify(valid),...preparation?.writes});
  if(ok&&preparation){preparation.useStorage();preparation=null;}
  return ok;
 }
 try{if(!storage)return false;storage.setItem(saveKey,JSON.stringify(snapshot));return true;}catch{return false;}
};
window.addEventListener('pagehide',()=>{if(ready)save();});
if(!official)$('precedent').href='./niveau1bis.html?character='+hero;
else $('precedent').href='./index.html?character='+hero;
const action=$('action'),dialog=$('journal');
// Zones calmes (chapitre 2) : indices, serrure à code et clé mémoire du poste de veille, partagés entre les deux héros.
const enquete=createInvestigation({storage}),ENQUETE_ID='ch2-enclave',LOCK_ID='reserve-ines';
let veilleProps=null;
const clueNote=fresh=>fresh.length?['Indice noté : '+fresh.map(c=>c.label).join(' · ')+'. Il est sur le tableau du poste de veille.']:[];
const veilleLines=()=>enquete.board(ENQUETE_ID).map(c=>(c.found?'+ ':'? ')+(c.found?c.label:'à trouver'));
function claimVeilleReward(){
 const r=enquete.pendingReward(LOCK_ID);if(!r||!encounter?.game?.grantCharges)return;
 encounter.game.grantCharges(r.charges||1);enquete.claim(LOCK_ID);
}

const text=(tag,content)=>{const a=document.createElement(tag);a.textContent=content;return a;};
const dialogueVoice=createCampaignVoicePlayer({getContext:()=>audioContext,enabled:()=>combatSound&&!document.hidden});
let pendingVoice=[];
const lines=id=>linesFor(id,hero).map(l=>{pendingVoice.push(l);return l.speaker.name+' : '+l.text;});
dialog.addEventListener('close',()=>dialogueVoice.stop());window.addEventListener('pagehide',()=>dialogueVoice.dispose());
function show(title,stamp,entries){
 const spoken=pendingVoice.filter(l=>entries.includes(l.speaker.name+' : '+l.text));pendingVoice=[];dialogueVoice.playSequence(spoken);
 if(xr?.active){xr.showJournal({title,stamp,lines:entries.filter(Boolean)});return;}
 dialog.replaceChildren(text('h2',title));
 const s=text('p',stamp);s.className='stamp';dialog.append(s);
 for(const entry of entries.filter(Boolean))dialog.append(text('p',entry));
 const b=text('button','Fermer');b.onclick=()=>dialog.close();dialog.append(b);dialog.showModal();
}
const bridgeAction=()=>transitReady&&stage===12&&p.y>11.6&&Math.hypot(p.x,p.z+18)<1.50;
const vaultReader=()=>vaultReady&&stage===17&&Math.hypot(p.x-VAULT_READER.x,p.z-VAULT_READER.z)<1.50;
const vaultModule=()=>vaultReady&&stage===18&&encounter?.game.enemies.length===0&&Math.hypot(p.x-VAULT_MODULE.x,p.z-VAULT_MODULE.z)<1.48;
const dockAction=()=>dockReady&&stage===19&&!encounter?.hold&&encounter?.game.enemies.length===0&&Math.hypot(p.x-DOCK_CONTROL.x,p.z-DOCK_CONTROL.z)<1.70;
const dockFight=()=>dockReady&&(stage===19&&(encounter?.hold||encounter?.game.enemies.length)||stage===20)&&p.z< -82&&p.x>11.8;
const badgeAction=()=>towerReady&&stage===16&&Math.hypot(p.x-TOWER_BADGE.x,p.z-TOWER_BADGE.z)<1.50;
const towerAction=()=>transitReady&&stage===13&&p.y<.10&&near(p,TRANSIT_CONSOLE);
const veilleReady=()=>!!veilleProps&&radioReady&&!combatFailed&&stage<21;
// Le poste ne prend jamais la main sur la radio : la transmission d'Inès fait avancer l'histoire.
const nearPoste=()=>veilleReady()&&stage>=3&&near(p,VEILLE)&&!near(p,RADIO);
let ordreGuards=null,guardTime=0,guardToastUntil=0,guardToastElement;

function guardNotice(message){
 if(!guardToastElement)return;
 guardToastElement.textContent=message;
 guardToastElement.hidden=false;guardToastUntil=guardTime+2.7;
}
function nextCellAction(){return cellInteraction(energyCell,stage,near(p,CELL_SOURCE),near(p,BATTERY),!!cellVisual);}
function interact(){
 if(!ready||dialog.open||xr?.reading||(!motion.grounded||grappleAttached(grappleSystem?.game.grapple))&&!combatFailed)return;
 if(combatFailed&&encounter){
  combatFailed=false;resetM02bisMobility(motion);grappleSystem?.reset();clearMobilityInput();
  if(stage>=19){stage=19;Object.assign(p,{x:10,z:-88.8,y:0,yaw:-Math.PI*.5});encounter.towerStart(stage,p);}
  else if(stage===18){Object.assign(p,{x:-12.25,z:-88.05,y:0,yaw:Math.PI*.5});encounter.towerStart(stage,p);}
  else if(stage>=15){Object.assign(p,{x:0,z:-78.6,y:0,yaw:0});encounter.towerStart(stage,p);}
  else if(stage>=10){p.x=0;p.z=stage===10?74:50;p.yaw=0;encounter.streetStart(stage,p,patrolCleared);}
  else{p.x=10;p.z=92;p.yaw=Math.PI/2;encounter.reset(stage);}
  ordreGuards?.reset(stage);
  encounter.restoreKit(checkpointKit,{recover:true});
  save();update();return;
 }
 if(encounter&&streetReady&&((stage===10&&near(p,STREET_CLINIC))||(stage===11&&patrolCleared&&near(p,STREET_TERMINAL)))){
  const from=stage;
  if(encounter.useStreet(p)){
   if(from===10)show('Poste de soins clandestin','BAS-NIVEAUX · POINT DES ÉPARS',['Les civils d’Inès ont été localisés.','Patrouille du Directoire détectée dans la ruelle. Le terminal HELIX est plus loin dans la galerie.']);
   else show('Terminal HELIX','ARCHIVES SAISIES',['Le terminal indique un accès au pont, à douze mètres au-dessus de la rue.']);
   update();return;
  }
 }
 if(dockAction()&&encounter?.useDock(p)){update();return;}
 if((badgeAction()||vaultReader()||vaultModule())&&encounter){
  const result=encounter.useTower(p);
  if(result){if(result.entry){const l=result.entry;show(l.title,l.stamp,[...l.lines,l.footer]);}update();return;}
 }
 if((bridgeAction()||towerAction())&&encounter?.useStreet(p)){update();return;}
 if(stage===8&&marketReady&&!encounter?.hold&&near(p,CRANK)&&encounter?.crank(p)){update();return;}
 if(veilleReady()&&stage>=2&&near(p,CUISINE)){
  const l=LOGS.cuisine();const noted=clueNote(enquete.read('cuisine'));
  show(l.title,l.stamp,[...l.lines,l.footer,...noted]);update();return;
 }
 if(nearPoste()){
  if(stage<5){show('Poste de veille','LOCAL RADIO · HORS TENSION',['L’écran est noir. Le poste n’a pas de courant.','Raccorde d’abord la fiche au banc de batteries, à côté.']);update();return;}
  if(xr?.active){
   const e=ENQUETES[ENQUETE_ID];
   show('Poste de veille',e.title,[e.intro,...e.notes,...veilleLines(),'Le clavier du poste demande l’écran à plat : retire le casque pour entrer le code.']);update();return;
  }
  openVeille({dialog,engine:enquete,enqueteId:ENQUETE_ID,onReward:()=>claimVeilleReward(),onClose:()=>update()});update();return;
 }
 if(!seenIntro){
  seenIntro=true;show('Arrivée aux Bas-Niveaux',official?'CHAPITRE 02 · LES PROFONDEURS':'CHAPITRE 02 BIS · LES PROFONDEURS',lines('intro'));save();update();return;
 }
 if(stage>=2&&canRead(p)){
  const l=LOGS['registre-soins']();
  if(stage===2){stage=3;save();}
  const noted=clueNote(enquete.read('registre-soins'));
  show(l.title,l.stamp,[...lines('dispensaire'),...l.lines,l.footer,...lines('registre'),...noted]);update();return;
 }
 if(radioReady&&stage===4){
  const cellAction=nextCellAction();
  if(cellAction==='take'){energyCell.carrying=true;guardNotice('CELLULE RÉCUPÉRÉE · REJOINS LE BANC DE BATTERIES');update();return;}
  if(cellAction==='install'){energyCell.installing=1.15;guardNotice('INSERTION DE LA CELLULE · ATTENDS LE VERROUILLAGE');update();return;}
  if(cellAction==='connect'){stage=5;save();update();return;}
 }
 if(radioReady&&stage>=5&&near(p,RADIO)){
  if(stage===5){stage=6;save();}
  const l=LOGS.radio();
  const noted=clueNote(enquete.read('radio'));
  show(l.title,l.stamp,[...lines('radio'),...l.lines,l.footer,...noted]);update();
 }
}
action.onclick=interact;
function hudAction(kind){
 if(!ready||dialog.open||pauseDialog?.open||xr?.active||combatFailed||stage>=21)return;
 const game=hudGame();
 if(kind==='interact'){if(!action.hidden)interact();return;}
 if(kind==='crouch'){crouchToggle=true;return;}
 if(!game)return;
 if(kind==='reload'){game.reload();return;}
 if(kind==='next'){if(game.cycleWeapon())save();return;}
 const aim=targetAim();
 Object.assign(game.player,{x:p.x,z:p.z,elevation:feet(),yaw:p.yaw,crouched:motion.crouched});
 if(kind==='melee')game.melee(aim.direction);
 else if(kind==='charge')game.throwCharge(aim.origin,aim.direction);
}
function refreshCombatHud(){
 const game=hudGame();
 if(!combatHud||!game)return;
 const shown=ready&&!dialog.open&&!pauseDialog?.open&&!xr?.active&&!combatFailed&&!finalShown;
 if(combatHud.root.hidden===shown)combatHud.setVisible(shown);
 if(!shown)return;
 if(game.player.crouched!==motion.crouched)game.player.crouched=motion.crouched;
 const combat=!!encounter?.activeAt(p);
 combatHud.update(game,{journalPosition:p,capabilities:{level:official?game.suitStats?.level:mobilitySuit,
   grapple:!!grappleSystem&&game.state==='playing'&&stage<21,arc:!!arcControl&&!!game.arcEnabled&&combat,lock:official&&combat}});

 const guidance=routeHintStage===stage?routeHint:null;
 combatHud.setObjective({label:'MISSION 02',detail:$('objective').textContent,guided:!!guidance,guidance});
 combatHud.setContext(action.hidden?'':action.textContent);
}
function tickExplorationReload(dt){
 const game=hudGame();
 if(!game||encounter?.activeAt(p)||game.reloadRemaining<=0)return;
 game.reloadRemaining=Math.max(0,game.reloadRemaining-dt);
 if(game.reloadRemaining===0){game.refillWeapon();save();}
}
function update(){
 $('objective').textContent=stage===4&&cellVisual?(energyCell.installing?'Verrouillage de la cellule énergétique…':energyCell.carrying?'Insère la cellule dans le banc de batteries.':'Récupère la cellule énergétique sur l’établi radio.') : STAGES[stage];
 const crank=stage===8&&marketReady&&!encounter?.hold&&near(p,CRANK);
 const inFight=stage>=7&&p.x<11.38&&p.z>=80.42&&(stage<9||stage===9&&encounter?.game.enemies.length)||stage===11&&p.z<79.27&&!patrolCleared||(stage===15||stage===18&&encounter?.game.enemies.length)&&p.z< -75.0||dockFight();
 $('combat').hidden=!inFight||!encounter;
 $('combat').textContent=encounter?`INTÉGRITÉ ${Math.ceil(encounter.game.player.hp)} · ${encounter.game.ammo[encounter.game.weaponIndex]}`:'';
 $('fire').hidden=!!touchControls?.root||(!official&&(!inFight||!encounter))||combatFailed||stage>=21;
 const clinic=streetReady&&stage===10&&near(p,STREET_CLINIC),terminal=streetReady&&stage===11&&patrolCleared&&near(p,STREET_TERMINAL);
 const battery=radioReady&&nextCellAction(),radio=radioReady&&stage>=5&&near(p,RADIO);
 const carnet=veilleReady()&&stage>=2&&near(p,CUISINE),poste=nearPoste();
 action.hidden=seenIntro&&!carnet&&!poste&&!(stage>=2&&canRead(p))&&!battery&&!radio&&!crank&&!combatFailed&&!clinic&&!terminal&&!bridgeAction()&&!towerAction()&&!badgeAction()&&!vaultReader()&&!vaultModule()&&!dockAction();
 action.textContent=seenIntro&&carnet?'Lire le carnet de la cuisine':seenIntro&&poste?(stage<5?'Examiner le poste de veille':'Utiliser le poste de veille'):dockAction()?'Bloquer le convoi':vaultReader()?'Présenter le badge au lecteur':vaultModule()?'Prendre le module de décryptage':badgeAction()?'Prendre le badge du Directoire':bridgeAction()?'Consulter la passerelle':towerAction()?'Ouvrir le sas de la tour':combatFailed?'Reprendre au point de contrôle':crank?'Tourner la manivelle':clinic?'Identifier le poste de soins':terminal?'Consulter le terminal HELIX':!seenIntro?'Écouter le briefing':battery?(battery==='take'?'Prendre la cellule énergétique':battery==='install'?'Insérer la cellule dans le banc':'Raccorder les batteries'):radio?(stage===5?'Allumer la radio':'Réécouter la transmission'):'Lire le registre';
 refreshCombatHud();
}
function next(){
 const i=step(stage,p);
 if(i!==stage){stage=i;save();}
 update();
}
let audioContext=null,combatAudio=null,audioLoad=null;
const footfalls=createMissionFootfallAudio({surfaces:['concrete','metal','wood','carpet','stone','tarmac']});
const footfallSurface=p=>m02FootfallMaterial(m02ZoneAt(p.x,p.z),p),footfallRoom=p=>m02AcousticRoom(m02ZoneAt(p.x,p.z),p);
const mobilityAudio=createHeroCapabilityAudio(()=>audioContext);
let combatSound=true;try{combatSound=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
function unlockCombatAudio(){
 if(!combatSound)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  audioContext??=new Context();footfalls.unlock(audioContext);if(audioContext.state==='suspended')void audioContext.resume().catch(()=>{});
  if(combatAudio){combatAudio.wakeChapterAudio(audioContext);return;}
  audioLoad??=import('./m01bis-combat-audio.js?v=campagne-1').then(m=>{combatAudio=m;m.wakeChapterAudio(audioContext);})
   .catch(()=>{audioLoad=null;});
 }catch{}
}
window.addEventListener('pointerdown',unlockCombatAudio,{passive:true,capture:true});
window.addEventListener('touchend',unlockCombatAudio,{passive:true,capture:true});
window.addEventListener('keydown',unlockCombatAudio,{passive:true});
function toggleM02Pause(){
 if(!pauseDialog||!ready||dialog.open||xr?.active||stage>=21)return;
 keys.clear();firing=fireEdge=false;touchControls?.reset();combatHud?.reset();
 if(pauseDialog.open)pauseDialog.close();
 else{document.exitPointerLock?.();pauseGraphics.refresh();pauseDialog.showModal();}
 refreshCombatHud();
}
$('m02-pause')?.addEventListener('click',toggleM02Pause);
$('m02-resume')?.addEventListener('click',toggleM02Pause);
const missionPause=mountMissionPause(pauseDialog,{resumeId:'m02-resume',padNavigation:false});
const pauseGraphics=createPauseGraphics();missionPause?.add(pauseGraphics,createShadowControl());
function restartM02(kind){leavingForRestart=true;navigateMissionRestart(kind);}
addMissionRestartActions(pauseDialog?.querySelector('.mission-pause-main'),{onRestart:()=>restartM02('level'),onCheckpoint:()=>restartM02('checkpoint')});
pauseDialog?.addEventListener('cancel',e=>{e.preventDefault();toggleM02Pause();});
window.addEventListener('keydown',e=>{
 if(e.code==='Escape'&&!combatHud?.isOpen){if(!pauseDialog?.open)toggleM02Pause();return;}
 if(pauseDialog?.open)return;
 if(!dialog.open&&ready&&!combatFailed&&!xr?.active&&/^(KeyJ|Space|KeyC)$/.test(e.code)){
  if(!e.repeat){if(e.code==='KeyC')crouchToggle=true;else jumpPressed=true;}
  keys.add(e.code);e.preventDefault();return;
 }
 if(e.code==='KeyR'&&hudGame()&&!dialog.open&&!combatFailed){hudGame().reload();return;}
 if(e.code==='KeyE'&&!e.repeat){interact();return;}
 if(/^(Key[WAZSDQ]|Arrow(?:Up|Down|Left|Right)|KeyF|Shift(?:Left|Right))$/.test(e.code)){keys.add(e.code);e.preventDefault();}
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{mobilityAudio.stop();keys.clear();firing=false;padInput.reset();clearMobilityInput();});
window.addEventListener('pagehide',()=>padInput.reset());
document.addEventListener('visibilitychange',()=>{if(document.hidden)padInput.reset();});
const jumpBtn=$('jump'),crouchBtn=$('crouch');
jumpBtn.onpointerdown=e=>{e.preventDefault();jumpBtn.setPointerCapture(e.pointerId);touchJump=jumpPressed=true;};
jumpBtn.onlostpointercapture=()=>{touchJump=false;};
jumpBtn.onclick=e=>{if(e.detail===0&&e.pointerType!=='touch')jumpPressed=true;};
crouchBtn.onpointerdown=e=>{if(e.pointerType==='touch'){e.preventDefault();crouchToggle=true;}};
crouchBtn.onclick=e=>{if(e.pointerType!=='touch')crouchToggle=true;};
const fireBtn=$('fire');
fireBtn.onpointerdown=e=>{e.preventDefault();fireBtn.setPointerCapture(e.pointerId);firing=fireEdge=true;};
fireBtn.onlostpointercapture=()=>{firing=false;};
window.addEventListener('pointerup',e=>{if(e.target===fireBtn||e.pointerType==='mouse')firing=false;});
function touch(e){
 const r=$('stick').getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/34,z=(e.clientY-r.top-r.height/2)/34;
 const n=Math.max(1,Math.hypot(x,z));stick.x=x/n;stick.z=z/n;
 $('stick').firstElementChild.style.transform='translate('+stick.x*25+'px,'+stick.z*25+'px)';
}
$('stick').onpointerdown=e=>{$('stick').setPointerCapture(e.pointerId);touch(e);};
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))touch(e);};
$('stick').onlostpointercapture=()=>{stick.x=stick.z=0;$('stick').firstElementChild.style.transform='';};
const scene=new T.Scene(),chapterCeiling=createSceneCeilingProbe(T,scene);
const companion=createCampaignPlayerCompanion(T,scene,hero);scene.background=new T.Color(0x23192b);scene.fog=new T.FogExp2(0x2a1d30,.0062);
// La lumière du décor est calculée dans Blender ; ces deux lampes n'éclairent que les personnages, les armes et les objets mobiles.
scene.add(new T.HemisphereLight(0xe8e2ee,0x4a4048,.55));
const fill=new T.DirectionalLight(0xdfe9e2,1),lampDirection=new T.Vector3(9,57,20);fill.position.copy(lampDirection);scene.add(fill);
let decor=null,defenses=null,heroTextures;
const recovery=createGraphicsRecovery({page:'m02'});
const camera=new T.PerspectiveCamera(63,1,.065,420);
let fpsView=null,fpsAim=false;
const lampTint=new T.Color(),lampWay=new T.Vector3();let lampAt=0,lampZone=null;
// Le décor suit le joueur de zone en zone ; la lampe des personnages passe d'un éclairage à l'autre en douceur.
function lighting(x,z){
 if(!decor)return;
 const zone=decor.suivre(x,z),now=performance.now(),step=lampZone?Math.min(1,(now-lampAt)/420):1;lampAt=now;lampZone=zone.id;
 const [sx,sy,sz,tint,power]=zone.sol,k=60/Math.hypot(sx,sy,sz);
 lampDirection.lerp(lampWay.set(sx*k,sy*k,sz*k),step);fill.color.lerp(lampTint.setHex(tint),step);fill.intensity+=(power-fill.intensity)*step;
 decor.pluie(camera.position,now/1000);
 if(veilleProps)veilleProps.group.visible=decor.visible('radio')||decor.visible('soins');
}
let analogRigRun=false;const heroTravel=createLocalHeroMotion();let heroPrior=null;
function cameraFor({now=camera.userData.pwStance?.time??0,dt=0,moving=false,sprint=false,fire=false}={}){
 lighting(p.x,p.z);
 const model=rig?.model;
 if(xr?.active){heroTravel.reset();resetShoulderBoom(camera);fpsView?.update(hudGame(),{visible:false});if(model)model.root.visible=false;xr.syncPose();return;}
 const stance=visualStance(camera,{...p,elevation:feet(),crouched:motion.crouched},now,{standing:1.68,drop:CROUCH_DROP,ceiling:mobilityCeiling(p.x,p.z,p.y,stage)});
 camera.rotation.set(p.pitch,p.yaw,0,'YXZ');
 if(screenView==='third'&&model){
  const pose=m01Shoulder(p,feet()-eyeDrop(stance),shoulderClear(),end=>playerCover.cameraEnd(end),(safe,a)=>smoothShoulderBoom(camera,safe,now,a));
  camera.position.set(pose.x,pose.y,pose.z);
  const reveal=pose.showHero&&(!model.root.visible||!model.root.userData.pwPosePresented);model.root.userData.pwPosePresented=pose.showHero;model.root.visible=pose.showHero;model.root.position.set(p.x,feet(),p.z);playerCover.place(model.root);model.root.rotation.y=playerCover.yaw(p.yaw);
  const game=hudGame();
  if(game&&model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
  const level=official?game?.suitStats?.level??mobilitySuit:mobilitySuit>1?mobilitySuit:game?.hideoutArmorLevel;
  if(level&&model.equipmentLevel!==level)model.setLevel(level);
  const travel=heroTravel.sample({x:p.x,z:p.z,elevation:feet(),crouched:motion.crouched},{dt,sprint,active:pose.showHero,snap:reveal,previous:dt?heroPrior:undefined,suppressed:!!motion.mantle});
  if(pose.showHero&&(dt||reveal))model.animate(now,travel.moving,p.pitch,0,Number(fire&&!arcBusy(game?.arc)),dt||.016,{...travel,presentationSnap:reveal||travel.presentationSnap,firing:!!fire,airborne:!motion.grounded,verticalSpeed:motion.verticalSpeed,crouched:motion.crouched,...heroFlightFlags({...motion,arcActive:game?.player.arcActive,meleeBlow:(markHeroShown(game?.player),game?.player.meleeBlow)}),...tpsAimFrame(T,{camera,enabled:true,aiming:fpsAim||fire,game})});
 }else{heroTravel.reset();resetShoulderBoom(camera);camera.position.set(p.x,1.68+feet()-eyeDrop(stance),p.z);if(model)model.root.visible=false;}
 fpsView?.update(hudGame(),{dt,aim:fpsAim,moving,firing:fire,visible:screenView==='fps'&&stage<21&&!combatFailed,movement:{x:p.x,z:p.z,yaw:p.yaw,pitch:p.pitch,grounded:motion.grounded&&!motion.jetpackActive,verticalSpeed:motion.verticalSpeed,crouched:motion.crouched,sprint,camera:!motion.mantle}});
}
function loadRig(){
 if(rigTask)return rigTask;
 rigTask=Promise.all([import('./level2-player.js'),import('./hands.js'),import('./game-logic.js'),import('./sight-line.js')])
 .then(async ([avatars,hands,engine,sight])=>{
  rig=await avatars.installPinkWarsSoldier(T,scene,hero,{},{loadHeroTexture:heroTextures});
  traceSight=sight.sightPoint;
  gloves=()=>hands.createGlove(rig.kit.gloves,{sleeve:false});
  return rig;
 }).catch(error=>{rigTask=null;console.error('Personnage 02 bis indisponible',error);throw error;});
 return rigTask;
}
async function boot(){
 standby=new ArenaGame([],Math.random,null,hero);
 standby.grappleEnabled=false;standby.arcEnabled=false;
 Object.assign(standby.player,{x:p.x,z:p.z,elevation:p.y});
 if(official){
  standby.mode='campaign';standby.missionLevel=2;isolateM02bisSelection(standby);
  // Read the same prepared loadout as the combat runtime without consuming
  // or saving AEGIS preparation outside the normal encounter entry path.
  officialState.prepareM02CampaignCombat(standby,hero,storage,{kit:checkpointKit});
  mobilitySuit=standby.suitStats?.level??mobilitySuit;
  standby.enableProjectedShields();
 }else restoreM02bisKit(standby,checkpointKit);
 const environment={userAgent:navigator.userAgent,platform:navigator.platform,maxTouchPoints:navigator.maxTouchPoints,gpu:navigator.gpu,rendererHint:query.get('renderer')};
 const xrModule=navigator.xr?await import('./mission-xr.js'):null;
 const immersive=!!xrModule&&await xrModule.immersiveRendererPreferred();
 let failed=false;
 const profile={...vesperGraphicsProfile(environment,readMissionQuality(query,undefined,/Win/i.test(navigator.platform)&&navigator.maxTouchPoints>1?'auto':'low'),{renderer:query.get('renderer'),immersive}),preferWebGL:true};
 const {renderer,canvas}=await createCompatibleRenderer({canvas:$('view'),WebGPU:T.WebGPURenderer,WebGL:WebGLRenderer,profile});
 const targetLock=official?createSuit6TargetLock(T,{traceEnemyHit}):null;
 const lockForward=new T.Vector3();
 function suitAim(){
  const ray=targetAim(),g=encounter?.game;
  const direction=targetLock&&g?targetLock.resolveShot(g,ray.origin,ray.direction):ray.direction;
  return {origin:ray.origin,direction};
 }
 window.addEventListener('blur',()=>targetLock?.clear());
 window.addEventListener('pagehide',()=>targetLock?.clear());
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
 const surfaceLow=profile.artQuality==='low';
 const compact=compactMissionArt(profile,readMissionQuality(query))||(surfaceLow||profile.phone)&&!profile.mac;
 recovery.surveiller(canvas,{manual:true,sauver:save,echec:e=>failFrame(e)});
 decor=createM02Decor(T,scene,{compact,renderer,economie:recovery.economie});
 // Téléphone : la tenue du héros en 512 px (640 px pour les bras tout près de l'œil) au lieu de 1024.
 const legere=profile.phone||profile.economy===true;if(legere)heroTextures=createRefugeHeroTextureLoader(T,512);
 // Start the compact shared asset alongside the existing preload; no pop-in
 // once this chapter gives the player control. Isolate a missing optional asset.
 if(official){
  ordreGuards=createM02OrdreGuards(T,scene,{low:surfaceLow,hero,storage});
  guardToastElement=document.createElement('div');guardToastElement.hidden=true;
  guardToastElement.id='ordre-notice';guardToastElement.setAttribute('role','status');
  document.body.append(guardToastElement);
 }
 const routeWarmup={ready:0,total:decor.travaux.length},geometryRoots=[decor.root];
 const feedback=official?createRebuiltCombatFeedback(T,scene,camera,hero,{low:profile.artQuality==='low',getContext:()=>combatSound&&!document.hidden?audioContext:null,getListener:()=>hudGame()?.player,getYaw:()=>-p.yaw}):null;
 const nanoFX=createNanoForgeFX(T,{scene,camera,workshopAvailable:false,getWeapon:()=>fpsView?.gun});
 const hitFeedback=official?createHitFeedback(T,camera,{shieldCue:true}):null;
 const range=official?createStationRange(T,()=>geometryRoots,{
   ground:(x,z,y)=>knifeDeck(x,z,y)??0,
   walkable:(x,z,y)=>{
    if(knifeDeck(x,z,y)!==null)return true;
    const [shutter,...doors]=gates();
    return canOccupy(x,z,shutter,.12,...doors);
   }
 },{findHit:(...a)=>defenses?.findHit(...a),impact:(...a)=>defenses?.impact(...a)}):null;
 const portails=createCampaignArrivalPresentation(T,scene,{renderer,low:profile.artQuality==='low',getContext:()=>combatSound&&!document.hidden?audioContext:null,getListener:()=>hudGame()?.player,getYaw:()=>-p.yaw,enabled:()=>combatSound});
 function knifeDeck(x,z,y){
  if(stage<10||!transitReady)return null;
  const h=transitSurface(x,z,.10);
  return h!==null&&h>.085&&h<=y+.10?h:null;
 }
 let openRangeGame=null,shots=0,impacts=0;
 function setGate(n){gate=n;decor.ouvrir('monte',n);}
 let plugProgress=0,powerPhase=-1;
 function setRadioGate(n){radioGate=n;decor.ouvrir('radio',n);}
 function showRadioPower(t){
  const {receiver:level,work,station}=m02bisRadioPower(stage);
  if(t===plugProgress&&powerPhase===level)return;
  plugProgress=t;powerPhase=level;
  decor.ouvrir('fiche',t);decor.montrer('ecrans',level>.3);decor.montrer('travail',work>.3);decor.montrer('signal',station);decor.montrer('charge',stage>=5&&t>.82);
 }
 let encounterFactory=null,marketVisuals=null,marketWarmAt=0,marketWarmed=false;
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 function setMarketGate(n){marketGate=n;decor.ouvrir('marche',n);}
 function setMarketExit(n){marketExit=n;decor.ouvrir('grille',n);}
 const dropBadge=()=>decor.montrer('badge',stage<17);
 function initFight(){
  if(encounter||stage<7||!encounterFactory)return;
  encounter=encounterFactory({T,hero,scene,visuals:marketVisuals,renderLegacyBolts:!official,feedback,stage:()=>stage,hooks:{
    cleared(){if(stage===7){stage=8;save();update();}},
    opened(){if(stage===8){stage=9;save();update();}},
    failed(){combatFailed=true;firing=false;update();
     if(official&&!xr?.active&&!failureUI)failureUI=showMissionFailure({onResume:()=>{const url=new URL(location.href);url.searchParams.set('resume','1');location.replace(url);},onHome:()=>location.assign($('precedent').href)});
    },
    streetStage(i,reason,state){stage=10+i;patrolCleared=state.patrolCleared;save();update();if(reason==='relais')guardNotice(i===2?'Terminal HELIX lu à distance · barrage levé':'Poste d’Inès repéré · repousse la patrouille',3);},
    towerDoor(v){towerGateTarget=v;},
    vaultDoor(v){vaultTarget=v;},
    convoyDoor(v){convoyTarget=v;},
    finale(){if(stage===20){stage=21;save();update();}},
    towerStage(id){const n=({'x-tour':15,'x-badge':16,'x-coffre':17,'x-manifeste':18,'x-quai':19,'x-fin':20})[id];if(n&&stage<21){stage=n;dropBadge();save();update();}}
  }});
  if(official){
   ordreGuards?.bind(encounter.game,()=>stage,()=>guardTime,guardNotice);
   const carried=captureM02bisKit(standby,hero)??checkpointKit;
   preparation=officialState.prepareM02CampaignCombat(encounter.game,hero,storage,{kit:carried});
   checkpointKit=preparation.kit;
   const g=encounter.game;
   verifiedMobility={doubleJump:g.player.doubleJumpEnabled===true,jetpack:g.player.jetpackEnabled===true,
    jetpackDuration:g.player.jetpackDuration,grappleRange:g.nanoStats?.grappleRange,grappleSpeed:g.nanoStats?.grappleSpeed,movement:g.nanoStats?.movement??1};
   save();
  }else encounter.restoreKit(checkpointKit);
  defenses?.lier(encounter.game);
  claimVeilleReward();
 }
 function setTransitGate(n){transitGate=n;decor.ouvrir('transit',n);}
 function setTowerGate(n){towerGate=n;decor.ouvrir('tour',n);}
 function setVaultGate(n){vaultGate=n;decor.ouvrir('coffre',n);}
 function setConvoyGate(n){convoyGate=n;decor.ouvrir('convoi',n);}
 // Barrage du Directoire au bout de la rue, porte du quai : ils s'ouvrent quand le parcours les libère.
 let barrier=0,dockDoor=0;
 function setBarrier(n){barrier=n;decor.ouvrir('barrage',n);}
 function setDockDoor(n){dockDoor=n;decor.ouvrir('quai',n);}
 function initStreet(){
  if(streetReady&&stage>=10&&stage<=14&&encounter)encounter.streetStart(stage,p,patrolCleared);
 }
 let closureStage=-1,dockActivated=false;
 function syncRouteEdges(){
  if(closureStage===stage)return;
  closureStage=stage;decor.montrer('module',stage<19);dropBadge();
 }
 function activateDock(){
  if(stage<19||dockActivated||!dockReady||!encounter)return;
  dockActivated=true;encounter.enableDock(p);
 }
 // Les dix secteurs et la ville sont prêts avant de rendre les commandes ; un secteur manquant est annoncé, jamais remplacé par du vide.
 const jobs=decor.travaux.map(z=>({label:z.nom,load:()=>decor.charger(z.id),isReady:()=>decor.pret(z.id)}));
 const waiting=new Set(jobs.map(j=>j.label));
 const script=import('./m02bis-market-play.js?v=blender-1');
 await preloadM01Route(jobs,{limit:surfaceLow?2:3,onProgress:({ready:done,label})=>{
  routeWarmup.ready=done;waiting.delete(label);
  $('m02-load-progress').max=1;$('m02-load-progress').value=.80*done/jobs.length;$('m02-load-operating').textContent=done+' / '+jobs.length+' secteurs prêts';
  const rest=[...waiting];$('m02-load-detail').textContent=rest.length?'En cours : '+rest.slice(0,2).join(', ')+(rest.length>2?' + '+(rest.length-2):''):'Tous les décors sont prêts.';
 }});
 await decor.finir();
 try{cellVisual=await loadCell(T,scene);}catch(e){console.warn('Cellule facultative indisponible : raccordement original conservé.');}
 const play=await script;encounterFactory=play.createMarketEncounter;marketVisuals=play.makeM02MarketVisuals(T);
 veilleProps=buildVeilleProps(T);scene.add(veilleProps.group);geometryRoots.push(veilleProps.group);veilleProps.update(stage,0,veilleLines());
 radioReady=marketReady=streetReady=transitReady=towerReady=vaultReady=dockReady=true;
 defenses=createM01Defenses(T,scene,{notice:guardNotice,nets:M02_DEFENSES});
 setBarrier(stage>=12?1:0);setDockDoor(stage>=19?1:0);showRadioPower(stage>=5?1:0);
 await ordreGuards?.ready;
 syncRouteEdges();
 if(stage>=4)setRadioGate(1);
 if(stage>=7)setMarketGate(1);
 if(stage>=9)setMarketExit(1);
 if(stage>=14)setTransitGate(1);
 if(stage>=15)setTowerGate(1);
 if(stage>=18)setVaultGate(1);
 if(stage>=21)setConvoyGate(1);
 if(stage===7)while(marketVisuals?.warmOne()){}
 // Ready scenes and match state are different: no enemy or checkpoint mutates
 // merely because its geometry finished preparing in the background.
 initFight();initStreet();
 if(stage>=15&&stage<=18)encounter?.towerStart(stage,p);
 activateDock();
 let drag=null;
 const rotate=e=>{p.yaw-=e.movementX*.0030;p.pitch=T.MathUtils.clamp(p.pitch-e.movementY*.0027,-1.30,1.30);};
 canvas.onpointerdown=e=>{
  if(e.pointerType==='mouse'&&e.button===0&&document.pointerLockElement!==canvas){
   try{void canvas.requestPointerLock?.()?.catch?.(()=>{});}catch{}
  }
  if(e.pointerType==='mouse'&&e.button===0&&(official||((stage>=7&&p.x<11.38&&p.z>=80.42)||(stage===11&&p.z<79.2)||((stage===15||stage===18)&&p.z< -75)||dockFight())))firing=fireEdge=true;
  if(touchControls?.root&&e.pointerType!=='mouse')return;
  drag=e.pointerId;canvas.setPointerCapture(e.pointerId);
 };
 const aimButton=$('m02-aim');
 if(aimButton){
  const setAim=value=>{fpsAim=value;aimButton.setAttribute('aria-pressed',String(value));};
  aimButton.onclick=()=>setAim(!fpsAim);
  canvas.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button===2)setAim(true);});
  window.addEventListener('pointerup',e=>{if(e.pointerType==='mouse'&&e.button===2)setAim(false);});
  window.addEventListener('blur',()=>setAim(false));
  canvas.oncontextmenu=e=>e.preventDefault();
 }
 canvas.onlostpointercapture=()=>{drag=null;};
 canvas.onpointermove=e=>{if(document.pointerLockElement!==canvas&&drag===e.pointerId)rotate(e);};
 document.addEventListener('mousemove',e=>{if(document.pointerLockElement===canvas&&!dialog.open)rotate(e);});
 let time=0,pending=false,raf=0,endingXR=false;
 function failFrame(e){if(failed)return;failed=true;console.error(e);recovery.fermer();showMissionInterruption({error:e,mission:2,characterId:hero,checkpoint:true,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('resume','1');location.replace(u.href);}});}
 scene.updateMatrixWorld(true);
 const grounding=createM02Grounding(T,scene);
 const shadowCoverage=createSoftShadowCoverage(T,scene,{compact:true});
 const shieldFX=official?createProjectedShieldFX(T,{scene,camera,renderer,getGame:hudGame,getModel:()=>rig?.model,
  getWeapon:()=>fpsView?.gun,getLeftController:()=>xr?.entries?.find(e=>e.source?.handedness==='left'&&e.tracked)?.anchor,
  canControl:()=>ready&&!pauseDialog?.open&&!dialog.open&&!combatFailed&&stage<21,low:profile.artQuality==='low'}):null;
 const shadowWorld=createWorldShadows(T,{scene,renderer,light:fill,profile:{...profile,localOnly:profile.economy||profile.phone||profile.artQuality==='low',shadowMoveThreshold:1.6},direction:fill.position.clone()});
 const shadowScene={player:null,enemies:[],obstacles:[],time:0,surfaceHeight:(x,z,_time,max)=>m02GroundShadowSurface(x,z,max)};
 function updateShadows(focus,force=false){
  const g=hudGame();
  shadowScene.player=focus;
  shadowScene.enemies=g?.enemies??[];shadowScene.obstacles=g?.obstacles??[];
  shadowScene.time=performance.now()*.001;
  grounding.update(focus,shadowScene.enemies,shadowScene.time,stage);
  shadowCoverage.update(shadowScene);
  shadowWorld.update(shadowScene.time,focus,{force,maps:(!profile.phone&&!profile.headset&&!profile.economy&&profile.artQuality!=='low')||localShadowMapsAllowed(profile,query.get('quality')||'auto')});
 }
 const lampes=createLightBudget(T,scene,{ignorer:[decor.root]});
 function draw(){
  if(pending)return;
  updateShadows({x:p.x,z:p.z,elevation:feet(),crouched:motion.crouched});lampes.tenir();
  try{
   updateCampaignOptics(T,renderer,scene,camera,{enabled:ready&&!pauseDialog?.open&&!dialog.open&&!combatFailed&&!xr?.active,walls:hudGame()?.obstacles?.length?hudGame().obstacles:MARKET_PROPS,floor:feet()});const r=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(r?.then){pending=true;r.catch(failFrame).finally(()=>{pending=false;});}
  }catch(e){failFrame(e);}
 }
 const held=(...k)=>Number(k.some(x=>keys.has(x)));
 function pollPad(dt){
  let devices=[];try{devices=Array.from(navigator.getGamepads?.()||[]);}catch{}
  const openDialog=pauseDialog?.open?pauseDialog:failureUI?.open?failureUI:dialog;
  const controls=padInput.poll(devices,{menu:openDialog.open,hidden:document.hidden,focused:!document.hasFocus||document.hasFocus(),dt});
  if(controls.pause){toggleM02Pause();return {...controls,fire:false,jump:false,jumpPressed:false};}
  if(controls.charge)hudAction('charge');if(controls.melee)hudAction('melee');
  if(openDialog.open){
   // Une boîte qui sait se piloter elle-même (clavier du poste de veille) reçoit les quatre directions.
   if(openDialog.padNav)openDialog.padNav(controls);
   else if(controls.previous||controls.next){
    const choices=[...openDialog.querySelectorAll('summary,button:not(:disabled),a[href]')].filter(n=>n.getClientRects().length);
    const current=choices.indexOf(document.activeElement);
    const next=current<0?(controls.previous?choices.length-1:0):(current+(controls.previous?-1:1)+choices.length)%choices.length;
    choices[next]?.focus();
   }
   if(controls.action){const focus=document.activeElement;if(openDialog.contains(focus)&&focus.matches('summary,button:not(:disabled),a[href]'))focus.click();else (openDialog.querySelector('button:not(:disabled),a[href]'))?.click();}
  }else{
   if(controls.action&&!action.hidden)interact();
   if(controls.weaponNext)hudAction('next');
   else if(controls.reload&&!combatFailed&&!dialog.open)hudGame()?.reload();
   if(!combatFailed&&!dialog.open){
    p.yaw-=controls.look.x*2.7*dt;p.pitch=T.MathUtils.clamp(p.pitch-controls.look.z*2.15*dt,-1.30,1.30);
   }
  }
  return controls;
 }
 const gates=()=>[gate>.97,radioReady&&radioGate>.97,marketReady&&marketGate>.97,marketExit>.97,streetReady&&stage>=9,transitReady&&stage>=12,transitGate>.98,towerReady&&stage>=14,towerGate>.98,vaultReady&&vaultGate>.98,dockReady&&stage>=19];
 const routeGuide=createM02RouteGuide();
 bindGuideWorld(()=>({T,scene,camera,renderer,game:{player:p},accent:hero==='lylu'?'#80baff':'#ef91b4',playerElevation:feet}));
 // Machine la plus proche encore debout : la flèche y mène tant que la patrouille de la rue tient.
 function ennemiProche(){let f=null,d=Infinity;for(const e of activeCampaignEnemies(encounter?.game)){const m=e.hp>0?Math.hypot(e.x-p.x,e.z-p.z):Infinity;if(m<d){d=m;f=e;}}return f;}
 function showRouteGuide(now){
  const flags=gates();
  const enabled=official&&ready&&!dialog.open&&!pauseDialog?.open&&!combatFailed&&!document.hidden;
  const goal=enabled&&stage===4&&cellVisual&&!energyCell.carrying?{label:'Cellule énergétique',x:35.4,z:81.65,r:.40,mode:'ground',action:true}:enabled?m02GuideGoal(stage,p,{flags,patrolCleared,hold:encounter?.hold?.name,enemies:encounter?.game.enemies.length??0,foe:stage===11&&!patrolCleared?ennemiProche():null}):null;
  routeHintStage=stage;routeHint=routeGuide.update(now,p,goal,flags);publishGuide(routeHint);
 }
 function canGrapple(){return ready&&!combatFailed&&!dialog.open&&!pausedXR&&!xr?.reading&&stage<21;}
 function arcActive(){return mobilitySuit===6&&ready&&!combatFailed&&!dialog.open&&!pausedXR&&!xr?.reading&&stage<21&&!document.hidden&&encounter?.activeAt(p);}
 function syncArc(){
  if(!bindArc||!encounter)return;
  arcControl??=bindArc(encounter.game,{enabled:arcActive,tether:()=>grappleSystem?.game.grapple});
  arcControl.sync();
 }
 if(mobilitySuit===6){
  const [logic,fx]=await Promise.all([import('./m02bis-arc.js?v=1'),import('./arc-fx.js')]);
  bindArc=logic.bindM02bisArc;
  arcFX=fx.createArcFX(T,{scene,camera,renderer,getGame:()=>encounter?.game,getModel:()=>rig?.model,
   getLeftController:()=>xr?.entries?.find(e=>e.source?.handedness==='left'&&e.tracked)?.anchor,
   canControl:arcActive,audio:()=>audioContext,haptic:()=>xr?.haptic('weapon')});
  void loadRig().then(r=>r.model.setLevel(6)).catch(()=>{});
 }

 if(mobilitySuit>=4){
  const [logic,fx]=await Promise.all([import('./m02bis-grapple.js?v=campaign-1'),import('./grapple-fx.js')]);
  grappleSystem=logic.createM02bisGrapple(hero,p,motion,{stage:()=>stage,gates,verified:()=>verifiedMobility,enabled:()=>canGrapple()&&!arcControl?.busy(),hp:()=>combatFailed?0:encounter?.game.player.hp??100,event:type=>grappleFX?.handle({type})});
  grappleFX=fx.createGrappleFX(T,{scene,camera,renderer,getGame:()=>grappleSystem.game,getModel:()=>rig?.model,
   getLeftController:()=>xr?.entries?.find(e=>e.source?.handedness==='left'&&e.tracked)?.anchor,
   canControl:canGrapple,audio:()=>audioContext,haptic:()=>xr?.haptic('weapon')});
 }

 shoulderClear=()=>{
  const floor=p.y,[shutter,...doors]=gates();
  return (x,z,r)=>{
   if(floor>.085){const height=transitSurface(x,z,r);return height!==null&&Math.abs(height-floor)<1.60;}
   return canOccupy(x,z,shutter,r,...doors);
  };
 };
 const viewButton=$('mission-view');
 let viewBusy=false;
 const viewUI=bindViewButton(viewButton,{getView:()=>screenView,onSelect:next=>changeView(next),canChange:()=>!xr?.active&&!viewBusy});
 changeView=async next=>{
  if(xr?.active||viewBusy)return;
  if(next!=='third')playerCover.show(false);
  if(next==='third'&&!rig){
   viewBusy=true;viewUI.refresh();
   try{await loadRig();}catch{$('status').textContent='Le personnage 3P n’a pas chargé. Réessaie.';return;}
   finally{viewBusy=false;viewUI.refresh();}
  }
  screenView=keepM01View(next);viewUI.refresh();cameraFor();
 };
 const xrButton=$('mission-vr');
 if(immersive){
  xr=xrModule.createMissionXR({
   getWorld:()=>({T,scene,camera,renderer,game:currentGame(),soldier:rig?.model.root,
    obstacles:encounter?.game.obstacles??[],createGun:()=>rig.createGun({sleeve:false}),createHand:()=>gloves(),
    accent:hero==='lylu'?'#80baff':'#ef91b4',playerElevation:feet,
    objective:()=>{const h=encounter?.hold;return (h?Math.ceil(h.remaining)+' s · ':'')+STAGES[stage];}}),
   canEnter:()=>ready&&!!rig&&!dialog.open&&stage<21,
   getYaw:()=>p.yaw,setYaw:value=>{p.yaw=value;},onFrame:frame,
   isPaused:()=>pausedXR,onPause:()=>{pausedXR=true;firing=false;keys.clear();clearMobilityInput();},
   onResume:()=>{pausedXR=false;firing=false;keys.clear();document.exitPointerLock?.();unlockCombatAudio();},
   onHome:()=>location.assign('./index.html'),
   onExit:()=>{if(official&&stage>=21&&!dialog.open)finalShown=false;pausedXR=false;vrLow=false;motion.crouched=false;time=0;viewUI.refresh();resize();cameraFor();queueFrame();},
  });
  xrButton.hidden=false;
  xrButton.onclick=()=>{if(rig){void xr.enter().catch(error=>{$('status').textContent=error.message;});return;}
   xrButton.disabled=true;void loadRig().then(()=>{$('status').textContent='Casque prêt : appuie à nouveau sur VR.';})
   .catch(()=>{$('status').textContent='Équipement VR indisponible. Réessaie.';}).finally(()=>{xrButton.disabled=false;});};
  if(missionVRRequested()||xrModule.questControllerPromptPreferred())void loadRig().catch(()=>{});
 }
 function currentGame(){
  const game=encounter?.game??standby;
  // The canonical XR wrist UI dispatches the same request as the desktop
  // control. The real combat game never receives the tether's movement state.
  if(game&&grappleSystem&&!game.m02bisGrappleBound){
   game.m02bisGrappleBound=true;game.grappleEnabled=true;
   game.toggleGrapple=()=>grappleSystem.game.toggleGrapple();
  }
  return game;
 }
 function chooseEnding(key){
  if(!choice&&official){
   if(encounter?.game.player.hp>0)checkpointKit=encounter.captureKit();
   const result=officialState.finishM02Campaign({hero,choice:key,snapshot:checkpointSnapshot(),storage,search:location.search});
   if(!result)return false;
  }
  choice=key;stage=22;if(!official)save();update();return true;
 }
 function queueFrame(){if(!raf)raf=requestAnimationFrame(now=>{raf=0;frame(now);});}
 function frame(now,xrFrame){
  if(failed||xr?.active&&!xrFrame)return;
  heroPrior={x:p.x,z:p.z,y:feet()};
  recovery.battre(decor.stats.zone);
  if(!xr?.active)queueFrame();
  // Same clock as the campaign: a slow image must not slow the player.
  const dt=time?frameDelta((now-time)/1000,!!xr?.active):0;time=now;
  let controls=null;
  if(xr?.active){
   refreshCombatHud();
   const g=currentGame();Object.assign(g.player,{x:p.x,z:p.z,elevation:feet(),crouched:motion.crouched});
   const space=renderer.xr.getReferenceSpace();
   const localHeight=space?xrFrame.getViewerPose(space)?.transform.position.y:undefined;
   vrLow=xrCrouch(vrLow,localHeight);
   controls=xr.input(xrFrame,dt);
   if(controls?.interact&&!pausedXR&&!xr.reading&&!action.hidden)interact();
   if(pausedXR||xr.reading){footfalls.reset();syncArc();arcFX?.update(encounter?.game,dt);grappleSystem?.tick(dt,{paused:true});grappleFX?.update(grappleSystem.game,dt);mobilityAudio.stop();if(radioReady&&stage>=5)showRadioPower(Math.min(1,plugProgress+dt*2.7));lighting(p.x,p.z);draw();return;}
  }
  if(stage<7&&!pending&&!xr?.active&&!dialog.open&&!pauseDialog?.open&&!marketWarmed&&marketVisuals&&now>=marketWarmAt){
   marketWarmAt=now+120;marketWarmed=!marketVisuals.warmOne();
  }
  if(!dialog.open&&!pauseDialog?.open&&!pausedXR){
   if(stage===4&&stepCell(energyCell,dt)){stage=5;save();update();guardNotice('CELLULE VERROUILLÉE · ALIMENTATION RÉTABLIE');}
   cellVisual?.update({...p,y:feet()},stage,energyCell,dt);
  }
  syncRouteEdges();activateDock();
  if(gate<1)setGate(Math.min(1,gate+dt*.88));
  if(radioReady&&stage>=3&&radioGate<1&&Math.hypot(p.x-34,p.z-90)<3.05)setRadioGate(Math.min(1,radioGate+dt*1.35));
  if(radioReady&&stage>=5)showRadioPower(Math.min(1,plugProgress+dt*2.7));
  veilleProps?.update(stage,now*.001,veilleLines());
  if(stage>=6&&marketReady&&marketGate<1&&Math.hypot(p.x-12,p.z-92)<3.05)setMarketGate(Math.min(1,marketGate+dt*1.35));
  if(stage>=12&&barrier<1)setBarrier(Math.min(1,barrier+dt*.45));
  if(stage>=19&&dockDoor<1)setDockDoor(Math.min(1,dockDoor+dt*.75));
  if(stage>=14&&transitReady&&transitGate<1)setTransitGate(Math.min(1,transitGate+dt*.72));
  if(stage===14&&towerReady&&p.z<TOWER_TRIGGER)encounter?.towerStart(stage,p);
  if(convoyTarget&&convoyGate<1)setConvoyGate(Math.min(1,convoyGate+dt*.88));
  if(stage>=21&&!finalShown&&!dialog.open&&dockReady&&convoyGate>.98){
   finalShown=true;firing=false;keys.clear();document.exitPointerLock?.();
   if(xr?.active){
    if(official){
     showBisXRFinale(xr,{hero,choice,onChoice:chooseEnding});
     lighting(p.x,p.z);draw();return;
    }
    finalShown=false;
    if(!endingXR){endingXR=true;void xr.exit().catch(console.error).finally(()=>{endingXR=false;});}
    return;
   }
   showBisFinale(dialog,{hero,choice,onChoice:chooseEnding,official});
  }
  const pad=xr?.active?null:pollPad(dt);
  if(vaultTarget&&vaultReady&&vaultGate<1)setVaultGate(Math.min(1,vaultGate+dt*.75));
  if(towerGateTarget&&towerGate<1)setTowerGate(Math.min(1,towerGate+dt*.75));
  if(stage>=9&&streetReady&&marketExit<1)setMarketExit(Math.min(1,marketExit+dt*1.0));
  let moving=false;
  const phone=touchControls?.state,orbit=touchControls?.step(dt)||0;
  if(phone){
   if(!dialog.open&&!pauseDialog?.open&&!combatFailed&&!combatHud?.isOpen&&!xr?.active&&stage<21){
    const gain=fpsAim?.60:1;
    p.yaw-=(phone.lookDX*TOUCH_LOOK_YAW+orbit*TOUCH_LOOK_HOLD)*gain;
    p.pitch=T.MathUtils.clamp(p.pitch-phone.lookDY*TOUCH_LOOK_PITCH*gain,-1.30,1.30);
   }
   phone.lookDX=phone.lookDY=0;
  }
  if(!dialog.open&&!pauseDialog?.open&&!combatFailed&&!combatHud?.isOpen&&!xr?.active&&encounter)p.yaw=meleeCameraYaw(encounter.game,p.yaw,dt);
  const touchSprint=phone?.sprint??touchAnalogSprint(stick.x,stick.z);
  const sprint=controls?controls.sprint&&!controls.aim:!!(pad?.sprint||held('ShiftLeft','ShiftRight')||touchSprint);
  const blocked=dialog.open||pauseDialog?.open||combatFailed||combatHud?.isOpen;
  if(touchControls?.root)document.body.classList.toggle('pw-m02-input-locked',blocked||stage>=21||!!xr?.active);
  const shooting=(controls?.fire??(firing||fireEdge||pad?.fire||held('KeyF')))&&!blocked&&stage<21;
  fireEdge=false;
  if(!blocked){
   tickExplorationReload(dt);
   const oldCrouched=motion.crouched,ox=p.x,oz=p.z;
   const jump=controls?.jump??(!!pad?.jump||touchJump||phone?.jump||held('KeyJ','Space'));
   const jumpEdge=controls?.jumpPressed??(!!pad?.jumpPressed||jumpPressed);
   const x=controls?.x??(held('KeyD','ArrowRight')-held('KeyA','KeyQ','ArrowLeft')+(phone?.x??stick.x)+pad.move.x);
   const z=controls?.z??(held('KeyS','ArrowDown')-held('KeyW','KeyZ','ArrowUp')+(phone?.z??stick.z)+pad.move.z);
   const a=controls?.moveYaw??p.yaw, heldEdge=jumpEdge||jump&&!motion.jumpHeld;
   const market=stage>=7&&stage<=9&&p.z>=80.34&&p.y<.03;
   let vaultMoved=false;
   const [coverShutter,...coverDoors]=gates(),nativeCover=hudGame()?.obstacles??[];
   // Market tables, boxes and barriers exist even when the encounter engine has no active obstacles.
   const coverBoxes=market?[...nativeCover,...MARKET_PROPS]:nativeCover;
   let coverMove=playerCover.step({...p,elevation:feet(),grounded:motion.grounded,crouched:motion.crouched,sliding:motion.sliding,mantle:motion.mantle},coverBoxes,{
    dt,x,z,yaw:a,allow:screenView==='third'&&!!rig&&!xr?.active&&!motion.mantle&&(!grappleSystem||grappleSystem.game.grapple.phase==='idle')&&stage<21,jump:jump||jumpEdge,aim:fpsAim||shooting,radius:.27,
    clear:p.y<=.085?(px,pz,r)=>canOccupy(px,pz,coverShutter,r,...coverDoors):null});
   if(!coverMove&&motion.coverCrouch&&(jump||jumpEdge))motion.crouched=autoCoverCrouch(motion,null,{crouched:motion.crouched});
   if(!coverMove&&market&&(motion.mantle||wantsPlayerMantle(motion,{forward:-z,lateral:x,jumpEdge:heldEdge,steady:motion.mantleBlocked}))){
    const vState={...motion,x:p.x,z:p.z,elevation:feet(),worldBounds:{minX:-29.77,maxX:11.63,minZ:80.34,maxZ:97.74}};
    const vGame={obstacles:MARKET_PROPS,playerCeiling:chapterCeiling};
    if(!vState.mantle&&(heldEdge||now>=motion.nextMantleCheck)){
     const fx=z<-.12?x:0,fz=z<-.12?z:-1;
     const landing=(xx,zz,r)=>canOccupy(xx,zz,gates()[0],r,...gates().slice(1));
     vState.mantle=findPlayerMantle(vGame,vState,fx*Math.cos(a)+fz*Math.sin(a),fz*Math.cos(a)-fx*Math.sin(a),
       {onlyVault:true,landingClear:landing,landingFloor:()=>0,standingRadius:.29});
     motion.nextMantleCheck=now+120;
    }
    if(vState.mantle){
     vaultMoved=stepPlayerMantle(vGame,vState,dt);
     p.x=vState.x;p.z=vState.z;
     Object.assign(motion,{mantle:vState.mantle,elevation:vState.elevation-p.y,grounded:vState.grounded,
      verticalSpeed:0,jetpackActive:false,jetpackArmed:false,jumpHeld:jump,jumpImpulseX:0,jumpImpulseZ:0});
    }
   }
   const tetherMoved=!vaultMoved&&grappleSystem?.tick(dt,{jumpPressed:heldEdge});
   if(vaultMoved||tetherMoved){playerCover.show(false);coverMove=null;}
   const coverToggle=!!pad?.crouchToggle||crouchToggle;
   if(!vaultMoved&&!tetherMoved)updateM02bisMobility(motion,p,dt,{
    jump,jumpPressed:jumpEdge,
    crouchToggle:!coverMove&&coverToggle,physicalCrouch:xr?.active?vrLow:null,sprinting:!coverMove&&sprint,stage,suit:mobilitySuit,verified:verifiedMobility,ceilingProbe:chapterCeiling
   });
   jumpPressed=crouchToggle=false;
   const analogOnly=!controls&&!!(pad?.move.x||pad?.move.z)&&!((phone?.x??stick.x)||(phone?.z??stick.z)||held('KeyD','ArrowRight','KeyA','KeyQ','ArrowLeft','KeyS','ArrowDown','KeyW','KeyZ','ArrowUp'))&&!fpsAim;
   const v=playerTravelSpeed({jetpack:!!motion.jetpackActive,crouched:motion.crouched,sprint:!!(pad?.sprint||touchSprint||held('ShiftLeft','ShiftRight')),runBlend:analogOnly?(pad?.move.runBlend??0):0,xr:controls?{runBlend:controls.runBlend,sprintGrip:controls.sprintGrip,aim:controls.aim}:null})*(controls?1:travelScale({touch:!!((phone?.x??stick.x)||(phone?.z??stick.z)),gamepad:!!(pad?.move.x||pad?.move.z)}));
   const speed=v*(verifiedMobility?.movement??1)*dt/Math.max(1,Math.hypot(x,z)),yaw=controls?.moveYaw??p.yaw;
   const slide=motion.slideTravel,impulse=tetherMoved?null:m02bisImpulse(motion,dt);
   const flags=gates(),[shutter,...doors]=flags;
   if(coverMove?.newYaw!=null)p.yaw=coverMove.newYaw;
   motion.crouched=autoCoverCrouch(motion,coverMove,{crouched:motion.crouched,toggled:!!coverMove&&coverToggle,lowCeiling:mobilityCeiling(p.x,p.z,p.y,stage)-p.y<1.8});
   if(oldCrouched!==motion.crouched)crouchBtn.setAttribute('aria-pressed',String(motion.crouched));
   if(coverMove){
    move(p,coverMove.vx*dt,coverMove.vz*dt,...flags,(px,pz,floor)=>m02bisMoveClear(motion,stage,px,pz,floor,chapterCeiling));
   }else if(!vaultMoved&&!tetherMoved&&(x||z||slide||impulse)){
    move(p,(slide?slide.x*dt:(x*Math.cos(yaw)+z*Math.sin(yaw))*speed)+(impulse?.x??0),(slide?slide.z*dt:(z*Math.cos(yaw)-x*Math.sin(yaw))*speed)+(impulse?.z??0),...gates(),(px,pz,floor)=>m02bisMoveClear(motion,stage,px,pz,floor,chapterCeiling));
   }
   motion.mantleBlocked=market&&!vaultMoved&&motion.grounded&&z<-.29&&Math.hypot(p.x-ox,p.z-oz)<.001?(motion.mantleBlocked||0)+dt:0;
   moving=p.x!==ox||p.z!==oz;if(moving){next();initFight();initStreet();}
   recordM02bisTravel(motion,p.x-ox,p.z-oz,dt);
   analogRigRun=gamepadRunning(analogOnly,analogRigRun,{speed:Math.hypot(p.x-ox,p.z-oz)/Math.max(dt,1e-6),runBlend:pad?.move.runBlend??0,crouched:motion.crouched,covered:!!coverMove});
  }else if(blocked){
   analogRigRun=false;playerCover.show(false);
   grappleSystem?.tick(dt,{paused:true});clearMobilityInput();keys.delete('Space');keys.delete('KeyJ');
   // Finish landing without accepting a buffered jump or crouch on closing the journal.
   if(!motion.mantle)updateM02bisMobility(motion,p,dt,{blocked:true,stage,suit:mobilitySuit,verified:verifiedMobility,ceilingProbe:chapterCeiling});
  }
  $('mobility').hidden=combatFailed||stage>=21;
  if(mobilitySuit>=3)mobilityAudio.update({player:motion},combatSound&&!document.hidden&&!dialog.open&&!combatFailed);
  cameraFor({now:now*.001,dt,moving,sprint:!playerCover.active&&(sprint||analogRigRun),fire:shooting});
  syncArc();
  if(targetLock){
   if(!blocked&&stage<21&&!xr?.active&&fpsAim&&encounter?.activeAt(p)){
    const lockAim=screenView==='third'?targetAim():null;
    if(!lockAim)camera.getWorldDirection(lockForward);
    targetLock.update({game:encounter.game,camera,origin:lockAim?.origin??camera.position,direction:lockAim?.direction??lockForward,viewport:canvas});
   }else targetLock.clear();
  }
  if(!blocked&&stage<21){
   const g=hudGame(),inFight=!!encounter?.activeAt(p);
   if(g)g.acousticRoomAt=footfallRoom;
   // Pas en avant des coups au contact : mêmes collisions que la marche de ce niveau.
   if(g)g.advancePlayer=(dx,dz)=>{if(xr?.active)return;move(p,dx,dz,...gates(),(px,pz,floor)=>m02bisMoveClear(motion,stage,px,pz,floor,chapterCeiling));g.player.x=p.x;g.player.z=p.z;};
   if(openRangeGame&&(inFight||g!==openRangeGame)){range.clear(openRangeGame);openRangeGame=null;}
   guardTime+=dt;
   if(inFight&&ordreGuards&&stage>=15){
    Object.assign(g.player,{x:p.x,z:p.z,elevation:feet(),yaw:p.yaw,crouched:motion.crouched});
    ordreGuards.tick(g,stage,dt,guardTime);
   }
   if(inFight||!official&&encounter){
    g.aimingPrecision=fpsAim;
    try{encounter.update(p,dt,shooting,official?suitAim:targetAim,motion);}finally{g.suit6CentralRay=false;g.suit6Guide=null;}
   }
   else if(official&&g){
    if(openRangeGame!==g){range.clear(g);openRangeGame=g;}
    Object.assign(g.player,{x:p.x,z:p.z,elevation:feet(),yaw:p.yaw,crouched:motion.crouched});
    g.cooldown=Math.max(0,g.cooldown-dt);g.time+=dt;g.stepActions(dt);
    // The enemy simulation stops at encounter boundaries, but its loot must
    // still settle and remain collectible when the player steps out of combat.
    if(g===encounter?.game&&g.nano?.drops.length)updateNanoForge(g,segmentBox,dt);
    if(shooting||g.triggerHeld){const aim=targetAim();g.trigger(shooting,dt,aim.origin,aim.direction);}
   }
   if(encounter&&defenses){defenses.update(encounter.game,{secured:n=>stage>n});if(!inFight)encounter.echec();}
   portails.sync(encounter?.game,now*.001,inFight);
   if(g){
    const events=g.drainEvents();
    if(official&&!inFight)events.push(...range.step(g,dt));
    for(const event of events){
     feedback?.event(event,g,event.type==='shot'&&screenView==='fps'&&!xr?.active?fpsView?.rayOrigin(null,event.hand):null);hitFeedback?.hit(event);
     if(event.type==='shot'&&!event.hostile&&!event.companion){shots++;ordreGuards?.playerShot(guardTime);}
     if(event.type==='impact'&&!event.hostile)impacts++;
     arcFX?.handle(event);nanoFX.handle(event);
     if(event.type.startsWith('projected-shield-'))shieldFX?.handle(event,g);
    }
    if(events.length){fpsView?.events(events,fpsAim);combatAudio?.consumeChapterAudio(events,g,p.yaw);}
    feedback?.update(g,dt);hitFeedback?.update(dt);
   }
   showRouteGuide(now);
   if(encounter)update();else refreshCombatHud();
  }else{showRouteGuide(now);refreshCombatHud();}
  if(ordreGuards){
   ordreGuards.update(guardTime,{x:p.x,y:feet()+1.45,z:p.z},stage,encounter?.game);
   if(!blocked&&!combatFailed&&stage>=15&&stage<21&&ordreGuards.collectNeutralized())guardNotice('Pièce électronique récupérée');
   if(guardToastElement&&guardTime>guardToastUntil)guardToastElement.hidden=true;
  }
  footfalls.update(dt,{x:p.x,z:p.z,elevation:feet(),grounded:motion.grounded,crouched:motion.crouched,verticalSpeed:motion.verticalSpeed,sliding:motion.sliding,mantle:motion.mantle,jetpackActive:motion.jetpackActive},{active:combatSound&&!document.hidden&&!blocked&&stage<21,
   moving,suppressed:grappleSystem&&grappleSystem.game.grapple.phase!=='idle',
   surface:footfallSurface,room:footfallRoom});
  nanoFX.update(stage<21&&!combatFailed?encounter?.game:null,blocked?0:dt);
  if(xr?.active){xr.update(dt);xr.renderScope();}
  arcFX?.update(encounter?.game,dt);
  const passable=shoulderClear();
  companion.update(blocked?0:dt,{game:hudGame(),camera:xr?.active?renderer.xr.getCamera(camera):camera,
   escort:ready&&!combatFailed&&stage<21,tracked:!!xr?.active,
   followPlayer:{x:p.x,z:p.z,elevation:feet(),yaw:p.yaw,crouched:motion.crouched},
   placementClear:(x,z)=>passable(x,z,.15),reloadGun:screenView==='third'?rig?.model.gun:fpsView?.gun});
  shieldFX?.update(hudGame(),dt);
  if(grappleSystem){grappleSystem.sync();grappleFX.update(grappleSystem.game,dt);}
  const hold=encounter?.hold;
  decor.roue(marketWheelAngle(hold,stage));
  if(hold&&stage===8)setMarketExit(Math.min(.39,.39*(1-hold.remaining/hold.total)));
  missionCountdown(countdown,hold?{key:hold.name,title:hold.name==='quai'?'VERROUILLAGE DU CONVOI':'GRILLE DE L’ENCLAVE',remaining:hold.remaining}:null,{now:now/1000,complete:key=>key==='quai'?stage>=20:stage>=9});
  draw();
 }
 if(official)fpsView=mountRebuiltViewmodel(T,scene,camera,hero,{outfitPlates:true,loadHeroTexture:legere?createRefugeHeroTextureLoader(T,640):undefined});
 setGate(gate);cameraFor();updateShadows({x:p.x,z:p.z,elevation:feet(),crouched:motion.crouched});lampes.tenir();
 // Toutes les matières et les images de lumière sont prêtes avant le départ : aucun gel à l'entrée d'un secteur.
 await decor.prechauffer({renderer,camera,etape:(i,n)=>{$('m02-load-progress').value=.88+.10*i/n;$('m02-load-detail').textContent='Préparation de l’image · '+i+' / '+n;}});
 cameraFor();draw();recovery.ouvrir(decor.stats.zone);keys.clear();ready=true;
 $('m02-load-progress').value=1;$('m02-route-loading').hidden=true;
 if(['level','checkpoint'].includes(pauseRestart)){save();finishMissionRestart();}
 if(official){
  touchControls=createPinkWarsTouch(canvas,{swipeLook:true,onAimView:a=>a==='enter'?screenView==='third'&&!viewBusy&&!xr?.active&&(changeView('fps'),true):screenView==='fps'&&!viewBusy&&!xr?.active&&(changeView('third'),true),onAim:v=>{fpsAim=v;},onFire:v=>{firing=v;if(v){fireEdge=true;unlockCombatAudio();}},
    onJump:()=>{jumpPressed=true;},onInteract:interact,onReload:()=>hudAction('reload'),onNext:()=>hudAction('next'),onCrouch:()=>hudAction('crouch'),
    onView:()=>changeView(screenView==='fps'?'third':'fps')});
  if(touchControls.root){document.body.classList.add('pw-m02-standard-touch');fireBtn.removeAttribute('data-m02');}
  combatHud=mountCombatHud({aimView:()=>({camera,view:screenView,active:!xr?.active}),characterId:hero,onAction:hudAction,onWeaponChange:save});
  combatHud.root.querySelector('.pw-hud-context kbd').textContent='E';
 }
 showRouteGuide(performance.now());save();update();
 if(screenView==='third')void changeView('third');
 $('status').textContent=dockFailed?'Quai indisponible. Recharge la page pour réessayer.':vaultFailed?'Coffre indisponible. Recharge la page pour réessayer.':towerFailed?'Tour indisponible. Recharge la page pour réessayer.':transitFailed?'Passerelles indisponibles. Recharge la page pour réessayer.':streetFailed?'Rue indisponible. Recharge la page pour réessayer.':marketFailed?'Marché indisponible : recharge la page.':radioFailed?'Local radio indisponible. Recharge la page pour réessayer.':hero.toUpperCase()+' · '+(rendererBackend(renderer)==='webgl'?'WebGL':'WebGPU')+' · '+(!official&&mobilitySuit>1?'Essai tenue '+mobilitySuit+' sans sauvegarde':navigator.maxTouchPoints?'Joystick et regard tactile':'E action · Espace saut · C accroupi');
 if(query.get('debug')==='1')window.__M02_BIS_TEST={
  heroMotion:()=>{const m=rig?.model;return {time:camera.userData.pwStance?.time??0,player:{x:p.x,y:feet(),z:p.z},root:m?.root.position.toArray()||null,visible:!!m?.root.visible,motion:m?.nativeMotion||null,speed:m?.locomotion?.speed??null,distance:m?.locomotion?.gait?.distance??null,crouched:motion.crouched,grounded:motion.grounded};},
  audioState:()=>footfalls.stats(),
  companions:()=>companion.snapshot(),
 combatView:()=>({visible:fpsView?.gun.visible,ammo:hudGame()?.ammo[hudGame()?.weaponIndex],aim:fpsView?.aimBlend,shots,impacts,lock:targetLock?.target?.id??null,kit:hudGame()?.suitStats?.level,aimInput:fpsAim,paused:!!pauseDialog?.open}),
  shadows:()=>({grounding:grounding.stats(),projected:shadowCoverage.stats(),maps:shadowWorld.stats()}),
  guards:()=>ordreGuards?.stats(),
  targets:()=>hudGame()?.enemies.map(e=>({id:e.id,x:e.x,z:e.z,y:e.elevation,hp:e.hp}))||[],
  snapshot:()=>({ready,stage,hero,marketVisuals:marketVisuals?.stats(),routeWarmup:{...routeWarmup},logicalEdges:m02RouteEdges(stage),guidance:routeHintStage===stage?routeHint:null,view:screenView,rig:!!rig,decor:{...decor.stats},zone:lampZone,defenses:defenses?.snapshot()??null,crankAngle:marketWheelAngle(encounter?.hold,stage),bodyVisible:!!rig?.model.root.visible,xrActive:!!xr?.active,xrReading:!!xr?.reading,eyeX:camera.position.x,eyeY:camera.position.y,eyeZ:camera.position.z,gate,radioReady,radioGate,radioFailed,plugProgress,radioSignal:m02bisRadioPower(stage).station,barrier,dockDoor,marketReady,marketFailed,marketGate,marketExit,streetReady,streetFailed,transitReady,transitFailed,transitGate,towerReady,towerFailed,towerGate,vaultReady,vaultFailed,vaultGate,dockReady,dockFailed,convoyGate,choice,y:p.y,flight:motion.elevation,jetpack:motion.jetpackActive,crouched:motion.crouched,sliding:motion.sliding,jumpKind:motion.jumpKind,grapple:grappleSystem?.game.grapple.phase??'idle',grappleDraws:grappleFX?.stats().draws??0,arcEnabled:encounter?.game.arcEnabled??false,
   arcPhase:encounter?.game.arc.phase??'idle',arcShots:encounter?.game.arc.shots??0,arcVisual:arcFX?.stats().shots??0,yaw:p.yaw,pitch:p.pitch,patrolCleared,combatFailed,enemies:encounter?.game.enemies.length,hold:encounter?.hold,x:p.x,z:p.z,backend:rendererBackend(renderer),triangles:renderer.info.render.triangles,drawCalls:renderer.info.render.calls}),
  ...(!official?{move(x,z){move(p,x-p.x,z-p.z,...gates());next();initFight();initStreet();return this.snapshot();},
  combat:()=>encounter,
  capture(eye,target){
   if(!renderer.isWebGLRenderer)throw Error('Capture WebGL seulement');
   lighting(eye[0],eye[2]);scene.updateMatrixWorld(true);updateShadows({x:eye[0],z:eye[2],elevation:Math.max(0,eye[1]-1.60)},true);camera.position.set(...eye);camera.lookAt(...target);renderer.render(scene,camera);
   return canvas.toDataURL('image/png');
  }}:{})
 };
 queueFrame();
}
$('m02-load-retry').href=location.href;
boot().catch(error=>{
 recovery.fermer(); $('status').textContent='Impossible de préparer le chapitre 2.';
 $('m02-load-title').textContent='Le chapitre 2 n’a pas pu être préparé.';
 $('m02-load-detail').textContent=Array.isArray(error?.missing)?'Secteurs indisponibles : '+error.missing.join(', ')+'.':'Le chargement s’est interrompu avant le départ.';
 $('m02-load-actions').hidden=false;
 if(query.get('renderer')!=='webgl'){
  const url=new URL(location.href);url.searchParams.set('renderer','webgl');
  const a=$('m02-load-compat');a.href=url.href;a.hidden=Array.isArray(error?.missing);
 }
 console.error('M02 bis',error);showMissionInterruption({error:error,mission:2,characterId:hero,checkpoint:true,onReload:()=>{const u=new URL(location.href);u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');u.searchParams.set('resume','1');location.replace(u.href);}});
});
