import {ROOMS,roomAt} from './ligne9-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 {id:'hall-vent',room:'hall',kind:'vent',x:0,z:-60,y:4.5,r:22,gain:.055,on:['tableau']},
 {id:'market-vent',room:'halles',kind:'vent',x:66,z:-22,y:5.5,r:27,gain:.07,on:['tableau']},
 {id:'platform-vent',room:'quai',kind:'vent',x:62,z:36,y:4.8,r:24,gain:.075,on:['tableau']},
 {id:'fan-west',room:'ventilation',kind:'vent',x:-20,z:43,y:1.9,r:16,gain:.10,on:['tableau'],off:['delestage']},
 {id:'fan-east',room:'ventilation',kind:'vent',x:-15,z:43,y:1.8,r:16,gain:.085,on:['tableau'],off:['delestage']},
 ...[26,36,46].map(z=>({id:'p9-'+z,room:'pompes',kind:'generator',x:-86,z,y:1.5,r:20,gain:.075,on:['pompes']}))
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,roomAt,id=>ROOMS.find(a=>a.id===id)?.ceiling);
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length});

// A restored checkpoint retains completed pumps; a live hold represents the running startup phase.
export function acousticFlags(mission){return [...new Set([...(mission?.done||[]),...(mission?.hold?.name==='pompes'?['pompes']:[])])];}
