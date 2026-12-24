// Existing CC0 Kenney spaceEngineSmall_000 game asset (enemy-audio-manifest.json).
// The companion uses the same recording, at a restrained level with a smooth loop.
// No generated oscillator, additional audio asset, or new AudioContext.
import {smoothLoop} from './nature-audio.js';
export const FLIGHT_SAMPLE=new URL('./audio/cc0-machinery/enemy-rotor.m4a',import.meta.url);
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let context=null;
const contexts=new WeakMap(),banks=new WeakMap();
export function registerCompanionFlightContext(ctx,enabled){
 if(!ctx)return;
 if(typeof enabled==='boolean')contexts.set(ctx,enabled);
 else if(!contexts.has(ctx))contexts.set(ctx,true);
 context=ctx;
}
export function clearCompanionFlightContext(ctx){if(ctx)contexts.set(ctx,false);if(context===ctx)context=null;}
function settingEnabled(){try{return JSON.parse(globalThis.localStorage?.getItem('rosee-settings')||'{}').sound!==false;}catch{return true;}}
function effectiveContext(explicit){
 const ctx=explicit||context||globalThis.__PINKWAR_BOOT_AUDIO||null;
 return ctx&&ctx.state==='running'&&contexts.get(ctx)!==false?ctx:null;
}
export function companionFlightMix(listener,source,yaw=0){
 if(!listener||!source||![listener.x,listener.z,source.x,source.z].every(Number.isFinite))return {gain:0,pan:0};
 const dx=source.x-listener.x,dz=source.z-listener.z,dy=(source.y??0)-(listener.y??((listener.elevation||0)+1.55));
 const d=Math.hypot(dx,dy,dz);
 const distance=clamp(1-d/8,0,1);
 return {gain:.10*distance*distance/(1+d*.16),pan:clamp(Math.sin(Math.atan2(dx,-dz)-(Number(yaw)||0))*.64,-.64,.64)};
}
function bufferFor(ctx,fetchFile){
 if(banks.has(ctx))return banks.get(ctx);
 const task=(async()=>{try{
  if(!fetchFile||!ctx.decodeAudioData)return null;
  const r=await fetchFile(FLIGHT_SAMPLE);if(!r.ok)return null;
  const b=await ctx.decodeAudioData(await r.arrayBuffer());
  return b?.duration>0?smoothLoop(ctx,b,.12):null;
 }catch{return null;}})();
 banks.set(ctx,task);return task;
}
export function createCompanionFlightAudio({fetchFile=globalThis.fetch,readSetting=settingEnabled,document:doc=globalThis.document,window:win=globalThis.window}={}){
 let disposed=false,ctx=null,buffer=null,pending=false,failed=false,voice=null,active=false,destination=null,lastUpdate=-Infinity,lastSettingCheck=-Infinity,allowed=true,mix={gain:0,pan:0},watchdog=null,lastSeen=0;
 const wall=()=>globalThis.performance?.now?.()??Date.now();
 function armWatchdog(){if(watchdog||!voice||!active)return;watchdog=setTimeout(()=>{watchdog=null;if(disposed)return;if(wall()-lastSeen>320||ctx?.state!=='running'||contexts.get(ctx)===false||doc?.hidden)stop();else armWatchdog();},260);}
 function disconnect(v){if(!v)return;try{v.source.stop();}catch{}for(const n of [v.source,v.filter,v.gain,v.pan])try{n?.disconnect();}catch{}}
 function stop(){if(watchdog){clearTimeout(watchdog);watchdog=null;}const was=active;active=false;mix={gain:0,pan:0};if(was&&voice&&ctx){voice.gain.gain.setTargetAtTime(0,ctx.currentTime,.075);}}
 function clear(){stop();disconnect(voice);voice=null;buffer=null;pending=false;failed=false;lastUpdate=-Infinity;lastSettingCheck=-Infinity;ctx=null;destination=null;}
 function update({active:wanted=false,listener=null,source=null,yaw=0,audioContext=null,sound=true,output=null}={}){
  if(disposed)return;const next=effectiveContext(audioContext);
  if(!next||!wanted||!sound||doc?.hidden){stop();return;}
  if(next!==ctx){clear();ctx=next;}
  const t=ctx.currentTime;
  // Read setting at a low cadence; the current gameplay audio gate also mutes immediately.
  if(t-lastSettingCheck>.18||t<lastSettingCheck){allowed=readSetting();lastSettingCheck=t;}
  if(!allowed){stop();return;}
  active=true;lastSeen=wall();mix=companionFlightMix(listener,source,yaw);
  const target=output||ctx.destination;
  if(destination&&target!==destination){disconnect(voice);voice=null;}destination=target;
  if(!buffer&&!pending&&!failed&&mix.gain>.001){
   pending=true;const owner=ctx;void bufferFor(owner,fetchFile).then(b=>{if(!disposed&&ctx===owner){buffer=b;failed=!b;pending=false;}});
  }
  if(!voice&&buffer&&mix.gain>.001){
   try{
    const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
    source.buffer=buffer;source.loop=true;source.playbackRate.value=.88;
    filter.type='lowpass';filter.frequency.value=1850;filter.Q.value=.45;
    gain.gain.value=0;source.connect(filter);filter.connect(gain);gain.connect(pan||destination);pan?.connect(destination);source.start();
    voice={source,filter,gain,pan};
   }catch{return;}
  }
  if(voice&&(t-lastUpdate>=.033||t<lastUpdate)){lastUpdate=t;voice.gain.gain.setTargetAtTime(mix.gain,t,.12);voice.pan?.pan.setTargetAtTime(mix.pan,t,.12);}
  armWatchdog();
 }
 const hidden=()=>{if(doc?.hidden)stop();};
 doc?.addEventListener?.('visibilitychange',hidden);
 win?.addEventListener?.('pagehide',stop);
 function dispose(){if(disposed)return;disposed=true;clear();doc?.removeEventListener?.('visibilitychange',hidden);win?.removeEventListener?.('pagehide',stop);}
 return {update,mute:stop,dispose,stats:()=>({active,loaded:!!buffer,voice:!!voice,gain:mix.gain,pan:mix.pan})};
}
