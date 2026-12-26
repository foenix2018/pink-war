import {FLOORS,areaAt,RELAYS} from './m11-layout.js?v=clearance-1';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 ...[14,46,78].map((x,i)=>({id:'spillway-'+i,room:'barrage',kind:'water',x,z:-37.1,y:15.3,r:39,gain:.115})),
 ...RELAYS.map((x,i)=>({id:'relay-'+i,room:'barrage',kind:'transformer',x,z:-51,y:27,r:18,gain:.075,off:['relais-'+['a','b','c'][i]]})),
 {id:'aid-air',room:'civils',kind:'vent',x:-87,z:12,y:10,r:14,gain:.045}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,()=>false);
export const createAcoustics=ctx=>{
 let transformerReady=false;
 const safeMix=(...args)=>{const a=mix(...args);return {...a,sources:a.sources.map(s=>s.kind!=='transformer'?s:
  transformerReady?{...s,level:s.level*.484}:{...s,kind:'vent'})};};
 const sound=createRecordedZoneAudio(ctx,{mix:safeMix,sourceCount:SOURCES.length,files:{
  water:'./audio/cc0-nature/amb_waterfall.ogg',vent:'./audio/cc0-machinery/air-vent.mp3',
  transformer:'./assets/m08/hf/transformer-thaighaudio.mp3'
 }});
 // Preserve established source levels: recording is 6.3 dB louder than vent.
 sound.ready.then(()=>{transformerReady=sound.stats().files===3;});
 return sound;
};
