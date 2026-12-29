import {PROPS,MACHINES,ROOMS,areaAt} from './m17-layout.js?v=shared-navigation-v76';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const racks=PROPS.filter(p=>p.material==='rack').map(p=>({id:p.id,room:areaAt(p.x,p.z),kind:'server',x:p.x,z:p.z,y:p.y+Math.min(p.h,2.4),r:19,gain:.047,on:['s4-0']}));
export const SOURCES=Object.freeze([...racks]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id));
export const AUDIO_FILES=Object.freeze({vent:'./audio/cc0-machinery/air-vent.mp3',server:'./assets/m10/hf/server-rack-loop.mp3'});
export const createAcoustics=ctx=>{
 let audio;
 const safeMix=(...args)=>{const result=mix(...args);return {...result,sources:result.sources.map(s=>s.kind==='server'?(audio?.stats().files===2?{...s,level:s.level*1.047}:{...s,kind:'vent'}):s)}};
 return audio=createRecordedZoneAudio(ctx,{mix:safeMix,sourceCount:SOURCES.length,files:AUDIO_FILES});
};
