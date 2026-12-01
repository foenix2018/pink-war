import {FLOORS,EQUIPMENT,areaAt} from './m14-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 ...EQUIPMENT.filter(e=>['generator','coolant'].includes(e.material)).map(e=>({id:e.id,room:areaAt(e.x,e.z),kind:e.material==='generator'?'generator':'vent',x:e.x,z:e.z,y:e.y+1.3,r:23,gain:.065})),
 {id:'research-air',room:'lab',kind:'vent',x:-100,z:-61,y:34.5,r:22,gain:.075},
 {id:'archive-air',room:'data',kind:'vent',x:-30,z:-61,y:34.5,r:22,gain:.08},
 ...[-42,-30,-18].map((x,i)=>({id:'lock-'+i,room:'locks',kind:'vent',x,z:-125,y:46,r:16,gain:.065,off:['lock-'+['a','b','c'][i]]})),
 {id:'convergence-cooling',room:'pink',kind:'vent',x:105,z:-134,y:70,r:26,gain:.095,off:['disrupt']},
 {id:'transfer-air',room:'transfer',kind:'vent',x:105,z:25,y:46,r:20,gain:.055}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>['admin','lab','data','locks','pink','transfer'].includes(id));
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length});
