import {m07Fracture} from './m07-aqueduct-fractures.js?v=1';
import {finishM07StoneGeometry} from './m07-aqueduct-finish.js';

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const NORTH_FALL_CORE=Object.freeze([
 [-2,1.5,1.4,-.14,-.27,.1],
 [1.5,-1.2,1.1,.19,.30,-.14],
 [3,2.4,.9,-.08,-.17,.23]
].map(Object.freeze));
const skirts=[
 // Half-buried sections of a keyed arch on wider side of the gap.
 [-3.6,.41,1.45,.34,.70,-.52,0],
 [-4.25,.78,.93,.25,.57,-.72,1],
 [-3.7,2.61,.85,.23,.55,.37,2],
 [.18,-2.02,1.22,.31,.72,.44,1],
 [2.83,-2.30,.72,.25,.44,-.64,0],
 [4.67,2.83,.91,.26,.56,.67,2],
 // Progressively smaller pieces carried away from the heavy fragments.
 [-4.91,.56,.52,.18,.36,1.04,2],[-5.58,1.04,.36,.15,.25,-.63,0],
 [-3.37,3.54,.48,.19,.33,.31,1],[-4.04,3.89,.31,.13,.23,.71,2],
 [.85,-2.9,.53,.17,.33,1.13,0],[1.61,-3.1,.33,.14,.26,-.5,1],
 [4.26,3.59,.48,.15,.31,1.66,1],[5.16,3.63,.37,.11,.25,.46,2],
];
export function northFallPlan(x,z,{heightAt,waterAt,pathAt}){
 return skirts.flatMap(([dx,dz,w,h,d,yaw,profile],i)=>{
  const X=x+dx,Z=z+dz,y=heightAt(X,Z),r=Math.hypot(w,d)*.5;
  if(pathAt(X,Z)<2.6+r||waterAt(X,Z)>y+.06)return [];
  return [{x:X,z:Z,y,w,h,d,yaw,profile:'fall'+profile,i}];
 });
}
export function darkenNorthFallFoot(g,{h,seed}){
 const p=g.attributes.position,c=g.attributes.color;
 for(let j=0;j<p.count;j++){
   const height=clamp(p.getY(j)/h+.5,0,1);
   const soil=(1-height)**2*(.55+.45*Math.sin(p.getX(j)*5+p.getZ(j)*7+seed)**2);
   c.setXYZ(j,c.getX(j)*(1-.29*soil),c.getY(j)*(1-.31*soil),c.getZ(j)*(1-.40*soil));
 }
}
export function addNorthFallSkirt(T,group,material,plan){
 for(const p of plan){
  const g=m07Fracture(T,p.profile,p.w,p.h,p.d);
  finishM07StoneGeometry(T,g,{seed:p.i*1.93+2.35});
  darkenNorthFallFoot(g,{h:p.h,seed:p.i});
  const m=new T.Mesh(g,material);m.position.set(p.x,p.y+p.h*.205,p.z);
  m.rotation.set(.065*Math.sin(p.i*2),p.yaw,.095*Math.cos(p.i*3));
  m.castShadow=m.receiveShadow=true;group.add(m);
 }
 return plan.length;
}
