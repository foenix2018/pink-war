import {ENTRY_SIGN_MESH} from './m07-entry-sign-mesh.js?v=1';

export function offsetEntrySign(p){
 // The terminal remains at the canonical interaction position; the readable
 // face goes outside its silhouette on the non-path side.
 const side=1.58;
 return {...p,x:p.x+Math.cos(p.yaw)*side,z:p.z-Math.sin(p.yaw)*side};
}
export function entrySignFrame(T,p,height,bark){
 const y=height(p.x,p.z),c=Math.cos(p.yaw),s=Math.sin(p.yaw);
 const foot=[-p.postHalf,p.postHalf].map(x=>height(p.x+c*x,p.z-s*x)-y);
 const pos=Float32Array.from(ENTRY_SIGN_MESH.position);
 for(let i=0;i<pos.length;i+=3){
  const u=Math.min(1,Math.max(0,(pos[i+1]-.19)/1.16));
  pos[i+1]+=foot[Number(pos[i]>=0)]*(1-u*u*(3-2*u));
 }
 const g=new T.BufferGeometry();
 for(const [role,data] of [['position',pos],['normal',ENTRY_SIGN_MESH.normal],['color',ENTRY_SIGN_MESH.color]])g.setAttribute(role,new T.Float32BufferAttribute(data,3));
 g.setIndex(new T.Uint16BufferAttribute(ENTRY_SIGN_MESH.index,1));
 const mesh=new T.Mesh(g,bark);mesh.position.set(p.x,y,p.z);mesh.rotation.y=p.yaw;
 return mesh;
}
export function keepEntrySignFace(group){
 const face=group.userData.panelMaterial;
 for(const mesh of [...group.children]){
  if(mesh.material===face)continue;
  group.remove(mesh);
 }
 return group;
}
