import {objectiveKind} from './physical-objectives.js';
import {enemyListener,enemySpatialMix} from './enemy-audio-profiles.js';

const cache=new WeakMap();
const sounds=Object.freeze({
 light:['./audio/cc0-controls/light-a.wav','./audio/cc0-controls/light-b.wav'],
 power:['./audio/cc0-controls/power-a.wav','./audio/cc0-controls/power-b.wav'],
 valve:['./audio/combat/rifle-mechanism.wav','./audio/combat/metal-light.wav'],
});
function bank(ctx){
 if(!cache.has(ctx))cache.set(ctx,{buffers:new Map(),loading:null,voices:new Set(),serial:0});
 return cache.get(ctx);
}
export function preloadWorldControls(ctx,fetchFile=globalThis.fetch){
 if(!ctx||!fetchFile)return;
 const b=bank(ctx);
 return b.loading??=Promise.allSettled([...new Set(Object.values(sounds).flat())].map(async url=>{
  const r=await fetchFile(new URL(url,import.meta.url));if(r.ok)b.buffers.set(url,await ctx.decodeAudioData(await r.arrayBuffer()));
 }));
}
const physical={switch:'power',breaker:'power',power:'power',valve:'valve',access:'light',console:'light',radio:'light',data:'light',terminal:'light','range-control':'power','range-terminal':'light'};
export function resolveControl(it,layout={}){
 if(!it)return null;
 const fromMap=layout.DEVICES?.find(x=>x.id===it.id)||
  layout.OBJECTIVE_STATIONS?.find(x=>x.id===it.id)||it.station||it;
 const kind=fromMap.kind||it.kind||objectiveKind(it);
 const category=physical[kind];
 if(!category||![fromMap.x,fromMap.z].every(Number.isFinite))return null;
 return {category,x:fromMap.x,y:(fromMap.y??it.y??0)+(it.absoluteAudioY?0:1.13),z:fromMap.z};
}
export function playWorldControl(ctx,it,{layout,player,head,yaw=0,blocked,destination}={}){
 if(!ctx||!player||ctx.state!=='running'||globalThis.document?.hidden)return false;
 const source=resolveControl(it,layout);
 if(!source)return false;
 const eye=enemyListener(player,head),distance=Math.hypot(source.x-eye.x,source.y-eye.y,source.z-eye.z);
 // Near use has already passed the interaction's sight check; avoid counting the console's own cabinet as a wall.
 const mix=enemySpatialMix(source,eye,yaw,23,distance>4&&blocked?.(source,eye));
 if(!mix)return false;
 const b=bank(ctx),set=sounds[source.category],id=b.serial++%set.length;
 if(b.voices.size>=4)return false;
 const buffer=b.buffers.get(set[id])||b.buffers.get(set[1-id]);if(!buffer){void preloadWorldControls(ctx);return false;}
 const audio=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
 audio.buffer=buffer;audio.playbackRate.value=source.category==='valve'?.72+id*.12:1+id*.04;
 g.gain.value=(source.category==='power'?.36:.29)*mix.gain;f.type='lowpass';f.frequency.value=mix.cutoff;
 if(pan)pan.pan.value=mix.pan;
 audio.connect(f);f.connect(g);g.connect(pan||destination||ctx.destination);pan?.connect(destination||ctx.destination);
 const entry={audio,cleanup:()=>{if(!b.voices.delete(entry))return;[audio,g,f,pan].forEach(n=>n?.disconnect());}};b.voices.add(entry);
 audio.onended=entry.cleanup;audio.start();audio.stop(ctx.currentTime+Math.min(.62,buffer.duration/audio.playbackRate.value)+.012);return true;
}
export function stopWorldControls(ctx){
 const b=ctx&&cache.get(ctx);if(!b)return;
 for(const entry of b.voices){try{entry.audio.stop();}catch{}entry.cleanup();}
}
