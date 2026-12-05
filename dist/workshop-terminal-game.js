// Profil du terminal de l’atelier relié au jeu : réserve de nanoparticules réelle, tenues fabriquées, armes possédées,
// état des pièces dans la sauvegarde nano (`maintenance`) et variantes montées par les vrais modules de la nano-forge.
// Les achats sont enregistrés avec la même écriture que les fabrications ; un échec d’écriture annule l’opération.
import {nanoModuleStatus,fitNanoModule,saveNanoProfile,applyNanoLoadout} from './nano-forge.js';
import {TERMINAL_FAMILIES,terminalItems,isLocked,isDormant,partState,repairCost,repairItem,formatNP} from './workshop-terminal-catalog.js';

export function createGameTerminalProfile(game,hero){
 const nano=()=>game.nano.profile;
 const slot=item=>item.model.kind==='weapon'?item.model.index:item.requires?.suit;
 return{
  hero,liveOnly:true,log:[],
  get balance(){return nano().balance;},
  set balance(value){nano().balance=value;},
  // Tenue la plus avancée fabriquée (verrous) et tenue portée (valeurs d’origine du jetpack).
  get suitStage(){return nano().suitStage;},
  get wornStage(){return nano().equippedSuit;},
  get parts(){return nano().maintenance||={};},
  ownsWeapon:index=>game.ownedWeapons.has(index)&&game.canEquipWeapon(index),
  snapshot:()=>structuredClone(nano()),
  restore(saved){game.nano.profile=saved;game.nano.revisionApplied=-1;game.nano.weaponCache=null;applyNanoLoadout(game);},
  save:()=>saveNanoProfile(game),
  modules:{
   // Une tenue porte un seul module : il s’affiche sur la pièce de sa catégorie (plastron, générateur, jambières).
   installed(item,part){
    const p=nano();
    if(part.module==='suit'){const id=p.suitModules?.[slot(item)];return id&&part.variants?.some(v=>v.id===id)?id:'standard';}
    return p.weaponParts?.[slot(item)]?.[part.module]||'standard';
   },
   status:(item,part,id)=>nanoModuleStatus(game,part.module,id,slot(item)),
   install:(item,part,id)=>fitNanoModule(game,part.module,id,slot(item))
  }
 };
}

// VR : remise à neuf de tout l’équipement accessible en une commande (mêmes coûts et même écriture que le terminal).
function repairPlan(profile){
 const todo=[];
 for(const family of TERMINAL_FAMILIES)for(const item of terminalItems(family.id)){
  if(isLocked(item.requires,profile))continue;
  const cost=item.parts.filter(p=>!isLocked(p.requires,profile)&&!isDormant(profile,p)).reduce((sum,p)=>sum+repairCost(item,p,partState(profile,item,p)),0);
  if(cost>0)todo.push([item,cost]);
 }
 return{todo,cost:todo.reduce((sum,[,c])=>sum+c,0)};
}
export function equipmentRepairOffer(game,hero){
 const {todo,cost}=repairPlan(createGameTerminalProfile(game,hero));
 return{count:todo.length,cost,affordable:cost<=game.nano.profile.balance};
}
export function repairAllEquipment(game,hero){
 const profile=createGameTerminalProfile(game,hero),{todo,cost}=repairPlan(profile);
 if(!todo.length)return{ok:false,message:'Tout l’équipement est déjà à 100 %.'};
 if(cost>profile.balance)return{ok:false,message:'Réserve insuffisante : '+formatNP(cost)+' requis.'};
 const saved=profile.snapshot();
 for(const [item] of todo){const r=repairItem(profile,item);if(!r.ok){profile.restore(saved);return r;}}
 if(!profile.save()){profile.restore(saved);return{ok:false,message:'Sauvegarde indisponible : réparation annulée, nanoparticules conservées.'};}
 return{ok:true,cost,count:todo.length,message:todo.length+(todo.length>1?' objets remis à neuf · ':' objet remis à neuf · ')+formatNP(cost)};
}
