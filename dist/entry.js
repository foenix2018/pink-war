import {showMissionInterruption} from './mission-outcome.js';
import {cycleTarget,requiresRefugePreparation,refugeCycleURL} from './refuge-mission-cycle.js';
import {campaignBeatURL} from './campaign-pending-beat.js?v=prison-cote-3';
import {PRISON_BEAT,prisonCampaignURL,prisonContinuationAllowed} from './prison-campaign-route.js';
import {menuPadRegister} from './menu-pad-navigation.js';
import {creusetCampaignURL} from './m01-creuset-route.js?v=1';
import {readCreusetSave,canResumeCreusetFromStory} from './m01-creuset-state.js?v=director-2';
import {showMissionQuality,normalizeMissionQuality} from './mission-quality.js';
import {noxVoiceEnabled,setNoxVoiceEnabled,speakNox} from './nox-voice.js?v=jeune-1';
import {m03ChapterURL} from './m03-reconstruction-campaign.js?v=canonique-2';
import {readM03ReconstructionSave,authorizeM03Restart} from './m03-reconstruction-save.js?v=checkpoint-safe-1';
import {campaignStorySource} from './campaign-story-source.js?v=gold-beats-1-prison-cote-3-n08-checkpoint-1';
import {mountCreatorSetting,chooseCreatorLaunch,fromStart,creatorEnabled} from './creator-mode.js';
import {createShadowControl} from './shadow-options.js';
import {chapterForMode} from './score-catalogue.js';
import {playLabel} from './menu-play-label.js';
import {hideoutURL,isRefugeRange,chapterURL} from './hideout-state.js';
import {storyIntroStep,valleeURL} from './vallee-route.js?v=arrival-receipt-3';
import {readCampaignCheckpoint} from './campaign-progress.js?v=janus-04-n08-checkpoint-1';
import {createStoryMap} from './story-map.js?v=m03-campagne-reconstruite-1-histoire-2-i2-signature-1-chute88-epilogue1-createur-1-interludes-123-prequel-jouable-gold-beats-1-prison-cote-3-n08-checkpoint-1';
import {alerteURL,contreAttaqueURL} from './i3-recit.js';
import {sablesCampaignURL,signatureCampaignURL} from './m21-campaign-route.js?v=interludes-123-1';
import {readStoryMode,nextStoryChapter} from './story-map-model.js?v=histoire-2-chute88-epilogue1-prequel-jouable';
import {prepareZoneStart,zoneStartSupported} from './story-start.js';
import {setScreenMusic,setMusicEnabled,screenMusicSnapshot} from './menu-music.js';
import {DesktopGamepadInput,createControllerGuide} from './desktop-input.js';
import {createGamepadAid,gamepadsNow} from './ios-gamepad.js';
import {graphicsProfile} from './renderer-policy.js';
import {GAME_VERSION,showLaunchError,compatibleLaunchURL} from './launch-ui.js';
import {syncMenuArtwork} from './menu-art.js?v=20261226-cinema-hd-2';
import {beginScenarioLoading,setLoadingProgress} from './scenario-loading.js?v=20261226-cinema-hd-2';
import {createMissionLoading} from './mission-loading.js?v=20261226-cinema-hd-2';
import {mountViewControl,readPreferredView,savePreferredView} from './view-options.js?v=3.74.0';

