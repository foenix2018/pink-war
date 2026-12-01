import {ROOMS,roomAt} from './m01-extension-layout.js';
import {smoothLoop} from './nature-audio.js';
export const SOURCES=[{id:'generator-07',kind:'generator',x:-91,z:48,y:1.05,r:27,gain:.13,room:'technique'},...['cta','remise','serveur','galerie'].map(id=>{const r=ROOMS.find(r=>r.id===id);return {id:'vent-'+id,kind:'vent',x:(r.x1+r.x2)/2,z:(r.z1+r.z2)/2,y:r.ceiling-.3,r:18,gain:.064,room:id};})];
export function m01Acoustics(p,yaw=0,powered=false,obstacles=[],trace=null){
 if(!p)return {shelter:0,sources:[]};
 const room=roomAt(p.x,p.z),r=ROOMS.find(r=>r.id===room),ear=(p.elevation||0)+1.55;
 const shelter=r?.ceiling>0?(room==='serre'?.58:.93):0;
 const sources=SOURCES.filter(()=>powered).map(s=>{
 const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room;
 const blocked=!!trace&&obstacles.some(o=>{if(o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.015&&hit<.96;});
 return {...s,level:s.gain*Math.max(0,1-dist/s.r)**1.7*(blocked?.32:different?.56:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)-yaw)*.8)),filter:blocked?850:different?1900:7500};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter,sources};
}
export function createM01Acoustics(ctx,{fetchFile=globalThis.fetch}={}){
 const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const bank=new Map(),voices=new Map();let disposed=false,scan=0;
 const ready=Promise.all(Object.entries({generator:'./audio/cc0-machinery/generator.ogg',vent:'./audio/cc0-machinery/air-vent.mp3'}).map(async([k,file])=>{try{const r=await fetchFile(new URL(file,import.meta.url));if(!r.ok)return;const b=await ctx.decodeAudioData(await r.arrayBuffer());if(!disposed&&(k!=='vent'||b.duration>=9.25))bank.set(k,k==='generator'?smoothLoop(ctx,b,.2):b);}catch{}}));
 function release(v){try{v.src.stop();}catch{}v.src.disconnect();v.g.disconnect();v.f.disconnect();v.pan?.disconnect();}
 function mute(){master.gain.setTargetAtTime(0,ctx.currentTime,.05);scan=0;}
 function update(dt,{active,player,yaw,powered,obstacles,trace}={}){
 if(disposed)return;if(!active||ctx.state!=='running'){mute();return;}master.gain.setTargetAtTime(.72,ctx.currentTime,.15);scan-=Math.max(0,dt||0);if(scan>0)return;scan=.15;
 const list=m01Acoustics(player,yaw,powered,obstacles,trace).sources.filter(s=>bank.has(s.kind)),ids=new Set(list.map(s=>s.id));
 for(const [id,v] of voices)if(!ids.has(id)){release(v);voices.delete(id);}
 for(const s of list){let v=voices.get(s.id);if(!v){const src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();src.buffer=bank.get(s.kind);src.loop=true;if(s.kind==='vent'){src.loopStart=.25;src.loopEnd=9.25;}g.gain.value=0;f.type='lowpass';f.frequency.value=s.filter;src.connect(f);f.connect(g);g.connect(pan||master);pan?.connect(master);src.start(0,s.kind==='vent'?.25:0);v={src,g,f,pan};voices.set(s.id,v);}v.g.gain.setTargetAtTime(s.level,ctx.currentTime,.2);v.f.frequency.setTargetAtTime(s.filter,ctx.currentTime,.2);v.pan?.pan.setTargetAtTime(s.pan,ctx.currentTime,.15);}
 }
 return {ready,update,mute,dispose(){disposed=true;for(const v of voices.values())release(v);voices.clear();bank.clear();master.disconnect();},stats:()=>({files:bank.size,sources:SOURCES.length,voices:voices.size})};
}
