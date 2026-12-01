import {PROPS,MACHINES,ROOMS,areaAt} from './m17-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const racks=PROPS.filter(p=>p.material==='rack').map(p=>({id:p.id,room:areaAt(p.x,p.z),kind:'vent',x:p.x,z:p.z,y:p.y+Math.min(p.h,2.4),r:19,gain:.047,on:['s4-0']}));
export const SOURCES=Object.freeze([...racks]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id));
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
