// Split the opaque baked Blender meshes by triangle centroid. Keep every
// vertex attribute, triangle and winding unchanged; give the renderer tight
// bounds to cull whole blocks without touching collision or the mission map.
export function splitM01RenderSectors(T, source, { size=44, minimum=8500 }={}) {
 const position=source.getAttribute('position'), index=source.index;
 const length=index?.count??position.count;
 if(length<minimum*3||source.groups.length||Object.keys(source.morphAttributes).length) return [source];
 const vertex=i=>index?index.array[i]:i;
 const bins=new Map(), wide=[];
 for(let i=0;i<length;i+=3){
  const a=vertex(i),b=vertex(i+1),c=vertex(i+2);
  const x0=position.getX(a),x1=position.getX(b),x2=position.getX(c);
  const z0=position.getZ(a),z1=position.getZ(b),z2=position.getZ(c);
  // A road/floor spanning cells remains in one small batch, not replicated.
  if(Math.max(x0,x1,x2)-Math.min(x0,x1,x2)>size||Math.max(z0,z1,z2)-Math.min(z0,z1,z2)>size){wide.push(a,b,c);continue;}
  const key=Math.floor((x0+x1+x2)/(size*3))+':'+Math.floor((z0+z1+z2)/(size*3));
  if(!bins.has(key))bins.set(key,[]);
  bins.get(key).push(a,b,c);
 }
 const chunks=[];
 for(const bin of bins.values()){
  if(bin.length<288){for(const i of bin)wide.push(i);}else chunks.push(bin);
 }
 if(chunks.length<2)return [source];
 if(wide.length)chunks.push(wide);
 return chunks.map(bin=>{
  const remap=new Map(), vertices=[], indices=bin.map(old=>{
   let next=remap.get(old);
   if(next===undefined){next=vertices.length;remap.set(old,next);vertices.push(old);}
   return next;
  });
  const result=new T.BufferGeometry();
  for(const [name,attribute] of Object.entries(source.attributes)){
   const size=attribute.itemSize,packed=attribute.isInterleavedBufferAttribute;
   const array=attribute.array, stride=packed?attribute.data.stride:size, offset=packed?attribute.offset:0;
   const values=new array.constructor(vertices.length*size);
   for(let j=0;j<vertices.length;j++)for(let k=0;k<size;k++)values[j*size+k]=array[vertices[j]*stride+offset+k];
   result.setAttribute(name,new T.BufferAttribute(values,size,attribute.normalized));
  }
  result.setIndex(indices);result.computeBoundingSphere();return result;
 });
}
