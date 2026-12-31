const prefix='pink-wars-m03-reconstruction-save-v1-';
const previewPrefix='pink-wars-preview-m03-reconstruction-save-v1-';
// The rebuilt chapter uses the same canonical ordered stage IDs. Keep this
// lightweight so the campaign menu can validate a checkpoint without loading the scene.
export const M03_CHECKPOINT_STAGE_IDS=Object.freeze(['arrivee','alimentation','dossier','kit','atelier','verin','depot','detenus','escorte','a3','balise','transfo','usine','barriere','escorte2','echangeur','gare','arrimage','assaut','regulation']);
export function isM03Campaign(search='',store=storage()){
 const q=new URLSearchParams(search);let replay=false;try{replay=store?.getItem('pink-wars-story-mode-v1')==='replay';}catch{}
 return !replay&&q.get('source')!=='replay'&&q.get('source')!=='exploration'&&q.get('replay')!=='1'&&q.get('official')!=='0'&&!['creator','drone','aerial','debug','preview','rehearsal'].some(k=>q.has(k));
}
function storage(){try{return globalThis.localStorage;}catch{return null;}}
function key(hero,campaign=true){return (campaign?prefix:previewPrefix)+(hero==='lylu'?'lylu':'ghju');}
export function readM03ReconstructionSave(hero,store=storage(),campaign=true){
  try{
    const v=JSON.parse(store?.getItem(key(hero,campaign))||'null');
    return v?.version===1&&Number.isInteger(v.stage)&&v.stage>0&&typeof v.stageId==='string'&&
      ['done','opened','reads','said'].every(k=>Array.isArray(v[k])&&v[k].every(x=>typeof x==='string'))?v:null;
  }catch{return null;}
}
export function readM03CampaignSave(hero,store=storage()){
 const p=readM03ReconstructionSave(hero,store,true);
 return p&&M03_CHECKPOINT_STAGE_IDS[p.stage]===p.stageId?p:null;
}
export function writeM03ReconstructionSave(hero,save,store=storage(),campaign=true){
  try{
    if(!store)return false;
    if(!save||save.stage===0)store.removeItem(key(hero,campaign));
    else store.setItem(key(hero,campaign),JSON.stringify({version:1,...save}));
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
export function completeM03Restart(hero,token,store=session(),saves=storage(),campaign=true){
  if(!m03RestartIsAuthorized(hero,token,store))return false;
  try{
    store.removeItem(restartKey(hero));
    return writeM03ReconstructionSave(hero,null,saves,campaign);
  }catch{return false;}
}

