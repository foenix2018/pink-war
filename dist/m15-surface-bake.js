// Offline, lossless encodings of the exact native m15-art.js surface() maps.
// Preserve pixel bytes, sizes, sampling, and the original seeded generator's final state.
const PROFILES={"compact":{"seed":3726508245,"maps":{"concrete-color":"compact-concrete-color.webp","concrete-normal":"compact-concrete-normal.webp","concrete-rough":"compact-concrete-rough.webp","steel-color":"compact-steel-color.webp","steel-normal":"compact-steel-normal.webp","steel-rough":"compact-steel-rough.webp","road-color":"compact-road-color.webp","road-normal":"compact-road-normal.webp","road-rough":"compact-road-rough.webp","rock-color":"compact-rock-color.webp","rock-normal":"compact-rock-normal.webp","rock-rough":"compact-rock-rough.webp","grate-color":"compact-grate-color.webp","grate-normal":"compact-grate-normal.webp","grate-rough":"compact-grate-rough.webp"}},"high":{"seed":3491889365,"maps":{"concrete-color":"compact-concrete-color.webp","concrete-normal":"compact-concrete-normal.webp","concrete-rough":"compact-concrete-rough.webp","steel-color":"high-steel-color.webp","steel-normal":"high-steel-normal.webp","steel-rough":"high-steel-rough.webp","road-color":"compact-road-color.webp","road-normal":"compact-road-normal.webp","road-rough":"compact-road-rough.webp","rock-color":"high-rock-color.webp","rock-normal":"high-rock-normal.webp","rock-rough":"high-rock-rough.webp","grate-color":"high-grate-color.webp","grate-normal":"high-grate-normal.webp","grate-rough":"high-grate-rough.webp"}}};
// Mobile browsers can decode many large images at the same time. Bound the
// number of in-flight image sources, and settle/cancel every outstanding job
// before allowing the legacy surface generator to allocate its own maps.
export async function preloadM15SurfaceBake(T,{compact=false,timeout=6500,phaseTimeout=20000,concurrency=compact?3:6,onProgress=()=>{}}={}){
 if(typeof Image==='undefined')return null;
 const profile=compact?'compact':'high',spec=PROFILES[profile];
 const kinds=['concrete','steel','road','rock','grate'],modes=['color','normal','rough'];
 const names=kinds.flatMap(k=>modes.map(mode=>spec.maps[k+'-'+mode]));
 const unique=[...new Set(names)],images=new Map(),active=new Map(),textures=[];
 let failed=false,reason=null,next=0,finished=0,phaseTimer;
 const release=image=>{image.onload=image.onerror=null;try{if(typeof image.removeAttribute==='function')image.removeAttribute('src');else image.src='';}catch{}};
 const cancel=error=>{
  if(failed)return;failed=true;reason=error;
  for(const stop of [...active.values()])stop(error);
 };
 const load=file=>new Promise((resolve,reject)=>{
  const image=new Image();let timer,settled=false;
  const end=(error)=>{
   if(settled)return;settled=true;clearTimeout(timer);active.delete(image);image.onload=image.onerror=null;
   if(error){release(image);reject(error);}else resolve(image);
  };
  active.set(image,end);image.onload=()=>end();image.onerror=()=>end(new Error('Surface M15 indisponible : '+file));
  timer=setTimeout(()=>end(new Error('Surface M15 délai dépassé : '+file)),Math.max(1,timeout));
  try{image.src=new URL('./assets/m15-surfaces/'+file,import.meta.url).href;}catch(e){end(e);}
 });
 const width=Math.max(1,Math.min(unique.length,Math.floor(Number(concurrency)||1)));
 const worker=async()=>{
  while(!failed&&next<unique.length){
   const file=unique[next++];
   try{
    const image=await load(file);
    if(failed){release(image);return;}
    images.set(file,image);finished++;
    try{onProgress({ready:finished,total:unique.length,inFlight:active.size});}catch{}
   }catch(error){cancel(error);return;}
  }
 };
 phaseTimer=setTimeout(()=>cancel(new Error('Surface M15 délai global dépassé')),Math.max(1,phaseTimeout));
 try{
  await Promise.all(Array.from({length:width},()=>worker()));
  if(failed||images.size!==unique.length)throw reason||new Error('Surfaces M15 incomplètes');
  const sets={};let i=0;
  for(const kind of kinds){const set={};for(const mode of modes){
   const texture=new T.Texture(images.get(names[i++]));textures.push(texture);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=compact?2:4;
   if(mode==='color')texture.colorSpace=T.SRGBColorSpace;
   texture.needsUpdate=true;
   set[mode==='color'?'map':mode==='normal'?'normalMap':'roughnessMap']=texture;
  }sets[kind]=set;}
  return {compact,seed:spec.seed,sets,textures};
 }catch(error){
  cancel(error);for(const texture of textures)texture.dispose?.();
  for(const image of images.values())release(image);
  return null;
 }finally{clearTimeout(phaseTimer);}
}
