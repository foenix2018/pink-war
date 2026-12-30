// Terminal de maintenance de l’atelier : familles, objets, pièces, usure, réparation et amélioration.
// Pur calcul, sans DOM ni rendu. Deux profils : l’aperçu autonome (état local, usure de démonstration) et la planque
// (`createGameTerminalProfile`, workshop-terminal-game.js) : réserve nano réelle, état des pièces dans la sauvegarde,
// variantes reliées aux vrais modules de la nano-forge. Les formules des pièces opérationnelles viennent de
// nano-maintenance.js, celles que le moteur applique en mission.
import {WEAPONS} from './game-logic.js';
import {WEAPON_PARTS,SUIT_MODULES,weaponSupportsPart} from './weapon-attachments.js';
import {ARMOR_STAGES} from './armor-progression.js';
import {GRAPPLE} from './grapple-logic.js';
import {ARC} from './arc-logic.js';
import {JETPACK_RULES} from './locomotion.js';
import {SHIELD_RATE} from './armor-combat.js';
import {wearEfficiency as efficiency,isLivePart,freshPartRecord,LIVE_FORMULAS} from './nano-maintenance.js';

export const TERMINAL_FAMILIES=Object.freeze([
 Object.freeze({id:'weapons',label:'ARMES',code:'01'}),
 Object.freeze({id:'suits',label:'TENUES',code:'02'}),
 Object.freeze({id:'helmets',label:'CASQUES',code:'03'}),
 Object.freeze({id:'gear',label:'ÉQUIPEMENT',code:'04'})
]);
export const MARKS=Object.freeze(['MK I','MK II','MK III','MK IV','MK V']);
export const MAX_MARK=MARKS.length-1;
// Below this condition a part is too damaged to be upgraded: it must be repaired first.
export const UPGRADE_MIN_CONDITION=60;

const fr=(value,digits=0)=>Number(value).toLocaleString('fr-FR',{minimumFractionDigits:digits,maximumFractionDigits:digits});
const pct=v=>(v>0?'+':v<0?'−':'')+fr(Math.abs(v))+' %';
const trim=v=>fr(Math.round(v*100)/100,2).replace(/,00$/,'').replace(/(,\d)0$/,'$1');
const seconds=v=>trim(v)+' s';
const metres=v=>trim(v)+' m';
const times=v=>'×'+trim(v);

// ── Usure ───────────────────────────────────────────────────────────────────────────────────────────────────────────
// État de 0 à 100 %. Pleine efficacité jusqu’à 70 %, puis baisse linéaire jusqu’à 70 % d’efficacité ; hors service à 0.
export const wearEfficiency=efficiency;
export function wearState(condition){
 const c=clampCondition(condition);
 if(c<=0)return{id:'out',label:'HORS SERVICE',level:4};
 if(c<30)return{id:'critical',label:'CRITIQUE',level:3};
 if(c<60)return{id:'damaged',label:'ENDOMMAGÉ',level:2};
 if(c<85)return{id:'worn',label:'USÉ',level:1};
 return{id:'nominal',label:'NOMINAL',level:0};
}
const clampCondition=c=>Math.max(0,Math.min(100,Math.round(Number(c)||0)));

// ── Pièces ──────────────────────────────────────────────────────────────────────────────────────────────────────────
// Chaque pièce : un point d’ancrage sur la silhouette, un cran MK (amélioration), des variantes interchangeables
// éventuelles et une statistique lisible (valeur actuelle, valeur au cran suivant). `apply(m)` reçoit le cran et
// l’efficacité d’usure et renvoie la valeur affichée.
const variantList=(catalog,filter=()=>true)=>Object.entries(catalog).filter(([id,v])=>filter(id,v)).map(([id,v])=>({id,label:v.label,detail:v.detail||'',cost:v.cost||0,color:v.color??null,reticle:v.reticle||null}));
const own=rows=>rows.map(([id,label,detail,cost=0])=>({id,label,detail,cost}));

