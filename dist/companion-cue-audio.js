// Two CC0 Kenney Interface Sounds, exact local bytes; audio/cc0-comms/manifest.json.
export const COMMS_FILES=Object.freeze({gab:'./audio/cc0-comms/gab.ogg',car:'./audio/cc0-comms/car.ogg'});
const banks=new WeakMap();
export function companionIdentity(line){
 const key=String(typeof line==='string'?line:line?.who||line?.speaker?.name||'').trim().toLowerCase();
 if(key==='leo'||key==='léo'||key.includes('le-0'))return 'leo';
 if(key==='gab'||key==='gaby'||key.includes('gab-1'))return 'gab';
 if(key==='car'||key==='cara'||key.includes('car-14'))return 'car';
 return null;
}
export function companionCuePlan(person,mood='message',duration=.8){
 if(!COMMS_FILES[person]&&person!=='leo')return [];
 const urgent=['danger','attaque','cible'].includes(mood),rate=person==='leo'?.78:person==='gab'?1.04:.86;
 const count=Math.max(1,Math.min(3,Math.floor(duration/.28)));
 return Array.from({length:count},(_,i)=>({delay:i*.25,rate:rate*(urgent?1.12:1)*(i%2?.96:1),gain:(urgent?.12:.085)*(i?.64:1),limit:.20}));
}
export function preloadCompanionCues(ctx,fetchFile=globalThis.fetch){
 if(!ctx?.decodeAudioData)return Promise.resolve({});
 if(banks.has(ctx))return banks.get(ctx);
 if(!fetchFile)return Promise.resolve({});
 if(!banks.has(ctx))banks.set(ctx,Promise.all(Object.entries(COMMS_FILES).map(async([k,file])=>{try{const r=await fetchFile(new URL(file,import.meta.url));if(!r.ok)return[k,null];return[k,await ctx.decodeAudioData(await r.arrayBuffer())];}catch{return[k,null];}})).then(Object.fromEntries));
 return banks.get(ctx);
}
export function createCompanionCuePlayer({getContext=()=>null,enabled=()=>true}={}){
 let generation=0,voices=[],disposed=false;
 function stop(){generation++;for(const v of voices){try{v.src.stop();}catch{}v.src.disconnect();v.g.disconnect();}voices=[];}
 function play(line,{mood='message',duration=.8,context=null}={}){
  const person=companionIdentity(line),ctx=context||getContext();
  if(disposed||!person||!enabled()||ctx?.state!=='running')return false;
  stop();const token=generation,requested=ctx.currentTime;
  void preloadCompanionCues(ctx).then(bank=>{
   if(disposed||generation!==token||!enabled()||ctx.state!=='running'||ctx.currentTime-requested>.4)return;
   const b=bank[person==='leo'?'gab':person];if(!b?.duration)return;
   for(const p of companionCuePlan(person,mood,duration)){
    const src=ctx.createBufferSource(),g=ctx.createGain(),t=ctx.currentTime+.015+p.delay,len=Math.min(p.limit,b.duration/p.rate);
    src.buffer=b;src.playbackRate.value=p.rate;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(p.gain,t+Math.min(.01,len*.2));g.gain.setValueAtTime(p.gain,t+len*.7);g.gain.linearRampToValueAtTime(0,t+len);
    src.connect(g);g.connect(ctx.destination);const v={src,g};voices.push(v);
    src.onended=()=>{src.disconnect();g.disconnect();voices=voices.filter(x=>x!==v);};src.start(t,0,len*p.rate);
   }
  });return true;
 }
 return {play,stop,preload:()=>preloadCompanionCues(getContext()),dispose(){disposed=true;stop();},get active(){return voices.length;}};
}
