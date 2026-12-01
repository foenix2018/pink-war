import {AREAS,areaAt} from './m04-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 {id:'cour-generator',room:'cour',kind:'generator',x:30,z:-20,y:1.3,r:24,gain:.115},
 {id:'hangar-vent',room:'hangar',kind:'vent',x:-66,z:28,y:4.2,r:28,gain:.08,on:['relais-ouest']},
 {id:'server-vent',room:'atelier',kind:'vent',x:64,z:28,y:3.2,r:25,gain:.095,on:['relais-est']},
 {id:'east-relay-vent',room:'relais-est',kind:'vent',x:86,z:28,y:3,r:14,gain:.075,on:['relais-est']},
 {id:'reactor-cooling-west',room:'anneau',kind:'vent',x:-46,z:-80,y:2,r:22,gain:.085,off:['stab-1','stab-2','stab-3']},
 {id:'reactor-cooling-east',room:'anneau',kind:'vent',x:46,z:-80,y:2,r:22,gain:.085,off:['stab-1','stab-2','stab-3']}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>AREAS.find(a=>a.id===id)?.roof);
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length});
