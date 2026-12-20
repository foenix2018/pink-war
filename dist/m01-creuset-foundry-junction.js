import {junctionData} from './m01-creuset-foundry-junction-data.js?v=uv-2';
export function fitFoundryJunction(T,room,base){
 const [p,n,u,c,idx,meta]=junctionData,g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 g.setIndex(idx);g.computeBoundingSphere();
 const m=base.clone();m.name='Fonderie · fer noir des boîtes de dérivation';m.vertexColors=true;m.color.setHex(0xc9ccd1);m.roughness=.60;m.metalness=.60;
 if(typeof document!=='undefined'){
  const atlas=new T.TextureLoader().load(new URL('./assets/creuset/creuset-foundry-junction.webp',import.meta.url).href);
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;m.map=atlas;
 }
 const mesh=new T.Mesh(g,m);mesh.name='Assemblage · bus de commande du sas';mesh.userData.junction=meta;
 mesh.updateMatrix();mesh.matrixAutoUpdate=false;room.add(mesh);
 return {mesh,triangles:idx.length/3,drawBatches:1};
}
