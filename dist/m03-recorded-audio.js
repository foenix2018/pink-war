import {AREAS,areaAt} from './m03-layout.js';
import {WORKSHOP_EQUIPMENT} from './m03-coherence.js';
import {createRecordedZoneAudio} from './recorded-zone-audio.js';
// Recorded CC0 sources only; no synthesized replacement for unavailable assets.
const vent=(id,room,x,z,y,r,gain,power)=>({id,room,x,z,y,r,gain,power,kind:'vent'});
const gen=WORKSHOP_EQUIPMENT.find(p=>p.prop==='generator');
export const M03_AUDIO_SOURCES=Object.freeze([
 vent('medical-air','annexe',-29,32,3.2,24,.08,'medical'),
 vent('workshop-air','atelier',30,29,4.2,22,.065,'always'),
 vent('warehouse-air','depot',38,-15,6.2,25,.07,'always'),
 vent('factory-line-air','usine',-40,-76,3.0,28,.095,'factory'),
 {id:'workshop-generator',room:'atelier',x:gen.x,z:gen.z,y:gen.height*.6,r:22,gain:.115,power:'always',kind:'generator'}
]);
const REBUILT_FACTORY=[
 vent('factory-line-air','usine',-38,-90,3.0,22,.067,'factory'),
 {id:'factory-drive',room:'usine',x:-28.1,z:-88.91,y:.62,r:21,gain:.115,power:'factory',kind:'generator'}
];
export function m03RecordedMix(p,yaw=0,{done=[],obstacles=[],trace=null,reconstruction=false}={}){
 if(!p)return {shelter:0,sources:[]};
 const inFactory=reconstruction&&p.x<-11&&p.x>-47.3&&p.z<-81&&p.z>-93.2;
 const room=inFactory?'usine':areaAt(p.x,p.z),ear=(p.elevation||0)+1.55,flags=new Set(done);
 const shelter=inFactory ? .91 : AREAS.find(a=>a.id===room)?.roof?.valueOf()? .91:0;
 const sources=(reconstruction?[...M03_AUDIO_SOURCES.filter(s=>s.power!=='factory'),...REBUILT_FACTORY]:M03_AUDIO_SOURCES).filter(s=>s.power==='always'||s.power==='medical'&&flags.has('alimentation')||s.power==='factory'&&(reconstruction||flags.has('transfo'))&&!flags.has('chaine')).map(s=>{
 const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room;
 if(dist>=s.r)return {...s,level:0};
 const blocked=!!trace&&obstacles.some(o=>{if(o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.015&&hit<.96;});
 return {...s,level:s.gain*Math.max(0,1-dist/s.r)**1.65*(blocked?.25:different?.48:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)+yaw)*.8)),filter:blocked?850:different?1900:7500};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter,sources};
}
export function createM03RecordedAudio(ctx,{fetchFile=globalThis.fetch}={}){
 return createRecordedZoneAudio(ctx,{fetchFile,sourceCount:M03_AUDIO_SOURCES.length,mix:m03RecordedMix});
}
