import {segmentBox,colliderYaw,solidCollider} from './world-collision.js';

// A shoulder spring arm is allowed to recover only *inside* the current safe
// segment. Retract immediately at doors/walls; extend over a short real-time
// interval. Never interpolate a world-space camera from a stale/blocked pose.
const states=new WeakMap();
export const resetShoulderBoom=camera=>states.delete(camera);
const clamp01=v=>Math.max(0,Math.min(1,v));
export function smoothShoulderBoom(camera,safe,time,anchor,{reduced}={}){
 // Passing to the shoulder view invalidates the first-person motion history;
 // a later reveal must not replay a landing that happened while hidden.
 if(camera.userData?.fpsMotion){camera.userData.fpsMotion.driver.reset();delete camera.userData.fpsMotion;}
 // posture-visual.js ne retient la montée du saut que pour une caméra d'épaule.
 if(camera.userData&&Number.isFinite(time))camera.userData.pwEpaule=time;
 safe=clamp01(Number.isFinite(safe)?safe:0);
 if(!Number.isFinite(time)||!anchor){resetShoulderBoom(camera);return safe;}
 let s=states.get(camera);
 if(!s||time<s.time||time-s.time>.25||Math.hypot(anchor.x-s.x,anchor.y-s.y,anchor.z-s.z)>1.5){
  s={fraction:safe,time,x:anchor.x,y:anchor.y,z:anchor.z,reduced:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches||false};
  states.set(camera,s);return safe;
 }
 const dt=time-s.time;
 // Queries for reticle, pose and render can share the same simulation time.
 // They may shorten the arm but must never advance its recovery twice.
 s.fraction=safe<=s.fraction||reduced===true||s.reduced?safe:Math.min(safe,s.fraction+(safe-s.fraction)*(-Math.expm1(-10*dt)));
 if(safe-s.fraction<.0005)s.fraction=safe;
 Object.assign(s,{time,x:anchor.x,y:anchor.y,z:anchor.z});
 return s.fraction;
}

// Broad phase uses precisely the same padded, rotated footprint as segmentBox.
// Only nearby candidates create a padded copy, never the entire level.
export function shoulderClearance(start,end,boxes,{padding=.2,margin=.05}={}){
 const x0=Math.min(start.x,end.x),x1=Math.max(start.x,end.x),z0=Math.min(start.z,end.z),z1=Math.max(start.z,end.z);
 let fraction=1;
 for(const b of boxes){
  if(!b||!solidCollider(b)||!Number.isFinite(b.hx+b.hz+b.height))continue;
  const hx=b.hx+padding,hz=b.hz+padding,rot=colliderYaw(b),rx=rot?hx+hz:hx,rz=rot?hx+hz:hz;
  if(b.x+rx<x0||b.x-rx>x1||b.z+rz<z0||b.z-rz>z1)continue;
  const hit=segmentBox(start,end,padding?{...b,hx,hz}:b);
  if(hit!==null){
   // At the edge of a padded box, a ray that leaves actual solid space
   // remains valid, rather than snapping against an invisible margin.
   if(hit===0&&padding&&segmentBox(start,end,b)===null)continue;
   fraction=Math.min(fraction,Math.max(0,hit-margin));
   if(fraction===0)break;
  }
 }
 return fraction;
}
