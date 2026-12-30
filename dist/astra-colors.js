// Les balises d’Astra suivent l’identité du porteur, même avec une armature ou un univers partagé.
export function astraAccent(hero){
 const id=String(hero?.astraId??hero?.id??hero??'').trim().toLowerCase();
 return id==='ghju'?0xff587f:id==='lylu'?0x51b5ff:0xffffff;
}
