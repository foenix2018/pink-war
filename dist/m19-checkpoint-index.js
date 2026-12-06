const stages=Object.freeze(['recon','front','rail','forge','basin','tunnel','ascent','cathedral','factory','threshold','hall','ordre']);
// The former chapter and the independent prototype used different geometry.
const key=hero=>'pink-wars-m19-citadel-v1-'+(hero==='lylu'?'lylu':'ghju');
function localStorageOrNull(){try{return globalThis.localStorage;}catch{return null;}}

export function readM19Checkpoint(hero,storage=localStorageOrNull()){
 try{
  const save=JSON.parse(storage?.getItem(key(hero))??'null');
  if(save?.version!==1||!Number.isInteger(save.stage)||save.stage<1||save.stage>stages.length)return null;
  return {version:1,stage:save.stage,done:stages.slice(0,save.stage)};
 }catch{return null;}
}

export function saveM19Checkpoint(hero,progress,storage=localStorageOrNull()){
 const i=stages.findIndex(id=>progress[id]!==true),stage=i<0?stages.length:i;
 try{
  if(!storage)return false;
  if(stage===0)storage.removeItem(key(hero));
  else storage.setItem(key(hero),JSON.stringify({version:1,stage}));
  return true;
 }catch{return false;}
}
