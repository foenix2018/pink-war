import {smoothLoop} from './nature-audio.js';
import {enemySpatialMix} from './enemy-audio-profiles.js';

export const WEATHER_AUDIO=Object.freeze({rain:'./assets/sfx/rain-loop.mp3',roof:'./assets/sfx/rain-roof-loop.mp3',thunder:'./assets/sfx/thunder-distant.mp3'});
const clamp=x=>Math.max(0,Math.min(1,Number(x)||0));
export function rainCoverHeight(x,z,eye,roofs){
 let y=Infinity;
 for(const r of roofs)if(r.y>=eye&&r.y<y&&Math.abs(r.x-x)<=r.hx&&Math.abs(r.z-z)<=r.hz)y=r.y;
 return y;
}
export function rainLevels({rain=0,cover=0}={}){
 const intensity=clamp(rain),c=clamp(cover);
 return {outside:intensity*.145*(1-c*.96),roof:intensity*.057*c,lowpass:8300-(7650*c)};
}
export function createWeatherWorldAudio(ctx,{fetchFile=globalThis.fetch}={}){
 const bank=new Map(),loading=new Map(),voices=new Map();let thunder=null,disposed=false;
 function load(kind){
  if(disposed||!fetchFile)return;
  if(!loading.has(kind))loading.set(kind,(async()=>{
   try{
    const r=await fetchFile(new URL(WEATHER_AUDIO[kind],import.meta.url));if(!r.ok)return;
    const b=await ctx.decodeAudioData(await r.arrayBuffer());
    if(!disposed)bank.set(kind,kind==='thunder'?b:smoothLoop(ctx,b,.72));
   }catch{}
  })());
  return loading.get(kind);
 }
 function release(v){
  if(!v||v.done)return;v.done=true;
  try{v.src.stop();}catch{}[v.src,v.filter,v.gain,v.pan].forEach(n=>n?.disconnect());
 }
 function teardown(kind){const v=voices.get(kind);if(v){release(v);voices.delete(kind);}}
 function update({active=false,weather=null,destination=ctx.destination}={}){
  if(disposed)return;
  if(!active||ctx.state!=='running'){mute();return;}
  if(weather?.storm)void load('thunder');
  const mix=rainLevels(weather||{}),t=ctx.currentTime;
  for(const [kind,level,filterHz] of [['rain',mix.outside,mix.lowpass],['roof',mix.roof,1250]]){
   let v=voices.get(kind);
   if(level>.002)void load(kind);
   if(!v&&level>.002&&bank.has(kind)){
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    src.buffer=bank.get(kind);src.loop=true;filter.type='lowpass';gain.gain.value=0;
    src.connect(filter);filter.connect(gain);gain.connect(destination);src.start();v={src,filter,gain,quietAt:null};voices.set(kind,v);
   }
   if(!v)continue;
   if(level<=.002){v.quietAt??=t+.9;if(t>=v.quietAt){teardown(kind);continue;}}else v.quietAt=null;
   v.filter.frequency.setTargetAtTime(filterHz,t,.16);v.gain.gain.setTargetAtTime(level,t,.22);
  }
 }
 function rumble(source,eye,yaw,cover=0,destination=ctx.destination){
  if(disposed||ctx.state!=='running'||!bank.has('thunder'))return false;
  const mix=enemySpatialMix(source,eye,yaw,800);if(!mix)return false;
  const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
  const t=ctx.currentTime+Math.max(.25,mix.distance/343);
  src.buffer=bank.get('thunder');filter.type='lowpass';filter.frequency.value=1550-900*clamp(cover);
  gain.gain.value=.102*(1-mix.distance/950)*(1-.67*clamp(cover));if(pan)pan.pan.value=mix.pan;
  src.connect(filter);filter.connect(gain);gain.connect(pan||destination);pan?.connect(destination);
  if(thunder)release(thunder);const v={src,filter,gain,pan};thunder=v;
  src.onended=()=>{release(v);if(thunder===v)thunder=null;};src.start(t);return true;
 }
 function mute(){for(const kind of voices.keys())teardown(kind);if(thunder){release(thunder);thunder=null;}}
 return {update,load,rumble,mute,dispose(){disposed=true;mute();bank.clear();},
  get stats(){return {loops:voices.size,thunder:!!thunder,loaded:bank.size};}};
}
