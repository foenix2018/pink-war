import {PROPS,STORY_PROPS,ROOMS,areaAt} from './m20-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 ...PROPS.filter(p=>p.material==='rack'&&areaAt(p.x,p.z)==='sector-1').map(p=>({id:p.id,room:'sector-1',kind:'vent',x:p.x,z:p.z,y:p.y+2,r:17,gain:.047,on:['s1-1'],off:['s7-2']})),
 ...STORY_PROPS.filter(p=>p.kind==='pump'||p.kind==='turbine'||p.kind==='separator').map(p=>({id:p.id,room:'sector-'+p.sector,kind:'vent',x:p.x,z:p.z,y:p.y+Math.min(p.h,2.4),r:19,gain:p.kind==='separator'?.05:.07,on:[p.kind==='pump'?'s1-1':p.kind==='turbine'?'s2-0':'s7-0'],off:['s7-2']}))
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id));
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