const STOCKS=own([
 ['standard','Crosse fixe','Équilibrée'],
 ['crosse-telescopique','Crosse télescopique','Recul −6 % · mise en joue +4 %',90],
 ['crosse-squelette','Crosse squelette','Mise en joue −12 % · recul +6 %',120],
 ['crosse-amortie','Crosse amortie','Recul −14 % · mise en joue +8 %',160],
 ['crosse-carbone','Crosse carbone','Recul −10 % · mise en joue −6 %',240]
]);
const ASSISTS=own([
 ['standard','Sans assistance','Visée manuelle'],
 ['assist-gyro','Stabilisateur gyroscopique','Dispersion −12 %',110],
 ['assist-telemetre','Télémètre balistique','Distance et chute affichées dans le viseur',130],
 ['assist-marqueur','Marqueur de cible','Cible touchée marquée 3 s pour l’équipe',170],
 ['assist-adherence','Aide à la visée','Ralentit le réticule sur une cible',190],
 ['assist-compensateur','Compensateur actif','Recul −15 %',220]
]);
const VISORS=own([
 ['standard','Visière claire','Sans filtre'],
 ['visiere-teintee','Visière teintée','Éblouissement −30 %',80],
 ['visiere-flash','Anti-flash','Aveuglement des explosions −60 %',150],
 ['visiere-polarisee','Polarisée','Reflets et néons atténués',110]
]);
const VISIONS=own([
 ['standard','Vision standard','Sans assistance'],
 ['vision-nocturne','Vision nocturne','Amplification de lumière',140],
 ['vision-thermique','Vision thermique','Corps chauds visibles dans la fumée',220],
 ['vision-scanner','Scanner de contours','Silhouettes ennemies derrière les écrans légers',300]
]);
const HUDS=own([
 ['standard','Affichage minimal','Munitions et santé'],
 ['hud-tactique','Affichage tactique','Bouclier, charges, objectifs',90],
 ['hud-complet','Affichage complet','Radar de proximité et menaces',180]
]);
const CANNONS=own([
 ['standard','Arc électrique','Boule électrique · paralysie'],
 ['canon-impulsion','Impulsion laser','Tir droit sans paralysie · dégâts +25 %',260],
 ['canon-onde','Onde de choc','Repousse les ennemis proches · dégâts −40 %',240]
]);

const part=(id,label,anchor,stat,extra={})=>({id,label,anchor,stat,variants:null,requires:null,module:null,...extra});
// Groupe de règles (nano-maintenance.js) : une pièce est « opérationnelle » si ses crans et son usure agissent en mission.
const grouped=(group,parts)=>parts.map(p=>Object.freeze({...p,group,live:isLivePart(group,p.id)}));
// Un emplacement accepte des modules même si son usure ou ses crans ne sont pas simulés.
export const isWeaponOptionPart=p=>!!p.module&&!!p.variants?.some(v=>v.id!=='standard');
const F=(key,stat)=>LIVE_FORMULAS[key][stat];
const opticMagnification=index=>index===2?[4,6,8,10,12]:index===0||index===7?[1,1.25,1.5,1.75,2]:[1.5,2,2.5,3,4];

