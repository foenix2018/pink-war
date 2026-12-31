// Mémoire graphique d'un objet mis de côté : rendue à l'appareil, sans toucher à la copie du processeur. three.js renvoie tout au prochain affichage.
// Ce qui n'a plus de copie (tableau ou image rendus après l'envoi) est laissé en place : il ne pourrait pas revenir.
const complet=a=>!!(a?.array||a?.data?.array);
export function geometrieRevient(g){
 return !!g&&[...Object.values(g.attributes||{}),...(g.index?[g.index]:[])].every(complet)&&Object.values(g.morphAttributes||{}).flat().every(complet);
}
export function textureRevient(t){
 if(!t?.isTexture||t.isRenderTargetTexture)return false;
 if(t.isCompressedTexture)return (t.mipmaps||[]).length>0&&t.mipmaps.every(m=>m?.data);
 if(t.isDataTexture)return !!t.image?.data;
 const i=t.image;return !!i&&(i.width||i.videoWidth||0)>0;
}
/** @returns nombre d'éléments rendus */
export function libererGPU(racine){const vus=inventaire(racine,true);for(const x of vus)x.dispose?.();return vus.size;}
/**
 * Met un décor au repos le temps d'une sortie : géométries et textures rendues, programmes gardés (aucune recompilation au retour).
 * @param racine un objet ou une liste d'objets
 * @param avant repos déjà en cours : ce qu'il devait encore renvoyer est repris
 * @returns {taille, reprendre(renderer,n)} : renvoie n textures par appel, puis le nombre qui reste.
 */
export function mettreAuRepos(racine,renderer,avant=null){
 const vus=new Set([racine].flat().filter(Boolean).flatMap(r=>[...inventaire(r,false)])),la=t=>!renderer?.properties?.get||!!renderer.properties.get(t).__webglTexture,file=[...new Set([...avant?.file||[],...[...vus].filter(x=>x.isTexture&&la(x))])];   // jamais une texture qui n'avait pas encore servi
 for(const x of vus)x.dispose?.();
 return {taille:vus.size,file,reprendre(renderer,n=1){while(n-->0&&file.length)renderer.initTexture?.(file.pop());return file.length;}};
}
function inventaire(racine,matieres){
 const vus=new Set();
 racine.traverse(o=>{
  if(!o.isMesh&&!o.isPoints&&!o.isLine&&!o.isSprite)return;
  if(geometrieRevient(o.geometry))vus.add(o.geometry);
  if(o.isInstancedMesh&&complet(o.instanceMatrix)&&(!o.instanceColor||complet(o.instanceColor))&&!o.morphTexture)vus.add(o);
  for(const m of [o.material,o.customDepthMaterial].flat()){
   if(!m)continue;if(matieres)vus.add(m);
   const textures=[...Object.values(m),...Object.values(m.uniforms||{}).map(u=>u?.value)];
   for(const t of textures)if(textureRevient(t))vus.add(t);
  }
 });
 return vus;
}
