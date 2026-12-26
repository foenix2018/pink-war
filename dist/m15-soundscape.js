import {galleryPlan} from './m15-gallery.js';
import {M15_WATER} from './m15-cascade.js';
import * as L from './m15-layout.js';
import {smoothLoop} from './nature-audio.js';
import {m15Shelter} from './m15-environment.js?v=cretes-1';
// Local, documented CC0 recordings and sci-fi samples. No oscillator fallback.
export const M15_AUDIO_FILES=Object.freeze({
 generator:'./audio/cc0-machinery/generator.ogg',vent:'./audio/cc0-machinery/air-vent.mp3',
 transformer:'./assets/m08/hf/transformer-thaighaudio.mp3',server:'./assets/m10/hf/server-rack-loop.mp3',
 falls:'./audio/cc0-nature/amb_waterfall.ogg',vtol:'./audio/cc0-machinery/loop-rotor.ogg',
 field:'./audio/cc0-m15/resonance.ogg',electronic:'./audio/cc0-m15/console.ogg',door:'./audio/cc0-m15/door-latch.ogg',
 metal:'./audio/combat/metal-medium.wav'
});
const base=(p,kind,r,gain,y=p.y)=>({id:p.id,kind,x:p.x,z:p.z,y,r,gain});
export const M15_SOUND_SOURCES=Object.freeze([
 ...L.EQUIPMENT.filter(p=>p.material==='generator').map(p=>base(p,'generator',26,.095,p.y+1.1)),
 ...L.EQUIPMENT.filter(p=>p.material==='coolant').map(p=>base(p,'vent',22,.07,p.y+1.2)),
 ...L.ROOMS.filter(r=>['lab','archives','data'].includes(r.id)).map(r=>base({...r,id:'vent-'+r.id},r.id==='lab'?'vent':'server',27,.095,r.height+2.7)),
 ...L.PODS.map(p=>base(p,'vent',12,.045,p.y+2.4)),
 ...galleryPlan().map(p=>base({id:'vent-'+p.id,x:(p.a+p.c)/2,z:p.z,y:p.y+4.9},'vent',15,.048)),
 base(L.MACHINES.find(p=>p.id==='reactor'),'transformer',30,.115,31),
 base(L.MACHINES.find(p=>p.id==='aircraft'),'vtol',32,.08,9.7),
 {id:'ravine-falls',kind:'falls',...M15_WATER.source,r:65,gain:.21}
]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function m15Mix(player,yaw=0,done=[],stage='',resonance=false,{obstacles=[],trace=null}={}){
 if(!player)return [];
 const completed=new Set(done),shelter=m15Shelter(player.x,player.z),ear=(player.elevation||0)+1.55;
 return M15_SOUND_SOURCES.map(s=>{
  const dx=s.x-player.x,dz=s.z-player.z,dist=Math.hypot(dx,dz,s.y-ear);
  let state=1;if(s.id.startsWith('child-')&&completed.has('pod-'+'abcd'[Number(s.id.slice(-1))]))state=.12;
  if(s.id==='reactor'&&completed.has('purge'))state=.06;
  if(s.id==='aircraft'&&!['evac','extract','fin'].includes(stage))state=.16;
  const sourceShelter=m15Shelter(s.x,s.z);const wall=dist<s.r&&!!trace&&obstacles.some(o=>{if(o.walkableSurface||o.height<.3)return false;const hit=trace({x:player.x,y:ear,z:player.z},{x:s.x,y:s.y,z:s.z},o);return hit!==null&&hit>.015&&hit<.9;});const occlusion=(1-.52*Math.min(1,Math.abs(sourceShelter-shelter)/.65))*(wall?.28:1);
  return {...s,dist,level:s.gain*Math.max(0,1-dist/s.r)**1.6*state*occlusion,pan:clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(dist,1),-.8,.8),filter:wall?850:occlusion<1?1700:8500};
 }).filter(s=>s.level>.001).sort((a,b)=>b.level-a.level).slice(0,3);
}
export function createM15Soundscape(ctx,{fetchFile=globalThis.fetch}={}){
 const master=ctx.createGain();master.gain.value=0;master.connect(ctx.destination);
 const bank=new Map(),voices=new Map(),cues=new Set();let disposed=false,lastRes=false,wasActive=false,scan=0;
 const ready=Promise.all(Object.entries(M15_AUDIO_FILES).map(async([key,file])=>{
  try{const r=await fetchFile(new URL(file,import.meta.url));if(!r.ok)throw Error('audio HTTP');const b=await ctx.decodeAudioData(await r.arrayBuffer());if(disposed)return;if(key==='vent'&&b.duration<9.25)return;
  bank.set(key,['falls','vtol','transformer','server'].includes(key)?smoothLoop(ctx,b,['transformer','server'].includes(key)?.2:.35):b);}catch{}
 }));
 function release(v){try{v.src.stop();}catch{}v.src.disconnect();v.g.disconnect();v.filter?.disconnect();v.pan?.disconnect();}
 function cue(kind){
  if(disposed||ctx.state!=='running')return false;
  const key=['emerge','resonance'].includes(kind)?'field':kind==='door'?'door':kind==='valve'?'metal':'electronic',buffer=bank.get(key);
  if(!buffer)return false;
  while(cues.size>=2){const first=cues.values().next().value;cues.delete(first);release(first);}
  const src=ctx.createBufferSource(),g=ctx.createGain(),v={src,g};src.buffer=buffer;g.gain.value=kind==='resonance'?.105:.075;src.connect(g);g.connect(master);cues.add(v);src.onended=()=>{cues.delete(v);src.disconnect();g.disconnect();};src.start();return true;
 }
 function update(dt,{active,player,yaw=0,done=[],stage='',resonance=false,obstacles=[],trace=null}={}){
  if(disposed)return;const t=ctx.currentTime;
  if(!active||ctx.state!=='running'){mute();return;}master.gain.setTargetAtTime(.8,t,.14);
  if(wasActive&&resonance&&!lastRes)cue('resonance');lastRes=resonance;wasActive=true;scan-=Math.max(0,dt||0);if(scan>0)return;scan=.12;
  const ranked=m15Mix(player,yaw,done,stage,resonance,{obstacles,trace}).map(s=>['server','transformer'].includes(s.kind)?(bank.has(s.kind)?{...s,level:s.level*(s.kind==='transformer'?.484:1.047)}:{...s,kind:'vent'}):s).filter(s=>bank.has(s.kind)),ids=new Set(ranked.map(s=>s.id));
  for(const [id,v] of voices)if(!ids.has(id)){release(v);voices.delete(id);}
  for(const s of ranked){
   let v=voices.get(s.id);
   if(!v){const src=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
    src.buffer=bank.get(s.kind);src.loop=true;if(s.kind==='vent'){src.loopStart=.25;src.loopEnd=9.25;}
    g.gain.value=0;filter.type='lowpass';filter.frequency.value=s.filter;src.connect(filter);filter.connect(g);g.connect(pan||master);pan?.connect(master);
    src.start(0,s.kind==='vent'?.25:0);v={src,g,filter,pan};voices.set(s.id,v);}
   v.g.gain.setTargetAtTime(s.level,t,.18);v.filter.frequency.setTargetAtTime(s.filter,t,.2);v.pan?.pan.setTargetAtTime(s.pan,t,.12);
  }
 }
 function mute(){wasActive=false;scan=0;master.gain.setTargetAtTime(0,ctx.currentTime,.05);for(const v of cues)release(v);cues.clear();}
 return {ready,update,cue,mute,dispose(){disposed=true;for(const v of voices.values())release(v);for(const v of cues)release(v);voices.clear();cues.clear();bank.clear();master.disconnect();},stats:()=>({files:bank.size,sources:M15_SOUND_SOURCES.length,loops:voices.size,cues:cues.size})};
}
