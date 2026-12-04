// PWV1: four magic bytes, a little-endian manifest length, JSON metadata,
// then contiguous compressed vertex/index blocks and encoded texture files.
export function readVesperPack(bytes){
 const b=bytes instanceof Uint8Array?bytes:new Uint8Array(bytes);
 if(b.length<8||b[0]!==80||b[1]!==87||b[2]!==86||b[3]!==49)throw Error('Invalid Vesper pack header');
 const n=new DataView(b.buffer,b.byteOffset,b.byteLength).getUint32(4,true),dataStart=8+n;
 if(n===0||n>65536||dataStart>=b.length)throw Error('Invalid Vesper manifest length');
 const {meshInfo,surfaceInfo,meshes,surfaces}=JSON.parse(new TextDecoder().decode(b.subarray(8,dataStart)));
 const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 if(![meshInfo,surfaceInfo,meshes,surfaces].every(object)||!Object.keys(meshes).length||!Object.keys(surfaces).length)throw Error('Missing Vesper data');
 let used=0;
 function content(ref,size){
  if(!Array.isArray(ref)||ref.length!==size||ref[0]!==used||!Number.isSafeInteger(ref[1])||ref[1]<=0||dataStart+used+ref[1]>b.length)throw Error('Invalid Vesper block');
  const begin=dataStart+used;used+=ref[1];return b.subarray(begin,dataStart+used);
 }
 const meshBlocks=Object.entries(meshes).map(([name,refs])=>{
  if(!Array.isArray(refs)||refs.length!==2)throw Error('Invalid Vesper geometry');
  return [name,content(refs[0],2),refs[1]===null?null:content(refs[1],2)];
 });
 const surfaceBlocks=new Map(Object.entries(surfaces).map(([name,maps])=>{
  if(!object(maps)||!Object.keys(maps).length)throw Error('Invalid Vesper materials');
  return [name,new Map(Object.entries(maps).map(([kind,ref])=>{
   const bytes=content(ref,3),type=ref[2];
   if(!['image/png','image/jpeg','image/webp'].includes(type))throw Error('Invalid Vesper image format');
   return [kind,{bytes,type}];
  }))];
 }));
 if(dataStart+used!==b.length)throw Error('Unexpected Vesper data length');
 return {meshInfo,surfaceInfo,meshBlocks,surfaceBlocks};
}
