import {smoothLoop} from './nature-audio.js';
export const MOTOR_FILES=Object.freeze({rotor:'./audio/cc0-machinery/loop-rotor.ogg',servo:'./audio/cc0-machinery/loop-servo.ogg'});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function nearestRotorMix(listener,listenerY,yaw,probes=[]){
 if(!listener)return null;
 let nearest=null,best=Infinity;
 for(const p of probes){if(p.form!=='probe'||p.crashing)continue;const d=Math.hypot(p.x-listener.x,p.z-listener.z,(p.elevation||0)+.55-listenerY);if(d<best){nearest=p;best=d;}}
 if(!nearest||best>=38)return null;
 const thrust=clamp(Math.hypot(nearest.motionX||0,nearest.motionZ||0,nearest.verticalSpeed||0)/12,0,2.4);
 const live=1-(nearest.rotorDestroyed||[]).filter(Boolean).length/4;
 const bearing=Math.atan2(nearest.x-listener.x,-(nearest.z-listener.z));
 return {gain:.12*clamp(1-best/38,0,1)/(1+best/12)*clamp(live,0,1),pan:clamp(Math.sin(bearing-yaw)*.7,-.75,.75),rate:.90+thrust*.25};
}
export function servoMix(listener,source,yaw=0){
 if(!listener||!source?.moving)return null;
 const dx=source.x-listener.x,dz=source.z-listener.z,d=Math.hypot(dx,dz,(source.y||0)-(listener.elevation||0));
 if(d>=30)return null;
 return {gain:.08*(1-d/30)**2,pan:Math.sin(Math.atan2(dx,-dz)-yaw)*.7,rate:clamp(.8+(source.speed||0)*.05,.8,1.3)};
}
export function createMotorAudio(ctx,{fetchFile=globalThis.fetch,servo=false,rotor=true}={}){
 const buffers=new Map(),voices=new Map();let disposed=false,updates=0;
 const ready=Promise.all(Object.entries(MOTOR_FILES).filter(([k])=>k==='rotor'?rotor:servo).map(async([k,file])=>{
  try{if(!ctx?.decodeAudioData||!fetchFile)return;const r=await fetchFile(new URL(file,import.meta.url));if(!r.ok)return;const b=smoothLoop(ctx,await ctx.decodeAudioData(await r.arrayBuffer()),.12);if(!disposed)buffers.set(k,b);}catch{}
 }));
 function set(k,mix,destination){
  let v=voices.get(k);
  if(!v&&mix?.gain>0&&buffers.has(k)){
   const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
   src.buffer=buffers.get(k);src.loop=true;gain.gain.value=0;src.connect(gain);gain.connect(pan||destination);pan?.connect(destination);src.start();v={src,gain,pan};voices.set(k,v);
  }
  if(v){const t=ctx.currentTime;v.gain.gain.setTargetAtTime(mix?.gain||0,t,.10);if(mix){v.pan?.pan.setTargetAtTime(mix.pan,t,.12);v.src.playbackRate.setTargetAtTime(mix.rate,t,.13);}}
 }
 function update({active=false,listener=null,listenerY=1.25,yaw=0,probes=[],lift=null,destination=ctx.destination}={}){
  if(disposed)return;if(!active||ctx.state!=='running'||!listener){mute();return;}
  if(rotor)set('rotor',nearestRotorMix(listener,listenerY,yaw,probes),destination);
  if(servo)set('servo',servoMix(listener,lift,yaw),destination);updates++;
 }
 function mute(){for(const v of voices.values())v.gain.gain.setTargetAtTime(0,ctx.currentTime,.06);}
 function dispose(){disposed=true;for(const v of voices.values()){try{v.src.stop();}catch{}v.src.disconnect();v.gain.disconnect();v.pan?.disconnect();}voices.clear();buffers.clear();}
 return {ready,update,mute,dispose,get stats(){return {started:voices.size>0,motors:voices.has('rotor')?1:0,voices:voices.size,loaded:buffers.size,updates};}};
}
