import {coverData} from './m01-creuset-foundry-covers-data.js?v=1';
export const FOUNDRY_COVER_SITES=Object.freeze([[550,382,1.0],[578,379,1.44],[565,449,1.3],[581,466,1.5],[649,405,1.5],[679,327,1.6],[706,323,1.4],[708,361,1.2],[663,511,1.3],[671,546,1.5],[688,574,1.3],[573,549,1.4],[557,534,1.4],[720,450,1.35],[719,473,1.3],[610,447,1.3]].map(Object.freeze));

export function fitFoundryCovers(T,room,{wx,wz,height,material}){
 const [p,n,u,c,idx]=coverData,g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 g.setIndex(idx);g.computeBoundingSphere();
 const m=material.clone();m.name='Fonderie · fer noir des caissons';m.vertexColors=true;m.color.setHex(0xc0c7d2);
 if(typeof document!=='undefined'){
  const atlas=new T.TextureLoader().load(new URL('./assets/creuset/creuset-foundry-covers.webp',import.meta.url).href);
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;m.map=atlas;
 }
 // [679,327] already has a fitted heat-exchanger casing and keeps that model.
 const sites=FOUNDRY_COVER_SITES.filter(([a,b])=>a!==679||b!==327);
 const mesh=new T.InstancedMesh(g,m,sites.length),o=new T.Object3D();
 mesh.name='Fonderie · caissons thermorésistants';
 sites.forEach(([u,v,s],j)=>{
  const x=wx(v),z=wz(u);
  o.position.set(x,height(x,z),z);o.rotation.y=j%3===1?Math.PI:0;o.scale.setScalar(s);
  o.updateMatrix();mesh.setMatrixAt(j,o.matrix);
  mesh.setColorAt(j,new T.Color().setScalar([1,.87,.96,1.06,.92][j%5]));
 });
 mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();
 mesh.userData.sites=sites;mesh.updateMatrix();mesh.matrixAutoUpdate=false;room.add(mesh);
 return {mesh,triangles:idx.length/3*sites.length,drawBatches:1};
}
