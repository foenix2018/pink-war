import {AREAS,areaAt} from './m04-layout.js';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
import {createSurfaceSteps} from './surface-steps.js';
// Sources anchored just outside the original visible equipment (not at the
// centre of their solid collider). Their radios of audibility match the rooms.
// The existing mixer retains its distance, pan, occlusion and two-voice cap.
export const SOURCES=Object.freeze([
 {id:'cour-generator',room:'cour',kind:'generator',x:30,z:-18.5,y:1.3,r:24,gain:.115},
 {id:'cour-pump-skid',room:'cour',kind:'motor',x:16.81,z:48.22,y:1.3,r:12,gain:.087},
 {id:'hangar-vent',room:'hangar',kind:'extractor',x:-66,z:28,y:4.2,r:28,gain:.08,on:['relais-ouest']},
 {id:'server-vent-sud',room:'atelier',kind:'fan',x:54.47,z:15,y:1.9,r:16,gain:.095,on:['relais-est']},
 {id:'server-vent-nord',room:'atelier',kind:'fan',x:54.47,z:43,y:1.9,r:16,gain:.095,on:['relais-est']},
 {id:'east-relay-vent',room:'relais-est',kind:'motor',x:86.3,z:35.21,y:1.35,r:14,gain:.075,on:['relais-est']},
 {id:'north-coolant-main',room:'maintenance',kind:'motor',x:.94,z:-36.06,y:1.35,r:9,gain:.066,off:['stab-1','stab-2','stab-3']},
 {id:'reactor-cooling-west',room:'anneau',kind:'fan',x:-46,z:-76.82,y:1.7,r:22,gain:.085,off:['stab-1','stab-2','stab-3']},
 {id:'reactor-cooling-east',room:'anneau',kind:'fan',x:46,z:-76.82,y:1.7,r:22,gain:.085,off:['stab-1','stab-2','stab-3']}
]);
export const FILES=Object.freeze({
 generator:'./audio/cc0-janus/generator.mp3',
 extractor:'./audio/cc0-janus/extractor.mp3',
 fan:'./audio/cc0-janus/duct-fan.mp3',
 motor:'./audio/cc0-janus/motor-pump.mp3'
});
export const M04_METAL_STEPS=Object.freeze([0,1,2].map(n=>'./audio/cc0-janus/metal-step-'+n+'.wav'));
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,id=>AREAS.find(a=>a.id===id)?.roof);
export const createAcoustics=(ctx,options={})=>createRecordedZoneAudio(ctx,{...options,mix,sourceCount:SOURCES.length,files:FILES});
// This adapter replaces the existing three metal samples for JANUS alone.
// The shared surface bank keeps its original scheduling, enemy blend,
// crouch volumes and global four-voice cap. Missing file uses legacy sample.
export function janusStepFetch(fetchFile){
 return async (url,options)=>{
  const u=new URL(url,import.meta.url),m=u.pathname.match(/\/audio\/footsteps\/metal-([012])\.wav$/);
  if(m){
   try{const r=await fetchFile(new URL(M04_METAL_STEPS[+m[1]],import.meta.url),options);if(r.ok)return r;}catch(e){if(options?.signal?.aborted)throw e;}
  }
  return fetchFile(url,options);
 };
}
export function createM04Footsteps(ctx,{fetchFile=globalThis.fetch}={}){
 return createSurfaceSteps(ctx,{fetchFile:janusStepFetch(fetchFile)});
}
