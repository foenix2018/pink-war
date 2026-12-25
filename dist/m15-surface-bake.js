// Offline, lossless encodings of the exact native m15-art.js surface() maps.
// Preserve pixel bytes, sizes, sampling, and the original seeded generator's final state.
const PROFILES={"compact":{"seed":3726508245,"maps":{"concrete-color":"compact-concrete-color.webp","concrete-normal":"compact-concrete-normal.webp","concrete-rough":"compact-concrete-rough.webp","steel-color":"compact-steel-color.webp","steel-normal":"compact-steel-normal.webp","steel-rough":"compact-steel-rough.webp","road-color":"compact-road-color.webp","road-normal":"compact-road-normal.webp","road-rough":"compact-road-rough.webp","rock-color":"compact-rock-color.webp","rock-normal":"compact-rock-normal.webp","rock-rough":"compact-rock-rough.webp","grate-color":"compact-grate-color.webp","grate-normal":"compact-grate-normal.webp","grate-rough":"compact-grate-rough.webp"}},"high":{"seed":3491889365,"maps":{"concrete-color":"compact-concrete-color.webp","concrete-normal":"compact-concrete-normal.webp","concrete-rough":"compact-concrete-rough.webp","steel-color":"high-steel-color.webp","steel-normal":"high-steel-normal.webp","steel-rough":"high-steel-rough.webp","road-color":"compact-road-color.webp","road-normal":"compact-road-normal.webp","road-rough":"compact-road-rough.webp","rock-color":"high-rock-color.webp","rock-normal":"high-rock-normal.webp","rock-rough":"high-rock-rough.webp","grate-color":"high-grate-color.webp","grate-normal":"high-grate-normal.webp","grate-rough":"high-grate-rough.webp"}}};
export async function preloadM15SurfaceBake(T,{compact=false,timeout=6500}={}){
 if(typeof Image==='undefined')return null;
 const profile=compact?'compact':'high', spec=PROFILES[profile];
 const kinds=['concrete','steel','road','rock','grate'],modes=['color','normal','rough'];
 const pending=new Map();const load=file=>{
  if(pending.has(file))return pending.get(file);
  const p=new Promise((resolve,reject)=>{
   const image=new Image();let timer;
   const end=(error)=>{clearTimeout(timer);image.onload=image.onerror=null;if(error){image.src='';reject(error);}else resolve(image);};
   image.onload=()=>end();image.onerror=()=>end(new Error('Surface M15 indisponible'));
   timer=setTimeout(()=>end(new Error('Surface M15 délai dépassé')),timeout);
   image.src=new URL('./assets/m15-surfaces/'+file,import.meta.url).href;
  });pending.set(file,p);return p;
 };
 try{
  const images=await Promise.all(kinds.flatMap(k=>modes.map(mode=>load(spec.maps[k+'-'+mode]))));
  const sets={},textures=[];let i=0;
  for(const kind of kinds){const set={};for(const mode of modes){
   const image=images[i++],texture=new T.Texture(image);texture.wrapS=texture.wrapT=T.RepeatWrapping;texture.anisotropy=compact?2:4;
   if(mode==='color')texture.colorSpace=T.SRGBColorSpace;
   texture.needsUpdate=true;textures.push(texture);
   set[mode==='color'?'map':mode==='normal'?'normalMap':'roughnessMap']=texture;
  }sets[kind]=set;}
  return {compact,seed:spec.seed,sets,textures};
 }catch{return null;}
}
