import {ECLIPSE_LAB_COST} from './eclipse-knife.js';
import {RESEARCH_SITES} from './research-sites.js';
import {findsForLevel,readResearch,collectFind,heroLoadout,researchById} from './research-finds.js';
import {creatorSuit} from './creator-mode.js';
import {ARMOR_STAGES,MAX_SUIT_STAGE,suitStage,suitCapabilities,missionMinimumSuit} from './armor-progression.js';
// Campaign nanofabrication. No renderer, DOM or circular combat imports.
import {WEAPON_PARTS,SUIT_MODULES,weaponSupportsPart,normalizeWeaponParts} from './weapon-attachments.js';
import {normaliseMaintenance,weaponMaintenance,isNeutralWeaponMaintenance,suitMaintenance,freshMaintenanceUse,applyMissionWear} from './nano-maintenance.js';
import {GRAPPLE} from './grapple-logic.js';
import {JETPACK_RULES} from './locomotion.js';
import {bossNanoForEnemy,bossNanoReward,normalizeBossNanoReceipts} from './boss-nano-rewards.js';

export const NANO_STORAGE_PREFIX='pink-wars-nanoforge-v1-';
const SALVAGE_RECEIPTS_LIMIT=1024;
const validSalvageReceipt=id=>typeof id==='string'&&/^[a-z0-9:-]{1,48}\/[a-z0-9:-]{1,48}$/.test(id);
function salvageReceipts(list){
 return Array.isArray(list)?[...new Set(list.slice(-SALVAGE_RECEIPTS_LIMIT).filter(validSalvageReceipt))]:[];
}
export const NANO_BLUEPRINTS=Object.freeze([
 ...ARMOR_STAGES.slice(1).filter(s=>s.id!=='astra').map(s=>({id:'tenue-'+s.level,level:s.chapter,name:'Plan de tenue · '+s.name,source:({2:'Dispensaire · maintenance',3:'Ligne 9 · atelier',4:'Jardins · archives Biotech',5:'Chapitre 15 · laboratoire de blindage',6:'Chapitre 17 · forge Shadow Unit'})[s.level],suit:s.level,cost:s.cost,story:s.addition})),
 {id:'matrice',level:1,name:'Matrice de manipulation nanométrique',source:'Archives du laboratoire',story:'Les nanites d’ORDRE peuvent réassembler notre matériel. Récupère-les sur les machines détruites.'},
 {id:'nexus',level:1,name:'Plan NEXUS V9',source:'Atelier de maintenance',weapon:1,cost:90},
 {id:'capaciteur',level:2,name:'Condensateur de bouclier',source:'Dispensaire · maintenance',story:'Une matrice médicale pour densifier le bouclier sans alourdir l’armure.'},
 {id:'ares',level:2,name:'Plan ARES X9',source:'Poste de surveillance',weapon:2,cost:180},
 {id:'stabilisateur',level:3,name:'Stabilisateur adaptatif',source:'Atelier du convoi',story:'Reconfigure l’arme entre impact et précision, sans changer de modèle.'},
 {id:'treuil',level:3,name:'Microtreuil renforcé',source:'Atelier logistique',story:'Un moteur plus nerveux pour le grappin. L’ancrage reste limité à 20 mètres.'},
 {id:'aurora',level:3,name:'Plan ÉCLIPSE-01',source:'Archives du convoi',weapon:5,cost:200},
 {id:'recycleur',level:4,name:'Recycleur de champ',source:'Station JANUS · serveur',story:'Récupère une partie du flux dissipé pour recharger plus vite le bouclier.'},
 {id:'thorn',level:4,name:'Plan THORN',source:'Hangar de drones JANUS',weapon:3,cost:280},
 {id:'nova',level:5,name:'Plan NOVA',source:'Ligne 9 · relais des Halles',weapon:4,cost:360},
 {id:'blindage',level:6,name:'Tissage d’armure nanocomposite',source:'Fonderie · commande de coulée',story:'Les nanites renforcent les joints de l’armure pour réduire les dégâts à la santé.'},
 {id:'spectral',level:7,name:'Filtre de récupération spectral',source:'Forêt · relais oublié',story:'Un protocole de séparation qui extrait davantage de nanites des carcasses.'},
 {id:'iem',level:10,name:'Plan VOLTIS IEM',source:'Archives électromagnétiques',weapon:9,cost:420},
 {id:'emetteurs',level:1,name:'Plans des émetteurs',source:'Atelier de maintenance de Vesper'},
 {id:'canons',level:2,name:'Plans des chambres de flux',source:'Dispensaire · maintenance'},
 {id:'modules-tenue',level:2,name:'Plans biomécaniques AEGIS',source:'Dispensaire · maintenance'},
 {id:'usinage-nano',level:6,name:'Plans d’usinage composite',source:'Fonderie · commande de coulée'},
 {id:'assemblage-fin',level:10,name:'Plans d’assemblage de précision',source:'Archives électromagnétiques'}
].map(b=>Object.freeze(b)));
export const NANO_RECIPES=Object.freeze([
 {id:'impact',blueprint:'matrice',name:'Densification de l’arme',detail:'+10 % de dégâts par rang, sur l’arme choisie.',weapon:true,max:3,cost:60},
 {id:'reload',blueprint:'matrice',name:'Recharge accélérée',detail:'−8 % de durée de recharge par rang.',weapon:true,max:3,cost:50},
 {id:'precision',blueprint:'stabilisateur',name:'Configuration de précision',detail:'Déverrouille une configuration : dispersion −40 %, dégâts −5 %. Retour libre à la configuration d’impact.',weapon:true,max:1,cost:80},
 {id:'shield',blueprint:'capaciteur',name:'Capacité du bouclier',detail:'+10 points de bouclier par rang.',max:3,cost:100},
 {id:'regen',blueprint:'recycleur',name:'Récupération du bouclier',detail:'+15 % de vitesse de recharge par rang.',max:3,cost:120},
 {id:'grapple',blueprint:'treuil',name:'Moteur du grappin',detail:'+10 % de vitesse de traction par rang. Portée : 20 m.',max:2,cost:100},
 {id:'armor',blueprint:'blindage',name:'Tissage nanocomposite',detail:'−5 % de dégâts reçus à la santé par rang.',max:3,cost:150},
 {id:'salvage',blueprint:'spectral',name:'Extraction des nanites',detail:'+15 % de nanoparticules récupérées par rang.',max:2,cost:140}
].map(r=>Object.freeze(r)));
const SITE={
 1:[{x:-4,z:59},{x:0,z:47}],2:[{x:20,z:84},{x:34,z:84}],
 3:[{x:8,z:26},{x:10,z:26},{x:-8,z:14}],4:[{x:0,z:30},{x:-18,z:28}],
 5:[{x:0,z:-46}],6:[{x:0,z:44}],7:[{x:6,z:82}],8:[{x:0,z:64}],9:[{x:-94,y:14,z:62}],10:[{x:21,y:12,z:-67}]
};
const integer=(v,max=1e8)=>Number.isFinite(v)?Math.max(0,Math.min(max,Math.floor(v))):0;
export const nanoCompanion=hero=>hero==='lylu'?'CAR-14':'GAB-1';
const suitPlan=s=>'tenue-'+(s.id==='astra'?6:s.level);
export function freshNanoProfile(){return{version:1,revision:0,balance:0,discovered:[],crafted:[],upgrades:{},configurations:{},weaponParts:{},fabricatedModules:[],suitModules:{},maintenance:{},totalCollected:0,suitVersion:1,suitStage:1,equippedSuit:1};}
export function normaliseNanoProfile(value){
 const p=freshNanoProfile();if(!value||value.version!==1)return p;
 let manufactured=1;if(value.suitVersion===1)for(const stage of ARMOR_STAGES.slice(1)){if(stage.level!==manufactured+1||!value.discovered?.includes(suitPlan(stage))||integer(value.suitStage,MAX_SUIT_STAGE)<stage.level)break;manufactured=stage.level;}p.suitStage=manufactured;p.equippedSuit=Math.min(manufactured,suitStage(value.equippedSuit||manufactured));
 if(value.eclipseCore===false)p.eclipseCore=false;
 p.balance=integer(value.balance);p.totalCollected=integer(value.totalCollected);p.revision=integer(value.revision);
 if(value.salvageReceipts)p.salvageReceipts=salvageReceipts(value.salvageReceipts);
 if(value.bossNanoReceipts)p.bossNanoReceipts=normalizeBossNanoReceipts(value.bossNanoReceipts);
 p.discovered=NANO_BLUEPRINTS.filter(b=>value.discovered?.includes(b.id)).map(b=>b.id);
 p.crafted=NANO_BLUEPRINTS.filter(b=>Number.isInteger(b.weapon)&&value.crafted?.includes(b.weapon)&&p.discovered.includes(b.id)).map(b=>b.weapon);
 for(const r of NANO_RECIPES)for(const index of r.weapon?Array.from({length:11},(_,i)=>i):[null]){const key=upgradeKey(r,index),rank=integer(value.upgrades?.[key],r.max);if(rank&&p.discovered.includes(r.blueprint))p.upgrades[key]=rank;}
 for(let i=0;i<11;i++)if(value.configurations?.[i]==='precision'&&p.upgrades['precision:'+i])p.configurations[i]='precision';
 const savedModules=new Set(Array.isArray(value.fabricatedModules)?value.fabricatedModules:[]);
 for(const catalog of [...Object.values(WEAPON_PARTS),SUIT_MODULES]){
  for(const [id,part] of Object.entries(catalog)){
   if(part.cost&&savedModules.has(id)&&p.discovered.includes(part.plan))p.fabricatedModules.push(id);
  }
 }
 const mounts=new Set();
 for(let i=0;i<11;i++){
  const parts=normalizeWeaponParts(i,value.weaponParts?.[i],p.discovered,p.fabricatedModules);
  for(const [kind,id] of Object.entries(parts))if(WEAPON_PARTS[kind][id].cost){
   if(mounts.has(id))delete parts[kind];
   else mounts.add(id);
  }
  if(Object.keys(parts).length)p.weaponParts[i]=parts;
 }
 p.maintenance=normaliseMaintenance(value.maintenance);
 for(let stage=1;stage<=p.suitStage;stage++){
  const id=value.suitModules?.[stage],part=Object.hasOwn(SUIT_MODULES,id)?SUIT_MODULES[id]:null;
  if(part&&stage>=part.minStage&&p.fabricatedModules.includes(id)&&!mounts.has(id)){p.suitModules[stage]=id;mounts.add(id);}
 }
 return p;
}
function browserStorage(){try{return globalThis.localStorage||null;}catch{return null;}}
export function readNanoProfile(hero,storage=browserStorage()){
 try{return normaliseNanoProfile(JSON.parse(storage?.getItem(NANO_STORAGE_PREFIX+(hero==='lylu'?'lylu':'ghju'))||'null'));}catch{return freshNanoProfile();}
}
const upgradeKey=(r,index)=>r.id+(r.weapon?':'+index:'');
export function nanoYield(enemy,{wave=1,bonus=0}={}){
 const tier=Math.max(1,integer(enemy.tier||wave,20));
 const mass={scuttler:0,probe:1,hunter:2,synth:4,spectre:5,listener:4,brute:7,bulwark:9,sentinel:12}[enemy.form]??2;
 return Math.round((5+tier*2+mass+(enemy.elite?8:0))*(1+Math.max(0,Math.min(.3,bonus))));
}
export function configureNanoForge(game,{storage=browserStorage(),allowCreator=true}={}){
 const campaign=game.mode==='campaign',hero=game.characterId==='lylu'?'lylu':'ghju',previous=game.nano;
 const creatorStage=campaign&&allowCreator?creatorSuit(undefined,storage):null;
 if(previous?.hero===hero&&previous.campaign===campaign&&previous.level===game.missionLevel&&previous.creatorStage===creatorStage)return previous;
 const profile=campaign?readNanoProfile(hero,storage):freshNanoProfile();
 if(creatorStage){
  profile.suitStage=MAX_SUIT_STAGE;profile.equippedSuit=creatorStage;
  for(const s of ARMOR_STAGES.slice(1))if(!profile.discovered.includes(suitPlan(s)))profile.discovered.push(suitPlan(s));
 }
 if(!campaign){profile.balance=1500;profile.discovered=NANO_BLUEPRINTS.map(b=>b.id);profile.suitStage=5;profile.equippedSuit=5;}
 const level=game.missionLevel||1;
 game.nano={hero,campaign,level,profile,creator:!!creatorStage,creatorStage,salvageStorage:creatorStage?storage:null,pendingSalvage:0,storage:campaign&&!creatorStage?storage:null,drops:[],plans:[],placed:false,saveOK:true,serial:0,revisionApplied:-1,weaponCache:null};
 game.nano.lastSavedEconomy={balance:profile.balance,totalCollected:profile.totalCollected};
 // Mission wear applies to the actual equipment, outside Creator test runs.
 game.maintenanceUse=campaign&&!game.inHideout&&!creatorStage?freshMaintenanceUse():null;
 applyNanoLoadout(game);return game.nano;
}
// Sauvegarde explicite (terminal de l’atelier) : même écriture que les fabrications, puis effets réappliqués.
export function saveNanoProfile(game){
 if(!persist(game))return false;
 applyNanoLoadout(game);return true;
}
// Retour de mission : l’usage réel use les pièces emportées. Appliqué une seule fois par mission.
export function recordMaintenanceWear(game,weapons){
 const n=game?.nano,use=game?.maintenanceUse;if(!n?.campaign||!use)return[];
 game.maintenanceUse=freshMaintenanceUse();
 const weaponIds={};
 for(const [index,w] of (weapons||[]).entries())if(w)weaponIds[w.id]={melee:!!w.melee,chargeTime:w.chargeTime||0,laser:weaponSupportsPart(index,'laser'),magazine:weaponSupportsPart(index,'magazine')};
 const before=structuredClone(n.profile.maintenance||{});n.profile.maintenance||={};
 const changes=applyMissionWear(n.profile.maintenance,use,{suitStage:game.suitStage||n.profile.equippedSuit,weaponIds});
 if(changes.length&&!persist(game)){n.profile.maintenance=before;return[];}
 if(changes.length)applyNanoLoadout(game);
 return changes;
}
function persist(game){
 const n=game.nano;if(!n)return false;n.profile.revision++;
 if(!n.campaign||n.creator)return true;
 if(!n.storage){n.saveOK=false;return false;}
 try{
  const key=NANO_STORAGE_PREFIX+n.hero;
  const prior=n.profile.bossNanoReceipts??[];
  // A second chapter or tab may have awarded a boss since this game loaded.
  // Never roll back durable receipts on its next ordinary loot/crafting save.
  const stored=n.storage.getItem(key);
  if(stored?.includes('"bossNanoReceipts"')){
   let remote=null;try{remote=JSON.parse(stored);}catch{}
   const remoteBosses=remote?.version===1?normalizeBossNanoReceipts(remote.bossNanoReceipts):[];
   if(remoteBosses.some(id=>!prior.includes(id))){
    const baseline=n.lastSavedEconomy??{balance:0,totalCollected:0};
    const balance=integer(remote.balance),totalCollected=integer(remote.totalCollected);
    n.profile.balance=integer(balance+(n.profile.balance-baseline.balance));
    n.profile.totalCollected=integer(totalCollected+(n.profile.totalCollected-baseline.totalCollected));
    n.profile.bossNanoReceipts=[...new Set([...remoteBosses,...prior])];
    n.lastSavedEconomy={balance,totalCollected};
   }
  }
  n.storage.setItem(key,JSON.stringify(n.profile));
  n.lastSavedEconomy={balance:n.profile.balance,totalCollected:n.profile.totalCollected};
  n.saveOK=true;return true;
 }catch{n.saveOK=false;return false;}
}
// Combat never spends nanites; the only paid action is a confirmed rebuild at NOX’s bench.
export function setEclipseNanoCore(game,ready){
 const n=game.nano;if(!n)return true;
 const previous=n.profile.eclipseCore;
 if(ready===false)n.profile.eclipseCore=false;else delete n.profile.eclipseCore;
 if(!n.campaign||!n.storage)return true;
 if(persist(game))return true;
 if(previous===false)n.profile.eclipseCore=false;else delete n.profile.eclipseCore;
 return false;
}
export function rebuildEclipseAtLab(game){
 const n=game?.nano;
 if(!n||!game.inHideout||game.state!=='playing'||game.player.hp<=0||n.profile.eclipseCore!==false||n.profile.balance<ECLIPSE_LAB_COST)return false;
 const before=structuredClone(n.profile);
 n.profile.balance-=ECLIPSE_LAB_COST;delete n.profile.eclipseCore;
 if(!persist(game)){n.profile=before;return false;}
 game.eclipseSessionCore=true;game.eclipseDrop=null;game.eclipseReadyAt=0;
 game.event('nano-crafted',{name:'Lame ÉCLIPSE-01 recréée',cost:ECLIPSE_LAB_COST});
 return true;
}
// Only material physically recovered in Creator Play leaves the sandbox.
// Never write the test suit, discovered plans, upgrades or experimental purchases.
function persistCreatorSalvage(n){
 if(!n.pendingSalvage)return;
 try{
  if(!n.salvageStorage)throw Error('Storage unavailable');
  const key=NANO_STORAGE_PREFIX+n.hero,raw=JSON.parse(n.salvageStorage.getItem(key)??'null');
  const profile=raw?.version===1?raw:freshNanoProfile(),value=n.pendingSalvage;
  n.salvageStorage.setItem(key,JSON.stringify({...profile,balance:integer(integer(profile.balance)+value),totalCollected:integer(integer(profile.totalCollected)+value),revision:integer(integer(profile.revision)+1),salvageReceipts:salvageReceipts([...(profile.salvageReceipts||[]),...(n.profile.salvageReceipts||[])])}));
  n.saveOK=true;n.pendingSalvage=0;
 }catch{n.saveOK=false;}
}
export function discoverNanoBlueprint(game,id){
 const n=game.nano,b=NANO_BLUEPRINTS.find(b=>b.id===id);if(!n||!b||n.profile.discovered.includes(id)||n.campaign&&b.level>n.level)return false;
 n.profile.discovered.push(id);persist(game);game.event('nano-plan',{id,name:b.name,story:b.story||'Schéma de fabrication enregistré.',companion:nanoCompanion(n.hero)});return true;
}
export function nanoRecipes(game){
 const n=game.nano;if(!n)return[];const p=n.profile,w=game.weaponIndex,alive=game.state==='playing'&&game.player.hp>0;
 const outfits=ARMOR_STAGES.slice(1).map(s=>{const known=p.discovered.includes(suitPlan(s)),owned=p.suitStage>=s.level;const reason=owned?'Tenue fabriquée':!known?'Plan à découvrir · niveau '+s.chapter:p.suitStage!==s.level-1?'Fabriquer d’abord le stade '+(s.level-1):!game.inHideout?'Assemblage à l’atelier de la planque':p.balance<s.cost?'Nanoparticules insuffisantes':'';return{id:'suit:'+s.level,blueprint:suitPlan(s),name:'Tenue '+s.level+' / '+ARMOR_STAGES.length+' · '+s.name,detail:s.addition,level:s.chapter,cost:s.cost,known,rank:owned?1:0,max:1,reason,enabled:alive&&known&&!owned&&p.suitStage===s.level-1&&!!game.inHideout&&p.balance>=s.cost};});
 const weapons=NANO_BLUEPRINTS.filter(b=>Number.isInteger(b.weapon)).map(b=>{
  const owned=game.ownedWeapons.has(b.weapon),known=p.discovered.includes(b.id),allowed=game.isWeaponAvailable(b.weapon);
  return{id:'create:'+b.id,name:'Fabriquer '+(game.nanoWeapons?.[b.weapon]?.name||b.name.replace('Plan ','')),detail:'Assemblage par '+nanoCompanion(n.hero)+'. Arme ajoutée à l’inventaire.',blueprint:b.id,known,level:b.level,cost:b.cost,rank:owned?1:0,max:1,reason:!known?'Plan à découvrir · niveau '+b.level:!allowed?'Disponible au niveau '+b.level:owned?'Déjà dans l’inventaire':p.balance<b.cost?'Nanoparticules insuffisantes':'',enabled:alive&&known&&allowed&&!owned&&p.balance>=b.cost};
 });
 return[...outfits,...NANO_RECIPES.filter(r=>!(r.weapon&&game.nanoWeapons?.[w]?.melee&&r.id==='reload')).map(r=>{
  const required=({shield:2,regen:2,grapple:4})[r.id]||1,locked=p.equippedSuit<required,rank=p.upgrades[upgradeKey(r,w)]||0,known=p.discovered.includes(r.blueprint),cost=r.cost*(rank+1),blueprint=NANO_BLUEPRINTS.find(b=>b.id===r.blueprint),max=rank>=r.max;
  return{...r,rank,cost,known,level:blueprint.level,reason:locked?'Tenue de stade '+required+' requise':!known?'Plan à découvrir · niveau '+blueprint.level:max?'Amélioration maximale':p.balance<cost?'Nanoparticules insuffisantes':'',enabled:alive&&!locked&&known&&!max&&p.balance>=cost};
 }),...weapons];
}
export function fabricateNano(game,id){
 const n=game.nano,recipe=nanoRecipes(game).find(r=>r.id===id);if(!n||!recipe?.enabled)return false;
 // Persist the whole purchase before applying it. A failed write never spends resources.
 const before=structuredClone(n.profile);
 n.profile.balance-=recipe.cost;
 if(id.startsWith('suit:')){n.profile.suitStage=Number(id.split(':')[1]);n.profile.equippedSuit=n.profile.suitStage;}
 else if(id.startsWith('create:')){const b=NANO_BLUEPRINTS.find(b=>b.id===recipe.blueprint);n.profile.crafted.push(b.weapon);}
 else{const r=NANO_RECIPES.find(r=>r.id===id);n.profile.upgrades[upgradeKey(r,game.weaponIndex)]=(n.profile.upgrades[upgradeKey(r,game.weaponIndex)]||0)+1;}
 if(!persist(game)){n.profile=before;game.event('nano-error',{message:'Sauvegarde indisponible : fabrication annulée, nanoparticules conservées.'});return false;}
 applyNanoLoadout(game);game.nanoCraftAt=game.time;game.event('nano-crafted',{name:recipe.name,cost:recipe.cost,companion:nanoCompanion(n.hero),weaponIndex:game.weaponIndex,suitStage:id.startsWith('suit:')?n.profile.equippedSuit:null});return true;
}
export function setNanoConfiguration(game,mode){
 const n=game.nano,index=game.weaponIndex;if(!n||game.state!=='playing'||game.player.hp<=0||!['impact','precision'].includes(mode)||mode==='precision'&&!n.profile.upgrades['precision:'+index]||(n.profile.configurations[index]||'impact')===mode)return false;
 const before=structuredClone(n.profile);n.profile.configurations[index]=mode;
 if(!persist(game)){n.profile=before;return false;}
 n.weaponCache=null;game.nanoCraftAt=game.time;game.event('nano-crafted',{name:'Configuration '+(mode==='precision'?'précision':'impact'),companion:nanoCompanion(n.hero)});return true;
}
export function nanoModuleStatus(game,kind,id,slot){
 const p=game.nano?.profile,catalog=kind==='suit'?SUIT_MODULES:WEAPON_PARTS[kind];
 const stock=id==='standard',part=catalog&&(stock||Object.hasOwn(catalog,id))?(stock?null:catalog[id]):null;
 const installed=p&&(kind==='suit'?p.suitModules?.[slot]:p.weaponParts[slot]?.[kind]);
 const built=stock||!!part&&(!part.cost||p?.fabricatedModules?.includes(id));
 const cost=built?0:part?.cost||0;
 let reason='';
 if(!p||!catalog||!stock&&!part)reason='Module indisponible';
 else if(!(game.inHideout||!game.nano.campaign)||game.state!=='playing'||game.player.hp<=0)reason='Atelier indisponible';
 else if(kind==='suit'?(!Number.isInteger(slot)||slot<1||slot>p.suitStage):!game.canEquipWeapon(slot)||!weaponSupportsPart(slot,kind))reason='Équipement incompatible';
 else if(kind==='suit'&&part&&slot<part.minStage)reason='Tenue de stade '+part.minStage+' requise';
 else if(part&&!p.discovered.includes(part.plan))reason='Plan à découvrir · niveau '+NANO_BLUEPRINTS.find(b=>b.id===part.plan).level;
 else if((installed||'standard')===id)reason='Installé';
 else if(p.balance<cost)reason='Nanoparticules insuffisantes';
 return{part,built,cost,installed:(installed||'standard')===id,enabled:!reason,reason};
}

