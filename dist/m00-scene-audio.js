// Actual recordings only. FSD50K CC0 provenance: audio/cc0-m00/manifest.json.
// One dry route and two feedback-free early-reflection taps; no impulse buffers,
// GPU effects or extra media. The existing motif stays on its original dry bus.
import {smoothLoop} from './nature-audio.js';
import {ROOM_ACOUSTICS,setAcousticTaps} from './room-acoustics.js';
const keys=['schoolyard','street','lift-open','lift-close','lift-ride','cutlery','air-room','click','beep','power-on','power-hum','wind-night'];
const loops=new Set(['schoolyard','street','air-room','power-hum','wind-night']);
const url=k=>new URL(k==='motif'?'./assets/sfx/pw-crt-4-notes.mp3':'./audio/cc0-m00/'+k+'.mp3',import.meta.url);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function sceneRoom(stage,p={}){
 if(!stage)return 'outdoor';
 switch(stage.space){
  case 'city': case 'capsules': return 'outdoor';
  // Authored cabin starts behind the hall's z=-6 threshold; its metal
  // ceiling is 2.67m versus 3.8m for the twelve-metre-wide lobby.
  case 'lobby': return p.z < -6 ? 'compact':'hall';
  case 'apartment': return 'compact';
  case 'lab': return 'hall';
  case 'caserne': return 'corridor';
  case 'refuge': return 'hall';
  case 'radio-salvage': return 'compact';
  case 'farewell': return 'hall';
  default:return 'outdoor';
 }
}
function source(id,gain,p,anchor,r=12,filter=5600){
 if(!anchor||!p)return {id,gain,pan:0,filter};
 const dx=anchor[0]-(p.x||0),dz=anchor[1]-(p.z||0),d=Math.hypot(dx,dz),yaw=p.yaw||0;
 return {id,gain:gain*Math.pow(Math.max(0,1-d/r),1.5),pan:clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))/Math.max(1.4,d)*.7,-.7,.7),filter};
}
export function sceneMix(stage,player={}){
 if(!stage)return [];
 const room=sceneRoom(stage,player),bed=(id,gain,filter=5400)=>source(id,gain,player,null,0,filter),local=(id,gain,anchor,r,filter)=>source(id,gain,player,anchor,r,filter);
 if(stage.space==='city'){
  if(stage.blackout)return [bed('wind-night',.13,3400)];
  return [bed('street',stage.id==='school'?.16:.12),...(stage.id==='school'?[local('schoolyard',.17,[-11.8,14],34,5700)]:[])];
 }
 if(stage.blackout)return stage.space==='caserne'?[bed('air-room',.018,1100)]:[bed('wind-night',.035,850)];
 if(stage.space==='capsules')return [bed('wind-night',.13,3700)];
 if(stage.space==='lobby')return [bed('air-room',room==='compact'?.032:.055,room==='compact'?1500:3600),bed('street',room==='compact'?.007:.024,room==='compact'?440:920)];
 // Tilleuls operator table is visible along the north wall; no phantom machinery outdoors.
 if(stage.space==='lab')return [bed('air-room',.084,4400),local('power-hum',.064,[0,-3.8],13,2900)];
 if(stage.space==='radio-salvage')return [bed('air-room',.07,3200),local('power-hum',stage.id==='adult-radio'?.025:.065,[-2,-2],9,3500)];
 if(stage.space==='refuge'&&['adult-motif','adult-brief','adult-listen-entry'].includes(stage.id))return [local('power-hum',.06,[-.15,-3],13,2700)];
 if(stage.space==='apartment')return [bed('air-room',.042,2200),bed('street',.009,620)];
 return [bed('air-room',.06,3000)];
}
export function createM00Audio(ctx,{fetcher=globalThis.fetch}={}){
 const bank=new Map(),pending=new Map(),running=new Map(),retiring=new Set(),oneShots=new Set();
 let dead=false,epoch=0,desired=new Map(),room='outdoor';
 const master=ctx.createGain(),effects=ctx.createGain(),filter=ctx.createBiquadFilter();master.gain.value=.8;master.connect(ctx.destination);
 effects.connect(master);filter.type='lowpass';effects.connect(filter);
 const lines=[0,1].map(()=>{const line=ctx.createDelay(.25),level=ctx.createGain();level.gain.value=0;filter.connect(line);line.connect(level);level.connect(master);return {line,level};});
 const taps={filter,lines};setAcousticTaps(taps,room,ctx.currentTime);
 function setRoom(next){if(!Object.hasOwn(ROOM_ACOUSTICS,next)||next===room)return;room=next;setAcousticTaps(taps,room,ctx.currentTime);}
 async function load(k){if(dead||(!keys.includes(k)&&k!=='motif'))return null;if(bank.has(k))return bank.get(k);if(pending.has(k))return pending.get(k);const task=(async()=>{try{const r=await fetcher(url(k));if(!r.ok)return null;let b=await ctx.decodeAudioData(await r.arrayBuffer());if(loops.has(k))b=smoothLoop(ctx,b,.35);if(!dead)bank.set(k,b);return b;}catch{return null;}finally{pending.delete(k);}})();pending.set(k,task);return task;}
 function release(node){retiring.delete(node);node.src.onended=null;try{node.src.stop();}catch{}for(const n of [node.src,node.gain,node.filter,node.pan])n?.disconnect();}
 function fade(v){if(retiring.size>=2)release(retiring.values().next().value);retiring.add(v);const t=ctx.currentTime;v.gain.gain.setTargetAtTime(0,t,.07);v.src.onended=()=>release(v);try{v.src.stop(t+.32);}catch{release(v);}}
 function update(v,item){const t=ctx.currentTime;v.gain.gain.setTargetAtTime(item.gain,t,.22);v.filter.frequency.setTargetAtTime(item.filter,t,.14);v.pan?.pan.setTargetAtTime(item.pan,t,.16);}
 async function cue(k,options={}){if(dead||oneShots.size>=4)return false;const token=epoch;if(ctx.state!=='running'){try{await ctx.resume();}catch{return false;}}const b=await load(k);if(!b||dead||token!==epoch||ctx.state!=='running'||oneShots.size>=4)return false;const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=b;gain.gain.value=options.gain??.34;src.connect(gain);gain.connect(k==='motif'?master:effects);const offset=options.offset||0,len=options.duration?Math.min(options.duration,b.duration-offset):b.duration-offset;if(len<=0){src.disconnect();gain.disconnect();return false;}const v={src,gain};oneShots.add(v);src.onended=()=>{oneShots.delete(v);src.disconnect();gain.disconnect();};src.start(0,offset,len);return true;}
 async function set(stage,player,{quiet=false}={}){
  if(dead)return;setRoom(sceneRoom(stage,player));const token=epoch;
  desired=new Map((quiet?[]:sceneMix(stage,player)).filter(item=>item.gain>.0005).map(item=>[item.id,item]));
  for(const [id,v] of running)if(!desired.has(id)){running.delete(id);fade(v);}
  await Promise.all([...desired].map(async([id,item])=>{
   const existing=running.get(id);if(existing){update(existing,item);return;}
   const b=await load(id),latest=desired.get(id);if(!b||!latest||dead||token!==epoch||running.has(id)||ctx.state!=='running')return;
   const src=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),pan=ctx.createStereoPanner?.();
   src.buffer=b;src.loop=true;gain.gain.value=0;filter.type='lowpass';filter.frequency.value=latest.filter;src.connect(filter);filter.connect(gain);gain.connect(pan||master);pan?.connect(master);
   const v={src,gain,filter,pan};running.set(id,v);src.start();update(v,latest);
  }));
 }
 function stopAll(){epoch++;desired.clear();for(const v of [...running.values(),...retiring])release(v);running.clear();for(const v of oneShots)release(v);oneShots.clear();}
 return {set,cue,stepOutput:effects,preload:k=>load(k),motifFirst:()=>cue('motif',{offset:0,duration:2.25,gain:.39}),motifFourth:()=>cue('motif',{offset:2.68,duration:.8,gain:.43}),stopAll,stats:()=>({files:bank.size,loops:running.size,retiring:retiring.size,oneShots:oneShots.size,room,reflectionTaps:2,sources:[...desired.values()].map(({id,gain,pan,filter})=>({id,gain,pan,filter}))}),dispose(){dead=true;stopAll();for(const n of [effects,filter,...lines.flatMap(({line,level})=>[line,level]),master])n.disconnect();bank.clear();pending.clear();}};
}
