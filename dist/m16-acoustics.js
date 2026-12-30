import {EQUIPMENT,areaAt} from './m16-layout.js?v=shared-navigation-v106-asp-v107-ext-v108';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 ...EQUIPMENT.filter(e=>['generator','coolant'].includes(e.material)).map(e=>({id:e.id,room:areaAt(e.x,e.z),kind:e.material==='generator'?'generator':'vent',x:e.x,z:e.z,y:e.y+1.3,r:22,gain:.07})),
 {id:'archive-filtration',room:'archives',kind:'vent',x:-105,z:62,y:15,r:17,gain:.035},
 {id:'medical-filtration',room:'medical',kind:'vent',x:-54,z:60,y:15,r:18,gain:.05},
 {id:'maintenance-extraction',room:'maintenance',kind:'extractor',x:30,z:0,y:14.5,r:21,gain:.065,on:['maintenance']},
 {id:'security-air',room:'security',kind:'vent',x:30,z:-65,y:15,r:18,gain:.05},
 {id:'tunnel-extraction',room:'tunnel',kind:'vent',x:105,z:20,y:14.5,r:23,gain:.05}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>['archives','medical','memory','maintenance','security','tunnel'].includes(id));
export const AUDIO_FILES=Object.freeze({generator:'./audio/cc0-machinery/generator.ogg',vent:'./audio/cc0-machinery/air-vent.mp3',extractor:'./assets/m16/hf/extractor-greatsoundstube.mp3'});
export const createAcoustics=ctx=>{
 let audio;
 const safeMix=(...args)=>{const result=mix(...args);return {...result,sources:result.sources.map(s=>s.kind==='extractor'&&audio?.stats().files!==3?{...s,kind:'vent'}:s)}};
 return audio=createRecordedZoneAudio(ctx,{mix:safeMix,sourceCount:SOURCES.length,files:AUDIO_FILES});
};
