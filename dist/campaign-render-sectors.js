// Fixed architectural instancing on large maps. Group cheap, sparse batches as
// before; cut only high-volume opaque batches whose global bounds span districts.
// Collision, material, transform, shadows and draw order stay owned by the map.
export function campaignInstanceSectors(matrices,{size=68,minInstances=40,minimumPartitions=3,maxPartitions=20}={}){
 if(matrices.length<minInstances)return [matrices];
 const groups=new Map();
 for(const matrix of matrices){
  const a=matrix.elements,key=Math.floor(a[12]/size)+':'+Math.floor(a[14]/size);
  let group=groups.get(key);if(!group){if(groups.size===maxPartitions)return [matrices];group=[];groups.set(key,group);}
  group.push(matrix);
 }
 if(groups.size<minimumPartitions)return [matrices];
 // Tiny cells share a remainder so handrails and individual bolts do not
 // trade dozens of new draws for little or no triangle reduction.
 const chunks=[],tail=[],threshold=Math.max(8,Math.ceil(matrices.length*.025));
 for(const a of groups.values())(a.length>=threshold?chunks:tail).push(a);
 if(chunks.length<2)return [matrices];
 if(tail.length)chunks.push(tail.flat());
 return chunks;
}
