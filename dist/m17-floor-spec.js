export {m15TrailSamples as trailSamples} from './m15-floor-spec.js';
export const PROFILE=Object.freeze({
 'sector-0':{material:'barricadeFloor',tile:2.55,sound:'concrete'},
 'sector-1':{material:'roadRibbon',tile:2.7,sound:'tarmac'},
 'sector-2':{material:'pavement',tile:3.40,sound:'concrete'},
 'sector-3':{material:'shelterApron',tile:2.55,sound:'concrete'},
 'sector-4':{material:'relayApron',tile:2.55,sound:'concrete'},
 'sector-5':{material:'freightApron',tile:2.55,sound:'concrete'},
 'sector-6':{material:'barricadeFloor',tile:2.55,sound:'concrete'},
 'sector-7':{material:'pavement',tile:3.40,sound:'concrete'},
 'sector-8':{material:'shelterApron',tile:2.55,sound:'concrete'},
});
export const INTERIOR=Object.freeze({
 'sector-3':{material:'civilTiles',tile:1.55,sound:'concrete'},
 'sector-4':{material:'relayGrating',tile:1.75,sound:'metal'},
 'sector-5':{material:'freightApron',tile:2.55,sound:'concrete'},
});
export const ROAD_WIDTH=7.6, ROAD_TILE=2.7, SERVICE_WIDTH=4.2, SERVICE_TILE=3.15;
export const roadPoints=floors=>floors.map(f=>[f.x,f.z,f.height]);
export const insideFootprint=(x,z,r)=>Math.abs(x-r.x)<=r.w/2&&Math.abs(z-r.z)<=r.d/2;
function nearLine(x,z,points,r){
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  if(Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<=r)return true;
 }
 return false;
}
export function floorSound(x,z,rooms,floors,road){
 const r=rooms.find(s=>insideFootprint(x,z,s));
 if(r)return INTERIOR[r.id].sound;
 const f=floors.find(s=>insideFootprint(x,z,s));
 if(f)return PROFILE[f.id].sound;
 if(nearLine(x,z,road,ROAD_WIDTH/2))return 'tarmac';
 return 'gravel';
}
