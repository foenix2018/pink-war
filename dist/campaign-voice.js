// Pre-rendered original character voices. Reuse the game's existing AudioContext:
// no synthesis, new context, WebGL allocation or bulk preload on the phone.
import {CAMPAIGN_VOICE_CLIPS} from './campaign-voice-clips.js?v=4';
const aliases={'sergente roche':'roche',gab:'gaby','gab-1':'gaby',car:'cara','car-14':'cara','le-0':'leo','léo':'leo','zoz-0':'zoz','nox-1':'nox','père':'pere','mère':'mere','veille':'pere','épar':'civil-m','epar':'civil-m','civil':'civil-m','agent':'directoire','prime':'ordre','canal 07':'radio','radio · veille-4':'pere'};
const norm=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ');
const voiceOf=s=>aliases[norm(s)]||norm(s);
const key=(voice,text)=>voice+'\0'+norm(text);
export function createVoiceIndex(rows){
 const map=new Map();
 for(const r of rows){
  if(typeof r?.id!=='string'||!r.voice||!r.text||!Number.isFinite(r.duration))continue;
  const k=key(r.voice,r.text);
  // Preserve the first version if a line is reused in different scenes.
  if(!map.has(k))map.set(k,r);
 }
 return map;
}
const index=createVoiceIndex(CAMPAIGN_VOICE_CLIPS);
export function lookupCampaignVoice(line,voiceIndex=index){
 const name=norm(line?.speaker?.name??line?.speaker);
 let who=voiceOf(line?.voice??line?.who??name);
 if(who==='voss')who=name.includes('tony')?'tony':'mara';
 if(who==='radio'&&name.includes('tony'))who='tony';
 if(who==='radio'&&name.includes('voss'))who='mara';
 return voiceIndex.get(key(who,line?.text))||null;
}
export function campaignVoiceSeconds(line,seconds,voiceIndex=index){
 const clip=lookupCampaignVoice(line,voiceIndex);
 return clip?Math.max(seconds,clip.duration+.25):seconds;
}
export function createCampaignVoicePlayer({getContext=()=>null,enabled=()=>true,fetchFile=globalThis.fetch,voiceIndex=index,base=new URL('./audio/campaign-voice/',import.meta.url),volume=.85,maxCache=8}={}){
 let generation=0,active=null,controller=null,disposed=false,queue=[],bankContext=null;
 const bank=new Map();
 function stop(){
  generation++;queue=[];controller?.abort();controller=null;
  if(active){const a=active;active=null;a.src.onended=null;try{a.src.stop();}catch{}try{a.src.disconnect();a.g.disconnect();}catch{}}
 }
 async function load(ctx,clip,signal){
  if(bankContext!==ctx){bank.clear();bankContext=ctx;}
  if(bank.has(clip.id)){const b=bank.get(clip.id);bank.delete(clip.id);bank.set(clip.id,b);return b;}
  const url=new URL(clip.id+'.mp3',base);if(clip.revision)url.searchParams.set('v',clip.revision);
  const res=await fetchFile(url,{signal});if(!res.ok)throw Error('voice unavailable');
  const buf=await ctx.decodeAudioData(await res.arrayBuffer());
  if(signal.aborted)throw Error('cancelled');
  bank.set(clip.id,buf);while(bank.size>maxCache)bank.delete(bank.keys().next().value);
  return buf;
 }
 async function pump(token,ctx){
  if(token!==generation||disposed||!enabled()||ctx.state!=='running')return;
  const clip=queue.shift();if(!clip)return;
  controller=new AbortController();const local=controller;
  try{
   const buf=await load(ctx,clip,local.signal);
   if(token!==generation||disposed||!enabled()||ctx.state!=='running')return;
   const src=ctx.createBufferSource(),g=ctx.createGain();src.buffer=buf;g.gain.value=volume;
   src.connect(g);g.connect(ctx.destination);active={src,g,clip,ctx,startedAt:Number.isFinite(ctx.currentTime)?ctx.currentTime:0};
   src.onended=()=>{try{src.disconnect();g.disconnect();}catch{}if(active?.src===src)active=null;void pump(token,ctx);};src.start();
  }catch{if(token===generation)void pump(token,ctx);}
 }
 function playSequence(lines){
  stop();const ctx=getContext();
  if(disposed||!enabled()||ctx?.state!=='running'||typeof fetchFile!=='function')return false;
  queue=lines.map(l=>lookupCampaignVoice(l,voiceIndex)).filter(Boolean);
  if(!queue.length)return false;
  void pump(generation,ctx);return true;
 }
 return {play:line=>playSequence([line]),playSequence,stop,dispose(){stop();bank.clear();disposed=true;},get active(){return !!active;},get playback(){if(!active)return null;const elapsed=Math.max(0,(Number.isFinite(active.ctx.currentTime)?active.ctx.currentTime:active.startedAt)-active.startedAt);return {id:active.clip.id,elapsed,duration:active.clip.duration};},get cached(){return bank.size;}};
}

// Fixed film cues: start at most once per slot, never play an entire late
// clip over the next actor. A silent/missing clip leaves the caption intact.
export function createTimedCampaignVoice(options={}){
 const player=createCampaignVoicePlayer(options),voiceIndex=options.voiceIndex??index;
 let current=null,started=false;
 function stop(){player.stop();current=null;started=false;}
 function update(line,time,{scope='',voice}={}){
  if(options.enabled&&!options.enabled()){if(current!==null)stop();return false;}
  if(!line){if(current!==null)stop();return false;}
  const at=Number(line.start??line.at),end=Number(line.end??line.to);
  if(!Number.isFinite(at)||!Number.isFinite(end)||time<at||time>=end){if(current!==null)stop();return false;}
  const item={speaker:line.speaker??line.who??line.qui,who:line.who,voice,text:line.text??line.texte};
  const cue=scope+'\0'+at+'\0'+item.text;
  if(cue!==current){player.stop();current=cue;started=false;}
  if(started)return true;
  const clip=lookupCampaignVoice(item,voiceIndex);
  if(!clip||time-at>.25||time+clip.duration+.08>end)return false;
  started=player.play(item);return started;
 }
 return {update,stop,dispose(){stop();player.dispose();},get active(){return player.active;},get playback(){return player.playback;}};
}
