// Maintenance des pièces (terminal de l’atelier) : usure, crans MK et leurs effets réels en mission.
// Module pur, sans import : le moteur (nano-forge.js, game-logic.js) et le catalogue du terminal partagent ces
// formules, si bien que la valeur lue au terminal est celle appliquée en mission.
//
// État d’une pièce : {condition 0–100, mark 0–4 (MK I–V), variant, fabricated[]}, rangé dans le profil nano sous
// `maintenance['<objet>:<pièce>']`. Une pièce sans enregistrement est neuve (100 %, MK I, pièce d’origine).

export const MAX_MARK=4;
// L’usure de mission s’arrête à 5 % : la pièce devient critique (efficacité 72 %) mais jamais hors service,
// pour qu’une arme de départ ne soit jamais inutilisable faute de nanoparticules.
export const MISSION_WEAR_FLOOR=5;

const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const int=(v,min,max,fallback)=>Number.isFinite(v)?clamp(Math.round(v),min,max):fallback;
const KEY=/^[a-z0-9-]{1,40}:[a-z0-9-]{1,40}$/,ID=/^[a-z0-9-]{1,40}$/;

// Pleine efficacité jusqu’à 70 %, puis baisse linéaire jusqu’à 70 % d’efficacité ; hors service à 0.
export function wearEfficiency(condition){
 const c=int(Number(condition),0,100,0);
 if(c<=0)return 0;
 return c>=70?1:.7+.3*c/70;
}
const slow=e=>Math.max(.7,e);

export const freshPartRecord=()=>({condition:100,mark:0,variant:'standard',fabricated:['standard']});
export function normalisePartRecord(r){
 if(!r||typeof r!=='object')return null;
 const fabricated=Array.isArray(r.fabricated)?[...new Set(r.fabricated.filter(x=>typeof x==='string'&&ID.test(x)))].slice(0,24):[];
 if(!fabricated.includes('standard'))fabricated.unshift('standard');
 const variant=typeof r.variant==='string'&&fabricated.includes(r.variant)?r.variant:'standard';
 return{condition:int(r.condition,0,100,100),mark:int(r.mark,0,MAX_MARK,0),variant,fabricated};
}
export function normaliseMaintenance(value){
 const out={};
 if(!value||typeof value!=='object'||Array.isArray(value))return out;
 for(const [key,record] of Object.entries(value).slice(0,800)){
  if(!KEY.test(key))continue;
  const r=normalisePartRecord(record);if(r)out[key]=r;
 }
 return out;
}
// Lecture sans création : les effets ne modifient jamais la sauvegarde.
export function partRecord(maintenance,item,part){return maintenance?.[item+':'+part]||null;}
function factor(maintenance,item,part){
 const r=partRecord(maintenance,item,part);
 return r?{m:r.mark,e:wearEfficiency(r.condition)}:{m:0,e:1};
}

// ── Pièces opérationnelles : effet en mission des crans et de l’usure ───────────────────────────────────────────────
// Clé « famille/pièce ». Les pièces absentes de cette table n’ont pas encore de mécanique de jeu : le terminal les
// affiche sans les user ni les améliorer.
export const LIVE_FORMULAS=Object.freeze({
 'weapon/canon':{damage:(m,e)=>(1+.04*m)*e},
 'weapon/chargeur':{reload:(m,e)=>(1-.05*m)/slow(e)},
 'weapon/laser':{spread:(m,e)=>1-.02*m*e},
 'weapon/condensateur':{chargeTime:(m,e)=>(1-.05*m)/slow(e)},
 'weapon/bobine':{stunSeconds:(m,e)=>(3+.25*m)*e},
 'weapon/lance-grenades':{launcherCooldown:(m,e)=>(30-2*m)/slow(e)},
 'melee/lame':{damage:(m,e)=>(1+.05*m)*e},
 'melee/cellule':{interval:(m,e)=>(1-.04*m)/slow(e)},
 'suit/plastron':{armor:(m,e)=>(1-.03*m)/slow(e)},
 'suit/epaulieres':{shieldArmor:(m,e)=>(1-.025*m)/slow(e)},
 'suit/generateur':{shield:(m,e,base)=>(base+10*m)*e},
 'suit/jambieres':{movement:(m,e)=>1+.02*m*e},
 'bras/bouclier':{shieldBonus:(m,e)=>15*m*e},
 'bras/grappin':{grappleRange:(m,e,base)=>(base+2.5*m)*e},
 'bras/canon':{arcDamage:(m,e)=>(1+.08*m)*e},
 'bras/batterie':{shieldRate:(m,e)=>(1+.1*m)*e},
 'gants/phalanges':{melee:(m,e)=>1+.06*m*e},
 'gants/doigts':{reload:(m,e)=>1-.03*m*e},
 'jetpack/reservoir':{jetpackDuration:(m,e,base)=>(base+.25*m)*e}
});
export const isLivePart=(group,part)=>Object.hasOwn(LIVE_FORMULAS,group+'/'+part);
const apply=(group,part,maintenance,item,stat,base)=>{const {m,e}=factor(maintenance,item,part);return LIVE_FORMULAS[group+'/'+part][stat](m,e,base);};

