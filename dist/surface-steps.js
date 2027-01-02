import {solidCollider,footprintContains,colliderBaseAt} from './world-collision.js';
import {BREACH_GROUND_SURFACES} from './breach-layout.js';
const allowed=new Set(['metal','concrete','tarmac','wood','carpet','gravel','grass','stone','sand','water','tile','resin','rubber','grate']);
// Level data names more materials than there are recordings: each one is played with the closest real
// recording (plants and soil are walked on as grass, rock as hard stone, plaster as concrete).
export const FOOT_SURFACE_ALIAS=Object.freeze({plant:'grass',dirt:'grass',rock:'stone',plaster:'concrete',sidewalk:'concrete',fabric:'carpet'});
export const footSurface=name=>allowed.has(name)?name:FOOT_SURFACE_ALIAS[name]||null;
export function walkingSurface(game,{ground=null,actor=game.player}={}){
 const p=actor,h=p.elevation||0;
 // The top actually supporting the feet takes priority over the ground below it.
 const query=game.combatObstacleCandidates?.(p,p,0)||game.obstacles||[];
 for(const b of query){if(b&&solidCollider(b)&&footprintContains(b,p.x,p.z,1e-6)&&Math.abs(colliderBaseAt(b,p.x,p.z)+b.height-h)<.17){const f=footSurface(b.surface);if(f)return f;}}
 const surfaces=game.surfacesAt?.(p.x,p.z,game.time)||[];
 const support=surfaces.find(s=>Math.abs(s.height-h)<.17&&footSurface(s.surface||s.material));
 if(support)return footSurface(support.surface||support.material);
 if(surfaces.some(s=>s.height>.15&&Math.abs(s.height-h)<.17))return 'metal';
 const native=footSurface(ground?.(p));if(native)return native;
 if(game.campaign?.id==='breche-violette-01')return BREACH_GROUND_SURFACES.find(s=>p.z>=s.minZ&&p.z<s.maxZ)?.surface||'concrete';
 return game.mode==='training'?'concrete':'tarmac';
}
// Existing metal/tarmac takes retained; new concrete, wood, carpet and creaks
// have documented permissive licenses in audio/cc0-foley/*.json. Grass, stone, sand, water and the
// extra concrete / wood / carpet takes are third-party recordings listed in audio/cc0-surfaces/manifest.json.
const NEW=(name,n)=>Array.from({length:n},(_,i)=>'./audio/cc0-surfaces/'+name+i+'.wav');
const PAS=(name,n)=>Array.from({length:n},(_,i)=>'./audio/cc0-pas/'+name+'-'+i+'.wav');
// Mise à niveau des prises d'origine, mesurée entre 450 et 5 000 Hz : aucune matière ne disparaît derrière une autre.
const NEAR=Object.freeze({tile:'stone',resin:'concrete',rubber:'carpet',grate:'metal',stone:'concrete',carpet:'concrete'});
const LEVEL=Object.freeze({tarmac:1.6,concrete:1.25,grass:1.5,stone:.62});
export const SURFACE_CLIPS=Object.freeze({
 metal:[0,1,2].map(n=>'./audio/footsteps/metal-'+n+'.wav'),
 tarmac:[0,1,2].map(n=>'./audio/footsteps/tarmac-'+n+'.wav'),
 concrete:[0,1,2,3].map(n=>'./audio/cc0-foley/step-hard-'+n+'.wav'),
 // Bois, moquette, carrelage, résine, caoutchouc et caillebotis : prises recalées dans la bande d'un haut-parleur de
 // téléphone (tools/audio/pas_matieres.py). Les anciennes prises de bois et de moquette n'y avaient presque rien au-dessus de 300 Hz.
 wood:PAS('parquet',4),
 carpet:PAS('moquette',2),
 tile:PAS('carrelage',4),
 resin:PAS('resine',4),
 rubber:PAS('souple',3),
 grate:PAS('grille',3),
 grass:NEW('grass-',4),
 stone:['l1','r1','l2','r2'].map(k=>'./audio/cc0-surfaces/stone-'+k+'.wav'),
 sand:['l1','r1','l2','r2'].map(k=>'./audio/cc0-surfaces/sand-'+k+'.wav'),
 water:NEW('water-',2),
 gravel:[1,2,3].map(n=>'./audio/cc0-nature/step_gravel_'+n+'.ogg'),
 creak:['./audio/cc0-foley/door-creak.wav']
});
export function createSurfaceSteps(ctx,{fetchFile=globalThis.fetch,surfaces=null,level=1}={}){
 const bank=new Map(),voices=new Set(),controllers=new Set(),last=new Map();let loading=null,disposed=false,played=0,creaks=0;
 async function load(){
  if(loading)return loading;
  // Make one take for each material usable before decoding its variations.
  // Limit simultaneous fetch/decode work, especially on the first mobile gesture.
  const entries=Object.entries(SURFACE_CLIPS).filter(([surface])=>!surfaces||surfaces.includes(surface));
  const jobs=[];for(let n=0;n<Math.max(0,...entries.map(([,files])=>files.length));n++)
   for(const [surface,files] of entries)if(files[n])jobs.push({surface,file:files[n],n});
  let cursor=0;
  async function worker(){while(!disposed&&cursor<jobs.length){
   const {surface,file,n}=jobs[cursor++],abort=new AbortController();controllers.add(abort);const timer=setTimeout(()=>abort.abort(),8500);
   try{const r=await fetchFile(new URL(file,import.meta.url),{signal:abort.signal});if(!r.ok)throw Error('foley fetch');const buffer=await ctx.decodeAudioData(await r.arrayBuffer());if(!disposed)bank.set(surface+'-'+n,buffer);}
   catch{}finally{clearTimeout(timer);controllers.delete(abort);}
  }}
  loading=Promise.all(Array.from({length:Math.min(4,jobs.length)},worker));return loading;
 }
 function play(surface,{destination,crouched=false,speed=5,foot=0,panValue=null,volume=null,rate=null,cutoff=null,variant=null,foreign=false,reflection=null,landing=false}={}){
  if(disposed||ctx.state!=='running'||voices.size>=4||(foreign&&Array.from(voices).filter(v=>v.foreign).length>=2)||!destination)return false;
  // Une matière absente de la banque (niveau qui n'en charge que quelques-unes) prend la plus proche.
  let key=SURFACE_CLIPS[surface]?surface:'concrete';
  const loaded=k=>SURFACE_CLIPS[k].map((_,n)=>n).filter(n=>bank.has(k+'-'+n));
  let available=loaded(key);if(!available.length&&NEAR[key]){key=NEAR[key];available=loaded(key);}
  if(!available.length)return false;
  const prev=last.get(key),n=variant===null?(available.find(i=>i>prev)??available[0]):available[variant%available.length];
  if(!foreign)last.set(key,n);
  const buffer=bank.get(key+'-'+n),source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
  source.buffer=buffer;source.playbackRate.value=rate??(landing?.90:.97+(played%5)*.015);
  filter.type='lowpass';filter.frequency.value=Math.min(cutoff??Infinity,({metal:4800,tarmac:1800,concrete:3800,wood:5200,carpet:4200,tile:7000,resin:5200,rubber:2600,grate:6500,gravel:4200,grass:3300,stone:4600,sand:2700,water:3400,creak:2800})[key]);
  gain.gain.value=volume??(landing?.115:crouched?.038:.075)*Math.max(.7,Math.min(1.25,speed/6))*(LEVEL[key]||1)*level;
  source.connect(filter);filter.connect(gain);gain.connect(pan||destination);if(reflection)gain.connect(reflection);if(pan){pan.pan.value=panValue??(foot%2?1:-1)*.12;pan.connect(destination);}
  const nodes=[source,filter,gain,...(pan?[pan]:[])],entry={source,nodes,foreign};voices.add(entry);
  source.onended=()=>{voices.delete(entry);nodes.forEach(n=>n.disconnect());};source.start();source.stop(ctx.currentTime+buffer.duration/source.playbackRate.value+.02);
  if(!foreign){if(key==='creak')creaks++;else played++;}return true;
 }
 function pause(){for(const e of voices){try{e.source.stop();}catch{}e.nodes.forEach(n=>n.disconnect());}voices.clear();}
 return {load,play,pause,stats:()=>({loaded:bank.size,played,creaks,voices:voices.size}),dispose(){disposed=true;controllers.forEach(c=>c.abort());controllers.clear();pause();bank.clear();}};
}
