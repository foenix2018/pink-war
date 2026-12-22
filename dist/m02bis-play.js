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
import {m02RouteEdges,m02Scene,M02_SCENERY,settleM02Surfaces,warmM02Scenery} from './m02bis-preload.js?v=chargement-1-sas-hd-1-poste-hd-1-etals-hd-1-soins-hd-1-helix-hd-1-tablier-hd-1-sas-lateral-1-parvis-hd-1-coffre-hd-1-quai-hd-1';
import {createM02RouteGuide,m02GuideGoal} from './m02bis-guide.js?v=route-1-sas-lateral-1';
import {attachM02PurposeProps} from './m02bis-purpose-props.js?v=usages-1';
import {recoverM02ServicePosition} from './m02bis-service-furniture.js?v=usages-1';
import {attachM02BuildingFinish} from './m02bis-building-finish.js?v=usages-1-soins-hd-1';
import {attachM02SectorFitout} from './m02bis-sector-fitout.js?v=continuite-2-helix-hd-1-tablier-hd-1-sas-lateral-1-parvis-hd-1-coffre-hd-1-quai-hd-1';
import {finishTransitDeck} from './m02bis-deck-finish.js?v=tablier-hd-3';
import {attachMarketJunction} from './m02bis-market-junction.js?v=halle-1';
import {attachM02ArrivalFitout} from './m02bis-arrival-fitout.js?v=quai-1-sas-hd-2';
import {createShadowControl} from './shadow-options.js';
import {createWorldShadows,localShadowMapsAllowed} from './world-shadows.js';
import {createSoftShadowCoverage} from './soft-shadow-coverage.js';
import {createPinkWarsTouch} from './level2-input.js?v=touch-2-visee-1';
import {createRebuiltCombatFeedback} from './rebuilt-combat-feedback-nano.js?v=nano-v2-1';
import {createHitFeedback} from './hit-feedback.js';
import {seatM02TowerApproach} from './m02bis-surface-stability.js?v=parvis-v60';
import {createStationRange} from './m01bis-range.js?v=recup-eclipse-1';
import {mountRebuiltViewmodel} from './rebuilt-fps-viewmodel.js';
import {arcBusy} from './arc-logic.js';
import {grappleAttached} from './grapple-logic.js';
import {touchAnalogSprint,playerTravelSpeed,travelScale,autoCoverCrouch} from './locomotion.js';
import {CROUCH_DROP,createM02bisMobility,resetM02bisMobility,rehearsalSuit,recordM02bisTravel,m02bisImpulse,m02bisMoveClear,updateM02bisMobility,xrCrouch} from './m02bis-mobility.js?v=paroi-2-sas-lateral-1-plafond-1-vault';
import {createHeroCapabilityAudio,heroFlightFlags} from './hero-capabilities.js';
import {m02bisKit} from './m02bis-kit-data.js';
import {captureM02bisKit,restoreM02bisKit,isolateM02bisSelection} from './m02bis-kit.js';
import {ArenaGame,traceEnemyHit,segmentBox} from './game-logic.js';
import {updateNanoForge} from './nano-forge.js';
import {createNanoForgeFX} from './nano-forge-fx.js?v=recherche-1';
import {createSuit6TargetLock} from './suit6-target-lock.js?v=guidage-2';
import {mountCombatHud} from './combat-hud.js?v=viseur214-charge-3';
import {m02bisRadioPower,attachRadioPigtail} from './m02bis-radio-detail.js';
import {mountMarketWheel,marketWheelAngle} from './m02bis-market-detail.js';
import {bindViewButton} from './view-options.js';
import {resolveM01View,keepM01View,m01Shoulder} from './m01bis-view.js';
import {mountMissionPause} from './mission-pause.js';
import {missionVRRequested} from './mission-view-continuity.js';
import {createM02bisPad} from './m02bis-gamepad.js?v=mobility-1-veille-1';
import {DOCK_CONTROL} from './m02bis-dock.js?v=usages-1';
import {showBisFinale,showBisXRFinale} from './m02bis-finale.js?v=campaign-sables-1';
import {M02_CAMPAIGN_KEY,M02_PREVIEW_KEY,readM02CampaignCheckpoint,validateM02CampaignSave} from './m02-campaign-checkpoint.js?v=usages-1-sas-lateral-1';
import {showMissionFailure} from './mission-failure.js';
import {TOWER_BADGE,TOWER_TRIGGER,VAULT_READER,VAULT_MODULE} from './m02bis-tower.js?v=usages-1';
import {TRANSIT_CONSOLE,transitRestore,transitSurface} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
import {makeStreetAtmosphere} from './m02bis-street-finish.js?v=pw-water-2';
import {createMissionCountdown,missionCountdown} from './mission-countdown.js';
import * as T from './vendor/three.webgpu.min.js';
import {WebGLRenderer} from './vendor/three.module.min.js';
import {GLTFLoader} from './vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/addons/libs/meshopt_decoder.module.js';
import {vesperGraphicsProfile,createCompatibleRenderer,renderPixelRatio,rendererBackend} from './renderer-policy.js';
import {attachM01bisMaterials} from './m01bis-materials.js?v=chargement-n02-1';
import {attachWestPatina} from './m01bis-west-weather.js?v=chargement-n02-1';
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
const officialState=official?await import('./m02-campaign-state.js?v=sables-route-1'):null;
const equipped=official?(await import('./nano-forge.js')).readNanoProfile(hero,storage).equippedSuit:1;
const p={...START,y:0}, keys=new Set(), stick={x:0,z:0};
const padInput=createM02bisPad(),motion=createM02bisMobility();
let mobilitySuit=official?equipped:rehearsalSuit(query);
const feet=()=>p.y+motion.elevation, eyeDrop=()=>motion.crouched?CROUCH_DROP:0;
let jumpPressed=false,crouchToggle=false,touchJump=false,vrLow=false,grappleSystem=null,grappleFX=null,arcFX=null,arcControl=null,bindArc=null;
function clearMobilityInput(){jumpPressed=crouchToggle=touchJump=false;}
let screenView=resolveM01View(location.search),changeView=()=>{},xr=null,pausedXR=false;
let rig=null,rigTask=null,standby,traceSight,gloves,shoulderClear=()=>()=>true;
let combatHud=null,touchControls=null,fireEdge=false,routeHint=null,routeHintStage=-1;
const pauseDialog=$('m02-pause-panel');
const hudGame=()=>encounter?.game??standby;

