import {chassisRadius,explosionProfile} from './explosion-profile.js';
// Sample-only machine foley, with credits in audio/cc0-mechanical, audio/combat and audio/blast.
export function robotShutdownPitch(form='stalker'){
 if(['brute','sentinel','se04','bastion'].includes(form))return {base:92,fall:36,body:1.3};
 if(form==='bulwark')return {base:135,fall:48,body:1.12};
 if(form==='seer')return {base:205,fall:74,body:.85};
 if(form==='probe')return {base:370,fall:126,body:.55};
 return {base:185,fall:62,body:1};
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function robotShutdownSpatial(source={},listener=null,yaw=0){
 if(!listener)return {gain:1,pan:0,distance:0};
 const dx=(Number(source.x)||0)-(Number(listener.x)||0),dz=(Number(source.z)||0)-(Number(listener.z)||0);
 const dy=(Number(source.y)||0)-(Number.isFinite(listener.y)?listener.y:(Number(listener.elevation)||0)+1.5);
 const distance=Math.hypot(dx,dy,dz);
 const pan=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,distance),-.88,.88);
 return {gain:clamp(Math.pow(1+distance/12,-1.45),0,1),pan,distance};
}

export const ROBOT_SAMPLES=Object.freeze({
 relayA:'./audio/cc0-mechanical/contact-ferme-a.wav',
 relayB:'./audio/cc0-mechanical/contact-ferme-b.wav',
 blast:'./audio/blast/Explode2.mp3',
 compact:'./audio/blast/Explode1.mp3',
 rubble:'./audio/blast/Debris.mp3',
 heavy:'./audio/combat/metal-heavy.wav',
 medium:'./audio/combat/metal-medium.wav',
 light:'./audio/combat/metal-light.wav'
});
const cache=new WeakMap(),pending=new WeakMap();
export function loadRobotSamples(ctx,fetcher=globalThis.fetch){
 if(!ctx?.decodeAudioData||!fetcher)return Promise.resolve({});
 if(cache.has(ctx))return Promise.resolve(cache.get(ctx));
 if(pending.has(ctx))return pending.get(ctx);
 const task=Promise.all(Object.entries(ROBOT_SAMPLES).map(async([key,file])=>{
  try{const r=await fetcher(new URL(file,import.meta.url));if(!r.ok)throw Error('sample HTTP '+r.status);return[key,await ctx.decodeAudioData(await r.arrayBuffer())];}
  catch{return[key,null];}
 })).then(entries=>{const bank=Object.fromEntries(entries);cache.set(ctx,bank);return bank;}).finally(()=>pending.delete(ctx));
 pending.set(ctx,task);return task;
}
export function robotSamplePlan(kind,form='stalker',variant=0,radius=chassisRadius(form)){
 const heavy=robotShutdownPitch(form).body>=1.1,flying=form==='probe',rate=heavy?.87:flying?1.13:1;
 const relay=variant%2?'relayA':'relayB',body=heavy?'heavy':flying||form==='sensor'?'light':'medium';
 switch(kind){
  case 'blast':{
   const p=explosionProfile(radius),grenade=form==='grenade',speed=p.rate*(1+[0,.033,-.027,.014][variant%4]);
   return [
    {key:p.radius<4?'compact':'blast',rate:speed,gain:p.gain,duration:p.duration,delay:0,cutoff:4900-p.power*1450},
    {key:grenade?'rubble':body,rate:speed*.93,gain:grenade?.42:.34,duration:grenade?p.duration*.83:.19,
     delay:grenade?.085:.018,cutoff:3800}
   ];
  }
  case 'debris':return [{key:heavy&&variant%3===0?'medium':'light',rate:(heavy?.82:flying?1.16:1)+(variant%3)*.10,gain:heavy?.63:.54,duration:.115,delay:0,cutoff:heavy?2950:4100}];
  case 'fault':case 'glitch':return [{key:relay,rate,gain:.20,duration:.085,delay:0,cutoff:2500}];
  default:return [];
 }
}
export function createRobotShutdownAudio({getContext=()=>null,getListener=()=>null,getYaw=()=>0,maxVoices=7}={}){
 const voices=new Set();let disposed=false,played=0,variant=0;
 function finish(v){if(v.closed)return;v.closed=true;voices.delete(v);for(const n of v.nodes){try{n.disconnect();}catch{}}}
 function play(kind,source={}){
  const ctx=getContext?.();if(disposed||ctx?.state!=='running')return false;
  const spatial=robotShutdownSpatial(source,getListener?.(),getYaw?.()||0);
  const plan=robotSamplePlan(kind,source.form,variant++,source.radius);
  if(!plan.length||spatial.distance>65||spatial.gain<.018)return false;
  if(voices.size>=maxVoices){
   // A mechanical click must never drown out a detonation.
   if(kind!=='blast')return false;
   const quiet=[...voices].find(v=>v.kind!=='blast');
   if(!quiet)return false;
   stopVoice(quiet);
  }
  const v={kind,ctx,nodes:[],sources:[],closed:false};voices.add(v);
  const requested=ctx.currentTime;
  const begin=bank=>{
   if(v.closed||disposed||ctx.state!=='running'||ctx!==getContext?.()||ctx.currentTime-requested>.30){finish(v);return;}
   const usable=plan.filter(p=>bank[p.key]?.duration>0);
   if(!usable.length){finish(v);return;}
   const master=ctx.createGain(),pan=ctx.createStereoPanner?.();
   master.gain.value=(kind==='blast'?.25:kind==='debris'?.14:.10)*spatial.gain;
   if(pan){pan.pan.value=spatial.pan;master.connect(pan);pan.connect(ctx.destination);v.nodes.push(pan);}else master.connect(ctx.destination);
   v.nodes.push(master);let remaining=usable.length;const start=ctx.currentTime+.008;
   for(const p of usable){
    const src=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();src.buffer=bank[p.key];src.playbackRate.value=p.rate;
    filter.type='lowpass';filter.frequency.value=Math.min(p.cutoff,Math.max(800,5400/(1+spatial.distance*.07)));
    const t=start+p.delay,len=Math.min(p.duration,src.buffer.duration/p.rate),end=t+len,attack=Math.min(kind==='blast'||kind==='debris'?.003:.006,len*.2);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p.gain,t+attack);g.gain.setValueAtTime(p.gain,Math.max(t+attack,end-Math.min(.055,len*.25)));g.gain.linearRampToValueAtTime(0,end);
    src.connect(filter);filter.connect(g);g.connect(master);v.nodes.push(src,filter,g);v.sources.push(src);src.onended=()=>{if(--remaining===0)finish(v);};
    src.start(t,0,len*p.rate);
   }
   played++;
  };
  if(cache.has(ctx))begin(cache.get(ctx));else void loadRobotSamples(ctx).then(begin,()=>finish(v));
  return true;
 }
 function stopVoice(v){for(const src of v.sources){try{src.stop();}catch{}}finish(v);}
 function stop(){for(const v of [...voices])stopVoice(v);}
 function dispose(){disposed=true;stop();}
 function preload(ctx=getContext?.(),fetcher){return loadRobotSamples(ctx,fetcher);}
 let warmed=null;
 function sync(){
  const ctx=getContext?.();
  if(disposed||ctx===warmed&&!voices.size)return;
  for(const v of voices)if(v.ctx!==ctx||ctx?.state!=='running')stopVoice(v);
  if(ctx===warmed)return;
  warmed=ctx?.state==='running'?ctx:null;
  if(warmed)void preload(warmed);
 }
 return {play,stop,dispose,preload,sync,stats:()=>({active:voices.size,played})};
}
