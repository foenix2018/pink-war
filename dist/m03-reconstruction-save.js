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

const restartPrefix='pink-wars-m03-reconstruction-restart-';
function session(){try{return globalThis.sessionStorage;}catch{return null;}}
const restartKey=hero=>restartPrefix+(hero==='lylu'?'lylu':'ghju');
export function authorizeM03Restart(hero,store=session()){
  try{
    if(!store)return null;
    const token=[...globalThis.crypto.getRandomValues(new Uint32Array(4))].map(n=>n.toString(16).padStart(8,'0')).join('');
    store.setItem(restartKey(hero),token);
    return token;
  }catch{return null;}
}
export function m03RestartIsAuthorized(hero,token,store=session()){
  try{return Boolean(token&&/^[a-f0-9]{32}$/.test(token)&&store?.getItem(restartKey(hero))===token);}catch{return false;}
}
export function completeM03Restart(hero,token,store=session(),saves=storage()){
  if(!m03RestartIsAuthorized(hero,token,store))return false;
  try{
    store.removeItem(restartKey(hero));
    return writeM03ReconstructionSave(hero,null,saves);
  }catch{return false;}
}

