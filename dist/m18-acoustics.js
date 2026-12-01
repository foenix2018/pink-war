import {PROPS,MACHINES,ROOMS,areaAt} from './m18-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const racks=PROPS.filter(p=>p.material==='rack').map(p=>({id:p.id,room:areaAt(p.x,p.z),kind:'vent',x:p.x,z:p.z,y:p.y+Math.min(p.h,2.4),r:19,gain:.047,...(areaAt(p.x,p.z)==='sector-6'?{off:['wave-b']}:{} )}));
export const SOURCES=Object.freeze([...racks,...MACHINES.filter(p=>p.id==='feature').map(p=>({id:'energy-cooling',room:areaAt(p.x,p.z),kind:'vent',x:p.x,z:p.z,y:p.y+2,r:22,gain:.085,off:['wave-b']}))]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id));
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
