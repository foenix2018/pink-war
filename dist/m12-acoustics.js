import {RESONANCE_BAYS} from './m12-resonance-bays.js';
import {areaAt,GENERATORS} from './m12-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 ...GENERATORS.map(([x,z],i)=>({id:'gen-'+['c','b','a'][i],room:'generateurs',kind:'generator',x,z,y:5.1,r:23,gain:.115,on:['gen-'+['c','b','a'][i]]})),
 ...[[-55,45,4],[29,-23,16],[67,-16,12],[94,62,4],[128,59,4]].map(([x,z,y],i)=>({id:'falls-'+i,room:areaAt(x,z),kind:'water',x,z,y:y-.6,r:31,gain:.09})),
 {id:'aid-filter',room:'civils',kind:'vent',x:-87,z:39,y:6,r:16,gain:.055},
 ...RESONANCE_BAYS.map(b=>({id:'resonance-'+b.id,room:'resonance',kind:b.id==='triage'?'vent':'generator',
   x:b.x,z:b.z,y:17.2,r:b.id==='triage'?8:10,gain:b.id==='triage'?.047:.065,
   ...(b.id==='optique'?{on:['noyau']}:{}),
 })),
 {id:'control-air',room:'noyau',kind:'vent',x:-40,z:-36,y:2.4,r:20,gain:.075},
 {id:'relay-air',room:'relais',kind:'vent',x:87,z:-35,y:14,r:22,gain:.08,off:['relais']}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>id==='noyau');
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{generator:'./audio/cc0-machinery/generator.ogg',water:'./audio/cc0-nature/amb_waterfall.ogg',vent:'./audio/cc0-machinery/air-vent.mp3'}});
