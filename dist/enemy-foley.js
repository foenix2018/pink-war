import {enemyAudioProfile,enemySpatialMix} from './enemy-audio-profiles.js';
import {smoothLoop} from './nature-audio.js';

const files={
 light:'audio/combat/metal-light.wav',joint:'audio/combat/metal-medium.wav',heavy:'audio/combat/metal-heavy.wav',
 click:'audio/combat/rifle-mechanism.wav',
 rotor:'audio/cc0-machinery/enemy-rotor.m4a',servo:'audio/cc0-machinery/enemy-servo.m4a',
};
const fade=(param,value,time,speed=.05)=>{
 param.cancelScheduledValues?.(time);
 param.setTargetAtTime(value,time,speed);
};
export function createEnemyFoley(ctx,{fetchFile=globalThis.fetch,stepBank=null}={}){
 const buffers=new Map(),tracks=new Map(),loops=new Map(),hits=new Set();
 const maxSteps=5,maxFlights=2;
 let stamp=0,disposed=false,loading=null,steps=0,flightStarts=0;
 function load(){
  if(loading||disposed||!fetchFile)return loading;
  loading=Promise.allSettled(Object.entries(files).map(async([key,file])=>{
   const response=await fetchFile(new URL(file,import.meta.url));
   if(!response.ok)return;
   let buffer=await ctx.decodeAudioData(await response.arrayBuffer());
   if(key==='rotor'||key==='servo')buffer=smoothLoop(ctx,buffer,.12);
   if(!disposed)buffers.set(key,buffer);
  }));return loading;
 }
 function voice(buffer,dest){
  const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
  source.buffer=buffer;filter.type='lowpass';filter.Q.value=.4;
  source.connect(filter);filter.connect(gain);gain.connect(pan||dest);pan?.connect(dest);
  return {source,gain,filter,pan};
 }
 function drop(v,stop=true){
  if(v.done)return;v.done=true;
  if(stop)try{v.source.stop();}catch{}
  for(const n of [v.source,v.gain,v.filter,v.pan])n?.disconnect();
 }
 function hit(key,mix,gain,rate,dest,reflection=null){
  const buffer=buffers.get(key);if(!buffer||hits.size>=maxSteps)return false;
  const v=voice(buffer,dest);hits.add(v);if(reflection)v.gain.connect(reflection);
  v.gain.gain.value=gain;v.filter.frequency.value=mix.cutoff;if(v.pan)v.pan.pan.value=mix.pan;
  v.source.playbackRate.value=rate;const t=ctx.currentTime,duration=Math.min(.30,buffer.duration/rate);
  v.gain.gain.setValueAtTime(gain,t+Math.max(0,duration-.028));
  v.gain.gain.linearRampToValueAtTime(0,t+duration);
  v.source.onended=()=>{hits.delete(v);drop(v,false);};
  v.source.start();v.source.stop(t+duration+.01);return true;
 }
 function quietFlight(id,v,immediate=false){
  if(immediate){loops.delete(id);drop(v);return;}
  if(v.until!==undefined)return;
  const t=ctx.currentTime;v.until=t+.17;fade(v.gain.gain,0,t,.035);
  try{v.source.stop(v.until);}catch{}
 }
 function update({listener,yaw=0,actors=[],extras=[],blocked,surfaceAt,now=0,destination=ctx.destination,reflection=null}={}){
  if(disposed||ctx.state!=='running'||!listener){mute();return;}
  if(!actors.length&&!extras.some(Boolean)){mute();return;}
  void load();stamp++;
  const flights=[],feet=[];
  for(const enemy of [...actors,...extras]){
   if(!enemy||enemy.hp<=0||enemy.arrivalPending||enemy.crashing||enemy.iemUntil>now)continue;
   const f=enemyAudioProfile(enemy.form),air=f.stride===0&&['probe','rec04'].includes(enemy.form);
   if(!air&&(!f.stride||enemy.grounded===false))continue;
   const origin={x:enemy.x,y:(enemy.elevation||0)+.42,z:enemy.z};
   const mix=enemySpatialMix(origin,listener,yaw,air?44:34);
   if(!mix)continue;
   if(air){
    const working=1-(enemy.rotorDestroyed||[]).filter(Boolean).length/4;
    if(working>0)flights.push({enemy,f,origin,mix,working});
   }else{
    let q=tracks.get(enemy.id);
    if(!q||q.actor!==enemy){q={actor:enemy,x:enemy.x,z:enemy.z,phase:0,offset:0,stamp};tracks.set(enemy.id,q);continue;}
    const moved=Math.hypot(enemy.x-q.x,enemy.z-q.z);q.x=enemy.x;q.z=enemy.z;q.stamp=stamp;
    if(moved>2.8){q.phase=0;continue;} // spawn/teleport, never a step
    // Let slow chassis accumulate genuine travel even at high refresh rate.
    if(moved<.003)continue;
    q.phase+=moved;
    if(q.phase>=f.stride){q.phase%=f.stride;feet.push({enemy,f,origin,mix,variant:q.offset++%4});}
   }
  }
  for(const [id,q] of tracks)if(q.stamp!==stamp)tracks.delete(id);
  const occlude=(origin,mix)=>{
   if(blocked?.(origin,listener))return {...mix,gain:mix.gain*.32,cutoff:780};
   return mix;
  };
  feet.sort((a,b)=>a.mix.distance-b.mix.distance);
  for(const {enemy,f,origin,mix:raw,variant} of feet.slice(0,3)){
   const mix=occlude(origin,raw),level=mix.gain*f.weight;
   const m={...mix,cutoff:Math.min(mix.cutoff,f.tone)};
   const rate=f.pace*[.96,1.045,.985,1.025][variant];
   const floor=surfaceAt?.(enemy)||'concrete';
   stepBank?.play(floor,{destination,panValue:m.pan,volume:level*.15,rate,cutoff:m.cutoff,variant,foreign:true,reflection});
   const key=f.step==='joint'&&variant%2===1?'click':f.step;
   if(hit(key,m,level*(f.step==='heavy'?.17:.115),rate,destination,reflection))steps++;
  }
  flights.sort((a,b)=>a.mix.distance-b.mix.distance);
  const nearest=flights.slice(0,maxFlights);
  for(const [id,v] of loops)if(!nearest.some(o=>o.enemy.id===id))quietFlight(id,v);
  for(const {enemy,f,origin,mix:raw,working} of nearest){
   const buffer=buffers.get(f.step);if(!buffer)continue;
   let v=loops.get(enemy.id);if(v?.until!==undefined)continue;
   if(!v&&loops.size<maxFlights){
    v=voice(buffer,destination);v.gain.gain.value=0;v.source.loop=true;
    const id=enemy.id;v.source.onended=()=>{if(loops.get(id)===v)loops.delete(id);drop(v,false);};
    v.source.start();loops.set(id,v);flightStarts++;
   }
   if(!v)continue;
   const t=ctx.currentTime,m=occlude(origin,raw),thrust=Math.min(1,Math.hypot(enemy.motionX||0,enemy.motionZ||0,(enemy.verticalSpeed||0)*1.3)/8);
   fade(v.gain.gain,m.gain*.24*f.weight*working*(.88+thrust*.25),t,.085);
   fade(v.filter.frequency,Math.min(m.cutoff,f.tone),t,.1);
   if(v.pan)fade(v.pan.pan,m.pan,t,.1);
   fade(v.source.playbackRate,f.pace*(.92+thrust*.28+(1-working)*.10),t,.1);
  }
 }
 function mute(){
  tracks.clear();for(const [id,v] of loops)quietFlight(id,v,true);
  for(const v of hits)drop(v);hits.clear();
 }
 return {load,update,mute,dispose(){disposed=true;mute();buffers.clear();},
  get stats(){return {loaded:buffers.size,steps,flightStarts,flights:loops.size,stepVoices:hits.size};}};
}
