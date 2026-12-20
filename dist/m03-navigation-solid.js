import {colliderYaw,footprintContains,solidCollider} from './world-collision.js';

// Chapter 3 uses a flat navigation mask even though movement samples the 3D surfaces.
// Instead of checking every collider at every grid cell, visit only each collider's
// conservative bounding rectangle, and use the exact legacy footprint predicate.
export function rasterizeM03Solid(obstacles,{edge,size,surface}){
 if(surface||!Number.isFinite(edge)||!Number.isInteger(size)||size<=0)return null;
 const solid=new Uint8Array(size*size);
 for(const b of obstacles){
  if(!solidCollider(b)||b.passageDoor||b.walkableSurface||(!b.slope&&(b.y||0)>=2))continue;
  const pad=b.navPad??1.3, hx=b.hx+pad,hz=b.hz+pad;
  if(![b.x,b.z,hx,hz].every(Number.isFinite)||hx<0||hz<0)return null;
  let bx=hx,bz=hz;
  if(b.shape==='disc')bz=hx;
  else if(colliderYaw(b))bx=bz=hx+hz;
  const lo=(v,x)=>Math.max(0,Math.floor((v-x-edge)/2));
  const hi=(v,x)=>Math.min(size-1,Math.ceil((v+x-edge)/2));
  for(let z=lo(b.z,bz);z<=hi(b.z,bz);z++){
   const wz=edge+z*2;
   for(let x=lo(b.x,bx), i=z*size+x,end=hi(b.x,bx);x<=end;x++,i++){
    if(!solid[i]&&footprintContains(b,edge+x*2,wz,pad))solid[i]=1;
   }
  }
 }
 return solid;
}
