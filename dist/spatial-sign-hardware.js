// Metal enclosure, gasket and four physical fasteners for existing opaque signs.
// Nothing extends into the playable lane: the housing is recessed behind the face.
export function mountSignHardware(T,parent,{x,y,z,yaw=0,w,h,low=false}){
 const g=new T.Group();g.name='Signalétique / boîtier aluminium et visserie';g.position.set(x,y,z);g.rotation.y=yaw;
 const metal=new T.MeshStandardMaterial({color:0x68737a,roughness:.65,metalness:.65}),dark=new T.MeshStandardMaterial({color:0x283039,roughness:.83,metalness:.35});
 const add=(geometry,material,x,y,z)=>{const m=new T.Mesh(geometry,material);m.position.set(x,y,z);g.add(m);return m;};
 add(new T.BoxGeometry(w+.025,h+.025,.045),dark,0,0,-.029);
 const r=Math.min(.025,h*.045,w*.03);
 const bolt=new T.CylinderGeometry(r,r,.009,low?6:8);for(const q of [-1,1])for(const k of [-1,1]){
  const m=add(bolt,metal,q*(w/2-r*1.8),k*(h/2-r*1.8),.005);m.rotation.x=Math.PI/2;
 }
 parent.add(g);return g;
}
