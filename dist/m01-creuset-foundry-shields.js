import {shieldData} from './m01-creuset-foundry-shields-data.js?v=uv-2';
const [p,n,u,c,idx,meta]=shieldData;
// Integer sites correspond to the existing wall-service grid; no sampling
// or nearest-neighbor test is needed while building the hall.
export const FOUNDRY_SHIELD_SITES=Object.freeze(meta.units.map(([i])=>i));

export function fitFoundryShields(T,room,base){
 const g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 g.setIndex(idx);g.computeBoundingSphere();
 const m=base.clone();m.name='Fonderie · fer noir des écrans thermiques';m.vertexColors=true;m.color.setHex(0xb9bec5);
 if(typeof document!=='undefined'){
  const atlas=new T.TextureLoader().load(new URL('./assets/creuset/creuset-foundry-shields.webp',import.meta.url).href);
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;m.map=atlas;
 }
 const mesh=new T.Mesh(g,m);mesh.name='Fonderie · écrans ventilés de l’entrée';
 mesh.userData.heatShields=meta;mesh.updateMatrix();mesh.matrixAutoUpdate=false;room.add(mesh);
 return {mesh,triangles:idx.length/3,drawBatches:1};
}
