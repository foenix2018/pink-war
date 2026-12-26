import {AREAS,areaAt} from './m06-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
// Extraction and cooling retain recorded vent; the assembly line uses a CC0 machine-cycle recording.
export const SOURCES=Object.freeze([
 {id:'furnace-extraction',room:'coulee',kind:'vent',x:-12,z:4,y:7,r:31,gain:.115},
 {id:'casting-cooling',room:'coulee',kind:'vent',x:-24,z:6,y:1.9,r:19,gain:.075},
 {id:'assembly-north',room:'chaine',kind:'generator',x:68,z:48,y:3.2,r:22,gain:.085,off:['disj-1']},
 {id:'assembly-east',room:'chaine',kind:'generator',x:68,z:22,y:3.2,r:22,gain:.085,off:['disj-2']},
 {id:'assembly-south',room:'chaine',kind:'generator',x:68,z:0,y:3.2,r:22,gain:.085,off:['disj-3']},
 {id:'core-cooling',room:'coeur',kind:'vent',x:0,z:-70,y:4.8,r:27,gain:.065}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>AREAS.find(a=>a.id===id)?.roof);
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3',generator:'./assets/m06/hf/machine-iccleste.mp3'}});
