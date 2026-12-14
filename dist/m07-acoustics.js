import {areaAt,INTERACTIONS} from './m07-layout.js?v=aqueduc-sud-2';
import {CHAMBER} from './foret.js?v=m07-aqueduc-sud-26';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const turbine=INTERACTIONS.find(i=>i.id==='turbine');
export const SOURCES=Object.freeze([{id:'relay-cooling',room:'grotte',kind:'vent',x:CHAMBER.x+2.4,z:CHAMBER.z-1.9,y:(turbine.y||0)+1.4,r:13,gain:.07,on:['turbine']}]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>id==='grotte');
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length});
export function acousticFlags(mission){return [...new Set([...(mission?.done||[]),...(mission?.hold?.name==='turbine'?['turbine']:[])])];}