export function fitNanoModule(game,kind,id,slot){
 const spec=nanoModuleStatus(game,kind,id,slot);
 if(!spec.enabled)return false;
 const n=game.nano,p=n.profile,before=structuredClone(p);
 p.fabricatedModules??=[];p.suitModules??={};
 if(spec.cost){p.balance-=spec.cost;p.fabricatedModules.push(id);}
 if(kind==='suit'){
  delete p.suitModules[slot];
  if(id!=='standard'){
   for(const stage of Object.keys(p.suitModules))if(p.suitModules[stage]===id)delete p.suitModules[stage];
   p.suitModules[slot]=id;
  }
 }else{
  const parts=p.weaponParts[slot]??={};
  if(id==='standard')delete parts[kind];
  else{
   if(spec.part.cost)for(const other of Object.values(p.weaponParts))if(other!==parts&&other[kind]===id)delete other[kind];
   parts[kind]=id;
  }
 }
 if(!persist(game)){
  n.profile=before;game.player.weaponParts=before.weaponParts;
  game.event('nano-error',{message:'Sauvegarde indisponible. Le montage précédent a été conservé.'});
  return false;
 }
 applyNanoLoadout(game);
 if(kind!=='suit')game.ammo[slot]=Math.min(game.ammo[slot],nanoMagazineCapacity(game,slot));
 game.event('nano-crafted',{name:spec.part?.label||'Configuration d’origine',cost:spec.cost,companion:nanoCompanion(n.hero),weaponIndex:kind==='suit'?null:slot});
 return true;
}
export function setNanoWeaponPart(game,index,kind,id){return fitNanoModule(game,kind,id,index);}

