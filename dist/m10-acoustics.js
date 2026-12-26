import {AREAS,areaAt,ROOMS} from './m10-layout.js?v=m10-sols-v1';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
// Cooling and filtration at the actual laboratory and archive levels, not a city noise bed.
export const SOURCES=Object.freeze([
 {id:'security-air',room:'parvis',kind:'vent',x:0,z:-25,y:8.7,r:20,gain:.05},
 {id:'lab-filter-west',room:'laboratoires',kind:'vent',x:-25.5,z:-70,y:14.8,r:19,gain:.078},
 {id:'archives-rack-air',room:'archives',kind:'server',x:26,z:-72,y:14,r:20,gain:.095},
 {id:'core-cooling',room:'ancrage',kind:'vent',x:0,z:-54,y:15,r:25,gain:.085,off:['confinement']},
 {id:'security-cooling',room:'ancrage',kind:'vent',x:11,z:-46,y:14,r:17,gain:.06,off:['confinement']}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id)||id==='parvis'||id==='ancrage');
export const createAcoustics=ctx=>{
 let rackReady=false;
 const safeMix=(...args)=>{const a=mix(...args);return {...a,sources:a.sources.map(s=>s.kind==='server'&&!rackReady?{...s,kind:'vent'}:s)};};
 const sound=createRecordedZoneAudio(ctx,{mix:safeMix,sourceCount:SOURCES.length,files:{
  vent:'./audio/cc0-machinery/air-vent.mp3',server:'./assets/m10/hf/server-rack-loop.mp3'
 }});
 // Preserve the original real vent if the optional archive recording fails.
 sound.ready.then(()=>{rackReady=sound.stats().files===2;});
 return sound;
};