function weaponParts(index){
 const w=WEAPONS[index],parts=[];
 if(w.melee){
  parts.push(
   part('lame','Lame','blade',{label:'Dégâts',apply:(m,e)=>fr(w.damage*F('melee/lame','damage')(m,e)),unit:''}),
   part('cellule','Cellule d’énergie','cell',{label:'Cadence',apply:(m,e)=>seconds(w.interval*F('melee/cellule','interval')(m,e))}),
   part('garde','Garde','guard',{label:'Tirs déviés',apply:(m,e)=>pct((.05*m)*100*e)}),
   part('poignee','Poignée','grip',{label:'Vitesse de frappe',apply:(m,e)=>pct(4*m*e)})
  );
  return grouped('melee',parts);
 }
 parts.push(part('canon','Canon','muzzle',{label:'Dégâts',apply:(m,e)=>fr(w.damage*F('weapon/canon','damage')(m,e))+(w.pellets>1?' × '+w.pellets:'')},{variants:variantList(WEAPON_PARTS.barrel),module:'barrel'}));
 if(weaponSupportsPart(index,'magazine'))parts.push(part('chargeur','Chargeur','magazine',{label:'Rechargement',apply:(m,e)=>seconds(w.reload*F('weapon/chargeur','reload')(m,e))},{variants:variantList(WEAPON_PARTS.magazine),module:'magazine'}));
 if(weaponSupportsPart(index,'optic')){
  const zoom=opticMagnification(index);
  parts.push(
   part('visee','Type de visée','optic',{label:'Mise en joue',apply:(m,e)=>pct(-5*m*e)},{variants:variantList(WEAPON_PARTS.optic),module:'optic'}),
   part('grossissement','Puissance du viseur','opticFront',{label:'Grossissement',apply:(m)=>times(zoom[m])})
  );
 }
 if([1,2,3,4,6,8,9,10].includes(index))parts.push(part('crosse','Crosse','stock',{label:'Recul',apply:(m,e)=>pct(-6*m*e)},{variants:STOCKS}));
 parts.push(part('assistance','Assistance de tir','receiver',{label:'Efficacité du module',apply:(m,e)=>fr(100*(1+.1*m)*e)+' %'},{variants:ASSISTS}));
 if(weaponSupportsPart(index,'laser'))parts.push(part('laser','Laser','laser',{label:'Dispersion',apply:(m,e)=>pct((F('weapon/laser','spread')(m,e)-1)*100)},{variants:variantList(WEAPON_PARTS.laser),module:'laser'}));
 if(w.chargeTime>0&&w.id!=='iem')parts.push(part('condensateur','Condensateur','capacitor',{label:'Temps de charge',apply:(m,e)=>seconds(w.chargeTime*F('weapon/condensateur','chargeTime')(m,e))}));
 if(w.id==='iem')parts.push(part('bobine','Bobine IEM','capacitor',{label:'Immobilisation',apply:(m,e)=>seconds(F('weapon/bobine','stunSeconds')(m,e))}));
 if(w.id==='groza40')parts.push(part('lance-grenades','Lance-grenades 40 mm','launcher',{label:'Rechargement',apply:(m,e)=>seconds(F('weapon/lance-grenades','launcherCooldown')(m,e))}));
 return grouped('weapon',parts);
}