function applyNanoStats(game){
 const p=game.nano.profile,u=p.upgrades;
 const equipped=game.inHideout&&game.refugeSuitWorn===false?null:p.suitModules?.[game.suitStage];
 const part=SUIT_MODULES[equipped],bonus=stat=>part?.stat===stat?part.value:stat==='shieldBonus'?0:1;
 game.player.suitModule=part?equipped:null;
 const activeStage=game.inHideout&&game.refugeSuitWorn===false?1:game.suitStage;
 const jet=game.player.jetpackDuration>0?game.player.jetpackDuration:JETPACK_RULES.maxDuration;
 const wear=suitMaintenance(p.maintenance,activeStage,{shield:game.suitStats?.shield||0,grappleRange:GRAPPLE.range,jetpackDuration:game.player.jetpackEnabled?jet:0});
 game.nanoStats={shieldBonus:10*(u.shield||0)+bonus('shieldBonus')+wear.shieldBonus,shieldRate:(1+.15*(u.regen||0))*bonus('shieldRate')*wear.shieldRate,
  grappleSpeed:1+.1*(u.grapple||0),armor:(1-.05*(u.armor||0))*bonus('armor')*wear.armor,salvage:.15*(u.salvage||0),movement:bonus('movement')*wear.movement,
  shieldArmor:wear.shieldArmor,grappleRange:wear.grappleRange,arcDamage:wear.arcDamage,melee:wear.melee};
 if(game.player.jetpackEnabled)game.player.jetpackDuration=wear.jetpackDuration;
 game.shieldCapacity=game.baseShieldCapacity>0?game.baseShieldCapacity+game.nanoStats.shieldBonus:0;
 game.player.shield=Math.min(game.player.shield||0,game.shieldCapacity);
 applyHeroGear(game);
}
// Plans de recherche pour GHJU / LYLU : actifs d’office. Seuls les plans retrouvés comptent ; hors campagne (créateur, pas de stockage) : aucun effet.
export function applyHeroGear(game){
 const n=game.nano,p=game.player;if(!n||!p)return;
 const gear=n.campaign&&!n.creator&&n.storage&&(n.hero==='ghju'||n.hero==='lylu')?heroLoadout(readResearch(n.storage),n.hero):null;
 // Idempotent : on retire d’abord les facteurs posés la fois d’avant, pour ne jamais les cumuler d’une application à l’autre.
 const old=n.heroGearFactors;
 if(old){p.speedMul=(p.speedMul||1)/old.speed;p.jumpMul=(p.jumpMul||1)/old.jump;p.slideCooldownMul=(p.slideCooldownMul||1)/old.slide;n.heroGearFactors=null;}
 n.heroGear=gear?.active?gear:null;
 if(!gear?.active)return;
 const f={speed:1+gear.speedMul,jump:1+gear.jumpMul,slide:1+gear.slideCooldownMul};
 p.speedMul=(p.speedMul||1)*f.speed;p.jumpMul=(p.jumpMul||1)*f.jump;p.slideCooldownMul=(p.slideCooldownMul||1)*f.slide;n.heroGearFactors=f;
}

