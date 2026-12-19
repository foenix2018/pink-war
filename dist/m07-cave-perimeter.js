// The operational faces look inwards. Reserve the middle for the player's route.
const anchors=Object.freeze({
 turbine:Object.freeze({dx:4.83,dz:-.91,yaw:-Math.PI/2,hx:.45,hz:.26,height:1.55,reach:1.16}),
 rack:Object.freeze({dx:.35,dz:-4.90,yaw:0,hx:.93,hz:.46,height:2.41,reach:.93}),
 journal:Object.freeze({dx:2.15,dz:4.24,yaw:Math.PI,hx:.42,hz:.34,height:1.51,reach:.93}),
});
export function m07CavePerimeter(chamber){
 return Object.fromEntries(Object.entries(anchors).map(([id,a])=>{
  const x=chamber.x+a.dx,z=chamber.z+a.dz,fx=Math.sin(a.yaw),fz=Math.cos(a.yaw);
  return [id,{...a,x,z,fx,fz,approachX:x+a.reach*fx,approachZ:z+a.reach*fz}];
 }));
}
// Screens, indicator covers and labels reflect the player's light like the hardware.
export function makeM07CavePropsPassive(T,root){
 const mapped=new Map();
 root.traverse(o=>{
  if(!o.isMesh)return;
  const convert=m=>{
   if(!m)return m;
   if(mapped.has(m))return mapped.get(m);
   if(m.isMeshBasicMaterial){
    const next=new T.MeshStandardMaterial({name:m.name,color:m.color,map:m.map,side:m.side,roughness:.72,metalness:.06,
     transparent:m.transparent,opacity:m.opacity,alphaTest:m.alphaTest,depthWrite:m.depthWrite});
    // State controls can keep updating the existing LED tint, but it no longer emits.
    next.color=m.color;mapped.set(m,next);return next;
   }
   if(m.emissiveIntensity>0){const next=m.clone();next.emissiveIntensity=0;mapped.set(m,next);return next;}
   return m;
  };
  o.material=Array.isArray(o.material)?o.material.map(convert):convert(o.material);
 });
}
