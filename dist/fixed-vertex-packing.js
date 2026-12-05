// Fixed scenery only: deduplicate complete Float32 vertices exactly. Unlike
// position-only welding, this does not connect creases, UV seams or colours.
export function compactFixedVertices(T,g,{limit=24576}={}){
 const attrs=Object.entries(g.attributes),position=g.attributes.position,index=g.index;
 const corners=index?.count??position?.count??0,count=position?.count??0;
 if(count<12||count>Math.min(limit,65535)||corners>limit*4||g.drawRange.start!==0||g.drawRange.count!==Infinity||Object.keys(g.morphAttributes).length||
    attrs.some(([,a])=>a.array?.constructor!==Float32Array||a.isInterleavedBufferAttribute||a.normalized||a.count!==count))return;
 const data=attrs.map(([name,a])=>({name,size:a.itemSize,bits:new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)}));
 const stride=data.reduce((n,a)=>n+4*a.size,0),buckets=new Map();
 const remap=new Uint16Array(count),representatives=new Uint16Array(count),next=new Uint16Array(count);
 let unique=0;
 function identical(i,j){
  for(const a of data)for(let k=0;k<a.size;k++)if(a.bits[i*a.size+k]!==a.bits[j*a.size+k])return false;
  return true;
 }
 for(let i=0;i<count;i++){
  // The integer hash merely picks candidates. Exact-bit comparison resolves
  // collisions, without transient string allocation in the level load path.
  let key=2166136261;
  for(const a of data)for(let k=i*a.size,e=k+a.size;k<e;k++)key=Math.imul(key^a.bits[k],16777619);
  const first=buckets.get(key)||0;
  let id=first;while(id&&!identical(i,representatives[id-1]))id=next[id-1];
  if(!id){id=++unique;representatives[id-1]=i;next[id-1]=first;buckets.set(key,id);}
  remap[i]=id-1;
 }
 const before=count*stride+(index?.array.byteLength??0),after=unique*stride+corners*2;
 if(after>=before)return;
 if(unique!==count)for(const {name,size,bits} of data){
  const packed=new Uint32Array(unique*size);
  for(let i=0;i<unique;i++){const j=representatives[i]*size;for(let k=0;k<size;k++)packed[i*size+k]=bits[j+k];}
  g.setAttribute(name,new T.BufferAttribute(new Float32Array(packed.buffer),size));
 }
 const result=new Uint16Array(corners);
 for(let i=0;i<corners;i++)result[i]=remap[index?index.getX(i):i];
 g.setIndex(new T.BufferAttribute(result,1));
 const report={before,after,verticesBefore:count,verticesAfter:unique,triangles:corners/3};
 g.userData.fixedVertexPacking=report;
 return report;
}
