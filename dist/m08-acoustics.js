import {AREAS,areaAt,CHAMBER} from './m08-layout.js?v=janus-centre-2';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 {id:'workshop-air',room:'ateliers',kind:'vent',x:-60,z:22,y:3.1,r:30,gain:.085},
 {id:'workshop-extract',room:'ateliers',kind:'vent',x:-60,z:58,y:3.1,r:30,gain:.075},
 {id:'interconnect-cooling',room:'centre',kind:'vent',x:20,z:0,y:3.8,r:26,gain:.095},
 {id:'security-console-air',room:'securite',kind:'vent',x:-72,z:-28,y:2.4,r:25,gain:.065,off:['surveillance']},
 {id:'archive-racks',room:'archives',kind:'vent',x:-66,z:-70,y:2.1,r:25,gain:.075},
 {id:'supervision-cooling',room:'supervision',kind:'vent',x:CHAMBER.x,z:CHAMBER.z,y:2.5,r:22,gain:.08},
 {id:'roof-cooling-west',room:'antenne',kind:'vent',x:82,z:-48,y:2,r:22,gain:.075},
 {id:'roof-cooling-east',room:'antenne',kind:'vent',x:94,z:-48,y:2,r:22,gain:.075}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>AREAS.find(a=>a.id===id)?.roof);
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:'./audio/cc0-machinery/air-vent.mp3'}});
