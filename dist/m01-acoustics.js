import {ROOMS,roomAt} from './m01-extension-layout.js';
import {createRecordedZoneAudio} from './recorded-zone-audio.js';
export const SOURCES=[{id:'generator-07',kind:'generator',x:-91,z:48,y:1.05,r:27,gain:.13,room:'technique'},...['cta','remise','serveur','galerie'].map(id=>{const r=ROOMS.find(r=>r.id===id);return {id:'vent-'+id,kind:'vent',x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2,y:r.ceiling-.3,r:18,gain:.064,room:id};})];
export function m01Acoustics(p,yaw=0,powered=false,obstacles=[],trace=null){
 if(!p)return {shelter:0,sources:[]};
 const room=roomAt(p.x,p.z),r=ROOMS.find(r=>r.id===room),ear=(p.elevation||0)+1.55;
 const shelter=r?.ceiling>0?(room==='serre'?.58:.93):0;
 const sources=SOURCES.filter(()=>powered).map(s=>{
 const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room;
 const blocked=!!trace&&obstacles.some(o=>{if(o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.015&&hit<.96;});
 return {...s,level:s.gain*Math.max(0,1-dist/s.r)**1.7*(blocked?.32:different?.56:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)+yaw)*.8)),filter:blocked?850:different?1900:7500};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter,sources};
}
export function createM01Acoustics(ctx,{fetchFile=globalThis.fetch}={}){
 return createRecordedZoneAudio(ctx,{fetchFile,sourceCount:SOURCES.length,
  mix:(p,yaw,{powered,obstacles,trace})=>m01Acoustics(p,yaw,powered,obstacles,trace)});
}
