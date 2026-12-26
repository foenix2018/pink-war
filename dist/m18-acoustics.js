import {SHAFT,ANCHORS} from './m18bis-layout.js';
import {PROPS,MACHINES,ROOMS,areaAt} from './m18-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
const racks=PROPS.filter(p=>p.material==='rack').map(p=>({id:p.id,room:areaAt(p.x,p.z),kind:'vent',x:p.x,z:p.z,y:p.y+Math.min(p.h,2.4),r:19,gain:.047,...(areaAt(p.x,p.z)==='sector-6'?{off:['wave-b']}:{} )}));
export const SOURCES=Object.freeze([...racks,...MACHINES.filter(p=>p.id==='feature').map(p=>({id:'energy-cooling',room:areaAt(p.x,p.z),kind:'vent',x:p.x,z:p.z,y:p.y+2,r:22,gain:.085,off:['wave-b']}))]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>ROOMS.some(r=>r.id===id));
const VENT='./audio/cc0-machinery/air-vent.mp3';
export const AUDIO_FILES=Object.freeze({vent:VENT,server:'./assets/m10/hf/server-rack-loop.mp3'});
// The current baked 18bis campaign occupies a different coordinate system from the legacy level.
// Use the authored rack footprints, not the old synthetic layout.
export const BIS_SOURCES=Object.freeze([
 ...SHAFT.consoles.map((p,i)=>({id:'m18bis-shaft-rack-'+i,room:'puits',kind:'server',x:p.x,z:p.z,y:Math.min(p.h,2.4),r:19,gain:.047,off:['wave-b']})),
 ...ANCHORS.racks.map((p,i)=>({id:'m18bis-anchor-rack-'+i,room:'ancrages',kind:'server',x:p.x,z:p.z,y:ANCHORS.stage.rise+2.4,r:19,gain:.047})),
 {id:'m18bis-energy-cooling',room:'puits',kind:'vent',x:SHAFT.x,z:SHAFT.z,y:2,r:22,gain:.085,off:['wave-b']}
]);
const current=layout=>layout?.LEVEL_ID==='m18bis-helix';
export function mixForLayout(layout,p,yaw=0,options){
 if(!current(layout))return mix(p,yaw,options);
 return zoneMix(p,yaw,options,BIS_SOURCES,layout.areaAt,id=>['janus','archives','bunker','chercheur','separation','puits','ancrages'].includes(id));
}
export const createAcoustics=(ctx,{layout}={})=>{
 if(!current(layout))return createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{vent:VENT}});
 let audio;
 const safeMix=(...args)=>{const result=mixForLayout(layout,...args);return {...result,sources:result.sources.map(s=>s.kind==='server'?(audio?.stats().files===2?{...s,level:s.level*1.047}:{...s,kind:'vent'}):s)}};
 return audio=createRecordedZoneAudio(ctx,{mix:safeMix,sourceCount:BIS_SOURCES.length,files:AUDIO_FILES});
};
