import test from 'node:test';
import assert from 'node:assert/strict';
import {orbitFrame,perspectiveFrame,orthographicFrame} from '../dist/gallery-framing.js';
const box=(a,b)=>({min:{x:a[0],y:a[1],z:a[2]},max:{x:b[0],y:b[1],z:b[2]}});
const bodies=[box([-.35,-1.1725,-.35],[.35,.9425,.35]),box([-1.015,-1.1725,-.42],[1.015,-.4,.42]),box([-1.015,-1.1725,-1.1],[1.015,.4,1.1]),box([-.16,-1.1725,-.16],[.16,-.64,.16]),box([-.4,4,-.3],[.4,6,.3])];
const axes=(b,e)=>[[Math.cos(b),0,-Math.sin(b)],[-Math.sin(b)*Math.sin(e),Math.cos(e),-Math.cos(b)*Math.sin(e)],[Math.sin(b)*Math.cos(e),Math.sin(e),Math.cos(b)*Math.cos(e)]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function projected(b,frame,{aspect=1,fov=42,bearing=0,elevation=0,orthographic=false}={}){
 let max=0;const [right,up,toward]=axes(bearing,elevation),t=Math.tan(fov*Math.PI/360);
 for(const x of [b.min.x,b.max.x])for(const y of [b.min.y,b.max.y])for(const z of [b.min.z,b.max.z]){
  const p=[x-frame.center.x,y-frame.center.y,z-frame.center.z];
  const depth=orthographic?1:frame.distance-dot(p,toward);
  assert.ok(depth>0);
  const height=orthographic?frame.span/2:depth*t;
  max=Math.max(max,Math.abs(dot(p,right))/(height*aspect),Math.abs(dot(p,up))/height);
 }
 return max;
}
test('orbit fits tall, broad, low, tiny and displaced models at all azimuths and mobile/desktop ratios',()=>{
 for(const b of bodies)for(const aspect of [.52,.75,1,1.78,2.4])for(const elevation of [-1.1,-.16,0,.16,.9,1.1]){
  const f=orbitFrame(b,{aspect,elevation,padding:1.13});
  for(let n=0;n<36;n++)assert.ok(projected(b,f,{aspect,elevation,bearing:n*Math.PI/18})<=1/1.13+1e-10);
 }
});
test('still perspective fits projected front, profile and high oblique corners with authentic margin',()=>{
 for(const b of bodies)for(const aspect of [.6,1,2])for(const bearing of [0,.45,Math.PI/2,Math.PI])for(const elevation of [0,.5,-.3]){
  const f=perspectiveFrame(b,{aspect,bearing,elevation,padding:1.12,fov:41});
  const extent=projected(b,f,{aspect,bearing,elevation,fov:41});
  assert.ok(extent<=1/1.12+1e-10);
 }
});
test('full outfit ortho portrait keeps crown, toes and all corners inside square frame',()=>{
 const b=box([-.48,.02,-.29],[.48,2.03,.31]),bearing=Math.atan2(.21,-1),elevation=Math.atan2(.06,Math.hypot(.21,1));
 const fresh=orthographicFrame(b,{bearing,elevation,padding:1.12});
 const old={center:{x:0,y:1.025-.12462,z:.01},span:2.01*.94};
 assert.ok(projected(b,old,{bearing,elevation,orthographic:true})>1);
 assert.ok(projected(b,fresh,{bearing,elevation,orthographic:true})<=1/1.12+1e-10);
});
test('centres side-on and flat sphere instead of looking at fixed zero',()=>{
 const f=orbitFrame(bodies[1]);assert.ok(f.center.y<-.7);
 assert.equal(orbitFrame(bodies[4]).center.y,5);
 assert.throws(()=>orbitFrame(box([1,0,0],[0,1,1])));
});
