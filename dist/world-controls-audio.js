import {objectiveKind} from './physical-objectives.js';
import {enemyListener,enemySpatialMix} from './enemy-audio-profiles.js';

const cache=new WeakMap();
const small='./audio/cc0-mechanical/contact-fin.wav',a='./audio/cc0-mechanical/contact-ferme-a.wav',b='./audio/cc0-mechanical/contact-ferme-b.wav';
export const WORLD_CONTROL_SAMPLES=Object.freeze({
 light:[small,small],
 power:[a,b],
 valve:[b,a],
});
const profiles={
 light:{gain:.21,cutoff:3950,rates:[.96,1.04],limit:.105},
 power:{gain:.23,cutoff:3200,rates:[.97,1.01],limit:.14},
 valve:{gain:.20,cutoff:2900,rates:[.84,.91],limit:.15},
};
function bank(ctx){
 if(!cache.has(ctx))cache.set(ctx,{buffers:new Map(),loading:null,voices:new Set(),serial:0});
 return cache.get(ctx);
}
export function preloadWorldControls(ctx,fetchFile=globalThis.fetch){
 if(!ctx||!fetchFile)return;
 const b=bank(ctx);
 return b.loading??=Promise.allSettled([...new Set(Object.values(WORLD_CONTROL_SAMPLES).flat())].map(async url=>{
  const r=await fetchFile(new URL(url,import.meta.url));if(r.ok)b.buffers.set(url,await ctx.decodeAudioData(await r.arrayBuffer()));
 }));
}
const physical={switch:'power',breaker:'power',power:'power',valve:'valve',isolation:'power',hydraulic:'valve',access:'light',console:'light',radio:'light',data:'light',terminal:'light','range-control':'power','range-terminal':'light'};
export function resolveControl(it,layout={}){
 if(!it||it.fieldMode)return null;
 const fromMap=layout.DEVICES?.find(x=>x.id===it.id)||
  layout.OBJECTIVE_STATIONS?.find(x=>x.id===it.id)||layout.objectiveStations?.()?.find(x=>x.id===it.id)||it.station||it;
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
 const b=bank(ctx),set=WORLD_CONTROL_SAMPLES[source.category],id=b.serial++%set.length;
 if(b.voices.size>=4)return false;
 const buffer=b.buffers.get(set[id])||b.buffers.get(set[1-id]);if(!buffer){void preloadWorldControls(ctx);return false;}
 const audio=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
 const p=profiles[source.category];
 audio.buffer=buffer;audio.playbackRate.value=p.rates[id];
 g.gain.value=p.gain*mix.gain;f.type='lowpass';f.frequency.value=Math.min(p.cutoff,mix.cutoff);
 if(pan)pan.pan.value=mix.pan;
 audio.connect(f);f.connect(g);g.connect(pan||destination||ctx.destination);pan?.connect(destination||ctx.destination);
 const entry={audio,cleanup:()=>{if(!b.voices.delete(entry))return;[audio,g,f,pan].forEach(n=>n?.disconnect());}};b.voices.add(entry);
 audio.onended=entry.cleanup;audio.start();audio.stop(ctx.currentTime+Math.min(p.limit,buffer.duration/audio.playbackRate.value)+.008);return true;
}
export function stopWorldControls(ctx){
 const b=ctx&&cache.get(ctx);if(!b)return;
 for(const entry of b.voices){try{entry.audio.stop();}catch{}entry.cleanup();}
}
