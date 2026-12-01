// Source: assets/sfx/CREDITS.md — rubberduck, 50 CC0 sci-fi SFX / terminal_01.
// No fallback oscillator, no speech synthesis. One quiet sample at the beginning of each AI line.
const loaded=new WeakMap();
export function companionChannel(who){
 const s=String(who||'').toLowerCase().replace(/[^a-z0-9]/g,'');
 return ['gaby','gab1'].includes(s)?'gaby':['cara','car14'].includes(s)?'cara':null;
}
export function preloadCompanionCue(ctx,fetchImpl=globalThis.fetch){
 if(!ctx||!fetchImpl)return Promise.resolve(null);
 if(!loaded.has(ctx))loaded.set(ctx,Promise.resolve().then(async()=>{
  const r=await fetchImpl('./assets/sfx/server-blip.mp3',{cache:'force-cache'});
  if(!r.ok)return null;return ctx.decodeAudioData(await r.arrayBuffer());
 }).catch(()=>null));
 return loaded.get(ctx);
}
export function createCompanionCue(getContext,enabled=()=>true){
 let generation=0,source=null,amp=null;
 function stop(){generation++;if(source)try{source.stop();}catch{}source=null;try{amp?.disconnect();}catch{}amp=null;}
 return {stop,async play(line){
  stop();const who=companionChannel(line?.who)||companionChannel(line?.speaker?.name),ctx=getContext();
  if(!who||!enabled()||ctx?.state!=='running')return false;
  const token=generation,b=await preloadCompanionCue(ctx);
  if(!b||token!==generation||!enabled()||ctx.state!=='running')return false;
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;s.playbackRate.value=who==='gaby'?1.16:.83;g.gain.value=.075;s.connect(g);g.connect(ctx.destination);source=s;amp=g;
  s.onended=()=>{try{s.disconnect();g.disconnect();}catch{}if(source===s){source=null;amp=null;}};s.start();return true;
 }};
}
