// Parked in the civil staging area; +Z is the front of the Blender model.
export const M12_CIVIL_VANS=Object.freeze([
 {id:'secours-ouest',x:-88,z:21.35,y:4,yaw:Math.PI-.09,scale:.94},
 {id:'secours-est',x:-56.5,z:43.8,y:4,yaw:Math.PI+.24,scale:.94},
].map(Object.freeze));

export function m12CivilVanColliders(){
 return M12_CIVIL_VANS.flatMap(({id,x,y,z,yaw,scale})=>[
  // Distinguish the cargo box, the narrower cab, and the low front bumper.
  [-1.76,1.10,1.47,2.78], [.51,.97,.90,2.46], [2.41,.84,.99,1.48],
 ].map(([offset,hx,hz,height])=>{
  const d=offset*scale;
  return {kind:'fourgon de secours',id,x:x+d*Math.sin(yaw),y,z:z+d*Math.cos(yaw),
   hx:hx*scale,hz:hz*scale,height:height*scale,collisionYaw:yaw,navPad:.08};
 }));
}
