import {AREAS,areaAt,ROOMS} from './m10-layout.js?v=m10-sols-v1';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
// Cooling and filtration at the actual laboratory and archive levels, not a city noise bed.
export const SOURCES=Object.freeze([
 {id:'security-air',room:'parvis',kind:'vent',x:0,z:-25,y:8.7,r:20,gain:.05},
 {id:'lab-filter-west',room:'laboratoires',kind:'vent',x:-25.5,z:-70,y:14.8,r:19,gain:.078},
 {id:'archives-rack-air',room:'archives',kind:'vent',x:26,z:-72,y:14,r:20,gain:.095},
 {id:'core-cooling',room:'ancrage',kind:'vent',x:0,z:-54,y:15,r:25,gain:.085,off:['confinement']},
 {id:'security-cooling',room:'ancrage',kind:'vent',x:11,z:-46,y:14,r:17,gain:.06,off:['confinement']}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id)||id==='parvis'||id==='ancrage');
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