const saveKey=(official?M02_CAMPAIGN_KEY:M02_PREVIEW_KEY)+hero;
let stage=0,gate=0,seenIntro=false,ready=false,checkpointKit=null,preparation=null,verifiedMobility=null,failureUI=null;
let radioGate=0,radioReady=false,radioFailed=false;
let marketReady=false,marketFailed=false,marketGate=0,marketExit=0,encounter=null,combatFailed=false,firing=false;
let streetReady=false,streetFailed=false,patrolCleared=false,streetAtmosphere=null;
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
    Object.assign(p,{x:place?.x??s.x,z:place?.z??s.z,yaw:authored?.yaw??s.yaw,y:authored?.y??(s.stage>=12?transitRestore(s.x,s.z,s.y):0)});
    stage=authored?.stage??s.stage;gate=stage?1:0;seenIntro=Boolean(s.seenIntro);patrolCleared=Boolean(s.patrolCleared);checkpointKit=m02bisKit(s.kit,hero);choice=['escort','proof'].includes(s.choice)?s.choice:null;if(stage===22&&!choice)stage=21;
   }
  }
 }
}catch{}
function validHighSave(s){return s.stage>=12&&transitRestore(s.x,s.z,s.y)>0;}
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
const lines=id=>linesFor(id,hero).map(l=>l.speaker.name+' : '+l.text);
function show(title,stamp,entries){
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
function nearbyGuardPart(){
 if(stage<15||stage>=21||combatFailed)return null;
 return ordreGuards?.near(encounter?.game,{x:p.x,z:p.z,elevation:feet()});
}
function guardNotice(message){
 if(!guardToastElement)return;
 guardToastElement.textContent=message;
 guardToastElement.hidden=false;guardToastUntil=guardTime+2.7;
}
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
 const electronics=nearbyGuardPart();
 if(electronics&&ordreGuards.collect(electronics.id)){guardNotice('Pièce électronique récupérée');update();return;}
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
 if(radioReady&&stage===4&&near(p,BATTERY)){stage=5;save();update();return;}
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
 if(!encounter?.activeAt(p))return;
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
 combatHud.update(game,{journalPosition:p,combatActions:combat,capabilities:{level:official?game.suitStats?.level:mobilitySuit,
   grapple:!!grappleSystem&&game.state==='playing'&&stage<21,arc:!!arcControl&&!!game.arcEnabled&&combat,lock:official&&combat}});

 const guidance=routeHintStage===stage?routeHint:null;
 combatHud.setObjective({label:'MISSION 02',detail:STAGES[stage],guided:!!guidance,guidance});
 combatHud.setContext(action.hidden?'':action.textContent);
}
function tickExplorationReload(dt){
 const game=hudGame();
 if(!game||encounter?.activeAt(p)||game.reloadRemaining<=0)return;
 game.reloadRemaining=Math.max(0,game.reloadRemaining-dt);
 if(game.reloadRemaining===0){game.refillWeapon();save();}
}
function update(){
 $('objective').textContent=STAGES[stage];
 const crank=stage===8&&marketReady&&!encounter?.hold&&near(p,CRANK);
 const inFight=stage>=7&&p.x<11.38&&p.z>=80.42&&(stage<9||stage===9&&encounter?.game.enemies.length)||stage===11&&p.z<79.27&&!patrolCleared||(stage===15||stage===18&&encounter?.game.enemies.length)&&p.z< -75.0||dockFight();
 $('combat').hidden=!inFight||!encounter;
 $('combat').textContent=encounter?`INTÉGRITÉ ${Math.ceil(encounter.game.player.hp)} · ${encounter.game.ammo[encounter.game.weaponIndex]}`:'';
 $('fire').hidden=!!touchControls?.root||(!official&&(!inFight||!encounter))||combatFailed||stage>=21;
 const clinic=streetReady&&stage===10&&near(p,STREET_CLINIC),terminal=streetReady&&stage===11&&patrolCleared&&near(p,STREET_TERMINAL);
 const battery=radioReady&&stage===4&&near(p,BATTERY),radio=radioReady&&stage>=5&&near(p,RADIO);
 const electronics=nearbyGuardPart();
 const carnet=veilleReady()&&stage>=2&&near(p,CUISINE),poste=nearPoste();
 action.hidden=!electronics&&seenIntro&&!carnet&&!poste&&!(stage>=2&&canRead(p))&&!battery&&!radio&&!crank&&!combatFailed&&!clinic&&!terminal&&!bridgeAction()&&!towerAction()&&!badgeAction()&&!vaultReader()&&!vaultModule()&&!dockAction();
 action.textContent=electronics?'Récupérer la pièce électronique':seenIntro&&carnet?'Lire le carnet de la cuisine':seenIntro&&poste?(stage<5?'Examiner le poste de veille':'Utiliser le poste de veille'):dockAction()?'Bloquer le convoi':vaultReader()?'Présenter le badge au lecteur':vaultModule()?'Prendre le module de décryptage':badgeAction()?'Prendre le badge du Directoire':bridgeAction()?'Consulter la passerelle':towerAction()?'Ouvrir le sas de la tour':combatFailed?'Reprendre au point de contrôle':crank?'Tourner la manivelle':clinic?'Identifier le poste de soins':terminal?'Consulter le terminal HELIX':!seenIntro?'Écouter le briefing':battery?'Raccorder les batteries':radio?(stage===5?'Allumer la radio':'Réécouter la transmission'):'Lire le registre';
 refreshCombatHud();
}
function next(){
 const i=step(stage,p);
 if(i!==stage){stage=i;save();}
 update();
}
let audioContext=null,combatAudio=null,audioLoad=null;
const mobilityAudio=createHeroCapabilityAudio(()=>audioContext);
let combatSound=true;try{combatSound=JSON.parse(localStorage.getItem('rosee-settings')||'{}').sound!==false;}catch{}
function unlockCombatAudio(){
 if(!combatSound)return;
 try{
  const Context=window.AudioContext||window.webkitAudioContext;if(!Context)return;
  audioContext??=new Context();if(audioContext.state==='suspended')void audioContext.resume().catch(()=>{});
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
const companion=createCampaignPlayerCompanion(T,scene,hero);scene.background=new T.Color(0x171a20);scene.fog=new T.FogExp2(0x171a20,.019);
scene.add(new T.HemisphereLight(0xe4f0e9,0x535947,1.19));
const fill=new T.DirectionalLight(0xfaf2d8,1.30);fill.position.set(-5,12,8);scene.add(fill);
function point(color,w,d,x,y,z){const obj=new T.PointLight(color,w,d,2);obj.position.set(x,y,z);scene.add(obj);return obj;}
const cab=point(0xfad6a4,36,8,43,2.80,91.36);
const tunnel=point(0xf3bacc,32,8.2,38,2.58,92.03);
const conduitNear=point(0xc9f0e2,23,7.3,36.12,2.80,91.13);
const conduitMid=point(0xc5ede3,26,8.1,31.68,2.80,92.9);
const conduitFar=point(0xf3dbbb,24,7.8,26.65,2.80,91.13);
const hall=point(0xf8e2ce,42,10,20.6,2.69,92.02);
const clinic=point(0xddece4,20,10.5,20,2.47,85.10);
const wardLight=point(0xccede4,16,6.7,17.22,2.87,85.48);
const registerLight=point(0xffe6bc,4.0,2.8,22.28,1.235,83.57);
const radioGlow=point(0xe4cdb0,21,8.5,33.2,2.17,85.94);
const radioBay=point(0xd1e8d9,14,5.6,29.52,2.183,87.44);
const radioScreen=point(0xf4e8d4,31,5.1,32.07,2.38,81.29);
const marketWarm=point(0xddd0c2,102,22,-19,4.11,87);
const marketPink=point(0xda9bb8,79,18,-3.3,4.54,94.1);
const marketCounter=point(0xe4c89e,74,8.2,1.61,4.44,94.67);
const marketUp=point(0xa6cde3,262,24,-8,7.60,89.3);
const marketThreshold=point(0xf4ddae,15,5.4,11.44,2.45,90.66);
const corridorThreshold=point(0xd0e7dc,10,5.1,12.66,2.43,93.32);
const marketCrankLight=point(0xffcf8f,70,7.1,4.66,2.88,80.98);
let marketWheel=null;
const streetCool=point(0x9bdce8,103,20,7.8,4.52,71.4);
const streetAmber=point(0xe9a46e,155,22,-7.2,4.52,53);
const shelterLight=point(0xbcf3ef,39,9,-4.4,2.77,53.42);
const careDesk=point(0xffe6bc,4.3,2.8,-2.20,1.35,52.90);
const bridgeLamp=point(0xe4ddca,53,10,1.5,13.4,-18.45);
const towerLamp=point(0xffad6e,105,14,-5,3.8,-60.0);
const transitInset=point(0xbdedf0,38,7,-5,3.68,-65.4);
const dockCool=point(0xb7e2f1,215,22,22.7,6.6,-90.5);
const dockWarm=point(0xe4cbb0,153,19,37.4,6.3,-87.5);
const dockSignal=point(0xea6e65,58,8,44.3,4.4,-89.9);
const convoyTunnel=point(0xc0e7dc,67,13,48.20,5.61,-89.31);
const vaultCold=point(0x9eddeb,136,18,-22.3,4.36,-87.5);
const vaultFar=point(0xee886d,98,13,-34.2,3.47,-93.8);
const parvisGlow=point(0xe4c6b0,109,18,-2.5,4.00,-79.2);
const hallGlow=point(0xafdfef,184,19,-4.5,5.56,-87.7);
const hallAlarm=point(0xe3867b,102,13,7.3,4.08,-91.1);
const skyWash=new T.DirectionalLight(0xb9c7e4,0);skyWash.position.set(6,12,4);scene.add(skyWash);
const camera=new T.PerspectiveCamera(63,1,.065,65);
let fpsView=null,fpsAim=false;
function lighting(x,z){
 cab.visible=x>34.5&&z>88;
 tunnel.visible=x>25&&z>88;
 const inArrival=x>16&&z>87;
 for(const lamp of [conduitNear,conduitMid,conduitFar])lamp.visible=inArrival&&Math.abs(x-lamp.position.x)<13;
 hall.visible=x<29&&z>85;
 clinic.visible=x<28&&z<94;
 wardLight.visible=registerLight.visible=x>11.8&&x<28.4&&z>79.7&&z<91.7;
 radioGlow.visible=radioReady&&x>28&&x<40.25&&z>79.7&&z<91.8;
 radioScreen.visible=radioGlow.visible&&stage>=5&&z<86.6;
 radioBay.visible=radioGlow.visible&&z>83.6;
 if(radioGlow.visible)radioGlow.intensity=stage>=5?21:15;
 if(radioScreen.visible)radioScreen.intensity=stage>=6?31:16;
 marketWarm.visible=stage>=6&&marketReady&&x<2&&z>=78.05;
 marketPink.visible=stage>=6&&marketReady&&x<15&&z>=78.05;
 marketCounter.visible=stage>=6&&marketReady&&Math.abs(x-1.6)<12&&z>85&&z<97;
 marketUp.visible=stage>=6&&marketReady&&x<10&&z>=78.05;
 const portalRegion=x>=3&&x<=21&&z>86.9&&z<97;
 corridorThreshold.visible=portalRegion&&x>11;
 marketThreshold.visible=portalRegion&&marketReady&&(x<11.85||marketGate>.14);
 marketCrankLight.visible=marketReady&&z>=79.1&&z<88.0&&x>-.5&&x<11.61;
 if(marketCrankLight.visible){marketCrankLight.intensity=encounter?.hold?.name==='grille'?86:70;}
 const indoors=towerReady&&z< -82.15;
 const street=streetReady&&z<79.44&&!indoors;
 streetCool.visible=streetAmber.visible=street;skyWash.intensity=street?1.09:0;
 if(streetAtmosphere){streetAtmosphere.group.visible=street;if(street)streetAtmosphere.update(x,z,performance.now()/1000);}
 bridgeLamp.visible=transitReady&&Math.abs(z+18)<13;
 towerLamp.visible=transitReady&&z<-45&&z>-71;
 parvisGlow.visible=towerReady&&z< -71&&z>-85;
 hallGlow.visible=hallAlarm.visible=towerReady&&z< -80.8&&x> -18;
 dockCool.visible=dockWarm.visible=dockSignal.visible=dockReady&&x>11&&z< -82;
 convoyTunnel.visible=dockReady&&x>36&&z< -82&&convoyGate>.12;
 vaultCold.visible=vaultFar.visible=vaultReady&&z< -81&&x< -12;
 transitInset.visible=transitReady&&transitGate>.85&&z<-54;
 shelterLight.visible=street&&Math.abs(z-53)<15;
 careDesk.visible=street&&Math.abs(z-53)<7&&x<3.8;
 if(street){const anchor=Math.round((z-53)/16.5)*16.5+53;streetCool.position.z=anchor-2.6;streetAmber.position.z=anchor+5.0;}
 if(tunnel.visible)tunnel.position.x=x>34.2?37.1:29.3;
}
function cameraFor({now=0,dt=0,moving=false,sprint=false,fire=false}={}){
 lighting(p.x,p.z);
 const model=rig?.model;
 if(xr?.active){fpsView?.update(hudGame(),{visible:false});if(model)model.root.visible=false;xr.syncPose();return;}
 camera.rotation.set(p.pitch,p.yaw,0,'YXZ');
 if(screenView==='third'&&model){
  const pose=m01Shoulder(p,feet()-eyeDrop(),shoulderClear(),end=>playerCover.cameraEnd(end));
  camera.position.set(pose.x,pose.y,pose.z);
  model.root.visible=pose.showHero;model.root.position.set(p.x,feet(),p.z);playerCover.place(model.root);model.root.rotation.y=playerCover.yaw(p.yaw);
  const game=hudGame();
  if(game&&model.weapon!==game.weaponIndex)model.setWeapon(game.weaponIndex);
  const level=official?game?.suitStats?.level??mobilitySuit:mobilitySuit>1?mobilitySuit:game?.hideoutArmorLevel;
  if(level&&model.equipmentLevel!==level)model.setLevel(level);
  if(pose.showHero&&dt)model.animate(now,moving,p.pitch,0,Number(fire&&!arcBusy(game?.arc)),dt,{sprint,vx:motion.velocity.x,vz:motion.velocity.z,firing:!!fire,airborne:!motion.grounded,verticalSpeed:motion.verticalSpeed,crouched:motion.crouched,...heroFlightFlags({...motion,arcActive:game?.player.arcActive}),...tpsAimFrame(T,{camera,enabled:true,aiming:fpsAim||fire,game})});
 }else{camera.position.set(p.x,1.68+feet()-eyeDrop(),p.z);if(model)model.root.visible=false;}
 fpsView?.update(hudGame(),{dt,aim:fpsAim,moving,firing:fire,visible:screenView==='fps'&&stage<21&&!combatFailed});
}
function loadRig(){
 if(rigTask)return rigTask;
 rigTask=Promise.all([import('./level2-player.js'),import('./hands.js'),import('./game-logic.js'),import('./sight-line.js')])
 .then(async ([avatars,hands,engine,sight])=>{
  rig=await avatars.installPinkWarsSoldier(T,scene,hero,{});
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
 const profile=vesperGraphicsProfile(environment,readMissionQuality(query,undefined,/Win/i.test(navigator.platform)&&navigator.maxTouchPoints>1?'auto':'low'),{renderer:query.get('renderer'),immersive});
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
 renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder),textureLoader=new T.TextureLoader();
 const surfaceLow=profile.artQuality==='low';
 // Start the compact shared asset alongside the existing preload; no pop-in
 // once this chapter gives the player control. Isolate a missing optional asset.
 if(official){
  ordreGuards=createM02OrdreGuards(T,scene,{low:surfaceLow,hero,storage});
  guardToastElement=document.createElement('div');guardToastElement.hidden=true;
  guardToastElement.id='ordre-notice';guardToastElement.setAttribute('role','status');
  document.body.append(guardToastElement);
 }
 const routeWarmup={ready:0,total:Object.keys(M02_SCENERY).length,textureFallback:[]};
 const pendingSceneLabels=new Set(Object.values(M02_SCENERY).map(([label])=>label));
 function reportProgress({ready,total,label}){
  routeWarmup.ready=ready;routeWarmup.total=total;
  pendingSceneLabels.delete(label);
  $('m02-load-progress').max=total;$('m02-load-progress').value=ready;
  $('m02-load-operating').textContent=ready+' / '+total+' secteurs prêts';
  const rest=[...pendingSceneLabels],extra=rest.length>2?' + '+(rest.length-2):'';
  $('m02-load-detail').textContent=rest.length?'En cours : '+rest.slice(0,2).join(', ')+extra:ready===total?'Tous les décors sont prêts.':'Vérification du chargement…';
 }
 function prepareSurfaces(area,id){
  return settleM02Surfaces(allowApply=>Promise.all([
   attachM01bisMaterials(T,area,{loader:textureLoader,low:surfaceLow,allowApply}).ready,
   attachWestPatina(T,area,{loader:textureLoader,allowApply})
  ])).then(r=>{if(r.usedFallback)routeWarmup.textureFallback.push(id);});
 }
 const {scene:model}=await m02Scene(loader,'arrival').catch(()=>{throw Object.assign(Error('Modèle d’arrivée indisponible'),{missing:[M02_SCENERY.arrival[0]]});});
 scene.add(model);const geometryRoots=[model];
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
 }):null;
 function knifeDeck(x,z,y){
  if(stage<12||!transitReady)return null;
  const h=transitSurface(x,z,.10);
  return h!==null&&h>.085&&h<=y+.10?h:null;
 }
 let openRangeGame=null,shots=0,impacts=0;
 const kinematic=[],radioSas=[],plug=[],screens=[],frequency=[],benchLight=[],chargeLights=[],marketEntry=[],marketExitMesh=[];
 model.traverse(o=>{if(o.name.startsWith('MarketEntry_'))marketEntry.push([o,o.position.y]);if(o.name.startsWith('LiftLeaf_'))kinematic.push([o,o.position.y]);if(o.name.startsWith('RadioSas_'))radioSas.push([o,o.position.y]);});
 if(!kinematic.length)throw Error('Vantail du monte-charge introuvable');
 const arrivalFitout=attachM02ArrivalFitout(T,model,{low:surfaceLow});
 const marketJunction=attachMarketJunction(T,model);
 const sectorFitout={},buildingPass={},purposePass={};
 function buildShell(area,id){const exterior=attachM02BuildingFinish(T,area,id);buildingPass[id]=exterior.children.length;}
 buildShell(model,'arrival');
 function fitout(area,id){sectorFitout[id]=attachM02SectorFitout(T,area,id);buildShell(area,id);const props=attachM02PurposeProps(T,area,id);if(props)purposePass[id]=props.children.length;}
 function updateSectorFitout(){
  const hold=encounter?.hold;
  sectorFitout.market?.setPhase(marketExit>=.97?'open':hold?.name==='grille'||stage>=9?'active':'idle');
  sectorFitout.street?.setPhase(stage>=12?'open':stage>=10?'active':'idle');
  sectorFitout.transit?.setPhase(transitGate>=.98?'open':stage>=13?'active':'idle');
  sectorFitout.tower?.setPhase(vaultGate>=.98?'open':stage>=17?'active':'idle');
  sectorFitout.vault?.setPhase(stage>=19?'open':stage>=18?'active':'idle');
  sectorFitout.dock?.setPhase(convoyGate>=.98?'open':hold?.name==='quai'||stage>=20?'active':'idle');
 }
 marketJunction.setGate(0,false);
 await prepareSurfaces(model,'arrival');
 function setGate(n){gate=n;for(const [o,y] of kinematic)o.position.y=y+2.68*n;arrivalFitout.setGate(n);}
 let radioTask=null,plugProgress=0,powerPhase=-1,radioTail=null;
 function setRadioGate(n){radioGate=n;for(const [o,y] of radioSas)o.position.y=y+2.70*n;}
 function showRadioPower(t){
  const {receiver:level,work,station}=m02bisRadioPower(stage);
  if(t===plugProgress&&powerPhase===level)return;
  plugProgress=t;powerPhase=level;
  for(const [o,x] of plug)o.position.x=x-.20*t;
  for(const [m,e] of screens)m.emissiveIntensity=e*level;
  for(const [m,e] of benchLight)m.emissiveIntensity=e*work;
  for(const n of frequency)n.visible=station;
  for(const [m,e] of chargeLights)m.emissiveIntensity=e*(stage>=5?Math.max(0,Math.min(1,(t-.82)/.17)):0);
  radioTail?.update(t);
 }
 function loadRadio(){
  return radioTask??=(async()=>{
   const {scene:room}=await m02Scene(loader,'radio');
   room.traverse(o=>{
    if(o.name.startsWith('Plug02_'))plug.push([o,o.position.x]);
    if(o.name.startsWith('RadioSignal02_'))frequency.push(o);
    const targets=o.name.startsWith('RadioEcrans02_')?screens:o.name.startsWith('RadioTravail02_')?benchLight:o.name.startsWith('RadioCharge02_')?chargeLights:null;
    if(targets)o.traverse(f=>{if(f.isMesh&&f.material.emissive?.getHex()!==0&&f.material.emissiveIntensity>0&&!targets.some(q=>q[0]===f.material))targets.push([f.material,f.material.emissiveIntensity]);});
   });
   if(!radioSas.length||!plug.length||!screens.length)throw Error('Éléments cinématiques radio absents');
   await prepareSurfaces(room,'radio');
   radioTail=attachRadioPigtail(T,room);buildShell(room,'radio');scene.add(room);geometryRoots.push(room);
   veilleProps=buildVeilleProps(T);scene.add(veilleProps.group);geometryRoots.push(veilleProps.group);veilleProps.update(stage,0,veilleLines());
   radioReady=true;showRadioPower(stage>=5?1:0);
  })().catch(error=>{
    radioFailed=true;console.error('Local radio indisponible',error);
    $('status').textContent='Local radio indisponible. Recharge la page pour réessayer.';
  });
 }

 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(renderPixelRatio(profile,devicePixelRatio,innerWidth,innerHeight));renderer.setSize(innerWidth,innerHeight,false);}
 window.addEventListener('resize',resize);resize();
 let marketTask=null,encounterFactory=null,marketVisuals=null,marketWarmAt=0,marketWarmed=false;
 function setMarketGate(n){marketGate=n;for(const [o,y] of marketEntry)o.position.y=y+2.86*n;marketJunction.setGate(n,marketReady);}
 function setMarketExit(n){marketExit=n;for(const [o,y] of marketExitMesh)o.position.y=y+3.16*n;}
 let dropBadge=()=>{};
 function initFight(){
  if(encounter||stage<7||!encounterFactory)return;
  encounter=encounterFactory({T,hero,scene,visuals:marketVisuals,renderLegacyBolts:!official,feedback,stage:()=>stage,hooks:{
    cleared(){if(stage===7){stage=8;save();update();}},
    opened(){if(stage===8){stage=9;save();update();}},
    failed(){combatFailed=true;firing=false;update();
     if(official&&!xr?.active&&!failureUI)failureUI=showMissionFailure({onResume:()=>{const url=new URL(location.href);url.searchParams.set('resume','1');location.replace(url);},onHome:()=>location.assign($('precedent').href)});
    },
    streetStage(i,reason,state){stage=10+i;patrolCleared=state.patrolCleared;save();update();},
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
  claimVeilleReward();
 }
 function loadMarket(){
  return marketTask??=(async()=>{
   const [glb,script]=await Promise.all([m02Scene(loader,'market'),import('./m02bis-market-play.js?v=usages-1-sas-lateral-1-patrouille-fluide-1-eclaireurs-prepares-1')]);
   const room=glb.scene;
   room.traverse(o=>{if(o.name.startsWith('MarketExit_'))marketExitMesh.push([o,o.position.y]);});
   if(!marketEntry.length||!marketExitMesh.length)throw Error('Éléments cinématiques du marché absents');
   await prepareSurfaces(room,'market');
   // Keep the walkable slab slate-gray under the warm stall lamps.
   const marketSlab=new Set();
   room.traverse(o=>{if(o.isMesh&&o.material?.name==='Patine du béton fracassé · dalle de service')marketSlab.add(o.material);});
   for(const material of marketSlab){material.color.setHex(0x6a7580);material.roughness=.91;material.metalness=0;material.needsUpdate=true;}
   marketWheel=mountMarketWheel(T,room);fitout(room,'market');scene.add(room);geometryRoots.push(room);encounterFactory=script.createMarketEncounter;marketVisuals=script.makeM02MarketVisuals(T);marketReady=true;
  })().catch(error=>{
   marketFailed=true;console.error('Marché couvert indisponible',error);
   $('status').textContent='Marché indisponible. Recharge la page pour réessayer.';
  });
 }
 let streetTask=null,transitTask=null,towerTask=null,vaultTask=null,dockTask=null;
 const streetClosure=[],transitLeaf=[],vestibuleWall=[],towerLeaf=[],vaultLeaf=[],badge=[],vaultModuleMeshes=[],dockWall=[],convoyLeaf=[];
 function loadStreet(){
  return streetTask??=(async()=>{
   const {scene:area}=await m02Scene(loader,'street');
   await prepareSurfaces(area,'street');
   // The open shelter catches the warm street lamps: grade its resin only,
   // keeping the avenue and the separate arrival clinic untouched.
   const careResin=new Set();
   area.traverse(o=>{if(o.isMesh&&o.material?.name==='Résine minérale · sol continu des Épars')careResin.add(o.material);});
   for(const material of careResin){material.color.setHex(0x465f7e);material.roughness=.91;material.needsUpdate=true;}
   area.traverse(o=>{if(o.name.startsWith('TransitBouchon02'))streetClosure.push(o);});
   if(!streetClosure.length)throw Error('Fermeture de la rue absente');
   fitout(area,'street');scene.add(area);geometryRoots.push(area);streetAtmosphere=makeStreetAtmosphere(T,profile.artQuality==='low',!!renderer.backend?.isWebGPUBackend);scene.add(streetAtmosphere.group);streetReady=true;
  })().catch(error=>{
   streetFailed=true;console.error('Rue des Bas-Niveaux indisponible',error);
   $('status').textContent='Rue indisponible. Recharge la page pour réessayer.';
  });
 }
 function setTransitGate(n){transitGate=n;for(const [o,y] of transitLeaf)o.position.y=y+4.0*n;}
 function loadTransit(){
  return transitTask??=(async()=>{
   const {scene:area}=await m02Scene(loader,'transit');
   await prepareSurfaces(area,'transit');
   finishTransitDeck(T,area,{low:surfaceLow});
   area.traverse(o=>{if(o.name.startsWith('TransitFond02'))vestibuleWall.push(o);if(o.name.startsWith('TransitVantail02'))transitLeaf.push([o,o.position.y]);});
   if(!transitLeaf.length||!vestibuleWall.length)throw Error('Vantail de la tour absent');
   fitout(area,'transit');scene.add(area);geometryRoots.push(area);
   transitReady=true;
  })().catch(error=>{
   transitFailed=true;console.error('Passerelles indisponibles',error);
   $('status').textContent='Passerelles indisponibles. Recharge la page pour réessayer.';
  });
 }
 function setTowerGate(n){towerGate=n;for(const [o,y] of towerLeaf)o.position.y=y+4.4*n;}
 function loadTower(){
  return towerTask??=(async()=>{
   const {scene:area}=await m02Scene(loader,'tower');
   seatM02TowerApproach(area);
   await prepareSurfaces(area,'tower');
   // Keep the plinth and hall floors cool gray under the warm exterior
   // fixtures. Reuse the hall maps for the parvis without another fetch.
   const paving=new Set(),hallFloor=new Set();
   area.traverse(o=>{
    if(!o.isMesh)return;const m=o.material;
    if(m?.name==='Directoire · béton gris du parvis')paving.add(m);
    if(m?.name==='Carrelage technique · granit de la tour')hallFloor.add(m);
   });
   const ref=[...hallFloor][0];
   for(const m of hallFloor){m.color.setHex(0x546978);m.roughness=.85;m.needsUpdate=true;}
   for(const m of paving){
    if(ref?.map){m.map=ref.map;m.normalMap=ref.normalMap;m.roughnessMap=ref.roughnessMap;m.normalScale.set(.27,.27);}
    m.color.setHex(0x576674);m.roughness=.91;m.needsUpdate=true;
   }
   area.traverse(o=>{if(o.name.startsWith('QuaiMembrane02'))dockWall.push(o);if(o.name.startsWith('TourPorte02'))towerLeaf.push([o,o.position.y]);if(o.name.startsWith('CoffrePorte02'))vaultLeaf.push([o,o.position.y]);if(o.name.startsWith('TourBadge02'))badge.push(o);});
   if(!towerLeaf.length||!badge.length||!vaultLeaf.length||!dockWall.length)throw Error('Vantail ou badge du poste de contrôle absent');
   fitout(area,'tower');scene.add(area);geometryRoots.push(area);
   dropBadge=()=>{for(const o of badge)o.visible=stage<17;};
   towerReady=true;dropBadge();
  })().catch(error=>{
   towerFailed=true;console.error('Tour indisponible',error);
   $('status').textContent='Tour indisponible. Recharge la page pour réessayer.';
  });
 }
 function setVaultGate(n){vaultGate=n;for(const [o,y] of vaultLeaf)o.position.y=y+3.45*n;}
 function loadVault(){
  return vaultTask??=(async()=>{
   const {scene:area}=await m02Scene(loader,'vault');
   await prepareSurfaces(area,'vault');
   area.traverse(o=>{if(o.name.startsWith('CoffreModule02_')){o.visible=stage<19;vaultModuleMeshes.push(o);}});
   fitout(area,'vault');scene.add(area);geometryRoots.push(area);vaultReady=true;
  })().catch(error=>{
   vaultFailed=true;console.error('Coffre indisponible',error);
   $('status').textContent='Coffre indisponible. Recharge la page pour réessayer.';
  });
 }
 function setConvoyGate(n){convoyGate=n;for(const [o,y] of convoyLeaf)o.position.y=y+5.9*n;}
 function loadDock(){
  return dockTask??=(async()=>{
   const {scene:area}=await m02Scene(loader,'dock');
   await prepareSurfaces(area,'dock');
   area.traverse(o=>{if(o.isMesh&&o.material?.name==='Béton gris · dalle de manutention du quai'){
    const m=o.material;m.color.setHex(0x687987);m.roughness=.91;m.needsUpdate=true;
   }});
   area.traverse(o=>{if(o.name.startsWith('PorteConvoi02'))convoyLeaf.push([o,o.position.y]);});
   if(!convoyLeaf.length)throw Error('Porte du convoi absente');
   fitout(area,'dock');scene.add(area);geometryRoots.push(area);
   dockReady=true;
  })().catch(error=>{
   dockFailed=true;console.error('Quai indisponible',error);
   $('status').textContent='Quai indisponible. Recharge la page pour réessayer.';
  });
 }
 function initStreet(){
  if(streetReady&&stage>=10&&stage<=14&&encounter)encounter.streetStart(stage,p,patrolCleared);
 }
 let closureStage=-1,dockActivated=false;
 function syncRouteEdges(){
  if(closureStage===stage)return;
  closureStage=stage;const links=m02RouteEdges(stage);
  for(const module of vaultModuleMeshes)module.visible=stage<19;
  for(const [elements,open] of [[streetClosure,links.transit],[vestibuleWall,links.tower],[dockWall,links.dock]]){
   for(const element of elements)element.visible=!open;
  }
 }
 function activateDock(){
  if(stage<19||dockActivated||!dockReady||!encounter)return;
  dockActivated=true;encounter.enableDock(p);
 }
 await warmM02Scenery({
  radio:{load:loadRadio,isReady:()=>radioReady},
  market:{load:loadMarket,isReady:()=>marketReady},
  street:{load:loadStreet,isReady:()=>streetReady},
  transit:{load:loadTransit,isReady:()=>transitReady},
  tower:{load:loadTower,isReady:()=>towerReady},
  vault:{load:loadVault,isReady:()=>vaultReady},
  dock:{load:loadDock,isReady:()=>dockReady}
 },{limit:surfaceLow?2:3,onProgress:reportProgress});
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
 let time=0,pending=false,failed=false,raf=0,endingXR=false;
 function failFrame(e){failed=true;console.error(e);$('status').textContent='Rendu interrompu. Recharge la page.';}
 scene.updateMatrixWorld(true); // the first frame already has the eight completed sector roots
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
 function draw(){
  if(pending)return;
  updateShadows({x:p.x,z:p.z,elevation:feet(),crouched:motion.crouched});
  try{
   const r=renderer.renderAsync?renderer.renderAsync(scene,camera):renderer.render(scene,camera);
   if(r?.then){pending=true;r.catch(failFrame).finally(()=>{pending=false;});}
  }catch(e){failFrame(e);}
 }
 const held=(...k)=>Number(k.some(x=>keys.has(x)));
 function pollPad(dt){
  let device;try{device=Array.from(navigator.getGamepads?.()||[]).find(g=>g?.connected&&g.axes?.length>=4);}catch{}
  const openDialog=pauseDialog?.open?pauseDialog:failureUI?.open?failureUI:dialog;
  const controls=padInput.poll(device,{menu:openDialog.open,hidden:document.hidden,dt});
  if(controls.pause){toggleM02Pause();return {...controls,fire:false,jump:false,jumpPressed:false};}
  if(controls.charge)hudAction('charge');
  if(openDialog.open){
   // Une boîte qui sait se piloter elle-même (clavier du poste de veille) reçoit les quatre directions.
   if(openDialog.padNav)openDialog.padNav(controls);
   else if(controls.previous||controls.next){
    const choices=[...openDialog.querySelectorAll('button:not(:disabled),a[href]')];
    const current=choices.indexOf(document.activeElement);
    const next=current<0?(controls.previous?choices.length-1:0):(current+(controls.previous?-1:1)+choices.length)%choices.length;
    choices[next]?.focus();
   }
   if(controls.action&&openDialog.contains(document.activeElement)&&document.activeElement.matches('button,a[href]'))document.activeElement.click();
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
 function showRouteGuide(now){
  const flags=gates();
  const enabled=official&&ready&&!xr?.active&&!dialog.open&&!pauseDialog?.open&&!combatFailed&&!document.hidden;
  const goal=enabled?m02GuideGoal(stage,p,{flags,patrolCleared,hold:encounter?.hold?.name,enemies:encounter?.game.enemies.length??0}):null;
  routeHintStage=stage;routeHint=routeGuide.update(now,p,goal,flags);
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
  if(!xr?.active)queueFrame();
  const dt=time?Math.min(.066,Math.max(0,(now-time)/1000)):0;time=now;
  let controls=null;
  if(xr?.active){
   refreshCombatHud();
   const g=currentGame();Object.assign(g.player,{x:p.x,z:p.z,elevation:feet(),crouched:motion.crouched});
   const space=renderer.xr.getReferenceSpace();
   const localHeight=space?xrFrame.getViewerPose(space)?.transform.position.y:undefined;
   vrLow=xrCrouch(vrLow,localHeight);
   controls=xr.input(xrFrame,dt);
   if(controls?.interact&&!pausedXR&&!xr.reading&&!action.hidden)interact();
   if(pausedXR||xr.reading){syncArc();arcFX?.update(encounter?.game,dt);grappleSystem?.tick(dt,{paused:true});grappleFX?.update(grappleSystem.game,dt);mobilityAudio.stop();if(radioReady&&stage>=5)showRadioPower(Math.min(1,plugProgress+dt*2.7));lighting(p.x,p.z);draw();return;}
  }
  if(stage<7&&!pending&&!xr?.active&&!dialog.open&&!pauseDialog?.open&&!marketWarmed&&marketVisuals&&now>=marketWarmAt){
   marketWarmAt=now+120;marketWarmed=!marketVisuals.warmOne();
  }
  syncRouteEdges();activateDock();
  if(gate<1)setGate(Math.min(1,gate+dt*.88));
  if(radioReady&&stage>=3&&radioGate<1&&Math.hypot(p.x-34,p.z-90)<3.05)setRadioGate(Math.min(1,radioGate+dt*1.35));
  if(radioReady&&stage>=5)showRadioPower(Math.min(1,plugProgress+dt*2.7));
  veilleProps?.update(stage,now*.001,veilleLines());
  if(stage>=6&&marketReady&&marketGate<1&&Math.hypot(p.x-12,p.z-92)<3.05)setMarketGate(Math.min(1,marketGate+dt*1.35));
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
   if(market&&(motion.mantle||wantsPlayerMantle(motion,{forward:-z,lateral:x,jumpEdge:heldEdge,steady:motion.mantleBlocked}))){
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
   if(!vaultMoved&&!tetherMoved)updateM02bisMobility(motion,p,dt,{
    jump,jumpPressed:jumpEdge,
    crouchToggle:!!pad?.crouchToggle||crouchToggle,physicalCrouch:xr?.active?vrLow:null,sprinting:sprint,stage,suit:mobilitySuit,verified:verifiedMobility,ceilingProbe:chapterCeiling
   });
   jumpPressed=crouchToggle=false;
   if(oldCrouched!==motion.crouched)crouchBtn.setAttribute('aria-pressed',String(motion.crouched));
   const v=playerTravelSpeed({crouched:motion.crouched,sprint:!!(pad?.sprint||touchSprint||held('ShiftLeft','ShiftRight')),runBlend:pad?.move.runBlend??0,xr:controls?{runBlend:controls.runBlend,sprintGrip:controls.sprintGrip,aim:controls.aim}:null})*(controls?1:travelScale({touch:!!((phone?.x??stick.x)||(phone?.z??stick.z)),gamepad:!!(pad?.move.x||pad?.move.z)}));
   const speed=v*(verifiedMobility?.movement??1)*dt/Math.max(1,Math.hypot(x,z)),yaw=controls?.moveYaw??p.yaw;
   const slide=motion.slideTravel,impulse=tetherMoved?null:m02bisImpulse(motion,dt);
   const flags=gates(),[shutter,...doors]=flags;
   const coverMove=playerCover.step({...p,elevation:feet(),grounded:motion.grounded,sliding:motion.sliding},hudGame()?.obstacles??[],{
    dt,x,z,yaw,allow:screenView==='third'&&!!rig&&!xr?.active&&!tetherMoved&&!vaultMoved&&stage<21,jump:jump||jumpEdge,aim:fpsAim||shooting,radius:.27,
    clear:p.y<=.085?(px,pz,r)=>canOccupy(px,pz,shutter,r,...doors):null});
   if(coverMove?.newYaw!=null)p.yaw=coverMove.newYaw;
   motion.crouched=autoCoverCrouch(motion,coverMove,{crouched:motion.crouched});
   if(coverMove){
    move(p,coverMove.vx*dt,coverMove.vz*dt,...flags,(px,pz,floor)=>m02bisMoveClear(motion,stage,px,pz,floor,chapterCeiling));
   }else if(!vaultMoved&&!tetherMoved&&(x||z||slide||impulse)){
    move(p,(slide?slide.x*dt:(x*Math.cos(yaw)+z*Math.sin(yaw))*speed)+(impulse?.x??0),(slide?slide.z*dt:(z*Math.cos(yaw)-x*Math.sin(yaw))*speed)+(impulse?.z??0),...gates(),(px,pz,floor)=>m02bisMoveClear(motion,stage,px,pz,floor,chapterCeiling));
   }
   motion.mantleBlocked=market&&!vaultMoved&&motion.grounded&&z<-.29&&Math.hypot(p.x-ox,p.z-oz)<.001?(motion.mantleBlocked||0)+dt:0;
   moving=p.x!==ox||p.z!==oz;if(moving){next();initFight();initStreet();}
   recordM02bisTravel(motion,p.x-ox,p.z-oz,dt);
  }else if(blocked){
   playerCover.show(false);
   grappleSystem?.tick(dt,{paused:true});clearMobilityInput();keys.delete('Space');keys.delete('KeyJ');
   // Finish landing without accepting a buffered jump or crouch on closing the journal.
   if(!motion.mantle)updateM02bisMobility(motion,p,dt,{blocked:true,stage,suit:mobilitySuit,verified:verifiedMobility,ceilingProbe:chapterCeiling});
  }
  $('mobility').hidden=combatFailed||stage>=21;
  if(mobilitySuit>=3)mobilityAudio.update({player:motion},combatSound&&!document.hidden&&!dialog.open&&!combatFailed);
  cameraFor({now:now*.001,dt,moving,sprint:!playerCover.active&&sprint,fire:shooting});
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
    g.cooldown=Math.max(0,g.cooldown-dt);g.time+=dt;
    // The enemy simulation stops at encounter boundaries, but its loot must
    // still settle and remain collectible when the player steps out of combat.
    if(g===encounter?.game&&g.nano?.drops.length)updateNanoForge(g,segmentBox,dt);
    if(shooting||g.triggerHeld){const aim=targetAim();g.trigger(shooting,dt,aim.origin,aim.direction);}
   }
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
   if(guardToastElement&&guardTime>guardToastUntil)guardToastElement.hidden=true;
  }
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
  if(marketWheel)marketWheel.rotation.z=marketWheelAngle(hold,stage);
  if(hold&&stage===8)setMarketExit(Math.min(.39,.39*(1-hold.remaining/hold.total)));
  updateSectorFitout();
  missionCountdown(countdown,hold?{key:hold.name,title:hold.name==='quai'?'VERROUILLAGE DU CONVOI':'GRILLE DE L’ENCLAVE',remaining:hold.remaining}:null,{now:now/1000,complete:key=>key==='quai'?stage>=20:stage>=9});
  draw();
 }
 if(official)fpsView=mountRebuiltViewmodel(T,scene,camera,hero);
 setGate(gate);updateSectorFitout();cameraFor();draw();keys.clear();ready=true;
 $('m02-route-loading').hidden=true;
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
  companions:()=>companion.snapshot(),
 combatView:()=>({visible:fpsView?.gun.visible,ammo:hudGame()?.ammo[hudGame()?.weaponIndex],aim:fpsView?.aimBlend,shots,impacts,lock:targetLock?.target?.id??null,kit:hudGame()?.suitStats?.level,aimInput:fpsAim,paused:!!pauseDialog?.open}),
  shadows:()=>({grounding:grounding.stats(),projected:shadowCoverage.stats(),maps:shadowWorld.stats()}),
  guards:()=>ordreGuards?.stats(),
  targets:()=>hudGame()?.enemies.map(e=>({id:e.id,x:e.x,z:e.z,y:e.elevation,hp:e.hp}))||[],
  snapshot:()=>({ready,stage,hero,marketVisuals:marketVisuals?.stats(),routeWarmup:{...routeWarmup,textureFallback:[...routeWarmup.textureFallback]},logicalEdges:m02RouteEdges(stage),guidance:routeHintStage===stage?routeHint:null,view:screenView,rig:!!rig,purposePass:{...purposePass},buildingPass:{...buildingPass},sectorPhases:Object.fromEntries(Object.entries(sectorFitout).map(([id,f])=>[id,f.phase])),crankAngle:marketWheel?.rotation.z??null,bodyVisible:!!rig?.model.root.visible,xrActive:!!xr?.active,xrReading:!!xr?.reading,eyeX:camera.position.x,eyeY:camera.position.y,eyeZ:camera.position.z,gate,radioReady,radioGate,radioFailed,plugProgress,radioSignal:frequency.some(n=>n.visible),radioTaskLight:radioScreen.visible,radioCharge:chargeLights.some(([m])=>m.emissiveIntensity>.5),marketJunction:marketJunction.phase,marketReady,marketFailed,marketGate,marketExit,streetReady,streetFailed,transitReady,transitFailed,transitGate,towerReady,towerFailed,towerGate,vaultReady,vaultFailed,vaultGate,dockReady,dockFailed,convoyGate,choice,y:p.y,flight:motion.elevation,jetpack:motion.jetpackActive,crouched:motion.crouched,sliding:motion.sliding,jumpKind:motion.jumpKind,grapple:grappleSystem?.game.grapple.phase??'idle',grappleDraws:grappleFX?.stats().draws??0,arcEnabled:encounter?.game.arcEnabled??false,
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
 $('status').textContent='Impossible de préparer le chapitre 2.';
 $('m02-load-title').textContent='Le chapitre 2 n’a pas pu être préparé.';
 $('m02-load-detail').textContent=Array.isArray(error?.missing)?'Secteurs indisponibles : '+error.missing.join(', ')+'.':'Le chargement s’est interrompu avant le départ.';
 $('m02-load-actions').hidden=false;
 if(query.get('renderer')!=='webgl'){
  const url=new URL(location.href);url.searchParams.set('renderer','webgl');
  const a=$('m02-load-compat');a.href=url.href;a.hidden=Array.isArray(error?.missing);
 }
 console.error('M02 bis',error);
});
