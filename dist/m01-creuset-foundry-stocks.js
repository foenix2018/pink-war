import {stockData} from './m01-creuset-foundry-stocks-data.js?v=1';

const rows=[[572,383,4],[573,438,3],[647,326,3],[678,349,3],[682,389,3],
 [710,414,2],[651,504,3],[666,553,4],[556,546,3],[707,483,2]];
// These seven decorative shells overlap pre-existing solid covers at four sites.
const omit=new Set(['572:0','572:1','651:1','651:2','666:0','666:1','556:2']);
export const FOUNDRY_STOCK_SITES=Object.freeze(rows.flatMap(([u,v,n])=>
 Array.from({length:n},(_,k)=>omit.has(u+':'+k)?null:Object.freeze([u+k*8.15,v,k])).filter(Boolean)));

export function fitFoundryStocks(T,room,{wx,wz,height,material}){
 const [p,n,u,c,idx]=stockData,g=new T.BufferGeometry();
 for(const [name,arr,size] of [['position',p,3],['normal',n,3],['uv',u,2],['color',c,3]])
  g.setAttribute(name,new T.Float32BufferAttribute(arr,size));
 g.setIndex(idx);g.computeBoundingSphere();
 const m=material.clone();m.name='Fonderie · fer noir des bacs et réfractaires';m.vertexColors=true;m.color.setHex(0xc8d1dc);m.roughness=.68;
 if(typeof document!=='undefined'){
  const atlas=new T.TextureLoader().load(new URL('./assets/creuset/creuset-foundry-stocks.webp',import.meta.url).href);
  atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;m.map=atlas;
 }
 const sites=FOUNDRY_STOCK_SITES;
 const mesh=new T.InstancedMesh(g,m,sites.length),o=new T.Object3D();
 mesh.name='Fonderie · bacs de pièces réfractaires';
 sites.forEach(([u,v,k],j)=>{
  const x=wx(v),z=wz(u);
  o.position.set(x,height(x,z),z);
  // Individual orientation mirrors the actual usable side without a new obstruction.
  o.rotation.y=(v<420?0:Math.PI)+(k===1?.035:k===2?-.043:0);
  o.scale.set(1.47,.84+((v+k)%4)*.1,1.44);
  o.updateMatrix();mesh.setMatrixAt(j,o.matrix);
  mesh.setColorAt(j,new T.Color().setScalar([1,.86,.97,1.08,.92][j%5]));
 });
 mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere();
 mesh.userData.sites=sites;mesh.updateMatrix();mesh.matrixAutoUpdate=false;room.add(mesh);
 return {mesh,triangles:idx.length/3*sites.length,drawBatches:1};
}
