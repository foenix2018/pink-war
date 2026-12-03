import {insideFootprint} from './m17-floor-spec.js';
export {trailSamples} from './m17-floor-spec.js';
export const INSIDE=Object.freeze({
 'sector-1':{mat:'galleryFloor',tile:1.75,sound:'metal'},
 'sector-2':{mat:'relayFloor',tile:2.55,sound:'concrete'},
 'sector-3':{mat:'pinkFloor',tile:1.55,sound:'concrete'},
 'sector-4':{mat:'memoryFloor',tile:1.55,sound:'concrete'},
 'sector-5':{mat:'veilleFloor',tile:2.55,sound:'concrete'},
 'sector-7':{mat:'channelFloor',tile:1.75,sound:'metal'},
});
export const OUTSIDE=Object.freeze({
 'sector-0':{mat:'refugeFloor',tile:2.55,sound:'concrete'},
 'sector-6':{mat:'lineFloor',tile:2.55,sound:'concrete'},
 'sector-8':{mat:'dawnFloor',tile:2.55,sound:'concrete'},
});
export const ROAD_WIDTH=5.2,ROAD_TILE=2.7,SERVICE_WIDTH=3.8,SERVICE_TILE=3.15;
export const roadPoints=f=>f.map(r=>[r.x,r.z,r.height]);
export function groundSound(x,z,rooms,floors,road){
 const room=rooms.find(f=>insideFootprint(x,z,f));
 if(room)return INSIDE[room.id].sound;
 if(floors.some(f=>OUTSIDE[f.id]&&insideFootprint(x,z,f)))return 'concrete';
 for(let i=1;i<road.length;i++){
  const [a,b]=[road[i-1],road[i]],dx=b[0]-a[0],dz=b[1]-a[1];
  const t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));
  if(Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<ROAD_WIDTH*.5)return 'tarmac';
 }
 return 'gravel';
}
