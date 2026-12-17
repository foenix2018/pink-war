// Collapse identical tuples only. Hard edges and texture seams are kept.
export function indexStationGeometry(T,g){
 const attributes=Object.entries(g.attributes),p=g.attributes.position;
 const bufferSize=attributes.reduce((n,[,a])=>n+a.array.byteLength,0);
 if(g.index||p.count>65535)return {before:bufferSize,after:bufferSize,source:p.count,vertices:p.count};
 const keys=new Map(),keep=[],indices=new Uint16Array(p.count);
 for(let i=0;i<p.count;i++){
  const values=[];
  for(const [,a] of attributes)for(let k=0;k<a.itemSize;k++)values.push(a.array[i*a.itemSize+k]);
  const key=values.join(',');
  let dest=keys.get(key);
  if(dest===undefined){dest=keep.length;keys.set(key,dest);keep.push(i);}
  indices[i]=dest;
 }
 const nextSize=keep.length*bufferSize/p.count+indices.byteLength;
 if(nextSize>=bufferSize)return {before:bufferSize,after:bufferSize,source:p.count,vertices:p.count};
 for(const [name,a] of attributes){
  const packed=new a.array.constructor(keep.length*a.itemSize);
  for(let i=0;i<keep.length;i++)for(let k=0;k<a.itemSize;k++)packed[i*a.itemSize+k]=a.array[keep[i]*a.itemSize+k];
  g.setAttribute(name,new T.BufferAttribute(packed,a.itemSize,a.normalized));
 }
 g.setIndex(new T.BufferAttribute(indices,1));
 return {before:bufferSize,after:nextSize,source:p.count,vertices:keep.length};
}
