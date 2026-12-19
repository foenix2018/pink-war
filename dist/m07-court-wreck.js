import {WRECK_MESH} from './m07-court-wreck-mesh.js?v=1';

export const M07_WRECK_POSE=Object.freeze({x:40,z:24,hx:1.6,hz:1.3,ry:.7});
export function buildM07CourtWreck(T, ground, rust) {
 const {x,z,ry}=M07_WRECK_POSE,c=Math.cos(ry),s=Math.sin(ry),y=ground(x,z);
 const geometry=new T.BufferGeometry();
 for(const role of ['position','normal','color']) geometry.setAttribute(role,new T.Float32BufferAttribute(WRECK_MESH[role],3));
 geometry.setIndex(new T.Uint16BufferAttribute(WRECK_MESH.index,1));
 const mesh=new T.Mesh(geometry,rust);
 mesh.position.set(x,y+.005,z);mesh.rotation.y=ry;
 const signal=[x-.09*c+1.23*s,y+.621,z+.09*s+1.23*c,0xff3b4e,.086];
 return {mesh,signal};
}

/** The shadow-casting vestige batch is static; encode normals and linear colour in GPU-normalized buffers. */
export function compactM07Vestiges(T, geometry) {
 for(const [role,ArrayType,scale] of [['normal',Int16Array,32767],['color',Uint8Array,255]]){
  const source=geometry.getAttribute(role);if(!source)continue;
  const values=ArrayType.from(source.array,v=>Math.round(Math.max(role==='normal'?-1:0,Math.min(1,v))*scale));
  geometry.setAttribute(role,new T.BufferAttribute(values,source.itemSize,true));
 }
}