export function applyNanoLoadout(game){
 const n=game.nano;if(!n)return;
 for(const i of n.profile.crafted)if(game.isWeaponAvailable(i)&&game.nanoWeaponAllowed?.(i)!==false)game.ownedWeapons.add(i);
 if(n.revisionApplied===n.profile.revision)return;
 n.revisionApplied=n.profile.revision;n.weaponCache=null;
 game.player.weaponParts=n.profile.weaponParts;
 applySuitLoadout(game);
}
export function nanoMagazineCapacity(game,index){
 const base=game.nanoWeapons[index],parts=game.nano?.profile.weaponParts?.[index];
 const scale=WEAPON_PARTS.magazine[parts?.magazine]?.capacity??1;
 return base.capacity===0?0:Math.max(1,scale<1?Math.round(base.capacity*scale):Math.ceil(base.capacity*scale));
}
export function nanoWeapon(game,base){
 const n=game.nano;if(!n)return base;const key=game.weaponIndex+':'+n.profile.revision;if(n.weaponCache?.key===key)return n.weaponCache.value;
 const u=n.profile.upgrades,i=game.weaponIndex,parts=n.profile.weaponParts?.[i],precision=n.profile.configurations[i]==='precision';
 // Crans et usure du terminal de l’atelier (nano-maintenance.js).
 const care=weaponMaintenance(n.profile.maintenance,base);
 const gearReload=1+(n.heroGear?.reloadMul||0),gear=(n.heroGear?.ids||[]).filter(id=>researchById(id)?.kind==='arme');
 if(!u['impact:'+i]&&!u['reload:'+i]&&!precision&&!Object.keys(parts||{}).length&&gearReload===1&&!gear.length&&isNeutralWeaponMaintenance(care)){n.weaponCache={key,value:base};return base;}
 const laser=WEAPON_PARTS.laser[parts?.laser],barrel=WEAPON_PARTS.barrel[parts?.barrel],magazine=WEAPON_PARTS.magazine[parts?.magazine];
 const value={...base,...parts,capacity:nanoMagazineCapacity(game,i),
  damage:base.damage*(1+.1*(u['impact:'+i]||0))*(precision?.95:1)*(barrel?.damage||1)*care.damage,
  interval:base.interval*(barrel?.interval||1)*care.interval,reload:base.reload*(1-.08*(u['reload:'+i]||0))*(magazine?.reload||1)*care.reload*gearReload,
  spread:base.spread*(precision?.6:1)*(laser?.spread||1)*care.spread,chargeTime:base.chargeTime*care.chargeTime};
 if(gear.length)value.gear=gear;
 if(care.stunSeconds!==undefined)value.stunSeconds=care.stunSeconds;
 if(care.launcherCooldown!==undefined)value.launcherCooldown=care.launcherCooldown;
 n.weaponCache={key,value};return value;
}
// Keep salvage physical, with the same authoritative surface model as the
// player. The height ceiling selects the deck underneath, not a roof above.
function salvageSupport(game,x,y,z){
 return game.groundHeight(x,z,y);
}
// Leave the hardware on the ground long enough to read even after a point-blank kill.
export const NANO_PICKUP_DWELL=.9;
const SALVAGE_GRAVITY=12, DROP_CLEARANCE=.035;
function settleNanoSalvage(game,drop,dt){
 if(drop.landed&&game.time<(drop.nextSupportAt??0))return true;
 const floor=salvageSupport(game,drop.x,drop.y,drop.z);
 if(!Number.isFinite(floor)||floor< -40)return false;
 if(floor>=drop.y-DROP_CLEARANCE){if(drop.landed===false)drop.readyAt=Math.max(drop.readyAt??0,game.time+NANO_PICKUP_DWELL);drop.y=floor;drop.fallSpeed=0;drop.landed=true;drop.nextSupportAt=game.time+.12+.016*(drop.id%7);return true;}
 drop.landed=false;
 const next=drop.y-drop.fallSpeed*dt-.5*SALVAGE_GRAVITY*dt*dt;
 drop.fallSpeed=Math.min(22,drop.fallSpeed+SALVAGE_GRAVITY*dt);
 if(next<=floor){drop.y=floor;drop.fallSpeed=0;drop.landed=true;drop.readyAt=Math.max(drop.readyAt??0,game.time+NANO_PICKUP_DWELL);}
 else drop.y=next;
 return true;
}
export function dropNanoSalvage(game,enemy){
 if(game.mode==='training')return;
 const boss=game.nano?.campaign?bossNanoForEnemy(game.nano.level,enemy):null;
 if(boss){
  // The boss payout replaces ordinary salvage, so a replay cannot farm it
  // through either the common pickup or N1's independent ground-loot adapter.
  return awardBossNano(game,boss.id,{x:enemy.x,y:enemy.elevation??0,z:enemy.z});
 }
 if(game.missionNanoDrop)return game.missionNanoDrop(enemy);
 const n=game.nano;if(!n)return;
 const value=nanoYield(enemy,{wave:game.wave,bonus:game.nanoStats?.salvage});
 const {x,z}=enemy,y=enemy.elevation||0;
 // Bank the yield before looking for a landing site. Voids, distance and
 // losing the fight can remove scenery, but not a reward already earned.
 secureNanoSalvage(game,value,{x,y,z});
 const floor=salvageSupport(game,x,y,z);
 if(!Number.isFinite(floor)||floor< -40)return;
 if(n.drops.length>=64)n.drops.shift();
 const landed=floor>=y-DROP_CLEARANCE;
 const d={id:++n.serial,x,y:landed?floor:y,z,value,form:enemy.form,elite:!!enemy.elite,until:game.time+180,readyAt:game.time+NANO_PICKUP_DWELL,landed,fallSpeed:0};
 n.drops.push(d);game.event('nano-drop',{...d});
}
export function placeNanoPlan(game,point){
 // Try a small ring around the authored spot; reject walls and overhanging ceilings.
 const y0=point.y??game.surfaceHeight(point.x,point.z,game.time,.4);
 for(let ring=0;ring<4;ring++)for(let i=0;i<(ring?16:1);i++){
  const x=point.x+Math.sin(i/16*Math.PI*2)*ring*.75,z=point.z+Math.cos(i/16*Math.PI*2)*ring*.75;
  const y=game.surfaceHeight(x,z,game.time,y0+.3);if(!Number.isFinite(y)||Math.abs(y-y0)>.35)continue;
  if(game.obstacles.some(b=>!b.noCollision&&!b.trigger&&Math.abs(x-b.x)<b.hx+.45&&Math.abs(z-b.z)<b.hz+.45&&y+.03<(b.y||0)+b.height&&y+1.6>(b.y||0)))continue;
  return{x,y,z};
 }
 return null;
}
function preparePlans(game){
 const n=game.nano;if(n.placed||!n.campaign)return;n.placed=true;
 const sites=SITE[n.level]||[{x:game.player.x,z:game.player.z-5}];
 const current=NANO_BLUEPRINTS.filter(b=>b.level===n.level&&!n.profile.discovered.includes(b.id));
 const older=NANO_BLUEPRINTS.filter(b=>b.level<n.level&&!n.profile.discovered.includes(b.id));
 const groups=current.map(b=>[b]);
 // Returning saves can recover missed schematics through one archive, never free unlocks.
 if(older.length)groups.unshift(older);
 for(let i=0;i<groups.length;i++){
   const atIndex=i-(older.length?1:0),site=sites[Math.max(0,atIndex)%sites.length],candidate={...site,x:site.x+(atIndex<0?2.7:Math.floor(atIndex/sites.length)*1.35)};
  const at=placeNanoPlan(game,candidate);if(at)n.plans.push({id:groups[i].map(b=>b.id).join('+'),blueprints:groups[i].map(b=>b.id),name:groups[i].length>1?'Archive de plans récupérables':groups[i][0].name,...at});
 }
 placeResearchFinds(game);
}
// Recherche (research-finds.js) : archives de lore et plans pour NOX posés sur le parcours, une tablette chacun. Jamais en essai Créateur
// (profil sandbox) ni sans stockage : la trouvaille doit pouvoir être gardée, sinon elle serait ramassée pour rien.
export function placeResearchFinds(game){
 const n=game.nano;if(!n||!n.campaign||n.creator||!n.storage)return;
 const found=new Set(readResearch(n.storage).found),sites=RESEARCH_SITES[n.level]||[];
 findsForLevel(n.level).filter(f=>!found.has(f.id)&&!n.plans.some(p=>p.research===f.id)).forEach((f,i)=>{
  for(let k=0;k<sites.length;k++){
   const at=placeNanoPlan(game,sites[(i+k)%sites.length]);
   if(at&&!n.plans.some(p=>Math.hypot(p.x-at.x,p.z-at.z)<1.2)){n.plans.push({id:'research:'+f.id,research:f.id,kind:f.kind,blueprints:[],name:f.title,...at});break;}
  }
 });
}
export function collectResearchPlan(game,plan){
 const n=game.nano,find=n?.storage?collectFind(plan.research,n.storage):null;
 if(!find)return false;
 if(find.for&&find.for!=='nox'&&find.kind!=='archive'){n.profile.revision++;n.weaponCache=null;applyNanoLoadout(game);}
 game.event('research-found',{id:find.id,title:find.title,kind:find.kind,for:find.for,effectText:find.effectText,note:find.heroNote,source:find.source,companion:nanoCompanion(n.hero)});return true;
}
export function updateNanoForge(game,trace,dt=0){
 const n=game.nano;if(!n)return;applyNanoLoadout(game);preparePlans(game);
 const p=game.player,eye={x:p.x,y:(p.elevation||0)+1.3,z:p.z};
 const reachable=(d,r)=>Math.hypot(p.x-d.x,p.z-d.z)<=r&&Math.abs((p.elevation||0)-d.y)<1.1&&!game.obstacles.some(b=>!b.noCollision&&!b.trigger&&trace(eye,{x:d.x,y:d.y+.4,z:d.z},b)!==null);
 retryNanoSalvageSave(game);
 let lastDrop=null;
 for(let i=n.drops.length-1;i>=0;i--){const d=n.drops[i];if(game.time>d.until||dt>0&&!settleNanoSalvage(game,d,Math.min(dt,.125))){n.drops.splice(i,1);continue;}if(d.landed===false||game.time<(d.readyAt??0)||!reachable(d,1.6))continue;lastDrop=d;n.drops.splice(i,1);}
 if(lastDrop)gatherNanoSalvage(game,lastDrop);
 for(let i=n.plans.length-1;i>=0;i--){const d=n.plans[i];
  if(d.research){if(reachable(d,1.8)){collectResearchPlan(game,d);n.plans.splice(i,1);}continue;}
  d.blueprints=d.blueprints.filter(id=>!n.profile.discovered.includes(id));if(!d.blueprints.length){n.plans.splice(i,1);continue;}if(!reachable(d,1.8))continue;
  for(const id of d.blueprints)discoverNanoBlueprint(game,id);n.plans.splice(i,1);
 }
}
// If storage temporarily refuses a write, keep the earned balance in memory
// and retry without incrementing it again. Creator gear stays sandboxed.
export function retryNanoSalvageSave(game){
 const n=game?.nano;if(!n?.salvageDirty)return;
 const now=globalThis.performance?.now?.()??Date.now();
 if(now<(n.salvageRetryAt??0))return;
 n.salvageRetryAt=now+1000;
 if(n.creator)persistCreatorSalvage(n);else persist(game);
 n.salvageDirty=!n.saveOK;
}
export function awardBossNano(game,id,drop){
 const n=game?.nano,boss=bossNanoReward(id);
 if(!boss||!n?.campaign||n.creator||game.mode!=='campaign'||n.level!==boss.level)return null;
 const claimed=n.profile.bossNanoReceipts??[];
 if(claimed.includes(id)||readNanoProfile(n.hero,n.storage).bossNanoReceipts?.includes(id))return null;
 n.profile.bossNanoReceipts=[...claimed,id];
 // The boss receipt and balance are persisted together in the native forge.
 // Separate from the bounded per-run salvage list: combat cannot evict this receipt.
 return secureNanoSalvage(game,boss.value,drop,undefined,boss);
}
export function secureNanoSalvage(game,value,drop,receipt,bossReward){
 const n=game.nano;if(!n||!Number.isSafeInteger(value)||value<=0)return null;
 if(validSalvageReceipt(receipt)){
  const prior=n.profile.salvageReceipts??[];
  if(prior.includes(receipt))return null;
  n.profile.salvageReceipts=salvageReceipts([...prior,receipt]);
 }
 n.profile.balance+=value;n.profile.totalCollected+=value;
 // The receipt and credit reach storage in the same profile write.
 persist(game);
 if(n.creator){n.pendingSalvage+=value;persistCreatorSalvage(n);}
 n.salvageDirty=!n.saveOK;
 const event={type:'nano-secured',value,balance:n.profile.balance,saved:n.saveOK,x:drop.x,y:drop.y+.5,z:drop.z,...(bossReward?{bossReward}:null)};
 game.event(event.type,event);
 return event;
}
// Older cached N1 clients still import this name.
export const creditNanoSalvage=secureNanoSalvage;
export function gatherNanoSalvage(game,drop){
 const event={type:'nano-gathered',x:drop.x,y:drop.y+.5,z:drop.z};
 game.event(event.type,event);return event;
}
export function nanoSnapshot(game){
 const n=game?.nano;return n?{hero:n.hero,companion:nanoCompanion(n.hero),campaign:n.campaign,saveOK:n.saveOK,balance:n.profile.balance,totalCollected:n.profile.totalCollected,discovered:[...n.profile.discovered],crafted:[...n.profile.crafted],suitStage:n.profile.suitStage,equippedSuit:n.profile.equippedSuit,fabricatedModules:[...n.profile.fabricatedModules],suitModules:{...n.profile.suitModules},upgrades:{...n.profile.upgrades},configurations:{...n.profile.configurations},plans:n.plans.map(p=>({...p,blueprints:[...p.blueprints]})),drops:n.drops.map(d=>({...d})),stats:{...game.nanoStats}}:null;
}

