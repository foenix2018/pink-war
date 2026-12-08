const prefix='pink-wars-m03-reconstruction-save-v1-';
function storage(){try{return globalThis.localStorage;}catch{return null;}}
function key(hero){return prefix+(hero==='lylu'?'lylu':'ghju');}
export function readM03ReconstructionSave(hero,store=storage()){
  try{
    const v=JSON.parse(store?.getItem(key(hero))||'null');
    return v?.version===1&&Number.isInteger(v.stage)&&v.stage>0&&typeof v.stageId==='string'&&
      ['done','opened','reads','said'].every(k=>Array.isArray(v[k])&&v[k].every(x=>typeof x==='string'))?v:null;
  }catch{return null;}
}
export function writeM03ReconstructionSave(hero,save,store=storage()){
  try{
    if(!store)return false;
    if(!save||save.stage===0)store.removeItem(key(hero));
    else store.setItem(key(hero),JSON.stringify({version:1,...save}));
    return true;
  }catch{return false;}
}
