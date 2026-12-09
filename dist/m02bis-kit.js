import {WEAPONS,weaponAllowedForCharacter,starterWeaponOrder} from './game-logic.js';
import {nanoMagazineCapacity} from './nano-forge.js';

import {m02bisKit} from './m02bis-kit-data.js';
export {m02bisKit} from './m02bis-kit-data.js';

export function captureM02bisKit(game,hero=game?.characterId){
 if(!game||game.characterId!==hero)return null;
 return m02bisKit({hero,health:game.player.hp,shield:game.player.shield,charges:game.charges,owned:[...game.ownedWeapons],
  slots:game.carriedWeapons,weaponIndex:game.weaponIndex,ammo:game.ammo,dualAmmo:game.dual.ammo,
  armorLevel:game.suitStage||game.hideoutArmorLevel},hero);
}
// No native selectWeapon/setCarriedWeapons persister is invoked by checkpoint
// hydration. Rehydrate only legal loadout entries and effective capacities.
export function restoreM02bisKit(game,value,{recover=false}={}){
 const kit=m02bisKit(value,game.characterId);if(!kit)return false;
 const available=i=>weaponAllowedForCharacter(i,game.characterId)&&game.isWeaponAvailable(i);
 for(const i of kit.owned)if(available(i))game.ownedWeapons.add(i);
 for(const i of starterWeaponOrder(game.characterId))if(available(i))game.ownedWeapons.add(i);
 if(kit.slots.length && game.previewWeaponSelectionIsolated)game.setCarriedWeapons(kit.slots);
 if(game.canEquipWeapon(kit.weaponIndex))game.weaponIndex=kit.weaponIndex;
 else if(!game.canEquipWeapon(game.weaponIndex))game.weaponIndex=game.carriedWeapons?.[0]??starterWeaponOrder(game.characterId)[0];
 for(let i=0;i<game.ammo.length;i++)if(Number.isFinite(kit.ammo?.[i])){
  const capacity=game.nanoWeapons?nanoMagazineCapacity(game,i):WEAPONS[i].capacity;
  game.ammo[i]=Math.max(0,Math.min(capacity,Math.floor(kit.ammo[i])));
 }
 game.restoreDualAmmo(kit.dualAmmo);
 if(kit.health!==undefined)game.player.hp=recover?100:kit.health;
 if(kit.shield!==undefined)game.player.shield=Math.min(game.shieldCapacity||0,kit.shield);
 if(kit.charges!==undefined)game.charges=Math.floor(kit.charges);
 // Suit capabilities come from the Nano profile, never from an arbitrary checkpoint.
 if(kit.armorLevel!==undefined&&!game.nano)game.hideoutArmorLevel=kit.armorLevel;
 game.triggerHeld=false;game.semiPending=false;game.reloadRemaining=0;
 return true;
}

// ArenaGame normally mirrors a selected *carried* weapon into the live AEGIS
// profile. The preview and dry run already own a separate save, so still
// enforce its slots but suppress the native persistence path for this instance.
export function isolateM02bisSelection(game){
 if(game.previewWeaponSelectionIsolated)return;
 const native=game.selectWeapon.bind(game);
 game.selectWeapon=function(index){
  if(!this.carriedWeapons)return native(index);
  if(!this.canEquipWeapon(index))return false;
  const slots=this.carriedWeapons;this.carriedWeapons=null;
  try{return native(index);}finally{this.carriedWeapons=slots;}
 };
 game.previewWeaponSelectionIsolated=true;
}
