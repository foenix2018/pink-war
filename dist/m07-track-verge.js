// Low deposits along the paths of the Sources, distinct from the larger woodland hills.
// [centre X, centre Z, length radius, width radius, heading, height in metres].
export const M07_TRACK_FORMS=Object.freeze([
 [-90.8,66.8,7.8,3.8,1.14,.36],[-75.7,59,9.3,4.0,1.27,.46],
 [-85.7,47.0,9.2,3.8,1.17,.40],[-71.6,47.0,7.9,3.5,1.20,.31],
 [-77.1,34,8.0,3.9,1.02,.58],[-65.3,32.4,8.3,3.2,1.18,.39],
 [-72,23.1,8.0,3.4,.91,.33],[-61.8,24.0,8.7,4.3,.99,.47],
 [-55.2,10.8,7.6,3.5,.51,.42],[-48.2,3.0,8.2,3.6,.24,.39],
 [-41.0,11.3,7.8,4.3,.15,.46],[-35.9,-.9,8.2,3.7,-.14,.34],
 [-29.2,13.7,7.2,3.4,-.17,.29],[-69.7,46.6,8.4,3.5,1.3,-.17],
 [-57.4,23.7,6.6,3.2,.9,-.16],[-41.7,-.8,7.4,3.9,.15,-.13],
 [32.5,-58.1,7.3,3.5,.75,.30],[38.8,-53.8,8.2,3.6,.55,.37],
 [42.9,-51.8,7.4,3.8,.82,.39],
 [75.4,33.2,6.2,3.1,.71,.24],[78.9,33.9,8.5,3.6,.68,.45],
 [84.3,37.1,8.7,3.5,.57,.45],[89.0,39.6,7.8,3.3,.54,.48],
 [92.8,42.4,7.1,3.5,.91,.37],[91.0,38.0,6.9,3.2,.42,-.19]
].map(a=>Object.freeze(a)));
const step=9,key=(x,z)=>x+','+z,index=new Map();
for(const [x,z,r,w,yaw,h] of M07_TRACK_FORMS){
 const c=Math.cos(yaw),s=Math.sin(yaw),pad=Math.hypot(r,w)+.55;
 const feature={x,z,r,w,c,s,h};
 for(let a=Math.floor((x-pad)/step);a<=Math.floor((x+pad)/step);a++)
  for(let b=Math.floor((z-pad)/step);b<=Math.floor((z+pad)/step);b++){
   const k=key(a,b);if(!index.has(k))index.set(k,[]);index.get(k).push(feature);
  }
}
function eased(a,b,u){const t=Math.max(0,Math.min(1,(u-a)/(b-a)));return t*t*(3-2*t);}
export function trackBankShape(x,z){
 const list=index.get(key(Math.floor(x/step),Math.floor(z/step)));if(!list)return 0;
 let rise=0;
 for(const f of list){
  const u=x-f.x,v=z-f.z,a=(u*f.c+v*f.s)/f.r;
  const b=(v*f.c-u*f.s)/f.w+.21*a*a+.11*a;
  const d=a*a+b*b;
  if(d<1)rise+=(1-d)**2.1*f.h*(1+.19*a-.11*b);
 }
 return Math.max(-.24,Math.min(.46,rise));
}
export function protectTrackBank(x,z,shape,{path,river,exit,road,bridge,landmark,platform}){
 if(shape===0)return 0;
 const adjusted=shape*(1-.23*eased(59,73,x))
   *eased(2.7,5.1,path)                 // flat playable footpath shoulders
   *eased(10.5,15,river)                // water depth, reeds and banks stay the same
   *eased(.45,2.1,exit)                 // full paved width, not just its centre
   *eased(5.5,10,road)
   *eased(2.4,5.6,bridge)               // historical pier footings and bearings
   *eased(2.3,5.0,landmark)
   *eased(1.0,4.2,platform)
   *eased(98.8,94.9,Math.max(Math.abs(x),Math.abs(z)));
 return adjusted||0;
}
