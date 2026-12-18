import {BREACH_GROUND_SURFACES} from './breach-layout.js';
const allowed=new Set(['metal','concrete','tarmac','wood','carpet','gravel','grass','stone','sand','water']);
// Level data names more materials than there are recordings: each one is played with the closest real
// recording (plants and soil are walked on as grass, rock and tile as hard stone, plaster as concrete).
export const FOOT_SURFACE_ALIAS=Object.freeze({plant:'grass',dirt:'grass',rock:'stone',tile:'stone',plaster:'concrete',sidewalk:'concrete',fabric:'carpet'});
export const footSurface=name=>allowed.has(name)?name:FOOT_SURFACE_ALIAS[name]||null;
export function walkingSurface(game,{ground=null,actor=game.player}={}){
 const p=actor,h=p.elevation||0;
 // The top actually supporting the feet takes priority over the ground below it.
 for(const b of game.obstacles||[]){if(Math.abs((b.y||0)+b.height-h)<.17&&Math.abs(p.x-b.x)<=b.hx&&Math.abs(p.z-b.z)<=b.hz){const f=footSurface(b.surface);if(f)return f;}}
 const support=(game.surfacesAt?.(p.x,p.z,game.time)||[]).find(s=>Math.abs(s.height-h)<.17&&footSurface(s.surface||s.material));
 if(support)return footSurface(support.surface||support.material);
 if((game.surfacesAt?.(p.x,p.z,game.time)||[]).some(s=>s.height>.15&&Math.abs(s.height-h)<.17))return 'metal';
 const native=footSurface(ground?.(p));if(native)return native;
 if(game.campaign?.id==='breche-violette-01')return BREACH_GROUND_SURFACES.find(s=>p.z>=s.minZ&&p.z<s.maxZ)?.surface||'concrete';
 return game.mode==='training'?'concrete':'tarmac';
}
// Existing metal/tarmac takes retained; new concrete, wood, carpet and creaks
// have documented permissive licenses in audio/cc0-foley/*.json. Grass, stone, sand, water and the
// extra concrete / wood / carpet takes are third-party recordings listed in audio/cc0-surfaces/manifest.json.
const NEW=(name,n)=>Array.from({length:n},(_,i)=>'./audio/cc0-surfaces/'+name+i+'.wav');
export const SURFACE_CLIPS=Object.freeze({
 metal:[0,1,2].map(n=>'./audio/footsteps/metal-'+n+'.wav'),
 tarmac:[0,1,2].map(n=>'./audio/footsteps/tarmac-'+n+'.wav'),
 concrete:[0,1,2,3].map(n=>'./audio/cc0-foley/step-hard-'+n+'.wav'),
 wood:['./audio/cc0-foley/footstep-wood-1.wav','./audio/cc0-foley/footstep-wood-2.wav',...NEW('wood-k',5)],
 carpet:['./audio/cc0-foley/footstep-carpet.wav',...['k0','k1','k3'].map(k=>'./audio/cc0-surfaces/carpet-'+k+'.wav')],
 grass:NEW('grass-',5),
 stone:['l1','l2','l3','r1','r2','r3'].map(k=>'./audio/cc0-surfaces/stone-'+k+'.wav'),
 sand:['l1','l2','l3','r1','r2','r3'].map(k=>'./audio/cc0-surfaces/sand-'+k+'.wav'),
 water:NEW('water-',2),
 gravel:[1,2,3].map(n=>'./audio/cc0-nature/step_gravel_'+n+'.ogg'),
 creak:['./audio/cc0-foley/door-creak.wav']
});
export function createSurfaceSteps(ctx,{fetchFile=globalThis.fetch}={}){
 const bank=new Map(),voices=new Set(),controllers=new Set(),last=new Map();let loading=null,disposed=false,played=0,creaks=0;
 async function load(){
  if(loading)return loading;
  loading=Promise.all(Object.entries(SURFACE_CLIPS).flatMap(([surface,files])=>files.map(async(file,n)=>{
   const abort=new AbortController();controllers.add(abort);const timer=setTimeout(()=>abort.abort(),5000);
   try{const r=await fetchFile(new URL(file,import.meta.url),{signal:abort.signal});if(!r.ok)throw Error('foley fetch');const buffer=await ctx.decodeAudioData(await r.arrayBuffer());if(!disposed)bank.set(surface+'-'+n,buffer);}
   catch{}finally{clearTimeout(timer);controllers.delete(abort);}
  })));return loading;
 }
 function play(surface,{destination,crouched=false,speed=5,foot=0,panValue=null,volume=null,rate=null,cutoff=null,variant=null,foreign=false}={}){
  if(disposed||ctx.state!=='running'||voices.size>=4||(foreign&&Array.from(voices).filter(v=>v.foreign).length>=2)||!destination)return false;
  const key=SURFACE_CLIPS[surface]?surface:'concrete',files=SURFACE_CLIPS[key];
  const available=files.map((_,n)=>n).filter(n=>bank.has(key+'-'+n));if(!available.length)return false;
  const prev=last.get(key),n=variant===null?(available.find(i=>i>prev)??available[0]):available[variant%available.length];
  if(!foreign)last.set(key,n);
  const buffer=bank.get(key+'-'+n),source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
  source.buffer=buffer;source.playbackRate.value=rate??(.97+(played%5)*.015);
  filter.type='lowpass';filter.frequency.value=Math.min(cutoff??Infinity,({metal:4800,tarmac:1800,concrete:3800,wood:3400,carpet:2100,gravel:4200,grass:3300,stone:4600,sand:2700,water:3400,creak:2800})[key]);
  gain.gain.value=volume??(crouched?.038:.075)*Math.max(.7,Math.min(1.25,speed/6));
  source.connect(filter);filter.connect(gain);gain.connect(pan||destination);if(pan){pan.pan.value=panValue??(foot%2?1:-1)*.12;pan.connect(destination);}
  const nodes=[source,filter,gain,...(pan?[pan]:[])],entry={source,nodes,foreign};voices.add(entry);
  source.onended=()=>{voices.delete(entry);nodes.forEach(n=>n.disconnect());};source.start();source.stop(ctx.currentTime+buffer.duration/source.playbackRate.value+.02);
  if(!foreign){if(key==='creak')creaks++;else played++;}return true;
 }
 function pause(){for(const e of voices){try{e.source.stop();}catch{}e.nodes.forEach(n=>n.disconnect());}voices.clear();}
 return {load,play,pause,stats:()=>({loaded:bank.size,played,creaks,voices:voices.size}),dispose(){disposed=true;controllers.forEach(c=>c.abort());controllers.clear();pause();bank.clear();}};
}
