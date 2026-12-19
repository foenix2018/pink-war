// Merge only identical position/normal/UV tuples after flat normals have been
// computed. Keep winding, seams and vertex data bit-for-bit on reconstruction.
export function indexGalleryFaces(T,raw){
 const attributes=Object.entries(raw.attributes),count=raw.attributes.position.count;
 const seen=new Map(),vertices=[],lookup=[];
 for(let i=0;i<count;i++){
  const key=attributes.map(([,a])=>Array.from(a.array.subarray(i*a.itemSize,(i+1)*a.itemSize)).map(v=>Object.is(v,-0)?'-0':v).join(',')).join('/');
  let ix=seen.get(key);
  if(ix===undefined){ix=vertices.length;vertices.push(i);seen.set(key,ix);}
  lookup.push(ix);
 }
 const Index=vertices.length>65535?Uint32Array:Uint16Array;
 const before=attributes.reduce((n,[,a])=>n+a.array.byteLength,0);
 const after=vertices.length*attributes.reduce((n,[,a])=>n+a.itemSize*a.array.BYTES_PER_ELEMENT,0)+count*Index.BYTES_PER_ELEMENT;
 if(after>=before)return {geometry:raw,before,after:before};
 const geometry=new T.BufferGeometry();
 for(const [name,a] of attributes){
  const values=new a.array.constructor(vertices.length*a.itemSize);
  vertices.forEach((v,i)=>values.set(a.array.subarray(v*a.itemSize,(v+1)*a.itemSize),i*a.itemSize));
  geometry.setAttribute(name,new T.BufferAttribute(values,a.itemSize,a.normalized));
 }
 geometry.setIndex(new T.BufferAttribute(new Index(lookup),1));
 geometry.computeBoundingSphere();raw.dispose();
 return {geometry,before,after};
}
