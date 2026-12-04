import {PROPS,ROOMS,areaAt} from './m19-layout.js?v=m19-citadelle-storm';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const stops={'sector-2':'s2-1','sector-3':'s3-1','sector-4':'s4-1','sector-7':'s7-2','sector-6':'s7-2','sector-1':'s7-2'};
export const SOURCES=Object.freeze(PROPS.filter(p=>p.material==='rack'||p.material==='terminal'&&stops[areaAt(p.x,p.z)]).map(p=>{const room=areaAt(p.x,p.z);return {id:p.id,room,kind:'vent',x:p.x,z:p.z,y:p.y+Math.min(p.h,2.4),r:19,gain:p.material==='rack'?.052:.035,off:[stops[room]]};}));
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id));
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
