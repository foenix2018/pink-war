import {makeShotBeam,railCollision} from './world-collision.js';

export function m12RailParts(a,b,{road=false}={}){
 const parts=[],beam=(a,b,w,material='steel')=>parts.push({a,b,w,material});
 const block=(p,h,w,d,material='steel')=>parts.push({p,h,w,d,material});
 const lift=([x,y,z],h)=>[x,y+h,z];
 if(road)beam(a,b,.27);
 const n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[2]-a[2])/2.6));
 for(let i=0;i<=n;i++){
  const p=a.map((v,j)=>v+(b[j]-v)*i/n);
  block(lift(p,.035),.07,.23,.23);
  beam(p,lift(p,1.13),.095);
  block(lift(p,1.15),.07,.13,.13,'gold');
 }
 for(const h of [.14,.58,1.11])beam(lift(a,h),lift(b,h),h===.14?.10:.075,h===1.11?'gold':'steel');
 return parts;
}
export function drawM12OpenRail({box,beam},a,b,options){
 for(const p of m12RailParts(a,b,options)){
  if(p.a)beam(p.a,p.b,p.w,p.material);
  else box(...p.p,p.w,p.h,p.d,p.material);
 }
}
export function m12OpenRailCollision(a,b,options){
 const movement=railCollision(a,b,1.19);
 const shotParts=m12RailParts(a,b,options).map(p=>p.a?makeShotBeam(p.a,p.b,p.w):{
  x:p.p[0],y:p.p[1]-p.h/2,z:p.p[2],hx:p.w/2,hz:p.d/2,height:p.h,surface:'metal'
 });
 // All components fit this conservative rotated envelope. This is only
 // a broad phase for shots; the movement collider above is unchanged.
 const shotBounds={...movement,hx:.21,hz:movement.hz+.20,y:movement.y-.32,height:movement.height+.60};
 return {...movement,shotBounds,shotParts};
}