// Arme : multiplicateurs et valeurs remplacées, à combiner avec les modules et rangs de la nano-forge.
export function weaponMaintenance(maintenance,base){
 const item='arme-'+base.id,glove=k=>apply('gants',k,maintenance,'gants','reload');
 if(base.melee)return{damage:apply('melee','lame',maintenance,item,'damage'),interval:apply('melee','cellule',maintenance,item,'interval'),reload:1,spread:1,chargeTime:1};
 const out={damage:apply('weapon','canon',maintenance,item,'damage'),reload:apply('weapon','chargeur',maintenance,item,'reload')*glove('doigts'),
  spread:apply('weapon','laser',maintenance,item,'spread'),chargeTime:base.chargeTime>0?apply('weapon','condensateur',maintenance,item,'chargeTime'):1,interval:1};
 if(base.id==='iem')out.stunSeconds=apply('weapon','bobine',maintenance,item,'stunSeconds');
 if(base.id==='groza40')out.launcherCooldown=apply('weapon','lance-grenades',maintenance,item,'launcherCooldown');
 return out;
}
export const isNeutralWeaponMaintenance=w=>w.damage===1&&w.reload===1&&w.spread===1&&w.chargeTime===1&&w.interval===1&&w.stunSeconds===undefined&&w.launcherCooldown===undefined;

// Tenue portée et équipement : `stage` = tenue active, `base` = valeurs d’origine de cette tenue.
export function suitMaintenance(maintenance,stage,{shield=0,grappleRange=20,jetpackDuration=0}={}){
 const suit='tenue-'+stage,out={armor:1,shieldArmor:1,shieldBonus:0,movement:1,shieldRate:1,grappleRange,arcDamage:1,melee:1,jetpackDuration};
 if(!(stage>=1))return out;
 out.armor=apply('suit','plastron',maintenance,suit,'armor');
 out.shieldArmor=apply('suit','epaulieres',maintenance,suit,'shieldArmor');
 out.movement=apply('suit','jambieres',maintenance,suit,'movement');
 out.melee=apply('gants','phalanges',maintenance,'gants','melee');
 if(stage>=2){
  out.shieldBonus=apply('suit','generateur',maintenance,suit,'shield',shield)-shield+apply('bras','bouclier',maintenance,'bras','shieldBonus');
  out.shieldRate=apply('bras','batterie',maintenance,'bras','shieldRate');
 }
 if(stage>=3&&jetpackDuration>0)out.jetpackDuration=apply('jetpack','reservoir',maintenance,'jetpack','jetpackDuration',jetpackDuration);
 if(stage>=4)out.grappleRange=apply('bras','grappin',maintenance,'bras','grappleRange',grappleRange);
 if(stage>=6)out.arcDamage=apply('bras','canon',maintenance,'bras','arcDamage');
 return out;
}

