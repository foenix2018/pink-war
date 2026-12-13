import {attachApertureDaylight} from './aperture-daylight.js';
// Fixed morning sun through two intact west-roof panes of the Grande Serre GLB.
// The floor and the participating volume are projected from the same aperture.
export const M01_MORNING_LIGHT=Object.freeze([-11,25,11]);
const RECEIVER=.054;
const bay=n=>-41.36+n*4.33;
const rib=i=>110.68+17.36*i/14;
const arch=x=>5.39+Math.sqrt(Math.max(0,1-((x-119.2)/9)**2))*4.40;
export function planGreenhouseSun(){
 return [2,3].map(i=>{
  const x=rib(i)+.12,xx=rib(i+1)-.12,z=bay(2)+.18,zz=bay(3)-.18;
  const source=[[x,arch(x)-.038,z],[xx,arch(xx)-.038,z],[xx,arch(xx)-.038,zz],[x,arch(x)-.038,zz]];
  const [sx,sy,sz]=M01_MORNING_LIGHT;
  const footprint=source.map(([px,py,pz])=>{
   const t=(py-RECEIVER)/sy;
   return [px-sx*t,RECEIVER,pz-sz*t];
  });
  return {source,footprint};
 });
}
export function attachGreenhouseSun(T,building,{low=false}={}){
 return attachApertureDaylight(T,building,{low,panes:planGreenhouseSun(),sunDirection:M01_MORNING_LIGHT});
}
