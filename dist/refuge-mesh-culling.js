// Opaque static room furniture is authored in world space. Keep the same
// vertex buffers (positions, normals, lightmap UV and colour), but give each
// piece a local index buffer and a tight frustum bound. The meshes own the
// shared buffers as a group and are disposed together by the refuge.
export function sectorizeRefugeGeometry(T,geometry,{span=6,minTriangles=8000,maxParts=24}={}){
 const index=geometry.index?.array,attrs=geometry.attributes,pos=attrs.position;
 if(!index||!pos||index.length<3*minTriangles||index.length%3||
    geometry.groups.length||geometry.drawRange.start!==0||geometry.drawRange.count<index.length||
    Object.keys(geometry.morphAttributes).length||!(span>0))return null;
 const bins=new Map(),length=index.length;
 const find=i=>{
  const a=index[i],b=index[i+1],c=index[i+2];
  return Math.floor((pos.getX(a)+pos.getX(b)+pos.getX(c))/(3*span))+'/'+
         Math.floor((pos.getZ(a)+pos.getZ(b)+pos.getZ(c))/(3*span));
 };
 // Two passes avoid retaining a JavaScript number for every index on phones.
 for(let i=0;i<length;i+=3){
  const key=find(i);bins.set(key,(bins.get(key)||0)+3);
  if(bins.size>maxParts)return null;
 }
 if(bins.size<2)return null;
 // Tiny details share the broad spare bucket rather than adding many draws.
 const count=bins.size;
 const tiny=Math.max(192,Math.round(length*.022));
 const keep=[...bins].filter(([,n])=>n>=tiny),spare=Symbol('small details');
 if(!keep.length||(keep.length===1&&count===1))return null;
 const sums=new Map(keep);
 const extra=length-keep.reduce((n,[,k])=>n+k,0);
 if(extra)sums.set(spare,extra);
 if(sums.size<2)return null;
 const buckets=new Map([...sums].map(([key,n])=>[key,{indices:new index.constructor(n),cursor:0,box:new T.Box3()}]));
 const p=new T.Vector3();
 for(let i=0;i<length;i+=3){
  const data=buckets.get(find(i))||buckets.get(spare);
  for(let j=0;j<3;j++){
   const k=index[i+j];data.indices[data.cursor++]=k;data.box.expandByPoint(p.fromBufferAttribute(pos,k));
  }
 }
 return [...buckets.values()].map(({indices,box})=>{
  const chunk=new T.BufferGeometry();
  for(const [key,a] of Object.entries(attrs))chunk.setAttribute(key,a);
  chunk.setIndex(new T.BufferAttribute(indices,1));
  chunk.boundingBox=box;chunk.boundingSphere=box.getBoundingSphere(new T.Sphere());chunk.userData={...geometry.userData,refugeSector:true};
  return chunk;
 });
}
