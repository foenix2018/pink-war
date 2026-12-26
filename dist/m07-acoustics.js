import {areaAt,INTERACTIONS} from './m07-layout.js?v=m07-seuil-aval';
import {CHAMBER} from './foret.js?v=m07-seuil-aval';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const turbine=INTERACTIONS.find(i=>i.id==='turbine');
export const SOURCES=Object.freeze([{id:'relay-cooling',room:'grotte',kind:'generator',x:turbine.x,z:turbine.z,y:(turbine.y||0)+1.4,r:13,gain:.07,on:['turbine']}]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>id==='grotte');
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{generator:'./assets/m07/hf/turbine-kaplan.mp3'}});
export function acousticFlags(mission){return [...new Set([...(mission?.done||[]),...(mission?.hold?.name==='turbine'?['turbine']:[])])];}