const suitVariants=stats=>variantList(SUIT_MODULES,(id,v)=>stats.includes(v.stat)).map(v=>({...v,minStage:SUIT_MODULES[v.id].minStage}));
function suitParts(stage){
 const s=ARMOR_STAGES.find(a=>a.level===stage);
 return grouped('suit',[
  part('plastron','Plastron','chest',{label:'Dégâts à la santé',apply:(m,e)=>pct(-(1-s.resistance*F('suit/plastron','armor')(m,e))*100)},{variants:[{id:'standard',label:'Sans module',detail:'',cost:0},...suitVariants(['armor'])],module:'suit'}),
  part('epaulieres','Épaulières','shoulder',{label:'Dégâts au bouclier',apply:(m,e)=>pct(-(1-s.shieldResistance*F('suit/epaulieres','shieldArmor')(m,e))*100)}),
  part('generateur','Générateur de bouclier','back',{label:'Bouclier',apply:(m,e)=>fr(F('suit/generateur','shield')(m,e,s.shield))+' pts'},{requires:{suit:2},variants:[{id:'standard',label:'Sans module',detail:'',cost:0},...suitVariants(['shieldRate','shieldBonus'])],module:'suit'}),
  part('jambieres','Jambières','thigh',{label:'Vitesse',apply:(m,e)=>pct((F('suit/jambieres','movement')(m,e)-1)*100)},{variants:[{id:'standard',label:'Sans module',detail:'',cost:0},...suitVariants(['movement'])],module:'suit'}),
  part('bottes','Bottes','foot',{label:'Bruit des pas',apply:(m,e)=>pct(-8*m*e)})
 ]);
}
function helmetParts(){
 return grouped('helmet',[
  part('coque','Coque','helmetTop',{label:'Dégâts à la tête',apply:(m,e)=>pct(-5*m*e)}),
  part('visiere','Visière','visor',{label:'Résistance aux impacts',apply:(m,e)=>pct(10*m*e)},{variants:VISORS}),
  part('vision','Vision','eyes',{label:'Portée de détection',apply:(m,e)=>metres((15+5*m)*e)},{variants:VISIONS}),
  part('hud','Affichage tête haute','temple',{label:'Rayon du radar',apply:(m,e)=>metres((20+5*m)*e)},{variants:HUDS}),
  part('comms','Communications','ear',{label:'Portée de marquage',apply:(m,e)=>metres((30+10*m)*e)}),
  part('filtre','Filtre respiratoire','mouth',{label:'Fumées et gaz',apply:(m,e)=>pct(-20*m*e)})
 ]);
}
const GEAR=Object.freeze([
 {id:'bras',name:'Bras gauche',subtitle:'Module d’avant-bras · bouclier, grappin, canon',requires:{suit:2},model:{kind:'hero',focus:'leftArm',stage:6},parts:()=>grouped('bras',[
  part('bouclier','Bouclier projeté','shield',{label:'Bouclier supplémentaire',apply:(m,e)=>'+'+fr(F('bras/bouclier','shieldBonus')(m,e))+' pts'},{requires:{suit:2}}),
  part('grappin','Grappin','grapple',{label:'Portée',apply:(m,e)=>metres(F('bras/grappin','grappleRange')(m,e,GRAPPLE.range))},{requires:{suit:4}}),
  part('canon','Canon à énergie','cannon',{label:'Dégâts',apply:(m,e)=>fr(ARC.damage*F('bras/canon','arcDamage')(m,e))},{requires:{suit:6},variants:CANNONS}),
  part('batterie','Batterie','forearm',{label:'Recharge du bouclier',apply:(m,e)=>fr(SHIELD_RATE*F('bras/batterie','shieldRate')(m,e))+' pts/s'})
 ])},
 {id:'gants',name:'Gants tactiques',subtitle:'Prise, recharge et corps à corps',model:{kind:'hero',focus:'hands',stage:6},parts:()=>grouped('gants',[
  part('paume','Paume','palm',{label:'Recul',apply:(m,e)=>pct(-3*m*e)}),
  part('phalanges','Phalanges renforcées','knuckles',{label:'Corps à corps',apply:(m,e)=>pct((F('gants/phalanges','melee')(m,e)-1)*100)}),
  part('doigts','Doigts articulés','fingers',{label:'Rechargement',apply:(m,e)=>pct((F('gants/doigts','reload')(m,e)-1)*100)}),
  part('capteurs','Capteurs de poignet','wrist',{label:'Stabilité de visée',apply:(m,e)=>pct(4*m*e)})
 ])},
 {id:'jetpack',name:'Jetpack dorsal',subtitle:'Propulseurs intégrés à la tenue',requires:{suit:3},model:{kind:'hero',focus:'back',stage:6},parts:()=>grouped('jetpack',[
  part('reservoir','Réservoir','tank',{label:'Durée de vol',apply:(m,e,profile)=>seconds(F('jetpack/reservoir','jetpackDuration')(m,e,jetpackBase(profile)))}),
  part('tuyeres','Tuyères','nozzle',{label:'Poussée',apply:(m,e)=>pct(5*m*e)}),
  part('stabilisateurs','Stabilisateurs','fin',{label:'Contrôle en vol',apply:(m,e)=>pct(8*m*e)}),
  part('regeneration','Régénération','backCore',{label:'Recharge du carburant',apply:(m,e)=>pct(10*m*e)})
 ])}
]);
// Durée de vol d’origine de la tenue portée (3 s en tenue 6, 2 s avant).
const jetpackBase=profile=>ARMOR_STAGES[(profile?.wornStage??profile?.suitStage??6)-1]?.jetpackDuration||JETPACK_RULES.maxDuration;