function applySuitMobility(game){
 const activeStage=game.inHideout&&game.refugeSuitWorn===false?1:game.suitStage;
 const {doubleJump,jetpack}=suitCapabilities(activeStage);
 Object.assign(game.player,{doubleJumpEnabled:doubleJump,jetpackEnabled:jetpack,jetpackDuration:ARMOR_STAGES[suitStage(activeStage)-1]?.jetpackDuration||0});
 if(!jetpack){game.player.jetpackArmed=false;game.player.jetpackActive=false;}
}
export function setRefugeSuitWorn(game,worn){
 game.refugeSuitWorn=worn;
 applySuitMobility(game);applyNanoStats(game);
}

// This profile, not the selected mission or an old cosmetic choice, owns campaign abilities.
export function applySuitLoadout(game){
 const n=game.nano;if(!n)return;const worn=Math.min(suitStage(n.profile.equippedSuit),suitStage(n.profile.suitStage)),least=n.campaign&&!game.inHideout?missionMinimumSuit(n.level):1;
 const stage=Math.max(worn,least),spec=ARMOR_STAGES[stage-1];game.suitImposed=stage>worn?stage:null;
 game.suitStage=stage;game.hideoutArmorLevel=stage;game.suitStats=spec;
 applySuitMobility(game);
 game.grappleEnabled=stage>=4&&!game.inHideout;
 // Tenue 6 : canon à énergie du bras gauche (moteur arc-logic.js).
 game.arcEnabled=stage>=6&&!game.inHideout;
 if(!game.arcEnabled&&game.arc?.phase==='charge')game.cancelArc?.('suit');
 // Les jeux factices (exploration du chapitre 7, transferts de profil) n'ont pas de grappin : rien à relâcher.
 if(!game.grappleEnabled&&game.grapple&&game.grapple.phase!=='idle'){game.releaseGrapple?.();game.grapple.phase='idle';}
 game.baseShieldCapacity=spec.shield;applyNanoStats(game);
 if(stage<2)game.player.shieldDeployed=false;
}
export function equipNanoSuit(game,stage){
 const n=game.nano;stage=suitStage(stage);if(!n||!game.inHideout||game.state!=='playing'||game.player.hp<=0||stage>n.profile.suitStage||stage===n.profile.equippedSuit)return false;
 const before=structuredClone(n.profile);n.profile.equippedSuit=stage;if(!persist(game)){n.profile=before;return false;}applyNanoLoadout(game);game.event('nano-equipped',{stage,name:ARMOR_STAGES[stage-1].name});return true;
}