// ── Usure réelle en mission ─────────────────────────────────────────────────────────────────────────────────────────
export const freshMaintenanceUse=()=>({weapons:{},absorbed:0,lost:0,melee:0,grapple:0,arc:0,jets:0,reloads:0});
const weaponUse=(use,id)=>use.weapons[id]||={shots:0,reloads:0,swings:0,launches:0};
// Appelé pour chaque événement du moteur (mission de campagne uniquement).
export function trackMaintenanceUse(use,type,data,currentWeapon){
 if(!use)return;
 switch(type){
  case'shot':if(data.weapon&&data.weapon!=='arc'){const w=weaponUse(use,data.weapon);if(data.launcher)w.launches++;else w.shots++;}break;
  case'reload':if(currentWeapon){weaponUse(use,currentWeapon).reloads++;use.reloads++;}break;
  case'blade-swing':weaponUse(use,data.weapon||'aurora').swings++;break;
  case'melee':use.melee++;break;
  case'grapple-shot':use.grapple++;break;
  case'arc-shot':use.arc++;break;
  case'damage':use.absorbed+=Math.max(0,data.absorbed||0);use.lost+=Math.max(0,data.lost||0);break;
  case'jump':if(data.kind==='double'&&data.jetpack)use.jets++;break;
 }
}
// Usure (en points d’état) par unité d’usage. Une mission ordinaire use de quelques points : l’efficacité ne baisse
// qu’en dessous de 70 %, après plusieurs missions sans entretien.
export const WEAR_RATES=Object.freeze({
 canon:.04,laser:.02,condensateur:.08,bobine:.5,chargeur:.6,launch:2,lame:.15,cellule:.08,
 plastron:.06,epaulieres:.04,generateur:.03,jambieres:1,bouclier:.03,batterie:.02,grappin:1,arc:1.5,jet:.5,phalanges:.8,doigts:.3
});
// Renvoie la liste des pièces usées [{key, from, to}] et modifie `maintenance`.
export function applyMissionWear(maintenance,use,{suitStage=1,weaponIds={}}={}){
 const loss=new Map(),add=(key,v)=>{if(v>0)loss.set(key,(loss.get(key)||0)+v);};
 for(const [id,w] of Object.entries(use?.weapons||{})){
  const item='arme-'+id,info=weaponIds[id];if(!info)continue;
  if(info.melee){add(item+':lame',w.swings*WEAR_RATES.lame);add(item+':cellule',w.swings*WEAR_RATES.cellule);continue;}
  add(item+':canon',w.shots*WEAR_RATES.canon);add(item+':chargeur',w.reloads*WEAR_RATES.chargeur);
  if(info.laser)add(item+':laser',w.shots*WEAR_RATES.laser);
  if(info.chargeTime>0)add(item+':condensateur',w.shots*WEAR_RATES.condensateur);
  if(id==='iem')add(item+':bobine',w.shots*WEAR_RATES.bobine);
  if(id==='groza40')add(item+':lance-grenades',w.launches*WEAR_RATES.launch);
 }
 const suit='tenue-'+suitStage,active=Object.values(use?.weapons||{}).some(w=>w.shots||w.swings||w.launches)||use?.lost>0||use?.absorbed>0;
 add(suit+':plastron',(use?.lost||0)*WEAR_RATES.plastron);add(suit+':epaulieres',(use?.absorbed||0)*WEAR_RATES.epaulieres);
 if(active)add(suit+':jambieres',WEAR_RATES.jambieres);
 if(suitStage>=2){add(suit+':generateur',(use?.absorbed||0)*WEAR_RATES.generateur);add('bras:bouclier',(use?.absorbed||0)*WEAR_RATES.bouclier);add('bras:batterie',(use?.absorbed||0)*WEAR_RATES.batterie);}
 if(suitStage>=3)add('jetpack:reservoir',(use?.jets||0)*WEAR_RATES.jet);
 if(suitStage>=4)add('bras:grappin',(use?.grapple||0)*WEAR_RATES.grappin);
 if(suitStage>=6)add('bras:canon',(use?.arc||0)*WEAR_RATES.arc);
 add('gants:phalanges',(use?.melee||0)*WEAR_RATES.phalanges);add('gants:doigts',(use?.reloads||0)*WEAR_RATES.doigts);
 const changes=[];
 for(const [key,value] of loss){
  const points=Math.round(value);if(points<=0)continue;
  const r=maintenance[key]||=freshPartRecord(),from=r.condition;
  if(from<=MISSION_WEAR_FLOOR)continue;
  r.condition=Math.max(MISSION_WEAR_FLOOR,from-points);
  if(r.condition!==from)changes.push({key,from,to:r.condition});
 }
 return changes;
}
