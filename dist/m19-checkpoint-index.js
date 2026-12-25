export const M19_STAGES=Object.freeze(['recon','front','rail','forge','basin','tunnel','ascent','cathedral','factory','threshold','hall','ordre']);
// The former chapter and the independent prototype used different geometry.
export const m19CheckpointKey=hero=>'pink-wars-m19-citadel-v1-'+(hero==='lylu'?'lylu':'ghju');
function localStorageOrNull(){try{return globalThis.localStorage;}catch{return null;}}

export function readM19Checkpoint(hero,storage=localStorageOrNull()){
 try{
  const save=JSON.parse(storage?.getItem(m19CheckpointKey(hero))??'null');
  if(save?.version!==1||!Number.isInteger(save.stage)||save.stage<1||save.stage>M19_STAGES.length)return null;
  return {version:1,stage:save.stage,done:M19_STAGES.slice(0,save.stage)};
 }catch{return null;}
}

export function saveM19Checkpoint(hero,progress,storage=localStorageOrNull()){
 const i=M19_STAGES.findIndex(id=>progress[id]!==true),stage=i<0?M19_STAGES.length:i;
 try{
  if(!storage)return false;
  if(stage===0)storage.removeItem(m19CheckpointKey(hero));
  else storage.setItem(m19CheckpointKey(hero),JSON.stringify({version:1,stage}));
  return true;
 }catch{return false;}
}
