import {FREIGHT_MESH as COMPACT} from './m07-court-freight-compact.js?v=1';
export const FREIGHT_GROUPS=Object.freeze([[38,22,3],[70,4,2],[44,28,2],[74,18,3],[36,0,2]].map(Object.freeze));
export function m07FreightPlacements(ground){
 return FREIGHT_GROUPS.flatMap(([x,z,n],group)=>Array.from({length:n},(_,k)=>{
  const px=x+(k%2)*1.5,pz=z+(k>1?1.5:0),y=ground(px,pz);
  // Quarter turns retain the original cover envelope and show the carrying faces toward the approach.
  const yaw=[Math.PI,0,Math.PI,Math.PI,0][group];
  return {x:px,y,z:pz,variant:(group+k)%2,yaw,tint:[1,.93,1.04,.95,.98][group]};
 }));
}
export function attachM07CourtFreight(T,scene,ground,{low=true}={}){
 const mats=new T.MeshStandardMaterial({name:'VEILLE · fret patiné et code de manutention',vertexColors:true,metalness:.18,roughness:.69,envMapIntensity:.22});
 const poses=m07FreightPlacements(ground),piv=new T.Object3D(),base=new T.Color(),paint=new T.Color(),tint=new T.Color();
 const group=new T.Group();group.name='VEILLE · fret de récupération';scene.add(group);
 function build(data){
  for(const old of [...group.children]){group.remove(old);old.geometry.dispose();old.dispose();}
  for(const [variant,parts] of data.entries()){
  const p=[],co=[],ix=[];
  for(const [k,[pts,ts,rgb]] of parts.entries()){
   const start=p.length/3;base.setHex(rgb);
   for(const [x,y,z] of pts){
    p.push(x,y,z);
    paint.copy(base).multiplyScalar(.925+.072*Math.sin(x*11+z*13+k*.43)+.065*Math.cos(y*18-z*6+k)+.082*y);
    co.push(paint.r,paint.g,paint.b);
   }
   for(const t of ts)for(const i of t)ix.push(start+i);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(co,3));
  geo.setIndex(ix);geo.computeVertexNormals();geo.computeBoundingSphere();
  const here=poses.filter(x=>x.variant===variant);
  const mesh=new T.InstancedMesh(geo,mats,here.length);mesh.name=variant?'Fret · maintenance':'Fret · évacuation médicale';
  for(const [i,t] of here.entries()){
   piv.position.set(t.x,t.y-.004,t.z);piv.rotation.y=t.yaw;piv.updateMatrix();
   mesh.setMatrixAt(i,piv.matrix);
   tint.setRGB(t.tint,t.tint,t.tint);mesh.setColorAt(i,tint);
  }
  mesh.computeBoundingSphere();mesh.receiveShadow=true;group.add(mesh);
 }
 }
 build(COMPACT);
 group.ready=low?Promise.resolve():import('./m07-court-freight-mesh.js?v=1').then(({FREIGHT_MESH})=>build(FREIGHT_MESH)).catch(()=>{});
 return group;
}
