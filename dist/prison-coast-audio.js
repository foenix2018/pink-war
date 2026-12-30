// Coastal audio only: recorded surf and existing campaign footfalls; no gameplay state.
import {smoothLoop} from './nature-audio.js';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const SURF_SOURCE=Object.freeze({x:-4,y:-32.65,z:245.8});
const SURF_FILE='./audio/ccby-coast/ocean-surf.mp3';
export function prisonSurfMix(p,yaw=0,enabled=true){
 if(!enabled||!p||![p.x,p.z,p.elevation].every(Number.isFinite)||p.z<=152)
  return {gain:0,pan:0,cutoff:800};
 const dx=SURF_SOURCE.x-p.x,dz=SURF_SOURCE.z-p.z,dy=SURF_SOURCE.y-p.elevation;
 const d=Math.hypot(dx,dz,dy),t=clamp((d-17)/78,0,1);
 // Smooth falloff to the frontier. No interior/duct reverb for the exterior.
 return {gain:.78*(1-t*t*(3-2*t)),pan:clamp(Math.sin(Math.atan2(dx,-dz)+yaw)*.65,-.65,.65),cutoff:780+4220*(1-t)};
}
export function createPrisonCoastGround(manifest){
 const surfaces=(manifest?.surfaces||[]).filter(s=>s.name?.startsWith('Q_Coast_'));
 const sand=surfaces.find(s=>s.name==='Q_Coast_00');
 const footprint=(s,p)=>s&&p.x>=s.x1&&p.x<=s.x2&&p.z>=s.z1&&p.z<=s.z2;
 const height=(s,p)=>s.height??s.y0+(s.y1-s.y0)*clamp((p.z-s.from)/(s.to-s.from),0,1);
 return (p,{moving=true,suppressed=false}={})=>{
  const support=p.grounded&&surfaces.find(s=>footprint(s,p)&&Math.abs(p.elevation-height(s,p))<.17);
  const surface=support===sand&&sand?'sand':support?'stone':'metal';
  // Keep the existing cadence, but don't play a sand landing or fake
  // a step while a ladder, grapple, cape/mantle, or jetpack is carrying us.
  return {surface,suppressed:suppressed||!!p.mantle||!!p.jetpackActive||
   (!!footprint(sand,p)&&(!p.grounded||!moving))};
 };
}
export function createPrisonCoastSurf(ctx,{fetchFile=globalThis.fetch}={}){
 let buffer=null,loading=null,source=null,gain=null,filter=null,pan=null,active=false,disposed=false,last=null,retryAfter=0,controller=null;
 const ready=()=>{if(disposed||Date.now()<retryAfter)return Promise.resolve();return loading??=(async()=>{
  controller=new AbortController();const timeout=setTimeout(()=>controller?.abort(),8500);
  try{
   const r=await fetchFile(new URL(SURF_FILE,import.meta.url),{signal:controller.signal});
   if(!r.ok)throw Error('surf recording unavailable');
   const b=await ctx.decodeAudioData(await r.arrayBuffer());
   if(!disposed)buffer=smoothLoop(ctx,b,.75);
  }catch{loading=null;retryAfter=Date.now()+5000;}finally{clearTimeout(timeout);controller=null;}
 })();};
 function mute(){
  if(!active)return;active=false;last=null;
  if(gain){const t=ctx.currentTime;gain.gain.cancelScheduledValues(t);gain.gain.setTargetAtTime(0,t,.035);}
 }
 function update({position,yaw=0,enabled=false}={}){
  if(disposed||ctx.state!=='running'||!enabled){mute();return;}
  const mix=prisonSurfMix(position,yaw,true);
  if(mix.gain<.0005){mute();return;}
  if(!buffer){void ready();return;}
  if(!source){
   source=ctx.createBufferSource();gain=ctx.createGain();filter=ctx.createBiquadFilter();pan=ctx.createStereoPanner?.();
   source.buffer=buffer;source.loop=true;gain.gain.value=0;filter.type='lowpass';filter.frequency.value=mix.cutoff;
   source.connect(filter);filter.connect(gain);gain.connect(pan||ctx.destination);pan?.connect(ctx.destination);source.start();
  }
  active=true;
  const t=ctx.currentTime;
  // Throttle redundant parameter updates. A single decoded loop, no new sources on resume.
  if(!last||Math.abs(last.gain-mix.gain)>.006||Math.abs(last.pan-mix.pan)>.03||Math.abs(last.cutoff-mix.cutoff)>50){
   gain.gain.setTargetAtTime(mix.gain,t,.22);filter.frequency.setTargetAtTime(mix.cutoff,t,.22);pan?.pan.setTargetAtTime(mix.pan,t,.22);last=mix;
  }
 }
 function dispose(){mute();disposed=true;controller?.abort();try{source?.stop();}catch{}source?.disconnect();gain?.disconnect();filter?.disconnect();pan?.disconnect();buffer=null;source=null;}
 return {ready,update,mute,dispose,stats:()=>({active,loaded:!!buffer,loop:!!source,mix:last})};
}
