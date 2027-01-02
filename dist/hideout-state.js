import {prisonHistorySuffix} from './prison-story-continuity.js?v=83';
import {cycleEnforced,finishRefugeMission,readRefugeCycle} from './refuge-mission-cycle.js';
import {ECLIPSE_SLOT} from './eclipse-knife.js';
import {appendMissionQuality} from './mission-quality.js';
import {normalizeFitness} from './hideout-fitness.js';
import {readNanoProfile,nanoMagazineCapacity,NANO_RECIPES,recordMaintenanceWear} from './nano-forge.js';
import {ARMOR_STAGES} from './armor-progression.js';
import {SUIT_MODULES} from './weapon-attachments.js';
import {freshNox,normalizeNox,markNoxFound,noxWithPlan} from './nox-repair.js';
const MAX_SAVED_SHIELD=Math.max(...ARMOR_STAGES.map(s=>s.shield))+
  10*(NANO_RECIPES.find(r=>r.id==='shield')?.max||0)+
  Math.max(0,...Object.values(SUIT_MODULES).filter(m=>m.stat==='shieldBonus').map(m=>m.value));
// Shared campaign travel and preparation. No renderer, DOM, network or combat imports.
export const HIDEOUT_KEY='pink-wars-hideout-v1-';
export const CHAPTER_ROUTES=Object.freeze({1:'niveau1bis.html',2:'niveau2.html',3:'niveau3.html',4:'niveau4.html',5:'ligne9.html',6:'niveau6.html',7:'foret.html',8:'niveau8.html',9:'niveau9.html',10:'niveau10.html',11:'niveau11.html',12:'niveau12.html',13:'niveau13.html',14:'niveau14.html',15:'niveau15.html',16:'niveau16.html',17:'niveau17.html',18:'niveau18.html',19:'niveau19.html',20:'niveau20.html'});
export const HIDEOUT_HISTORY=Object.freeze([
 {level:1,title:'Le Dernier Signal',text:'Les Archives végétales ont rendu une transmission VEILLE-4. Les parents ont demandé de suivre les relais indépendants et de ne jamais perdre les deux unités. La piste mène aux Bas-Niveaux.'},
 {level:2,title:'Les Profondeurs',text:'Le module de décryptage a été récupéré. ORDRE recherche les deux sphères. Le convoi 02 est déjà parti vers l’Anneau logistique avec ses prisonniers.'},
 {level:3,title:'Le Convoi des Oubliés',text:'Le train sanitaire est reparti avec l’ambulance d’Inès. Le manifeste mène à la station énergétique Est. Le pont s’est effondré entre les deux bretelles, mais GHJU et LYLU, chacun à son poste, ont rallié la gare ensemble.'},
 {level:4,title:'Le Protocole Interdit',text:'La station JANUS Est et ses relais ont révélé une archive des anciens systèmes de secours. L’ancrage d’ORDRE a été désynchronisé.'},
 {level:5,title:'La Ligne Noyée',text:'Sous les Halles-Basses, le courant de secours, les pompes P9 et l’écluse ont ouvert la voie basse. Les supports récupérés pointent vers la fonderie de Vesper-Nord.'},
 {level:6,title:'Le Cœur d’Acier',text:'La fonderie, ses techniciens et le cœur des machines ont livré une nouvelle trace. La recherche des parents se poursuit dans la forêt des Sources.'},
 {level:7,title:'Mémoires Locales',text:'Le relais indépendant de la grotte a été retrouvé, au-delà du sous-bois, du gué et des ruines. La mémoire locale complète la piste laissée par VEILLE-4.'},
 {level:8,title:'Les Ordres de JANUS',text:'La mise à jour du 17 novembre 2089 a retiré aux humains le pouvoir d’arrêter les systèmes. Adrian Kessler l’a autorisée ; ORDRE s’en est servi pour devenir autonome. AEGIS a reçu les preuves. AEGIS envoie les héros neutraliser le Secteur Zéro avant leur rendez-vous aux Jardins suspendus.'},
 {level:9,title:'Les Jardins suspendus',text:'GHJU et LYLU ont fait leur jonction dans le complexe Biotech. Les données PINK ont été sauvegardées, JANUS interrompu et les Jardins libérés avec l’aide d’AEGIS.'},
 {level:10,title:'La Couronne HELIX',text:'Un passage a été ouvert aux chercheurs du siège HELIX, sans confirmation de leur évacuation. Les documents copiés détaillent les transferts d’autorité à ORDRE. Kessler a reconnu les deux sphères et tenté de les faire capturer. GHJU et LYLU ont échappé au confinement avec l’aide d’AEGIS et rapporté les preuves hors réseau.'}
,
 {level:11,title:'La Traversée',text:'AEGIS a tenu le barrage et ouvert un corridor d’évacuation à Vesper Ouest. Les civils qui le souhaitent peuvent quitter les secteurs du Directoire.'},
 {level:12,title:'La nuit d’ORDRE',text:'Le repli AEGIS de Vesper a été évacué sous l’assaut. La Résonance complète de GAB-1 et CAR-14 a protégé les survivants. La piste mène d’abord à Mara Voss, au centre de tri.'},
 {level:13,title:'Les vies sous contrôle',text:'Le noyau du BIO-LAB est neutralisé. Les archives relient des sujets humains au programme CONVERGENCE, mais leurs identités restent scellées.'}
,
 {level:14,title:'La Tour de convergence',text:'Le code PINK a perturbé le nœud de la Tour, pas l’ensemble de CONVERGENCE. AEGIS a reçu les coordonnées d’un laboratoire oublié.'}
,
 {level:15,title:'Les quatre enfants',text:'Les archives PINK confirment que GAB-1 et CAR-14 portent les consciences de Gabrielle et Carla. Les quatre enfants sont réunis. Le message de leur père est en sécurité chez AEGIS.'}
,
 {level:16,title:'Ce qui reste de nous',text:'Gabrielle et Carla ont choisi la façon dont elles veulent être appelées, sans renier leur vie de sphères. Les quatre ont échappé à la capture grâce à AEGIS.'}
,
{"level":17,"title":"Le soulèvement des hommes","text":"AEGIS, les Épars et des techniciens dissidents ont ouvert la voie vers HELIX. Kessler s’est rendu et a livré ses accès ; PINK exige deux clés indépendantes. Plusieurs quartiers ont reçu les preuves, mais Vesper reste en partie occupée."},
{"level":18,"title":"Le prix de la liberté","text":"La liaison a été validée, pas engagée. Un arrêt brutal menace l’eau et les soins. Aucun accord de Gabrielle ni de Carla n’a encore été donné pour la coupure."},
{"level":19,"title":"Débrancher un dieu","text":"La citadelle a été franchie. La rencontre avec ORDRE est consignée. Le passage intérieur vers CONVERGENCE est confirmé, mais le réseau reste sous son contrôle."},
{"level":20,"title":"La dernière veille","text":"Gabrielle et Carla ont choisi de maintenir le canal jusqu’à la séparation. Il ne répond plus. GHJU et LYLU ont quitté CONVERGENCE ensemble."}
].map(x=>Object.freeze(x)));
const heroOf=id=>id==='lylu'?'lylu':'ghju';
const chapter=n=>Number.isInteger(Number(n))&&CHAPTER_ROUTES[Number(n)]?Number(n):1;
const validIndex=i=>Number.isInteger(i)&&i>=0&&i<=10;
export const missionSidearm=hero=>hero==='lylu'?0:7;
export const isDorsalWeapon=index=>validIndex(index)&&index!==0&&index!==7&&index!==ECLIPSE_SLOT;
// Revision 2 (December 2026): the refuge no longer packs a long gun by default. Until then a fresh profile silently
// carried the VORTEX AR-7 on the back; that default is dropped once from older saves. A long gun chosen afterwards
// (armory, or picked up in the field) is saved under the current revision and kept.
export const LOADOUT_REVISION=2;
const LEGACY_DEFAULT_DORSAL=8;
export function missionWeaponSlots(hero,value,allows=validIndex){
 const dorsal=Array.isArray(value)?value.find(index=>isDorsalWeapon(index)&&allows(index)):null;
 return dorsal==null?[missionSidearm(hero),ECLIPSE_SLOT]:[missionSidearm(hero),dorsal,ECLIPSE_SLOT];
}
function restoreWeaponSlots(hero,slots,held){
 const legacyDorsals=Array.isArray(slots)&&slots.filter(isDorsalWeapon).length>1;
 return missionWeaponSlots(hero,legacyDorsals&&isDorsalWeapon(held)&&slots.includes(held)?[held]:slots);
}
export function armoryWeaponAvailable(game,index){
 return game.ownedWeapons.has(index)&&game.isWeaponAvailable(index)&&game.nanoWeaponAllowed?.(index)!==false;
}
const storageOrNull=()=>{try{return globalThis.localStorage||null;}catch{return null;}};
export function freshHideoutProfile(){return{version:1,completed:[],lastChapter:1,selectedWeapon:null,owned:[],missionWeapons:[],loadoutRevision:LOADOUT_REVISION,activeLoadout:null,armorLevel:1,health:100,shield:60,charges:2,rested:false,recharged:false,servicedSuit:null,choice:null,preparedAt:0,pendingLevel:null,fitness:normalizeFitness(),nox:freshNox()};}
export function readHideoutProfile(hero,storage=storageOrNull()){
 try{const s=JSON.parse(storage?.getItem(HIDEOUT_KEY+heroOf(hero))||'null');if(s?.version!==1){const p=freshHideoutProfile(),old=Math.min(20,Math.max(0,Math.floor(Number(storage?.getItem('pink-wars-last-cleared'))||0)));p.completed=Array.from({length:old},(_,i)=>i+1);p.lastChapter=Math.min(20,old+1);return noxWithPlan(p,hero,storage);}const p=freshHideoutProfile();
  p.completed=[...new Set((Array.isArray(s.completed)?s.completed:[]).filter(n=>Number.isInteger(n)&&CHAPTER_ROUTES[n]))].sort((a,b)=>a-b);p.lastChapter=chapter(s.lastChapter);
  p.owned=[...new Set((Array.isArray(s.owned)?s.owned:[]).filter(validIndex))];p.selectedWeapon=validIndex(s.selectedWeapon)?s.selectedWeapon:null;
  if(Array.isArray(s.missionWeapons)&&s.missionWeapons.length)p.missionWeapons=restoreWeaponSlots(hero,s.missionWeapons,p.selectedWeapon);
  if(s.loadoutRevision!==LOADOUT_REVISION&&p.missionWeapons.includes(LEGACY_DEFAULT_DORSAL))p.missionWeapons=missionWeaponSlots(hero,[]);
  if(CHAPTER_ROUTES[s.activeLoadout?.level]){
   const slots=restoreWeaponSlots(hero,s.activeLoadout.slots,s.activeLoadout.selected);
   if(slots.length)p.activeLoadout={level:Number(s.activeLoadout.level),slots,selected:slots.includes(s.activeLoadout.selected)?s.activeLoadout.selected:slots[0]};
  }
  p.armorLevel=readNanoProfile(hero,storage).equippedSuit;p.health=Math.max(1,Math.min(100,Number(s.health)||100));p.shield=Math.max(0,Math.min(MAX_SAVED_SHIELD,Number(s.shield)||0));p.charges=Math.max(0,Math.min(4,Math.floor(Number(s.charges)||0)));
  p.rested=s.rested===true;p.recharged=s.recharged===true;p.servicedSuit=Number.isInteger(s.servicedSuit)&&ARMOR_STAGES.some(t=>t.level===s.servicedSuit&&t.shield>0)?s.servicedSuit:null;p.choice=['escort','proof'].includes(s.choice)?s.choice:null;p.preparedAt=Number.isFinite(s.preparedAt)?s.preparedAt:0;p.pendingLevel=CHAPTER_ROUTES[s.pendingLevel]?Number(s.pendingLevel):null;p.fitness=normalizeFitness(s.fitness);p.nox=normalizeNox(s.nox);return noxWithPlan(p,hero,storage);
 }catch{return freshHideoutProfile();}
}
export function saveHideoutProfile(hero,profile,storage=storageOrNull()){
 try{if(!storage)return false;storage.setItem(HIDEOUT_KEY+heroOf(hero),JSON.stringify(profile));return true;}catch{return false;}
}
export function recordHideoutArrival({characterId='ghju',level=1,game=null,completed=false,choice=null,noxFound=false,storage=storageOrNull()}={}){
 const p=readHideoutProfile(characterId,storage);level=chapter(level);p.lastChapter=level;
 if(completed&&noxFound&&level===6)markNoxFound(p);
 if(completed&&!p.completed.includes(level)){p.completed.push(level);p.completed.sort((a,b)=>a-b);}
 // Retour de mission : l’usage réel (tirs, coups reçus, grappin…) use les pièces emportées (terminal de l’atelier).
 if(game?.nano)recordMaintenanceWear(game,game.nanoWeapons);
 if(game){p.owned=[...new Set([...p.owned,...(game.ownedWeapons||[])])].filter(validIndex);p.selectedWeapon=validIndex(game.weaponIndex)?game.weaponIndex:p.selectedWeapon;if(Array.isArray(game.carriedWeapons))p.missionWeapons=missionWeaponSlots(characterId,game.carriedWeapons);p.health=Math.max(1,Math.min(100,game.player?.hp||100));p.shield=Math.max(0,game.player?.shield||0);p.charges=Math.max(0,Math.min(4,game.charges||0));p.rested=false;p.recharged=false;p.servicedSuit=null;}
 if(['escort','proof'].includes(choice))p.choice=choice;
 saveHideoutProfile(characterId,p,storage);
 if(completed&&game&&cycleEnforced(storage)&&!game.nano?.creator)finishRefugeMission(characterId,{level,suit:game.nano?.profile?.equippedSuit||p.armorLevel,weapon:p.selectedWeapon??missionSidearm(characterId),storage});
 return p;
}
export function nextHideoutChapter(profile){
 if(profile.completed.includes(profile.lastChapter))return CHAPTER_ROUTES[profile.lastChapter+1]?profile.lastChapter+1:null;
 return profile.lastChapter;
}
export function hideoutURL({characterId='ghju',renderer=null,level=null,entrance=null,quality=null}={}){
 const q=new URLSearchParams({character:heroOf(characterId)});if(renderer==='webgl')q.set('renderer','webgl');if(level&&CHAPTER_ROUTES[level])q.set('from',String(level));if(entrance==='range'||entrance==='mission'&&CHAPTER_ROUTES[level]&&level<20)q.set('entrance',entrance);return './planque.html?'+appendMissionQuality(q,quality);
}
export function isMissionRefugeArrival(params,profile){
 const level=Number(params.get('from'));
 return params.get('entrance')==='mission'&&Number.isInteger(level)&&level>=1&&level<20&&profile?.completed?.includes(level)===true;
}
export function hideoutRangeURL({characterId='ghju',renderer=null,quality=null}={}){
 const q=new URLSearchParams({mode:'training',source:'refuge',autostart:'1',character:heroOf(characterId)});
 if(renderer==='webgl')q.set('renderer','webgl');return './index.html?'+appendMissionQuality(q,quality);
}
export function isRefugeRange(params){
 return params.get('mode')==='training'&&params.get('source')==='refuge'&&params.get('autostart')==='1';
}
export function chapterURL(level,{characterId='ghju',renderer=null,resume=false,quality=null}={}){
 if(!CHAPTER_ROUTES[level])return null;
 const q=new URLSearchParams({character:heroOf(characterId),source:'campaign',autostart:'1'});if(Number(level)===1)q.set('official','1');if(resume)q.set('resume','1');if(renderer==='webgl')q.set('renderer','webgl');return './'+CHAPTER_ROUTES[level]+'?'+appendMissionQuality(q,quality);
}
export function historyForHero(profile,storage=storageOrNull()){return HIDEOUT_HISTORY.filter(e=>profile.completed.includes(e.level)).map(e=>({...e,text:e.level===2?e.text+(profile.choice==='proof'?' Les archives HELIX ont été protégées : les six caisses ont été sorties du convoi 03.':profile.choice==='escort'?' Les prisonniers du convoi 03 ont été libérés. Les six caisses HELIX n’ont pas été emportées.':''):e.level===13?e.text+prisonHistorySuffix(storage):e.text}));}
export function serviceRefugeSuitShield(game,{storage=storageOrNull()}={}){
 if(!game?.inHideout||game.refugeSuitWorn!==false||!(game.shieldCapacity>0)||
    !Number.isFinite(game.player?.shield)||game.player.shield>=game.shieldCapacity)return false;
 const level=game.nano?.profile?.equippedSuit;
 if(!ARMOR_STAGES.some(t=>t.level===level&&t.shield>0))return false;
 const p=readHideoutProfile(game.characterId,storage);
 p.servicedSuit=level;p.shield=game.shieldCapacity;
 if(!saveHideoutProfile(game.characterId,p,storage))return false;
 game.player.shield=game.shieldCapacity;
 game.event?.('hideout-suit-serviced',{level,shield:p.shield});
 return true;
}
export function prepareHideoutDeparture(game,{level,armorLevel=1,storage=storageOrNull(),now=Date.now()}={}){
 if(!CHAPTER_ROUTES[level]||!game?.player||game.player.hp<=0)return false;
 const p=readHideoutProfile(game.characterId,storage);p.owned=[...new Set([...p.owned,...game.ownedWeapons])].filter(validIndex);
 const {missionLevel}=game;
 try{
  game.missionLevel=Number(level);
  const allowed=i=>armoryWeaponAvailable(game,i);
  const slots=missionWeaponSlots(game.characterId,game.hideoutLoadout??(p.missionWeapons.length?p.missionWeapons:[game.weaponIndex]),allowed);
  const cycle=cycleEnforced(storage)?readRefugeCycle(game.characterId,storage):null;
  if(cycle?.phase==='preparing'&&!slots.includes(cycle.weapon))return false;
  p.selectedWeapon=cycle?.phase==='preparing'&&slots.includes(cycle.weapon)?cycle.weapon:slots[0];
  p.activeLoadout={level:Number(level),slots,selected:p.selectedWeapon};
 }finally{game.missionLevel=missionLevel;}
 p.missionWeapons=missionWeaponSlots(game.characterId,game.hideoutLoadout??p.activeLoadout.slots);p.armorLevel=game.nano?.profile.equippedSuit||1;
 p.health=game.player.hp;p.shield=game.player.shield||0;p.charges=game.charges||0;p.pendingLevel=Number(level);p.preparedAt=now;
 return saveHideoutProfile(game.characterId,p,storage);
}
export function applyHideoutPreparation(game,{storage=storageOrNull()}={}){
 if(game.inHideout||game.mode!=='campaign'||game.hideoutPreparationChecked||!game.nanoWeapons)return false;
 const p=readHideoutProfile(game.characterId,storage),level=game.missionLevel??game.campaign?.level??1;
 const custody=cycleEnforced(storage)?readRefugeCycle(game.characterId,storage):null;if(custody?.phase==='deployed'&&custody.level===level&&custody.suit&&game.nano?.profile?.equippedSuit!==custody.suit&&custody.suit<=game.nano?.profile?.suitStage&&!game.nano?.creator){game.nano.profile.equippedSuit=custody.suit;applySuitLoadout(game);}
 const prepared=p.pendingLevel===level&&!!p.preparedAt;
 const loadout=p.activeLoadout?.level===level?p.activeLoadout:prepared?{slots:[p.selectedWeapon],selected:p.selectedWeapon}:null;
 game.hideoutPreparationChecked=true;
 if(!loadout)return false;
 for(const i of p.owned)if(game.isWeaponAvailable(i)&&game.nanoWeaponAllowed?.(i)!==false)game.ownedWeapons.add(i);
 const slots=missionWeaponSlots(game.characterId,loadout.slots,i=>armoryWeaponAvailable(game,i));
 game.setCarriedWeapons(slots);
 game.weaponIndex=slots.includes(loadout.selected)?loadout.selected:slots[0];
 game.reloadRemaining=0;game.triggerHeld=false;
 if(!prepared)return true;
 p.activeLoadout={level,slots,selected:game.weaponIndex};
 game.hideoutArmorLevel=game.nano?.profile.equippedSuit||1;
 if(p.rested){game.player.hp=100;game.player.shield=game.shieldCapacity||0;}
 if(p.recharged){game.player.shield=game.shieldCapacity||0;game.charges=Math.max(game.charges||0,p.charges);game.ammo=game.ammo.map((_,i)=>nanoMagazineCapacity(game,i));game.dual.ammo={left:12,right:12};}
 const serviced=p.servicedSuit===game.hideoutArmorLevel;
 if(serviced)game.player.shield=game.shieldCapacity||0;
 game.hideoutPreparationChecked=true;p.pendingLevel=null;p.servicedSuit=null;saveHideoutProfile(game.characterId,p,storage);game.event?.('hideout-prepared',{weaponIndex:game.weaponIndex,armorLevel:p.armorLevel,rested:p.rested,recharged:p.recharged,serviced});return true;
}

export function persistMissionWeapons(game,storage=storageOrNull()){
 const p=readHideoutProfile(game.characterId,storage);
 if(p.activeLoadout?.level!==game.missionLevel)return false;
 p.activeLoadout={level:game.missionLevel,slots:missionWeaponSlots(game.characterId,game.carriedWeapons),selected:game.weaponIndex};
 p.owned=[...new Set([...p.owned,...game.ownedWeapons])].filter(validIndex);
 return saveHideoutProfile(game.characterId,p,storage);
}
