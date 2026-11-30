// Sample-only robot damage/shutdown cues. Kenney CC0 source manifest in assets/audio/robot.
export function robotShutdownPitch(form='stalker'){
 if(form==='brute'||form==='sentinel')return {base:92,fall:36,body:1.3};
 if(form==='bulwark')return {base:135,fall:48,body:1.12};
 if(form==='seer')return {base:205,fall:74,body:.85};
 if(form==='probe')return {base:370,fall:126,body:.55};
 return {base:185,fall:62,body:1};
}
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
export function robotShutdownSpatial(source={},listener=null,yaw=0){
 if(!listener)return {gain:1,pan:0,distance:0};
 const dx=(Number(source.x)||0)-(Number(listener.x)||0),dz=(Number(source.z)||0)-(Number(listener.z)||0);
 const dy=(Number(source.y)||0)-((Number(listener.elevation)||0)+1.5);
 const distance=Math.hypot(dx,dy,dz);
 const pan=clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1,distance),-.88,.88);
 return {gain:clamp(Math.pow(1+distance/12,-1.45),0,1),pan,distance};
}

export const ROBOT_SAMPLES=Object.freeze({
 computer:'./assets/audio/robot/computer-noise-000.m4a',
 fieldA:'./assets/audio/robot/force-field-002.m4a',
 fieldB:'./assets/audio/robot/force-field-004.m4a',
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
export function robotSamplePlan(kind,form='stalker',variant=0){
 const heavy=robotShutdownPitch(form).body>=1.1,rate=heavy?.84:form==='probe'?1.14:1,field=variant%2?'fieldA':'fieldB';
 switch(kind){
  case 'rupture':return [{key:heavy?'heavy':'medium',rate,gain:.85,duration:.30,delay:0},{key:field,rate,gain:.22,duration:.16,delay:.035}];
  case 'shutdown':return [{key:'computer',rate,gain:.60,duration:.85,delay:0},{key:field,rate:rate*.90,gain:.26,duration:.42,delay:.12},{key:heavy?'heavy':'light',rate,gain:.25,duration:.24,delay:.24}];
  case 'terminal':return [{key:field,rate,gain:.55,duration:.22,delay:0},{key:'light',rate,gain:.25,duration:.20,delay:.04}];
  case 'fault':case 'glitch':return [{key:field,rate:rate*(kind==='glitch'?1.08:1),gain:.48,duration:.14,delay:0}];
  default:return [];
 }
}
export function createRobotShutdownAudio({getContext=()=>null,getListener=()=>null,getYaw=()=>0,maxVoices=7}={}){
 const voices=new Set();let disposed=false,played=0,variant=0;
 function finish(v){if(v.closed)return;v.closed=true;voices.delete(v);for(const n of v.nodes){try{n.disconnect();}catch{}}}
 function play(kind,source={}){
  const ctx=getContext?.();if(disposed||ctx?.state!=='running'||voices.size>=maxVoices)return false;
  const spatial=robotShutdownSpatial(source,getListener?.(),getYaw?.()||0);
  const plan=robotSamplePlan(kind,source.form,variant++);
  if(!plan.length||spatial.distance>65||spatial.gain<.018)return false;
  const v={nodes:[],sources:[],closed:false};voices.add(v);
  const requested=ctx.currentTime;
  const begin=bank=>{
   if(v.closed||disposed||ctx.state!=='running'||ctx!==getContext?.()||ctx.currentTime-requested>.30){finish(v);return;}
   const usable=plan.filter(p=>bank[p.key]?.duration>0);
   if(!usable.length){finish(v);return;}
   const master=ctx.createGain(),pan=ctx.createStereoPanner?.();
   master.gain.value=(kind==='rupture'?.21:.12)*spatial.gain;
   if(pan){pan.pan.value=spatial.pan;master.connect(pan);pan.connect(ctx.destination);v.nodes.push(pan);}else master.connect(ctx.destination);
   v.nodes.push(master);let remaining=usable.length;const start=ctx.currentTime+.008;
   for(const p of usable){
    const src=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter();src.buffer=bank[p.key];src.playbackRate.value=p.rate;
    filter.type='lowpass';filter.frequency.value=Math.max(950,6500/(1+spatial.distance*.06));
    const t=start+p.delay,len=Math.min(p.duration,src.buffer.duration/p.rate),end=t+len;
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p.gain,t+Math.min(.008,len*.2));g.gain.setValueAtTime(p.gain,Math.max(t+Math.min(.008,len*.2),end-Math.min(.055,len*.25)));g.gain.linearRampToValueAtTime(0,end);
    src.connect(filter);filter.connect(g);g.connect(master);v.nodes.push(src,filter,g);v.sources.push(src);src.onended=()=>{if(--remaining===0)finish(v);};
    src.start(t,0,len*p.rate);
   }
   played++;
  };
  if(cache.has(ctx))begin(cache.get(ctx));else void loadRobotSamples(ctx).then(begin,()=>finish(v));
  return true;
 }
 function stop(){for(const v of [...voices]){for(const src of v.sources){try{src.stop();}catch{}}finish(v);}}
 function dispose(){disposed=true;stop();}
 function preload(ctx=getContext?.()){return loadRobotSamples(ctx);}
 return {play,stop,dispose,preload,stats:()=>({active:voices.size,played})};
}
