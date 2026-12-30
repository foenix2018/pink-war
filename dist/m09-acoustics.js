import {CULTURE_FALL} from './m09-bassins-plan.js?v=bassins1';
import {DATA} from './m09-data.js';
import {areaAt} from './m09-layout.js?v=m09-botanique-v1-pweis1-n9verrieres1-bassins1';
import {zoneMix,createRecordedZoneAudio} from './recorded-zone-audio.js';
// Source locations derived from actual cascade geometry. The nearest two audible emitters are mixed.
export const SOURCES=Object.freeze([
 ...DATA.plan.waterfalls.map((f,i)=>i===3?CULTURE_FALL:f).flatMap((f,i)=>[{id:'cascade-'+i+'-crest',kind:'water',room:areaAt(f.x,f.z),x:f.x,z:f.z,y:f.y-1,r:47,gain:.115},{id:'cascade-'+i+'-base',kind:'water',room:areaAt(f.x,f.z),x:f.x+Math.sin(f.yaw||0)*2.7,z:f.z+Math.cos(f.yaw||0)*2.7,y:f.bottom+1,r:33,gain:.10}]),
 ...DATA.platforms.filter(p=>['research','control','core'].includes(p.id)).map(p=>({id:'vent-'+p.id,room:p.id,kind:'vent',x:p.x,z:p.z,y:p.y+2,r:20,gain:.055,...(p.id==='core'?{off:['core']}:{} )}))
]);
export const mix=(p,yaw,options)=>zoneMix(p,yaw,options,SOURCES,areaAt,()=>false);
export const createAcoustics=ctx=>createRecordedZoneAudio(ctx,{mix,sourceCount:SOURCES.length,files:{water:'./audio/cc0-nature/amb_waterfall.ogg',vent:'./audio/cc0-machinery/air-vent.mp3'}});
