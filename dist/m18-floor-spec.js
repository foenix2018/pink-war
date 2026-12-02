import {insideFootprint} from './m17-floor-spec.js';
export {trailSamples} from './m17-floor-spec.js';
export const INSIDE=Object.freeze({
 'sector-1':{mat:'janusFloor',tile:2.55,sound:'concrete'},
 'sector-2':{mat:'archiveFloor',tile:1.55,sound:'concrete'},
 'sector-3':{mat:'bunkerFloor',tile:2.55,sound:'concrete'},
 'sector-4':{mat:'researchFloor',tile:2.55,sound:'concrete'},
 'sector-5':{mat:'labFloor',tile:1.55,sound:'concrete'},
 'sector-6':{mat:'shaftFloor',tile:1.75,sound:'metal'},
 'sector-7':{mat:'controlFloor',tile:1.75,sound:'metal'},
});
export const OUTSIDE=Object.freeze({
 'sector-0':{mat:'apronFloor',tile:2.55,sound:'concrete'},
 'sector-8':{mat:'apronFloor',tile:2.55,sound:'concrete'},
});
export const ROAD_WIDTH=5.2,ROAD_TILE=2.7,SERVICE_WIDTH=3.8,SERVICE_TILE=3.15;
export const roadPoints=f=>f.map(r=>[r.x,r.z,r.height]);
export function groundSound(x,z,rooms,floors,road){
 const r=rooms.find(f=>insideFootprint(x,z,f));
 if(r)return INSIDE[r.id].sound;
 if(floors.some(f=>OUTSIDE[f.id]&&insideFootprint(x,z,f)))return 'concrete';
 for(let i=1;i<road.length;i++){
  const [a,b]=[road[i-1],road[i]],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<ROAD_WIDTH*.5)return 'tarmac';
 }
 return 'gravel';
}
