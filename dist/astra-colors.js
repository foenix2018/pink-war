// Correction verticale du pied en pose Astra, utilisée aussi par la jonction du tibia.
export const ASTRA_FOOT_LIFT=.052;
// Les balises suivent le porteur, indépendamment de la finition des coques.
const wearer=hero=>String(hero?.astraId??hero?.id??hero??'').trim().toLowerCase();
export function astraAccent(hero){
 const id=wearer(hero);
 return id==='ghju'?0xff587f:id==='lylu'?0x51b5ff:0xffffff;
}
export const ASTRA_FINISHES=Object.freeze({ivory:'Ivoire',black:'Noir brillant'});
const key=hero=>'pink-wars-astra-finition-'+(wearer(hero)||'autre');
const fallback=new Map(),listeners=new Set();
export function astraFinish(hero){
 const id=key(hero);
 if(fallback.has(id))return fallback.get(id);
 try{return globalThis.localStorage?.getItem(id)==='black'?'black':'ivory';}catch{return 'ivory';}
}
export function setAstraFinish(hero,finish){
 if(!Object.hasOwn(ASTRA_FINISHES,finish))return false;
 const id=key(hero);
 try{
  if(!globalThis.localStorage)fallback.set(id,finish);
  else{globalThis.localStorage.setItem(id,finish);fallback.delete(id);}
 }catch{fallback.set(id,finish);}
 for(const update of listeners)update(id,finish);
 return true;
}
// L'abonnement dure le temps de vie du matériau. Les gants sont partagés par le kit et réutilisés.
export function followAstraFinish(hero,material,paint){
 const id=key(hero),ref=new WeakRef(material);
 const update=(changed,finish)=>{
  const m=ref.deref();
  if(!m)listeners.delete(update);
  else if(changed===id)paint(m,finish);
 };
 const release=()=>{listeners.delete(update);ref.deref()?.removeEventListener('dispose',release);};
 listeners.add(update);material.addEventListener('dispose',release);
 paint(material,astraFinish(hero));
 return release;
}
export function paintAstraPlate(m,finish){
 const black=finish==='black';
 m.color.setHex(black?0x171a20:0xc9bbad);
 m.roughness=black ? .17 : .49;m.metalness=black ? .38 : .29;
}
