export const WEAPON_PARTS=Object.freeze({
 optic:Object.freeze({
  standard:{label:'Viseur d’origine'},
  reflex:{label:'Reflex S-1',detail:'Acquisition rapide · ×1,2',magnification:1.2,radius:.024},
  survey:{label:'Lunette Survey ×3',detail:'Réticule fin · ×3',magnification:3,radius:.025}
 }),
 magazine:Object.freeze({
  standard:{label:'Chargeur standard'},
  extended:{label:'Cellule de réserve',detail:'+25 % de capacité'}
 })
});
const opticWeapons=new Set([1,2,3,4,8,10]);
const magazineWeapons=new Set([1,2,3,4,8,9,10]);

export function weaponSupportsPart(index,kind){
 return kind==='optic'?opticWeapons.has(index):kind==='magazine'&&magazineWeapons.has(index);
}
export function normalizeWeaponParts(index,parts,discovered){
 const result={};
 if(weaponSupportsPart(index,'optic')&&discovered.includes('stabilisateur')&&Object.hasOwn(WEAPON_PARTS.optic,parts?.optic)&&parts.optic!=='standard')result.optic=parts.optic;
 if(weaponSupportsPart(index,'magazine')&&discovered.includes('matrice')&&parts?.magazine==='extended')result.magazine='extended';
 return result;
}
