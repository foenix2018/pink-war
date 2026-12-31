/**
 * Rend la copie processeur des normales, coordonnées et couleurs une fois envoyées à la carte graphique
 * (téléphone : la même donnée était gardée deux fois). À poser AVANT le premier dessin.
 * Les positions, les os et les index restent : tirs, ombres au sol et semelles les relisent.
 * @param {object[]} racines objets à parcourir ; `garder(o)` vrai = objet laissé intact (géométrie retouchée en jeu).
 */
const ATTRIBUTS=['normal','uv','uv1','uv2','color','tangent'];
export function rendreCopies(racines,{garder=()=>false}={}){
 const vus=new Set();let octets=0;
 for(const r of racines)r?.traverse(o=>{
  const g=o.geometry;if(!g||garder(o)||vus.has(g))return;vus.add(g);
  for(const k of ATTRIBUTS){const a=g.attributes[k];if(!a||a.isInterleavedBufferAttribute||a.isInstancedBufferAttribute||a.userDataRendu||a.usage!==35044||a.version>0||a.array.length<600)continue;
   a.userDataRendu=true;octets+=a.array.byteLength;a.onUpload(function(){this.array=new this.array.constructor(0);});}
 });
 return octets;
}