// ── Objets par famille ──────────────────────────────────────────────────────────────────────────────────────────────
const weaponItems=()=>WEAPONS.map((w,index)=>({id:'arme-'+w.id,family:'weapons',name:w.name,subtitle:w.label,tier:Math.max(1,w.level),requires:{weapon:index},model:{kind:'weapon',index},parts:weaponParts(index)}));
const suitItems=()=>ARMOR_STAGES.map(s=>({id:'tenue-'+s.level,family:'suits',name:s.name,subtitle:s.addition,tier:s.level*2,requires:{suit:s.level},model:{kind:'hero',focus:'body',stage:s.level},parts:suitParts(s.level)}));
const helmetItems=()=>ARMOR_STAGES.map(s=>({id:'casque-'+s.level,family:'helmets',name:'Casque '+s.name,subtitle:s.level===7?'Visière panoramique ambrée':s.level===6?'Visière teintée Shadow Unit':'Casque fermé de la tenue '+s.level,tier:s.level*2,requires:{suit:s.level},model:{kind:'hero',focus:'head',stage:s.level},parts:helmetParts()}));
const gearItems=()=>GEAR.map(g=>({id:g.id,family:'gear',name:g.name,subtitle:g.subtitle,tier:8,requires:g.requires||null,model:g.model,parts:g.parts()}));
let cache=null;
export function terminalItems(family){
 cache||=Object.freeze({weapons:weaponItems(),suits:suitItems(),helmets:helmetItems(),gear:gearItems()});
 return cache[family]||[];
}
export function terminalItem(id){
 for(const f of TERMINAL_FAMILIES){const found=terminalItems(f.id).find(i=>i.id===id);if(found)return found;}
 return null;
}
// Verrous : tenue non fabriquée, ou arme pas encore dans l’inventaire (planque uniquement).
export const isLocked=(requires,profile)=>!!requires&&(!!requires.suit&&requires.suit>(profile?.suitStage??6)||Number.isInteger(requires.weapon)&&!!profile?.ownsWeapon&&!profile.ownsWeapon(requires.weapon));
export const lockLabel=requires=>Number.isInteger(requires?.weapon)?'ARME NON FABRIQUÉE':'TENUE '+requires?.suit;
// Planque : seules les pièces opérationnelles (effet réel en mission) s’usent et s’améliorent.
export const isDormant=(profile,p)=>!!profile?.liveOnly&&!p.live;

// ── État et coûts ───────────────────────────────────────────────────────────────────────────────────────────────────
const key=(item,p)=>item.id+':'+p.id;
const tierFactor=item=>1+.08*(item.tier||1);
function hash(text){let h=2166136261;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,16777619);}return(h>>>0)/4294967296;}
// Aperçu : un état d’usure varié mais reproductible, pour voir toutes les situations au premier lancement.
export function demoState(item,p){
 const r=hash(key(item,p)),condition=r<.12?100:r<.2?Math.round(4+r*40):Math.round(30+r*70);
 return{condition:item.family==='weapons'&&p.id==='canon'&&item.model.index===2?0:condition,mark:Math.floor(hash('mk'+key(item,p))*3),variant:'standard',fabricated:['standard']};
}
export function createTerminalProfile({balance=2400,suitStage=6,hero='lylu'}={}){return{balance,suitStage,hero,parts:{},log:[]};}
// Lecture : une pièce jamais entretenue est neuve dans la planque (l’enregistrement n’est créé qu’au premier achat),
// usée de façon reproductible dans l’aperçu.
export function partState(profile,item,p,{create=false}={}){
 const k=key(item,p),saved=profile.parts[k];if(saved)return saved;
 if(profile.liveOnly){const fresh=freshPartRecord();if(create)profile.parts[k]=fresh;return fresh;}
 return profile.parts[k]=demoState(item,p);
}
export function repairCost(item,p,state){
 const missing=100-clampCondition(state.condition);
 return missing<=0?0:Math.ceil(missing*(.8+.25*state.mark)*tierFactor(item));
}
export function upgradeCost(item,p,state){
 if(state.mark>=MAX_MARK)return null;
 return Math.round(55*Math.pow(state.mark+2,1.35)*tierFactor(item)/5)*5;
}
export function variantCost(p,state,variantId){
 const v=p.variants?.find(x=>x.id===variantId);if(!v)return null;
 return state.fabricated.includes(variantId)?0:v.cost;
}
// Variante installée. Planque : les canons, chargeurs, viseurs, lasers et modules de tenue sont les vrais modules de
// la nano-forge ; les autres variantes ne sont pas encore actives en mission.
export function installedVariant(profile,item,p){
 if(profile.modules&&p.module)return profile.modules.installed(item,p);
 if(profile.modules)return'standard';
 return partState(profile,item,p).variant;
}
export function variantStatus(profile,item,p,v){
 const installed=installedVariant(profile,item,p)===v.id;
 if(profile.modules){
  if(installed)return{installed,cost:0,reason:'',available:false};
  if(!p.module)return{installed,cost:null,reason:'À VENIR',available:false};
  const s=profile.modules.status(item,p,v.id);
  return{installed,cost:s.cost,reason:s.enabled?'':s.reason,available:s.enabled,built:s.built};
 }
 const st=partState(profile,item,p),ok=!v.minStage||v.minStage<=(item.requires?.suit??profile.suitStage);
 return{installed,cost:variantCost(p,st,v.id),reason:ok?'':'TENUE '+v.minStage,available:ok&&!installed};
}
export function partReading(item,p,state,profile=null){
 const e=wearEfficiency(state.condition),wear=wearState(state.condition);
 const now=e>0?p.stat.apply(state.mark,e,profile):'—';
 // Valeur au cran suivant avec l’usure actuelle : c’est ce que la pièce donnera juste après l’amélioration.
 const next=state.mark<MAX_MARK?p.stat.apply(state.mark+1,e>0?e:1,profile):null;
 return{label:p.stat.label,now,next,efficiency:e,wear};
}
export function itemSummary(profile,item){
 const live=item.parts.filter(p=>!isDormant(profile,p)),counted=live.length?live:item.parts;
 const states=counted.map(p=>[p,partState(profile,item,p)]);
 const condition=Math.round(states.reduce((s,[,st])=>s+st.condition,0)/states.length);
 const repair=states.reduce((s,[p,st])=>s+(isLocked(p.requires,profile)?0:repairCost(item,p,st)),0);
 const worst=Math.min(...states.map(([,st])=>st.condition));
 // L’état affiché est la moyenne ; une pièce critique ou hors service déclenche l’alerte de l’objet.
 return{condition,wear:wearState(condition),worst,alert:worst<30,repair,live:live.length};
}

