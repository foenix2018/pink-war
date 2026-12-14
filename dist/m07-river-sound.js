const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const eased=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export const riverSoundURL=new URL('./audio/cc0-forest/n07-ruissellement.m4a',import.meta.url);
export function riverSoundMix(pos,yaw,river,surface,{sheltered=false,cliff=-66}={}){
 if(!pos||sheltered)return {gain:0,pan:0,hz:1200};
 const water=river(pos.x,pos.z);
 // The bottom of the real cascade already has its own sound; leave it that space.
 if(water.z<cliff+6)return {gain:0,pan:0,hz:1200};
 const elevation=pos.elevation??pos.y??surface(water.z),height=Math.max(0,elevation-surface(water.z)-1);
 const d=Math.hypot(Math.max(0,water.d-4.1),height);
 const gain=.43*(1-eased(.8,13.4,d))*eased(cliff+6,cliff+19,water.z);
 const sideways=(water.x-pos.x)*Math.cos(yaw)-(water.z-pos.z)*Math.sin(yaw);
 return {gain,pan:clamp(sideways/Math.max(3,water.d),-.81,.81)*eased(1.1,4.7,water.d),hz:1100+6200*(1-eased(1.8,14,d))};
}

export function createM07RiverSound(ctx,river,surface,{load=async()=>{const r=await fetch(riverSoundURL);if(!r.ok)throw Error('River audio '+r.status);return r.arrayBuffer();}}={}){
 const gain=ctx.createGain(),low=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
 gain.gain.value=0;low.type='lowpass';low.frequency.value=4000;
 low.connect(gain);if(pan){gain.connect(pan);pan.connect(ctx.destination);}else gain.connect(ctx.destination);
 let clock=0,source=null,disposed=false,target=0,loaded=false;
 const mute=()=>{target=0;gain.gain.setTargetAtTime(0,ctx.currentTime,.12);};
 const ready=Promise.resolve().then(load).then(bytes=>ctx.decodeAudioData(bytes)).then(buffer=>{
  if(disposed)return false;
  source=ctx.createBufferSource();source.buffer=buffer;source.loop=true;source.connect(low);source.start();loaded=true;return true;
 }).catch(()=>false);
 return {ready,
  update(dt,pos,yaw,{active=true,sheltered=false}={}){
   if(disposed)return;
   if(!active||sheltered){if(target>0)mute();clock=0;return;}
   if((clock-=dt)>0)return;clock=.103;
   const mix=riverSoundMix(pos,yaw,river,surface,{sheltered});
   target=mix.gain;gain.gain.setTargetAtTime(target,ctx.currentTime,.21);
   low.frequency.setTargetAtTime(mix.hz,ctx.currentTime,.20);
   pan?.pan.setTargetAtTime(mix.pan,ctx.currentTime,.21);
  },mute,stats:()=>({loaded,gain:+target.toFixed(3)}),
  dispose(){disposed=true;mute();try{source?.stop();}catch{}source?.disconnect();low.disconnect();gain.disconnect();pan?.disconnect();}
 };
}
