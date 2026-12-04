// The official spheres share a Blender catalogue with stationary props.
// Split only their indexed triangles and compact the vertex data, preserving
// exact UVs, normals and materials from the source bake.
export function liftableCompanionMeshes(T,geometry,companions){
 const p=geometry.attributes.position,index=geometry.index;
 const region=(i,b)=>p.getX(i)>=b.min[0]-.002&&p.getX(i)<=b.max[0]+.002
  &&p.getY(i)>=b.min[1]-.002&&p.getY(i)<=b.max[1]+.002
  &&p.getZ(i)>=b.min[2]-.002&&p.getZ(i)<=b.max[2]+.002;
 const groups=companions.map(slot=>({slot,indices:[]}));
 const remain=[];
 for(let i=0;i<index.count;i+=3){
  const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)];
  const orbit=groups.find(g=>tri.every(v=>region(v,g.slot.bounds)));
  (orbit?.indices??remain).push(...tri);
 }
 const moving=[];
 for(const {slot,indices} of groups){
  if(!indices.length)continue;
  const remap=new Map(),old=[];
  for(let i=0;i<indices.length;i++){
   const v=indices[i];if(!remap.has(v)){remap.set(v,old.length);old.push(v);}indices[i]=remap.get(v);
  }
  const g=new T.BufferGeometry();
  for(const [name,a] of Object.entries(geometry.attributes)){
   const data=new a.array.constructor(old.length*a.itemSize);
   old.forEach((v,i)=>{for(let k=0;k<a.itemSize;k++)data[i*a.itemSize+k]=a.array[v*a.itemSize+k];});
   g.setAttribute(name,new T.BufferAttribute(data,a.itemSize,a.normalized));
  }
  g.setIndex(indices);moving.push({id:slot.id,geometry:g});
 }
 if(moving.length)geometry.setIndex(remain);
 return moving;
}
