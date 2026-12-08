import {AREAS,areaAt} from './m03-layout.js';
import {WORKSHOP_EQUIPMENT} from './m03-coherence.js';
import {smoothLoop} from './nature-audio.js';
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
 return {...s,level:s.gain*Math.max(0,1-dist/s.r)**1.65*(blocked?.25:different?.48:1),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)-yaw)*.8)),filter:blocked?850:different?1900:7500};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,2);
 return {shelter,sources};
}
export function createM03RecordedAudio(ctx,{fetchFile=globalThis.fetch}={}){
 const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const bank=new Map(),voices=new Map();let disposed=false,scan=0;
 const ready=Promise.all(Object.entries({generator:'./audio/cc0-machinery/generator.ogg',vent:'./audio/cc0-machinery/air-vent.mp3'}).map(async([k,file])=>{try{const r=await fetchFile(new URL(file,import.meta.url));if(!r.ok)return;const b=await ctx.decodeAudioData(await r.arrayBuffer());if(!disposed&&(k!=='vent'||b.duration>=9.25))bank.set(k,k==='generator'?smoothLoop(ctx,b,.2):b);}catch{}}));
 function release(v){try{v.src.stop();}catch{}v.src.disconnect();v.g.disconnect();v.f.disconnect();v.pan?.disconnect();}
 function mute(){master.gain.setTargetAtTime(0,ctx.currentTime,.05);scan=0;}
 function update(dt,{active,player,yaw,done,obstacles,trace,reconstruction}={}){
 if(disposed)return;if(!active||ctx.state!=='running'){mute();return;}master.gain.setTargetAtTime(.72,ctx.currentTime,.15);scan-=Math.max(0,dt||0);if(scan>0)return;scan=.15;
 const list=m03RecordedMix(player,yaw,{done,obstacles,trace,reconstruction}).sources.filter(s=>bank.has(s.kind)),ids=new Set(list.map(s=>s.id));
 for(const [id,v] of voices)if(!ids.has(id)){release(v);voices.delete(id);}
 for(const s of list){let v=voices.get(s.id);if(!v){const src=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();src.buffer=bank.get(s.kind);src.loop=true;if(s.kind==='vent'){src.loopStart=.25;src.loopEnd=9.25;}g.gain.value=0;f.type='lowpass';f.frequency.value=s.filter;src.connect(f);f.connect(g);g.connect(pan||master);pan?.connect(master);src.start(0,s.kind==='vent'?.25:0);v={src,g,f,pan};voices.set(s.id,v);}v.g.gain.setTargetAtTime(s.level,ctx.currentTime,.2);v.f.frequency.setTargetAtTime(s.filter,ctx.currentTime,.2);v.pan?.pan.setTargetAtTime(s.pan,ctx.currentTime,.15);}
 }
 return {ready,update,mute,dispose(){disposed=true;for(const v of voices.values())release(v);voices.clear();bank.clear();master.disconnect();},stats:()=>({files:bank.size,sources:M03_AUDIO_SOURCES.length,voices:voices.size})};
}
