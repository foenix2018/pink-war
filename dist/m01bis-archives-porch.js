// The old extruded canopy and structural wall share a batched Blender material.
// Drop only its triangles by the authored footprint, retaining walls and approach slabs.
export function removeOldArchiveCanopy(T,building){
 building.updateMatrixWorld(true);
 const p=new T.Vector3(),patches=[];
 const within=v=>v.x>=115.798&&v.x<=121.302&&v.y>=3.057&&v.y<=3.365&&v.z>=-66.216&&v.z<=-64.884;
 building.traverse(o=>{
  if(!o.isMesh||o.userData.oldCanopyRemoved||
     !(o.name.startsWith('Archives09_')||o.parent?.name?.startsWith('Archives09_')))return;
  const g=o.geometry,vertex=g.attributes.position,index=g.index;
  g.computeBoundingBox();
  const b=g.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(b.max.x<115.798||b.min.x>121.302||b.max.y<3.057||b.min.y>3.365||b.max.z<-66.216||b.min.z>-64.884)return;
  const inside=new Uint8Array(vertex.count);
  for(let i=0;i<vertex.count;i++){p.fromBufferAttribute(vertex,i).applyMatrix4(o.matrixWorld);inside[i]=within(p)?1:0;}
  const kept=[];
  let removed=0;
  for(let i=0,n=index?.count??vertex.count;i<n;i+=3){
   const a=index?index.getX(i):i,b=index?index.getX(i+1):i+1,c=index?index.getX(i+2):i+2;
   if(inside[a]&&inside[b]&&inside[c]){removed++;continue;}
   kept.push(a,b,c);
  }
  if(removed)patches.push({o,g,kept,removed});
 });
 for(const {o,g,kept} of patches){
  const next=new T.BufferGeometry();
  for(const [key,a] of Object.entries(g.attributes))next.setAttribute(key,a);
  next.setIndex(kept);
  next.boundingBox=g.boundingBox?.clone()??null;next.boundingSphere=g.boundingSphere?.clone()??null;
  o.geometry=next;o.userData.oldCanopyRemoved=true;
 }
 return patches.reduce((sum,w)=>sum+w.removed,0);
}
