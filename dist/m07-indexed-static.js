/** Preserve already-indexed faces when batching static meshes with a shared material. */
export function mergeIndexedM07(T,meshes){
 const groups=new Map();
 for(const mesh of meshes){
  mesh.updateMatrixWorld(true);
  if(!groups.has(mesh.material))groups.set(mesh.material,[]);
  groups.get(mesh.material).push(mesh);
 }
 const result=[];
 for(const [material,list] of groups){
  const source=list.map(m=>m.geometry.clone().applyMatrix4(m.matrixWorld));
  const names=['position','normal','uv','color'].filter(k=>source.every(g=>g.attributes[k]));
  const V=source.reduce((n,g)=>n+g.attributes.position.count,0),count=source.reduce((n,g)=>n+(g.index?.count??g.attributes.position.count),0);
  const index=V<count?new (V>65535?Uint32Array:Uint16Array)(count):null,merged=new T.BufferGeometry();
  for(const name of names){
   const itemSize=source[0].attributes[name].itemSize,values=new Float32Array(V*itemSize);
   let offset=0;
   for(const g of source){const att=g.attributes[name];values.set(att.array,offset);offset+=att.array.length;}
   merged.setAttribute(name,new T.BufferAttribute(values,itemSize));
  }
  let advance=0,i=0;
  for(const g of source){
   const n=g.attributes.position.count;
   if(index)for(let j=0;j<(g.index?.count??n);j++)index[i++]=advance+(g.index?g.index.getX(j):j);
   advance+=n;g.dispose();
  }
  if(index)merged.setIndex(new T.BufferAttribute(index,1));
  merged.computeBoundingSphere();
  const mesh=new T.Mesh(merged,material);mesh.castShadow=list[0].castShadow;mesh.receiveShadow=true;
  mesh.userData.m07CentreStatic=true;result.push(mesh);
 }
 return result;
}