// ── Actions ─────────────────────────────────────────────────────────────────────────────────────────────────────────
// Chaque action renvoie {ok, message, cost} et ne débite la réserve qu’en cas de succès.
const refuse=message=>({ok:false,message,cost:0});
// Verrou de l’objet (arme non fabriquée, jetpack, bras) puis de la pièce : renvoie le verrou, ou null.
const lockOf=(profile,item,p)=>isLocked(item.requires,profile)?item.requires:p&&isLocked(p.requires,profile)?p.requires:null;
const locked=requires=>refuse(Number.isInteger(requires.weapon)?'Verrouillé : arme à fabriquer à la forge ou à récupérer en mission.':'Verrouillé : tenue '+requires.suit+' requise.');
const DORMANT='Effet en mission à venir : cette pièce ne s’use pas encore.';
export function repairPart(profile,item,p){
 if(lockOf(profile,item,p))return locked(lockOf(profile,item,p));
 if(isDormant(profile,p))return refuse(DORMANT);
 const state=partState(profile,item,p),cost=repairCost(item,p,state);
 if(cost<=0)return refuse('Pièce déjà à 100 %.');
 if(cost>profile.balance)return refuse('Réserve insuffisante : '+fr(cost)+' NP requis.');
 profile.balance-=cost;partState(profile,item,p,{create:true}).condition=100;
 return log(profile,{ok:true,cost,message:p.label+' réparé · '+fr(cost)+' NP'});
}
export function repairItem(profile,item){
 if(lockOf(profile,item))return locked(lockOf(profile,item));
 const todo=item.parts.filter(p=>!isLocked(p.requires,profile)&&!isDormant(profile,p)).map(p=>[p,partState(profile,item,p)]).filter(([p,s])=>repairCost(item,p,s)>0);
 const cost=todo.reduce((sum,[p,s])=>sum+repairCost(item,p,s),0);
 if(!todo.length)return refuse('Tout est déjà à 100 %.');
 if(cost>profile.balance)return refuse('Réserve insuffisante : '+fr(cost)+' NP requis.');
 profile.balance-=cost;for(const [p] of todo)partState(profile,item,p,{create:true}).condition=100;
 return log(profile,{ok:true,cost,message:item.name+' remis à neuf · '+fr(cost)+' NP'});
}
export function upgradePart(profile,item,p){
 if(lockOf(profile,item,p))return locked(lockOf(profile,item,p));
 if(isDormant(profile,p))return refuse('Amélioration à venir : cette pièce n’agit pas encore en mission.');
 const state=partState(profile,item,p),cost=upgradeCost(item,p,state);
 if(cost===null)return refuse('Cran maximal atteint.');
 if(state.condition<UPGRADE_MIN_CONDITION)return refuse('Pièce trop usée : répare-la avant de l’améliorer.');
 if(cost>profile.balance)return refuse('Réserve insuffisante : '+fr(cost)+' NP requis.');
 profile.balance-=cost;const saved=partState(profile,item,p,{create:true});saved.mark++;
 return log(profile,{ok:true,cost,message:p.label+' amélioré · '+MARKS[saved.mark]});
}
export function installVariant(profile,item,p,variantId){
 if(lockOf(profile,item,p))return locked(lockOf(profile,item,p));
 const v=p.variants?.find(x=>x.id===variantId);
 if(!v)return refuse('Variante inconnue.');
 const status=variantStatus(profile,item,p,v);
 if(status.installed)return refuse('Déjà installé.');
 if(profile.modules){
  // Vrai module de la nano-forge : fabrication, montage et sauvegarde par fitNanoModule.
  if(!status.available)return refuse(status.reason==='À VENIR'?'Variante à venir : pas encore active en mission.':status.reason||'Module indisponible.');
  const before=installedVariant(profile,item,p);
  if(!profile.modules.install(item,p,variantId))return refuse('Montage indisponible : sauvegarde impossible, rien n’a été dépensé.');
  return log(profile,{ok:true,cost:status.cost,persisted:true,replaced:before,message:v.label+(status.cost?' fabriqué et installé · '+fr(status.cost)+' NP':' installé')});
 }
 if(!status.available)return refuse('Module réservé à la tenue '+v.minStage+' et au-delà.');
 const state=partState(profile,item,p),cost=variantCost(p,state,variantId);
 if(cost>profile.balance)return refuse('Réserve insuffisante : '+fr(cost)+' NP requis.');
 profile.balance-=cost;if(!state.fabricated.includes(variantId))state.fabricated.push(variantId);state.variant=variantId;
 return log(profile,{ok:true,cost,message:v.label+(cost?' fabriqué et installé · '+fr(cost)+' NP':' installé')});
}
// Aperçu : une mission use ce qui a été emporté (deux armes, la tenue portée, son casque et l’équipement) : les armes
// surtout par le tir, la tenue et le casque par les coups reçus.
export function simulateMission(profile,random=Math.random,{weapons}={}){
 const pool=terminalItems('weapons'),carried=weapons?pool.filter(i=>weapons.includes(i.id)):[...pool].sort(()=>random()-.5).slice(0,2);
 const items=[...carried,terminalItem('tenue-'+profile.suitStage),terminalItem('casque-'+profile.suitStage),...terminalItems('gear')].filter(Boolean);
 let worn=0;const used=[];
 for(const item of items){
  if(isLocked(item.requires,profile))continue;used.push(item.id);
  for(const p of item.parts){
   if(isLocked(p.requires,profile))continue;
   const s=partState(profile,item,p),heavy=item.family==='weapons',loss=Math.round((heavy?6:4)+random()*(heavy?18:12));
   if(random()<.6){s.condition=Math.max(0,s.condition-loss);worn++;}
  }
 }
 const salvage=180+Math.round(random()*160);profile.balance+=salvage;
 return log(profile,{ok:true,cost:-salvage,worn:used,message:'Mission simulée · '+carried.map(i=>i.name).join(' + ')+' : '+worn+' pièces usées · +'+fr(salvage)+' NP récupérés'});
}
function log(profile,result){profile.log.unshift(result.message);profile.log.length=Math.min(profile.log.length,6);return result;}
export const formatNP=v=>fr(v)+' NP';
