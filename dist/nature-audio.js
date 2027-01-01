// CC0 field recordings, documented in audio/cc0-nature/manifest.json.
// One shared decode per context and asset; playback starts only after unlock.
export const NATURE_FILES=Object.freeze({wind:'./audio/cc0-nature/amb_wind.ogg',waterfall:'./audio/cc0-nature/amb_waterfall.ogg',ventilation:'./audio/cc0-machinery/air-vent.mp3'});
const cache=new WeakMap(),legers=new WeakSet();
/** Intérieurs : le vent n'y est qu'un souffle. Boucle mono de 13 s à 24 kHz au lieu de 36 s en stéréo (1 Mo décodé au lieu de 14). */
export const VENT_LEGER='./audio/cc0-refuge/vent.mp3';
export const allegerVent=ctx=>{if(ctx)legers.add(ctx);};
/** Décodage direct en mono 24 kHz quand le navigateur le permet, sinon décodage ordinaire. */
export async function decoderLeger(ctx,octets,hz=24000){
 const Hors=globalThis.OfflineAudioContext||globalThis.webkitOfflineAudioContext;
 if(Hors)try{return await new Hors(1,1,hz).decodeAudioData(octets.slice(0));}catch{}
 return ctx.decodeAudioData(octets);
}
export function smoothLoop(ctx,buffer,seconds=.65){
 const fade=Math.min(Math.floor(seconds*buffer.sampleRate),Math.floor(buffer.length/4));
 if(fade<2)return buffer;
 const length=buffer.length-fade,out=ctx.createBuffer(buffer.numberOfChannels,length,buffer.sampleRate);
 for(let c=0;c<buffer.numberOfChannels;c++){
  const src=buffer.getChannelData(c),dst=out.getChannelData(c);dst.set(src.subarray(0,length));
  for(let i=0;i<fade;i++){const t=i/(fade-1);dst[i]=src[length+i]*(1-t)+src[i]*t;}
 }
 return out;
}
/** Un seul décodage par contexte, partagé par l'ambiance, les machines et le casque : le vent seul prend 13 Mo une fois décodé. */
const GENRE=Object.fromEntries(Object.entries(NATURE_FILES).map(([k,f])=>[f,k]));
export const sonPartage=(ctx,fichier,fetchFile=globalThis.fetch)=>GENRE[fichier]?load(ctx,GENRE[fichier],fetchFile):null;
function load(ctx,kind,fetchFile){
 if(!ctx?.decodeAudioData||!fetchFile)return Promise.resolve(null);
 let bank=cache.get(ctx);if(!bank){bank=new Map();cache.set(ctx,bank);}
 if(!bank.has(kind)){
  const leger=kind==='wind'&&legers.has(ctx);
  bank.set(kind,(async()=>{try{
   const r=await fetchFile(new URL(leger?VENT_LEGER:NATURE_FILES[kind],import.meta.url));
   if(!r.ok)throw Error('nature file');const decoded=await (leger?decoderLeger(ctx,await r.arrayBuffer()):ctx.decodeAudioData(await r.arrayBuffer()));return kind==='ventilation'?(decoded.duration>=9.25?decoded:null):smoothLoop(ctx,decoded);
  }catch{bank.delete(kind);return null;}})());
 }
 return bank.get(kind);
}
export function waterfallMix(position,source,yaw=0,shelter=0){
 if(!position||!source)return {gain:0,pan:0};
 const dx=source.x-position.x,dz=source.z-position.z,dy=(source.y||0)-(position.elevation||0);
 const d=Math.hypot(dx,dz,dy);
 return {gain:Math.max(0,1-d/45)**2*.38*(1-Math.max(0,Math.min(1,shelter))*.45),pan:Math.max(-.8,Math.min(.8,Math.sin(Math.atan2(dx,-dz)+yaw)*.8))};
}
export function createNatureAudio(ctx,{fetchFile=globalThis.fetch,waterfall=null,ventilation=false}={}){
 let disposed=false,active=false,master=null;const loops=new Map(),wanted=new Map(),buffers=new Map();
 const kinds=['wind',...(waterfall?['waterfall']:[]),...(ventilation?['ventilation']:[])];
 const ready=Promise.all(kinds.map(async kind=>{const b=await load(ctx,kind,fetchFile);if(b&&!disposed)buffers.set(kind,b);}));
 const target=(param,value)=>param.setTargetAtTime(value,ctx.currentTime,.25);
 function update({destination,enabled=false,windGain=0,windPan=0,ventGain=0,ventPan=0,position=null,yaw=0,shelter=0}={}){
  if(disposed)return;active=enabled&&ctx.state==='running';
  if(!active||!destination){mute();return;}master=destination;
  const water=waterfallMix(position,waterfall,yaw,shelter);
  wanted.set('wind',{gain:windGain,pan:windPan});wanted.set('waterfall',water);wanted.set('ventilation',{gain:ventGain,pan:ventPan});
  for(const kind of kinds){
   const mix=wanted.get(kind);let v=loops.get(kind);
   if(!v&&buffers.has(kind)&&mix.gain>.001){
    const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
    src.buffer=buffers.get(kind);src.loop=true;if(kind==='ventilation'){src.loopStart=.25;src.loopEnd=9.25;}gain.gain.value=0;src.connect(gain);gain.connect(pan||master);pan?.connect(master);
    if(pan)pan.pan.value=mix.pan;src.start(0,kind==='ventilation'?.25:0);v={src,gain,pan};loops.set(kind,v);
   }
   if(v){target(v.gain.gain,mix.gain);if(v.pan)target(v.pan.pan,mix.pan);}
  }
 }
 function mute(){active=false;for(const v of loops.values())target(v.gain.gain,0);}
 function dispose(){disposed=true;for(const v of loops.values()){try{v.src.stop();}catch{}v.src.disconnect();v.gain.disconnect();v.pan?.disconnect();}loops.clear();buffers.clear();}
 return {ready,update,mute,dispose,stats:()=>({loaded:buffers.size,loops:loops.size,active})};
}