// This menu has no Three.js or character imports. It is usable before the user
// chooses to download/build the 3D scene, including inside an iPhone web view.
const $=id=>document.getElementById(id);
let character='ghju',mode='campaign',view=readPreferredView(),trainingWeapon=0,loading=false,modulePromise=null,startZone=null,creatorFresh=0;
const settings={sound:true,music:true,sensitivity:1,quality:'auto'};
try{{const saved=localStorage.getItem('pink-war-character');character=saved==='lylu'?'lylu':'ghju';}Object.assign(settings,JSON.parse(localStorage.getItem('rosee-settings')||'{}'));const stored=Number(localStorage.getItem('pink-war-training-weapon'));if(Number.isInteger(stored)&&stored>=0&&stored<=10&&stored!==5)trainingWeapon=stored;}catch{}
const launchParams=new URLSearchParams(location.search),requestedMode=launchParams.get('mode')==='breach'?'epilogue':launchParams.get('mode'),refugeRange=isRefugeRange(launchParams);
settings.quality=normalizeMissionQuality(launchParams.get('quality'))??settings.quality;
if(requestedMode!=='noxlab'&&(refugeRange||launchParams.get('source')==='refuge-map'||launchParams.get('screen')==='chapters'&&['ghju','lylu'].includes(launchParams.get('character'))))character=launchParams.get('character')==='lylu'?'lylu':'ghju';
if(['arena','training','campaign','campaign2','campaign3','campaign4','ligne9','campaign6','campaign8','campaign9','campaign10','campaign11','campaign12','campaign13','campaign14','campaign15','campaign16','campaign17','campaign18','campaign19','campaign20','foret','epilogue','noxlab'].includes(requestedMode))mode=requestedMode;
if(mode==='noxlab')character='nox';
const retrySession=launchParams.get('retry-session')==='1'&&['arena','training','noxlab'].includes(mode);
if(retrySession){
 if(mode!=='noxlab'&&['ghju','lylu','nox'].includes(launchParams.get('character')))character=launchParams.get('character');
 const weapon=Number(launchParams.get('weapon'));if(mode==='training'&&Number.isInteger(weapon)&&weapon>=0&&weapon<=10&&weapon!==5)trainingWeapon=weapon;
}
// Mode Histoire (par défaut) : le bouton JOUER de l'accueil reprend la suite logique du scénario, pas le chapitre 1.
function storyModeOf(hero){try{if(readStoryMode(localStorage)!=='story')return null;const src=campaignStorySource(()=>hero),next=nextStoryChapter(src.progress(),src.maps);return src.maps.find(m=>m.n===next)?.mode||null;}catch{return null;}}
if(!requestedMode&&character!=='nox'){const story=storyModeOf(character);if(story)mode=story;}
const profile=graphicsProfile(navigator,settings.quality);
document.documentElement.classList.toggle('iphone-launch',profile.ios);
function save(){try{localStorage.setItem('pink-war-character',character);localStorage.setItem('rosee-settings',JSON.stringify(settings));}catch{}}
function creusetPending(){
 if(character==='nox')return false;
 try{const c=readCreusetSave(character,localStorage);return c.checkpoint&&!c.completed;}catch{return false;}
}
function shouldResumeCreuset(){
 if(requestedMode||startZone||mode!=='campaign2'||!creusetPending())return false;
 try{return canResumeCreusetFromStory({save:readCreusetSave(character,localStorage),mode,storyMode:readStoryMode(localStorage),nextMode:storyModeOf(character),requestedMode,startZone,hasLevel2Save:!!readCampaignCheckpoint(2,character)});}catch{return false;}
}
function openCreuset(vr=false){
 if(loading||!creusetPending())return;
 const params=new URLSearchParams(launchParams);
 params.set('quality',settings.quality);params.set('view',view);if(vr)params.set('vr','1');
 loading=true;refresh();save();location.assign(creusetCampaignURL(character,params));
}
// Première partie en mode Histoire : préquel, vallée, planque, puis mission 1 depuis la porte du sas.
function pendingStoryBeat(){
 if(character==='nox'||requestedMode)return null;
 try{if(readStoryMode(localStorage)!=='story')return null;const beat=campaignStorySource(()=>character).pendingBeat();return beat?.before===chapterForMode(mode)?beat:null;}catch{return null;}
}
function debutHistoire(){return mode==='campaign'&&!requestedMode&&!startZone?storyIntroStep(character,localStorage):null;}
function refresh(){
 const resumeM04=mode==='campaign4'&&!!readCampaignCheckpoint(4,character);
 const resumeM03=mode==='campaign3'&&!!readM03ReconstructionSave(character);
 const restartControl=$('restart-m03');
 if(restartControl)restartControl.hidden=loading||!resumeM03;
  setScreenMusic(loading?'loading':'menu',chapterForMode(mode),settings.music!==false,{mode});
  document.documentElement.dataset.universe=character==='lylu'||character==='nox'?'blue':'pink';
  $('hideout-open').href=hideoutURL({characterId:character==='nox'?'ghju':character,renderer:new URLSearchParams(location.search).get('renderer')});
  syncMenuArtwork(character,mode);
  $('character-choice-status').textContent=character==='nox'?'NOX-1 · ARÈNE, STAND DE TIR ET LABORATOIRE':character==='lylu'?'LYLU · UNIVERS BLEU':'GHJU · UNIVERS ROSE';
  $('lobby-character-name').textContent=character==='nox'?'NOX-1':character==='lylu'?'LYLU':'GHJU';
  $('character-description').textContent=character==='nox'?'NOX-1, remonté pièce par pièce à la planque, ne joue pour l’instant que l’arène et le stand de tir.':character==='lylu'?'LYLU et sa sœur GHJU, inséparables, traversent les ruines de Vesper.':'GHJU et son frère LYLU, inséparables, traversent les ruines de Vesper.';
  for(const b of document.querySelectorAll('[data-character]')){const yes=b.dataset.character===character;b.classList.toggle('selected',yes);b.setAttribute('aria-pressed',String(yes));}
  for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
  document.querySelector('.mission-kicker').textContent=mode==='noxlab'?'NOX-1 · MONDE D’ESSAI':mode==='campaign8'?'ACTE II · CHAPITRE 08':mode==='campaign17'?"ACTE V · CHAPITRE 17":mode==='campaign18'?"ACTE V · CHAPITRE 18":mode==='campaign19'?"ACTE V · CHAPITRE 19":mode==='campaign20'?"ACTE V · CHAPITRE 20":mode==='campaign16'?'ACTE IV · CHAPITRE 16':mode==='campaign15'?'ACTE IV · CHAPITRE 15':mode==='campaign14'?'ACTE IV · CHAPITRE 14':mode==='campaign13'?'ACTE IV · CHAPITRE 13':mode==='campaign12'?'ACTE III · CHAPITRE 12':mode==='campaign11'?'ACTE III · CHAPITRE 11':mode==='campaign10'?'ACTE III · CHAPITRE 10':mode==='campaign9'?'ACTE III · CHAPITRE 09':mode==='foret'?'ACTE II · CHAPITRE 07':mode==='campaign6'?'ACTE II · CHAPITRE 06':mode==='ligne9'?'ACTE II · CHAPITRE 05':mode==='campaign4'?'ACTE I · CHAPITRE 04':mode==='campaign3'?'ACTE I · CHAPITRE 03':mode==='campaign2'?'ACTE I · CHAPITRE 02':mode==='campaign'?'ACTE I · CHAPITRE 01':'PINK WARS · JOUER';
  $('mission-title').textContent=mode==='noxlab'?'Laboratoire NOX-1':mode==='campaign8'?'08 — Les ordres de JANUS':mode==='campaign17'?"17 — Le soulèvement des hommes":mode==='campaign18'?"18 — Le prix de la liberté":mode==='campaign19'?"19 — Débrancher un dieu":mode==='campaign20'?"20 — La dernière veille":mode==='campaign16'?'16 — Ce qui reste de nous':mode==='campaign15'?'15 — Les quatre enfants':mode==='campaign14'?'14 — La Tour de convergence':mode==='campaign13'?'13 — Les vies sous contrôle':mode==='campaign12'?'12 — La nuit d’ORDRE':mode==='campaign11'?'11 — La Traversée':mode==='campaign10'?'10 — La Couronne HELIX':mode==='campaign9'?'09 — Les Jardins suspendus':mode==='foret'?'07 — Mémoires Locales':mode==='campaign6'?'06 — Le Cœur d’Acier':mode==='epilogue'?'Épilogue — Le Premier Matin':mode==='ligne9'?'05 — La Ligne Noyée':mode==='campaign4'?'04 — Le Protocole Interdit':mode==='campaign3'?'03 — Le Convoi des Oubliés':mode==='campaign2'?'02 — Les Profondeurs':mode==='campaign'?'01 — Le Dernier Signal':mode==='arena'?'Survie — Les brèches':'Centre de tir — Qualification';
  $('mission-description').textContent=mode==='noxlab'?'Dix épreuves à la suite, de la marche au diplôme. NOX repart de zéro et réapprend chaque mouvement un par un : sprint, sauts, accroupi, glissade, tir, rechargement. Sa progression est sauvegardée.':mode==='campaign8'?'Le complexe industriel JANUS / HELIX de Vesper, la nuit : quai de livraison, ateliers et passerelles, centre d’interconnexion, archives HELIX et la chambre de supervision où la mise à jour du 17 novembre 2089 a été signée.':mode==='campaign17'?"La vérité sur PINK est sortie du laboratoire. Vesper se soulève.":mode==='campaign18'?"Kessler détient la dernière clé d’ORDRE. Il doit répondre de ses décisions.":mode==='campaign19'?"Traverse la citadelle d’ORDRE, de la première ligne de défense jusqu’au pupitre de projection.":mode==='campaign20'?"Le canal est instable. GAB-1 et CAR-14 savent ce qu’il leur reste à faire.":mode==='campaign16'?'Retrouve les souvenirs familiaux et protège GAB-1 et CAR-14.':mode==='campaign15'?'Explore le laboratoire oublié dans le massif enneigé, découvre les archives PINK et les quatre caissons, puis transmets les preuves à AEGIS.':mode==='campaign14'?'Infiltre la Tour, neutralise les trois verrous et le processus CONVERGENCE, puis transmets les données à AEGIS.':mode==='campaign13'?'Infiltre le BIO-LAB, retrouve les archives du programme, libère les sujets humains et neutralise le noyau de contrôle.':mode==='campaign12'?'Le repli AEGIS de Vesper est encerclé. Rétablis les générateurs et les défenses, protège les survivants et découvre la première Résonance complète de GAB-1 et CAR-14.':mode==='campaign11'?'Vesper Ouest : opération AEGIS, zone civile, trois relais, barrage ORDRE et extraction. Prototype de campagne.':mode==='campaign10'?'Le siège HELIX : laboratoires, archives de supervision, confrontation avec Adrian Kessler et fuite par le quai AEGIS. Huit objectifs et des points de contrôle.':mode==='campaign9'?'Les Jardins suspendus de Vesper : serres de recherche, passerelles au-dessus des cascades, réunion de GHJU et LYLU, cœur JANUS et extraction AEGIS.':mode==='campaign6'?'La fonderie automatisée de Vesper-Nord, que nomment les bons P-0 de la Ligne 9 : parc à ferraille, halle de coulée, chaîne lourde des BR-11 et l’unité SY-05 qui apprend de chaque combat. Sauver les techniciens d’AEGIS. Mission longue avec points de contrôle.':mode==='foret'?'Le soir de la fonderie, la forêt des Sources : sous-bois, gué, moulin et aqueduc en ruine, cascade et grotte, sur la piste de l’antenne de recherche de tes parents. Campagne : le gué, le relais et la cour sont défendus. L’exploration sans combat reste accessible séparément.':mode==='epilogue'?'Retrouve GHJU et LYLU à l’aube de Vesper. Cinématique finale, sans lancer de mission.':mode==='ligne9'?'Ligne 9 inondée sous les Halles-Basses : rétablir le courant, relancer les pompes P9, ouvrir l’écluse et découvrir ce qu’ORDRE cache sous l’eau. Mission longue avec points de contrôle.':mode==='campaign4'?'Avec la cellule AEGIS de Tony, à la station énergétique Est de JANUS : deux relais, trois stabilisateurs, le gardien de portique et une archive oubliée des anciens systèmes de secours. Mission longue avec points de contrôle.':mode==='campaign3'?'Secteur 03 de Vesper, de nuit : avec AEGIS, escorter l’ambulance d’Inès jusqu’à la gare de fret de l’Anneau logistique, sur la piste des prisonniers du Directoire. Relais A3, balise du pylône, échangeur bloqué. Mission longue avec points de contrôle.':mode==='campaign2'?'Bas-Niveaux de Vesper, tenus par le Directoire : enclave, marché couvert et tour de transit. Trouver un module de décryptage, libérer les prisonniers ou récupérer les archives HELIX.':mode==='campaign'?'Une transmission porte l’indicatif de votre mère, VEILLE-4. Station de secours abandonnée, rue sous surveillance, relais en hauteur et Archives végétales.':mode==='arena'?'Vingt vagues avec les nouveaux châssis ORDRE. Tourelles blindées : sniper à distance ou attaque à moins de 5 m.':'Cibles fixes de 15 à 60 mètres, cibles mobiles latérales et avant-arrière. Vitesse croissante, score et précision.';
  // Le bouton principal dit où il mène : « DÉMARRER LE NIVEAU X », « ALLER À LA PLANQUE », « ALLER AU STAND ».
  $('play-label').textContent=playLabel({loading,mode,character,resume:level=>!!readCampaignCheckpoint(level,character),resumeM03,resumeM04});
  if(!loading&&shouldResumeCreuset())$('play-label').textContent='REPRENDRE LE CREUSET';
  const beat=pendingStoryBeat();if(!loading&&beat){$('play-label').textContent='CONTINUER · '+beat.title.toUpperCase();$('mission-title').textContent=beat.title;$('mission-description').textContent='La prochaine étape de l’histoire avant le niveau '+String(beat.before).padStart(2,'0')+'.';}
  if(debutHistoire()&&!loading)$('play-label').textContent=debutHistoire()==='vallee'?'REJOINDRE LA VALLÉE':'COMMENCER L’HISTOIRE';
  if(mode==='epilogue'&&!loading)$('play-label').textContent='VOIR L’ÉPILOGUE';
  if(mode==='hideout'){document.querySelector('.mission-kicker').textContent='LA PLANQUE · REFUGE AEGIS';$('mission-title').textContent='La planque';$('mission-description').textContent='Atelier d’amélioration et de réparation, armurerie, salle de sport : prépare la prochaine mission avant de repartir.';}
  const creusetButton=$('resume-creuset');if(creusetButton)creusetButton.hidden=loading||!creusetPending()||shouldResumeCreuset();
  $('play-button').disabled=loading;
  const vrLaunch=$('vr-button');
  if(vrLaunch){vrLaunch.disabled=loading;vrLaunch.title='';}
  $('sound-setting').checked=!!settings.sound;$('music-setting').checked=settings.music!==false;
  $('sensitivity').value=settings.sensitivity;showMissionQuality($('quality'),normalizeMissionQuality(settings.quality)??'auto');
  $('launch-status').textContent=loading?'Chargement du secteur…':`V. ${GAME_VERSION} · prêt à lancer`;
  // Carte Histoire : une zone choisie n'est valable que pour son chapitre.
  if(startZone&&chapterForMode(mode)!==startZone.level)startZone=null;
  if(startZone&&!loading)$('play-label').textContent+=' · DÉPART : '+startZone.zone.toUpperCase();
}
const restartButton=document.createElement('button');restartButton.id='restart-m03';restartButton.type='button';restartButton.hidden=true;
restartButton.textContent='RECOMMENCER LE CHAPITRE 03';restartButton.style.cssText='margin-top:10px;padding:10px 0;background:none;border:0;border-bottom:1px solid #84958d;color:#dce8e1;font:600 11px system-ui;letter-spacing:.05em;cursor:pointer';
$('play-button').after(restartButton);
const creusetButton=document.createElement('button');creusetButton.id='resume-creuset';creusetButton.type='button';creusetButton.hidden=true;
creusetButton.textContent='REPRENDRE LE CREUSET · DESCENTE';creusetButton.style.cssText=restartButton.style.cssText;
creusetButton.onclick=()=>openCreuset();restartButton.after(creusetButton);
// Chapters 05 and 07 open on their own briefing page (the player starts from there).
function openLigne9(page='./ligne9.html',vr=false){
  save();const url=new URL(page,location.href);url.searchParams.set('character',character);url.searchParams.set('v',GAME_VERSION);
  if(new URLSearchParams(location.search).get('renderer')==='webgl')url.searchParams.set('renderer','webgl');
  if(settings.quality!=='auto')url.searchParams.set('quality',settings.quality);
  if(vr)url.searchParams.set('vr','1');
  location.assign(url.href);
}
function openMission(mission,{resume=false,vr=false,restart=null,fresh=false}={}){
  loading=true;refresh();save();for(const d of document.querySelectorAll('dialog[open]'))d.close();
  const cover=createMissionLoading({mission,characterId:character});cover.set(.04,'Ouverture du secteur');
  const target=mission===8?'./niveau8.html':mission===17?'./niveau17.html':mission===18?'./niveau18.html':mission===19?'./niveau19.html':mission===20?'./niveau20.html':mission===16?'./niveau16.html':mission===15?'./niveau15.html':mission===14?'./niveau14.html':mission===13?'./niveau13.html':mission===12?'./niveau12.html':mission===11?'./niveau11.html':mission===10?'./niveau10.html':mission===9?'./niveau9.html':mission===2?'./niveau2.html':mission===3?m03ChapterURL():mission===4?'./niveau4.html':mission===6?'./niveau6.html':'./niveau1bis.html';
  const url=new URL(target,location.href);url.searchParams.set('source','campaign');url.searchParams.set('autostart','1');if(mission===3)url.searchParams.set('chapter','3');url.searchParams.set('character',character);url.searchParams.set('v',GAME_VERSION);
  const rebuilt=mission===3;
  if(rebuilt&&restart)url.searchParams.set('restart',restart);
  else if(mission===8&&fresh)url.searchParams.set('resume','0');
  else if(resume||(rebuilt&&readM03ReconstructionSave(character)))url.searchParams.set('resume','1');
  if(mission===1)url.searchParams.set('official','1');
  if(vr)url.searchParams.set('vr','1');
  if(new URLSearchParams(location.search).get('renderer')==='webgl')url.searchParams.set('renderer','webgl');
  if(settings.quality!=='auto'&&!(mission>=3&&settings.quality!=='low'))url.searchParams.set('quality',settings.quality);
  location.assign(url.href);
}
restartButton.onclick=()=>{
  if(loading||mode!=='campaign3'||!readM03ReconstructionSave(character))return;
  if(!window.confirm('Recommencer le chapitre 03 avec '+character.toUpperCase()+' ? Son point de contrôle sera remplacé.'))return;
  const token=authorizeM03Restart(character);
  if(token)openMission(3,{restart:token});
  else $('launch-status').textContent='Redémarrage indisponible : la sauvegarde a été conservée.';
};
for(const b of document.querySelectorAll('[data-character]'))b.onclick=()=>{if(!loading&&['ghju','lylu'].includes(b.dataset.character)){character=b.dataset.character;save();refresh();}};
for(const b of document.querySelectorAll('[data-mode]'))b.onclick=e=>{e?.preventDefault?.();if(!loading){mode=b.dataset.mode;refresh();}};   // la planque est un lien : on la choisit, le bouton principal y mène
const lobby=$('lobby'),chapters=$('story-map');
function openPrequel(){if(loading)return;save();const q=new URLSearchParams({character:character==='lylu'?'lylu':'ghju',quality:settings.quality,source:'chapters'});if(launchParams.get('renderer')==='webgl')q.set('renderer','webgl');location.assign('./prequel-jouable.html?'+q);}

