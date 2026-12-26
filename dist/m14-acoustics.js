import {FLOORS,EQUIPMENT,areaAt} from './m14-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 ...EQUIPMENT.filter(e=>['generator','coolant'].includes(e.material)).map(e=>({id:e.id,room:areaAt(e.x,e.z),kind:e.material==='generator'?'generator':'vent',x:e.x,z:e.z,y:e.y+1.3,r:23,gain:.065})),
 {id:'research-air',room:'lab',kind:'vent',x:-100,z:-61,y:34.5,r:22,gain:.075},
 {id:'archive-air',room:'data',kind:'server',x:-30,z:-61,y:34.5,r:22,gain:.08},
 ...[-42,-30,-18].map((x,i)=>({id:'lock-'+i,room:'locks',kind:'vent',x,z:-125,y:46,r:16,gain:.065,off:['lock-'+['a','b','c'][i]]})),
 {id:'convergence-cooling',room:'pink',kind:'transformer',x:105,z:-134,y:70,r:26,gain:.095,off:['disrupt']},
 {id:'transfer-air',room:'transfer',kind:'vent',x:105,z:25,y:46,r:20,gain:.055}
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>['admin','lab','data','locks','pink','transfer'].includes(id));
export const createAcoustics=ctx=>{
 let photoAudioReady=false;
 const safeMix=(...args)=>{const a=mix(...args);return {...a,sources:a.sources.map(s=>!['server','transformer'].includes(s.kind)?s:
  photoAudioReady?{...s,level:s.level*(s.kind==='transformer'?.484:1.047)}:{...s,kind:'vent'})};};
 const sound=createRecordedZoneAudio(ctx,{mix:safeMix,sourceCount:SOURCES.length,files:{
  generator:'./audio/cc0-machinery/generator.ogg',vent:'./audio/cc0-machinery/air-vent.mp3',
  transformer:'./assets/m08/hf/transformer-thaighaudio.mp3',server:'./assets/m10/hf/server-rack-loop.mp3'
 }});sound.ready.then(()=>{photoAudioReady=sound.stats().files===4;});return sound;
};
