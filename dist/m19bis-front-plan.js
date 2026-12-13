import {frontWreckSeat} from './m19bis-front-wreck-seat.js';
import {shelterFurnitureCollision} from './m19bis-front-shelter-plan.js';
const clamp=n=>Math.min(1,Math.max(0,n));
const smooth=n=>{const t=clamp(n);return t*t*(3-2*t);};
export const FRONT_ENTRY_Z=-96;
export const FRONT_EXIT=Object.freeze({x:1,z:-147,radius:2.6});
export const FRONT_PATH=Object.freeze([[1,-94],[1,-100],[5,-107],[4,-115],[-3,-121],[-4,-128],[1,-136],[1,-147]]);
export const BUNKERS=Object.freeze([
 {id:'bunker-ouest',x:-12.5,z:-108,hw:5.5,hd:4.7,roof:4.2,damaged:-1,opening:3.55},
 {id:'bunker-est',x:15.5,z:-129,hw:6.1,hd:4.3,roof:4.8,damaged:1,opening:3.75}
]);
export const WRECKS=Object.freeze([{x:12,z:-106,yaw:-.51},{x:-12,z:-122,yaw:.77},{x:13,z:-141,yaw:.36}]);
export const BROKEN_COVERS=Object.freeze([
 [-5.7,-104,3.8,1.22], [8.4,-116,3.4,1.07], [-10,-115,2.1,1.22],
 [6.8,-131,3.6,.94],[-6,-137,3.4,1.01],[8.8,-144,2.9,1.02],
 [-22,-107,4.7,1.55],[22.8,-134,4.4,1.52]
]);
export function segmentDistance(x,z,points){
 let r=Infinity;
 for(let i=1;i<points.length;i++){
  const [a,b]=points[i-1],[c,d]=points[i],dx=c-a,dz=d-b,t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz));
  r=Math.min(r,Math.hypot(x-a-dx*t,z-b-dz*t));
 }
 return r;
}
export function frontTrench(x,z){
 const d=segmentDistance(x,z,FRONT_PATH);
 return z<-95&&z>-145&&d<3.1;
}
export function frontGrade(x,z,base){
 const w=smooth((-z-94)/7)*(1-smooth((-z-149)/8));
 if(w===0)return base;
 const d=segmentDistance(x,z,FRONT_PATH);
 let y=base*(1-w)+(-2.70+Math.sin(z*.19)*.36+(3.7+Math.sin(z*.29+x*.16)*.64)*smooth((d-3.30)/5.4))*w;
 const bend=Math.hypot((x-20)*.87,z+117);
 y-=1.7*(1-smooth(bend/9))*w;
 for(const b of BUNKERS){
  const inset=Math.max((Math.abs(x-b.x)-b.hw-1)/5.8,(Math.abs(z-b.z)-b.hd-2)/6.7);
  const a=1-smooth(inset);
  const door=smooth((z-(b.z+b.hd+1))/5)*smooth((9-Math.abs(x-b.x))/4);
  const floor=-.7;
  y+=(floor-y)*Math.max(a,door*(1-smooth((z-b.z-b.hd-4)/4)));
 }
 return y;
}
export function bunkerWalls(b,y){
 const wall=(x,z,hx,hz)=>({x,z,y:y-.20,hx,hz,height:b.roof+.16,kind:'concrete',surface:'concrete'});
 const {x,z,hw,hd,opening,damaged}=b;
 const gap=opening/2,sideW=(hw-gap)/2;
 return [
  wall(x,z-hd,hw,.48),
  wall(x+hw,z,.51,hd),wall(x-hw,z,.51,hd),
  wall(x-gap-sideW,z+hd,sideW,.51),wall(x+gap+sideW,z+hd,sideW,.51),
  {x:x-damaged*.6,z,y:y+b.roof-.28,hx:hw-.19,hz:hd-.2,height:.61,kind:'concrete',surface:'concrete'}
 ];
}
export function frontCollisions(height){
 return [
  ...BUNKERS.flatMap(b=>[...bunkerWalls(b,height(b.x,b.z)),...shelterFurnitureCollision(b,height(b.x,b.z))]),
  ...WRECKS.map(w=>{
  const {x,z}=w,{baseline}=frontWreckSeat(w,height);
  const y=Math.min(height(x,z)-.19,baseline-.12);
  return {x,z,y,hx:1.04,hz:1.76,height:baseline+1.36-y,kind:'épave',surface:'metal'};
 }),
  ...BROKEN_COVERS.map(([x,z,w,h])=>({x,z,y:height(x,z)-.25,hx:w*.43,hz:.43,height:h+.17,kind:'concrete',surface:'concrete'})),
  {x:FRONT_EXIT.x+2.35,z:FRONT_EXIT.z+.15,y:height(FRONT_EXIT.x+2.35,FRONT_EXIT.z+.15)-.1,hx:.50,hz:.44,height:1.48,kind:'console',surface:'metal'}
 ];
}
export function isNearFrontExit(p){return Math.hypot(p.x-FRONT_EXIT.x,p.z-FRONT_EXIT.z)<FRONT_EXIT.radius;}
