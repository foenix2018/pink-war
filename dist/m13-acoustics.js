import {FLOORS,ROOMS,ANNEXES,baseInside,areaAt,Y} from './m13-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=Object.freeze([
 ...ROOMS.flatMap(r=>[-1,1].map(q=>({id:'vent-'+r.id+'-'+q,room:r.id,kind:'vent',x:r.x+q*r.w*.29,y:Y+r.h+1.83,z:r.z,r:25,gain:.085,...(r.id==='stase'?{off:['stase-power']}:{} )}))),
 {id:'core-cooling',room:'noyau',kind:'transformer',x:86,z:-53,y:10.1,r:24,gain:.09,off:['shutdown']},
 {id:'transfer-filter',room:'research',kind:'vent',x:110,z:37,y:4.7,r:15,gain:.055},
 ...FLOORS.flatMap(f=>[f.x-f.w*.30,f.x+f.w*.30].flatMap((x,i)=>{let z=f.z+f.d/2+.72;if(baseInside(x,z)){z=f.z-f.d/2-.72;if(baseInside(x,z))return [];}return [{id:'water-'+f.id+'-'+i,room:f.id,kind:'water',x,z,y:f.height-.4,r:28,gain:.075}];}))
]);
const locate=(x,z)=>ANNEXES.find(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2)?.id||areaAt(x,z);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,locate,id=>ROOMS.some(r=>r.id===id));
export const createAcoustics=ctx=>{
 let transformerReady=false;
 const safeMix=(...args)=>{const a=mix(...args);return {...a,sources:a.sources.map(s=>s.kind!=='transformer'?s:
  transformerReady?{...s,level:s.level*.484}:{...s,kind:'vent'})};};
 const sound=createRecordedZoneAudio(ctx,{mix:safeMix,sourceCount:SOURCES.length,files:{
  water:'./audio/cc0-nature/amb_waterfall.ogg',vent:'./audio/cc0-machinery/air-vent.mp3',transformer:'./assets/m08/hf/transformer-thaighaudio.mp3'
 }});
 // Match previous acoustic loudness (vent -20.5 dB, transformer -14.2 dB).
 sound.ready.then(()=>{transformerReady=sound.stats().files===3;});return sound;
};
