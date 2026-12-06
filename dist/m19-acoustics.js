import {INDUSTRY_AUDIO} from './m19-industry-rebuild.js';
import {PROPS,ROOMS,areaAt} from './m19-layout.js?v=m19-visage-calibre';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const stops={'sector-2':'s2-1','sector-3':'s3-1','sector-4':'s4-1','sector-7':'s7-2','sector-6':'s7-2','sector-1':'s7-2'};
export const SOURCES=Object.freeze([...PROPS.filter(p=>p.material==='rack'||p.material==='terminal'&&stops[areaAt(p.x,p.z)]).map(p=>{const room=areaAt(p.x,p.z);return {id:p.id,room,kind:'vent',x:p.x,z:p.z,y:p.y+Math.min(p.h,2.4),r:19,gain:p.material==='rack'?.052:.035,off:[stops[room]]};}),...INDUSTRY_AUDIO]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>id==='link-4'||ROOMS.some(r=>r.id===id&&r.id!=='sector-1'));
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3',servo:'./audio/cc0-machinery/loop-servo.ogg',generator:'./audio/cc0-machinery/generator.ogg',water:'./audio/cc0-nature/amb_waterfall.ogg'}});