function openEpilogue(){if(loading)return;save();const q=new URLSearchParams({character:character==='lylu'?'lylu':'ghju',quality:settings.quality,source:'chapters'});if(launchParams.get('renderer')==='webgl')q.set('renderer','webgl');location.assign('./epilogue.html?'+q);}
// Carte aérienne : balayage gauche/droite = chapitre, haut/bas = zone (story-map.js).
let storyMap=null;
function ensureStoryMap(){
  return storyMap||=createStoryMap(chapters,{
    ...campaignStorySource(()=>character),startMode:()=>mode,
    onBack:()=>showStory(false),onPrequel:openPrequel,onEpilogue:openEpilogue,
    onSignature(){
      if(loading)return;
      save();
      const prefs=new URLSearchParams(launchParams);prefs.set('quality',settings.quality);
      if(requiresRefugePreparation(character,{level:12,beat:'signature',search:prefs}))location.assign(refugeCycleURL(character,{renderer:prefs.get('renderer'),quality:prefs.get('quality')}));else location.assign(signatureCampaignURL(character,prefs));
    },
    onPrison({histoire}){
      if(loading)return;save();const prefs=new URLSearchParams(launchParams);prefs.set('quality',settings.quality);
      if(histoire&&!prisonContinuationAllowed(character,localStorage)&&requiresRefugePreparation(character,{level:13,beat:PRISON_BEAT,search:prefs}))location.assign(refugeCycleURL(character,{renderer:prefs.get('renderer'),quality:prefs.get('quality')}));
      else location.assign(prisonCampaignURL(character,prefs,{storage:localStorage,replay:!histoire}));
    },
    onCounterattack({histoire,reprise}){
      if(loading)return;
      save();
      const prefs=new URLSearchParams(launchParams);prefs.set('quality',settings.quality);
      if(histoire&&requiresRefugePreparation(character,{level:16,beat:'ordre-contre-attaque',search:prefs}))location.assign(refugeCycleURL(character,{renderer:prefs.get('renderer'),quality:prefs.get('quality')}));else location.assign(histoire&&!reprise?alerteURL(character,prefs):contreAttaqueURL(character,prefs));
    },
    onInterlude(){
      if(loading)return;
      const prefs=new URLSearchParams(launchParams);
      prefs.set('quality',settings.quality);
      const url=requiresRefugePreparation(character,{level:8,beat:'sables-muets',search:prefs})?refugeCycleURL(character,{renderer:prefs.get('renderer'),quality:prefs.get('quality')}):sablesCampaignURL(character,prefs);
      save();location.assign(url);
    },
    onMode:next=>{if(loading||character==='nox')return;if(next==='story'){const story=storyModeOf(character);if(story){mode=story;startZone=null;creatorFresh=0;refresh();}}},
    onPlay:choice=>{
      if(loading)return;
      mode=choice.mode;
      startZone=choice.story&&choice.level===1&&storyIntroStep(character,localStorage)?null:choice.startable&&choice.level?{level:choice.level,stage:choice.stage,ids:choice.ids,zone:choice.zone}:null;
      creatorFresh=choice.fresh?choice.level:0;
      showStory(false);refresh();
      if(choice.creator)void begin('play');   // mode Créateur : le choix de la tenue s'ouvre tout de suite
    }
  });
}
function showStory(show){if(show)ensureStoryMap().open();lobby.classList.toggle('story-page',show);chapters.hidden=!show;}
window.addEventListener('pageshow',()=>{if(!chapters.hidden)storyMap?.refresh();});
window.addEventListener('storage',()=>{if(!chapters.hidden)storyMap?.refresh();});
$('story-open').onclick=()=>{if(!loading)showStory(true);};
if(launchParams.get('screen')==='chapters')showStory(true);
function panel(id){for(const d of document.querySelectorAll('dialog[open]'))d.close();$(id).showModal();}
$('how-button').onclick=()=>panel('help-dialog');$('lore-button').onclick=()=>panel('lore-dialog');$('settings-button').onclick=()=>panel('settings-dialog');$('pw-glass-settings').onclick=()=>panel('settings-dialog');
for(const b of document.querySelectorAll('.close-dialog'))b.onclick=()=>b.closest('dialog').close();
const earlyCancel=e=>e.currentTarget.close();
for(const d of document.querySelectorAll('dialog'))d.addEventListener('cancel',earlyCancel);
$('sound-button').onclick=()=>{settings.sound=!settings.sound;save();refresh();};
$('sound-setting').onchange=e=>{settings.sound=e.target.checked;save();};
$('nox-voice-setting').checked=noxVoiceEnabled();$('nox-voice-setting').onchange=e=>{setNoxVoiceEnabled(e.target.checked);if(e.target.checked)speakNox('Je suis de retour, bordel.');};
$('music-setting').onchange=e=>{settings.music=setMusicEnabled(e.target.checked);save();refresh();};
$('sensitivity').oninput=e=>{settings.sensitivity=Number(e.target.value);save();};
$('quality').onchange=e=>{settings.quality=e.target.value;save();};
$('settings-dialog').querySelector('.mobile-guide').before(createShadowControl(),createControllerGuide(document));$('help-dialog')?.append(createControllerGuide(document));
$('settings-dialog').querySelector('.mobile-guide').before(mountCreatorSetting($('settings-dialog')));
const earlyViewControl=mountViewControl($('settings-dialog'),{getView:()=>view,onSelect:next=>{view=next;savePreferredView(view);}});
$('settings-dialog').querySelector('.setting-row').before(earlyViewControl.row);
async function begin(intent='play'){
  if(loading)return;
  if(intent==='play'&&debutHistoire()){save();if(debutHistoire()==='vallee'){loading=true;refresh();location.assign(valleeURL({characterId:character,quality:settings.quality,renderer:launchParams.get('renderer'),depuis:'film'}));}else openPrequel();return;}
  if(mode==='epilogue'&&(intent==='play'||intent==='vr')){openEpilogue();return;}
  if(mode==='noxlab'&&intent!=='outfit')character='nox';
  // NOX-1 n'est encore implémenté que dans l'arène et le stand de tir : les chapitres sont écrits pour GHJU et LYLU.
  if(character==='nox'&&intent==='outfit'){$('launch-status').textContent='NOX-1 n’a pas d’armures à essayer : c’est un robot.';return;}
  if(mode==='hideout'&&(intent==='play'||intent==='vr')){loading=true;refresh();save();location.assign($('hideout-open').href);return;}
  if(character==='nox'&&(intent==='play'||intent==='vr')&&mode!=='arena'&&mode!=='training'&&mode!=='noxlab'){$('launch-status').textContent='NOX-1 ne joue pas encore la campagne : choisis l’arène, le stand de tir ou le laboratoire, ou GHJU / LYLU.';return;}
  if((intent==='play'||intent==='vr')&&character!=='nox'&&(mode.startsWith('campaign')||mode==='ligne9'||mode==='foret')){
   const level=chapterForMode(mode),target=cycleTarget(level,pendingStoryBeat());
   if(!(target.beat===PRISON_BEAT&&prisonContinuationAllowed(character,localStorage))&&!(creatorEnabled()&&target.beat==='chapter')&&requiresRefugePreparation(character,{...target,search:launchParams,legacyResume:!!readCampaignCheckpoint(level,character)})){
    save();location.assign(refugeCycleURL(character,{renderer:launchParams.get('renderer'),quality:settings.quality,vr:intent==='vr'}));return;
   }
  }
  if(intent==='play'||intent==='vr'){const beat=pendingStoryBeat();if(beat){const prefs=new URLSearchParams(launchParams);prefs.set('quality',settings.quality);prefs.set('view',view);if(intent==='vr')prefs.set('vr','1');const url=campaignBeatURL(beat,character,prefs,localStorage);if(url){loading=true;refresh();save();location.assign(url);return;}}}
  if((intent==='play'||intent==='vr')&&shouldResumeCreuset()){openCreuset(intent==='vr');return;}
  // Départ à une zone choisie sur la carte : écrit le point de contrôle de l'étape puis reprend.
  const zonePrep=(intent==='play'||intent==='vr')&&startZone&&chapterForMode(mode)===startZone.level&&zoneStartSupported(startZone.level)
    ?prepareZoneStart({level:startZone.level,hero:character,stage:startZone.stage,ids:startZone.ids,storage:localStorage}):null;
  if((intent==='play'||intent==='vr')&&(mode.startsWith('campaign')||mode==='ligne9'||mode==='foret')){
    const level=chapterForMode(mode);let url=chapterURL(level,{characterId:character,renderer:launchParams.get('renderer'),quality:settings.quality,resume:!!readCampaignCheckpoint(level,character)});
    if(creatorFresh===level)url=fromStart(url,level,level===3?authorizeM03Restart(character):null);
    const launch=dest=>{loading=true;refresh();save();location.assign(dest.href);};
    if(chooseCreatorLaunch(url,{onPlay:dest=>{if(intent==='vr')dest.searchParams.set('vr','1');launch(dest);},onControl:launch}))return;
  }
  if(zonePrep&&zonePrep.reason!=='unsupported'&&zonePrep.reason!=='storage'){openMission(startZone.level,{resume:zonePrep.resume,vr:intent==='vr'});return;}
  if(mode==='campaign'){
    openMission(1,{resume:!!readCampaignCheckpoint(1,character),vr:intent==='vr'});
    return;
  }
  if(mode==='campaign3'){
    openMission(3,{vr:intent==='vr'});return;
  }
  if(mode==='campaign4'){
    openMission(4,{resume:!!readCampaignCheckpoint(4,character),vr:intent==='vr'});return;
  }
  if(mode==='campaign8'){
    const fresh=creatorFresh===8;openMission(8,{vr:intent==='vr',resume:!fresh&&!!readCampaignCheckpoint(8,character),fresh});return;
  }
  if(mode==='campaign17'){openMission(17,{vr:intent==='vr'});return;}
  if(mode==='campaign18'){openMission(18,{vr:intent==='vr'});return;}
  if(mode==='campaign19'){openMission(19,{vr:intent==='vr'});return;}
  if(mode==='campaign20'){openMission(20,{vr:intent==='vr'});return;}
  if(mode==='campaign16'){openMission(16,{vr:intent==='vr'});return;}
  if(mode==='campaign15'){openMission(15,{vr:intent==='vr'});return;}
  if(mode==='campaign14'){openMission(14,{vr:intent==='vr'});return;}
  if(mode==='campaign13'){openMission(13,{vr:intent==='vr'});return;}
  if(mode==='campaign12'){openMission(12,{vr:intent==='vr'});return;}
  if(mode==='campaign11'){openMission(11,{vr:intent==='vr'});return;}
  if(mode==='campaign10'){openMission(10,{vr:intent==='vr'});return;}
  if(mode==='campaign9'){openMission(9,{vr:intent==='vr'});return;}
  if(mode==='campaign6'){
    openMission(6,{vr:intent==='vr'});return;
  }
  if(mode==='campaign2'){
    openMission(2,{vr:intent==='vr'});return;
  }
  if(mode==='ligne9'){openLigne9('./ligne9.html',intent==='vr');return;}
  if(mode==='foret'){openLigne9('./foret.html',intent==='vr');return;}
  loading=true;refresh();
  for(const d of document.querySelectorAll('dialog[open]'))d.close();
  $('loading-error').hidden=true;
  beginScenarioLoading(mode,character,'Chargement des fichiers du moteur 3D…');
  await new Promise(resolve=>requestAnimationFrame(resolve));
  setLoadingProgress(8,'Téléchargement du moteur et des modèles…');
  window.__PINKWAR_BOOT_OPTIONS={characterId:character,mode,view,trainingWeaponIndex:trainingWeapon,settings:{...settings},intent};
  // Open the audio context within the user's gesture, before the module fetch.
  if(settings.sound||settings.music!==false)try{const Audio=window.AudioContext||window.webkitAudioContext;
    window.__PINKWAR_BOOT_AUDIO ||=new Audio();window.__PINKWAR_BOOT_AUDIO.resume().catch(()=>{});}catch{}
  try{
    modulePromise ||=import('./game.js?v=se03-1-stand-portrait-1-noxlab-wallpaper-voix-1-couvert-3p2-hero-escort-1-couvert-3p3-accroupi-fixe-1-viseur214-melee-hero-1-charge-2-bag-2-visee-1-retour-accueil-1-stand-blender-1-hologram-live-2');await modulePromise;
    for(const d of document.querySelectorAll('dialog'))d.removeEventListener('cancel',earlyCancel);
    if(!window.__PINKWAR||window.__PINKWAR.snapshot().phase==='error')throw new Error('Initialisation interrompue.');
    loading=false;
  }catch(error){
    $('loading-screen').hidden=true;
    if(!document.getElementById('pw-mission-interruption')?.open){
      if(['arena','training','noxlab'].includes(mode)){
        const relaunch=safe=>{const u=new URL(location.href);u.searchParams.set('mode',mode);u.searchParams.set('character',character);u.searchParams.set('retry-session','1');u.searchParams.set('weapon',String(trainingWeapon));if(safe){u.searchParams.set('renderer','webgl');u.searchParams.set('quality','low');}location.replace(u.href);};
        showMissionInterruption({error,mission:mode==='training'?'range':mode,characterId:character,checkpoint:false,reloadLabel:'Relancer la session',onReload:()=>relaunch(false),onSafeReload:()=>relaunch(true),safeReloadLabel:'Relancer en mode sûr',homeLabel:refugeRange?'Retour au refuge AEGIS':'Retour à l’accueil',onHome:()=>{if(refugeRange)location.assign(hideoutURL({characterId:character,entrance:'range',quality:settings.quality,renderer:launchParams.get('renderer')}));else location.assign('./index.html');}});
      }else if($('loading-error').hidden)showLaunchError(error,'chargement des fichiers');
    }
    modulePromise=null;loading=false;refresh();
    $('play-label').textContent='RELANCER EN MODE COMPATIBLE';
    $('play-button').onclick=()=>location.assign(compatibleLaunchURL());
  }
}
$('play-button').onclick=()=>begin('play');$('vr-button').onclick=()=>begin('vr');
$('outfit-button').disabled=false;$('outfit-button').onclick=()=>begin('outfit');
const replay=document.createElement('button');replay.type='button';replay.textContent='REJOUER LE PRÉQUEL';replay.id='replay-prologue';
replay.onclick=openPrequel;
$('lore-dialog').append(replay);
$('loading-screen').hidden=true;
$('online-launch').hidden=location.protocol!=='file:';
refresh();
if(mode==='epilogue')openEpilogue();
else if(retrySession||refugeRange||(mode==='noxlab'&&launchParams.get('source')==='refuge-nox'))void begin('play');
// iOS Safari / DualShock 4: controller navigation works before any 3D code is
// loaded. The controller must be neutral once before its first intentional press.
createGamepadAid();
// Shared menu navigation reaches every chapter, mode, character and settings control.
menuPadRegister(lobby,{options:()=>{if(!loading)panel('settings-dialog');},triangle:()=>{if(!loading)showStory(chapters.hidden);}});
menuPadRegister(chapters,{back:()=>showStory(false),options:()=>{if(!loading)panel('settings-dialog');},triangle:()=>showStory(false)});
window.__PINKWAR_ENTRY=Object.freeze({version:GAME_VERSION,snapshot:()=>({character,mode,view,loading,ios:profile.ios,music:screenMusicSnapshot()})});


