import {enemyListener} from './enemy-audio-profiles.js';
import {smoothLoop,sonPartage} from './nature-audio.js';
export function zoneMix(p,yaw=0,{done=[],obstacles=[],trace=null}={},sources,locate,roof){
 if(!p)return {shelter:0,sources:[]};
 const room=locate(p.x,p.z),ear=enemyListener(p).y,flags=new Set(done),shelter=roof(room)?.91:0;
 const ranked=sources.filter(s=>(!s.on||s.on.every(k=>flags.has(k)))&&(!s.off||!s.off.every(k=>flags.has(k)))).map(s=>{
 const dx=s.x-p.x,dz=s.z-p.z,dist=Math.hypot(dx,dz,s.y-ear),different=room!==s.room;if(dist>=s.r)return {...s,level:0};
 const blocked=!!trace&&obstacles.some(o=>{if(o.walkableSurface||o.height<.3)return false;const hit=trace({x:p.x,y:ear,z:p.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.015&&hit<.96;});
 return {...s,level:s.gain*Math.max(0,1-dist/s.r)**1.65*(blocked?.25:different?.48:1),pan:Math.max(-.8,Math.min(.8,(dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1.4,dist)*.8)),filter:blocked?850:different?1900:7500};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter,sources:ranked};
}
export function createRecordedZoneAudio(ctx,{mix,sourceCount,files={generator:'./audio/cc0-machinery/generator.ogg',vent:'./audio/cc0-machinery/air-vent.mp3'},fetchFile=globalThis.fetch,destination=ctx.destination}={}){
 const master=ctx.createGain();master.gain.value=0;master.connect(destination);
 const bank=new Map(),voices=new Map(),retiring=new Set();let disposed=false,scan=0,masterTarget=0;
 const ready=Promise.all(Object.entries(files).map(async([k,file])=>{try{const commun=sonPartage(ctx,file,fetchFile);if(commun){const b=await commun;if(b&&!disposed)bank.set(k,b);return;}const r=await fetchFile(new URL(file,import.meta.url));if(!r.ok)return;const b=await ctx.decodeAudioData(await r.arrayBuffer());if(!disposed&&(k!=='vent'||b.duration>=9.25))bank.set(k,k==='vent'?b:smoothLoop(ctx,b,k==='water'?.65:.2));}catch{}}));
 function release(v){if(v.released)return;v.released=true;retiring.delete(v);v.src.onended=null;try{v.src.stop();}catch{}v.src.disconnect();v.g.disconnect();v.f.disconnect();v.pan?.disconnect();}
 function fade(v){if(retiring.size>=2)release(retiring.values().next().value);retiring.add(v);const t=ctx.currentTime;v.g.gain.setTargetAtTime(0,t,.045);v.src.onended=()=>release(v);try{v.src.stop(t+.18);}catch{release(v);}}
 function targetMaster(value,tau){
  if(masterTarget===value)return;masterTarget=value;
  master.gain.setTargetAtTime(value,ctx.currentTime,tau);
 }
 function mute(){targetMaster(0,.05);scan=0;}
 function update(dt,{active,player,yaw,...options}={}){
 if(disposed)return;if(!active||ctx.state!=='running'){mute();return;}targetMaster(.72,.15);scan-=Math.max(0,dt||0);if(scan>0)return;scan=.15;
 const list=mix(player,yaw,options).sources.filter(s=>bank.has(s.kind)),ids=new Set(list.map(s=>s.id));
 for(const [id,v] of voices)if(!ids.has(id)){fade(v);voices.delete(id);}
 for(const s of list){let v=voices.get(s.id);if(!v){const src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();src.buffer=bank.get(s.kind);src.loop=true;if(s.kind==='vent'){src.loopStart=.25;src.loopEnd=9.25;}g.gain.value=0;f.type='lowpass';f.frequency.value=s.filter;src.connect(f);f.connect(g);g.connect(pan||master);pan?.connect(master);src.start(0,s.kind==='vent'?.25:0);v={src,g,f,pan};voices.set(s.id,v);}v.g.gain.setTargetAtTime(s.level,ctx.currentTime,.2);v.f.frequency.setTargetAtTime(s.filter,ctx.currentTime,.2);v.pan?.pan.setTargetAtTime(s.pan,ctx.currentTime,.15);}
 }
 return {ready,update,mute,dispose(){if(disposed)return;disposed=true;for(const v of [...voices.values(),...retiring])release(v);voices.clear();bank.clear();master.disconnect();},stats:()=>({files:bank.size,sources:sourceCount,voices:voices.size})};
}
