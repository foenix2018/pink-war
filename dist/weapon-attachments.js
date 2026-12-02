const entries=variants=>Object.freeze(Object.fromEntries(variants.map(([id,data])=>[id,Object.freeze(data)])));
export const WEAPON_PARTS=Object.freeze({
 optic:entries([
  ['standard',{label:'Viseur d’origine'}],
  ['reflex',{label:'Reflex S-1',detail:'Champ large · ×1,2',blueprint:'stabilisateur',magnification:1.2,radius:.024,eyeRelief:.26,thumbnail:'reflex.webp'}],
  ['prism',{label:'Prisme AEGIS',detail:'Équilibre champ / détail · ×1,8',blueprint:'recycleur',magnification:1.8,radius:.027,eyeRelief:.28,thumbnail:'prism.svg'}],
  ['survey',{label:'Lunette Survey ×3',detail:'Réticule fin · ×3 · champ resserré',blueprint:'stabilisateur',magnification:3,radius:.025,eyeRelief:.30,thumbnail:'survey.webp'}]
 ]),
 magazine:entries([
  ['standard',{label:'Chargeur standard'}],
  ['pulse',{label:'Cellule Impulsion',detail:'Capacité −20 % · recharge −26 %',blueprint:'capaciteur',capacityScale:.8,reloadScale:.74,thumbnail:'pulse.svg'}],
  ['extended',{label:'Cellule de réserve',detail:'Capacité +25 % · recharge +12 %',blueprint:'matrice',capacityScale:1.25,reloadScale:1.12,thumbnail:'extended.webp'}]
 ])
});
const opticWeapons=new Set([1,2,3,4,8,10]);
const magazineWeapons=new Set([1,2,3,4,8,9,10]);

export function weaponSupportsPart(index,kind){
 return kind==='optic'?opticWeapons.has(index):kind==='magazine'&&magazineWeapons.has(index);
}
export function normalizeWeaponParts(index,parts,discovered=[]){
 const result={};
 for(const [kind,variants] of Object.entries(WEAPON_PARTS)){
  const id=parts?.[kind];
  if(id!=='standard'&&Object.hasOwn(variants,id)&&weaponSupportsPart(index,kind)&&discovered.includes(variants[id].blueprint))result[kind]=id;
 }
 return result;
}
