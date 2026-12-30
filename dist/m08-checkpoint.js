// Mission-local durable checkpoints for JANUS. Only completed objective prefixes
// at authored stage boundaries are accepted. No geometry, inventory, enemy state,
// partial timer or arbitrary zone-start data are stored here.
export const M08_CHECKPOINT_VERSION=1;
export const M08_STAGE_IDS=Object.freeze(['entree','quai','ateliers','centre','securite','archives','supervision','antenne','ascenseur','fin']);
const PREFIX=Object.freeze(['badge','atelier','noeud','surveillance','extraction','gardien','transmission']);
const LOG_IDS=Object.freeze(['manifeste','plan-ateliers','journal-securite','archives-ia','maj-17-11','autorisation-kessler','ordre-continuite']);
const PROOFS=Object.freeze(['maj-17-11','autorisation-kessler']);
export const m08Storage=()=>{try{return globalThis.localStorage;}catch{return null;}};
export const m08CheckpointKey=(hero,campaign=true)=>(campaign?'pink-wars-m08-checkpoint-v1-':'pink-wars-preview-m08-checkpoint-v1-')+(hero==='lylu'?'lylu':'ghju');
export const m08RequiredDone=stage=>PREFIX.slice(0,Math.max(0,Math.min(PREFIX.length,stage-1)));
export function m08CheckpointScope(params){return !params.has('aerial')&&!params.has('preview')&&params.get('official')!=='0';}
// Deliberate new launch requires the menu's explicit resume=1; the first real
// gameplay boot consumes a fresh/restart URL and marks subsequent reloads resume=1.
export const m08ShouldResume=params=>params.get('resume')==='1';
export function m08MarkResumable(params,href){const u=new URL(href);u.searchParams.set('resume','1');params.set('resume','1');return u.href;}
export function validateM08Checkpoint(value){
 if(!value||value.version!==M08_CHECKPOINT_VERSION||!Number.isInteger(value.stage)||value.stage<1||value.stage>8)return null;
 const expected=m08RequiredDone(value.stage);
 if(!Array.isArray(value.done)||value.done.length!==expected.length||value.done.some((id,i)=>id!==expected[i]))return null;
 if(!Array.isArray(value.reads)||new Set(value.reads).size!==value.reads.length||value.reads.some(id=>!LOG_IDS.includes(id)))return null;
 if(typeof value.identityRecovered!=='boolean'||value.identityRecovered&&value.stage<4)return null;
 if(value.stage>=7&&!PROOFS.every(id=>value.reads.includes(id)))return null;
 // A supervision retry must reread the actual two proofs before summoning
 // the guardian; no persisted partial combat or stale completion skips him.
 const reads=LOG_IDS.filter(id=>value.reads.includes(id)&&(value.stage!==6||!PROOFS.includes(id)));
 return {version:M08_CHECKPOINT_VERSION,stage:value.stage,done:expected,reads,identityRecovered:value.identityRecovered};
}
export function readM08Checkpoint(hero,storage=m08Storage(),campaign=true){try{return validateM08Checkpoint(JSON.parse(storage?.getItem(m08CheckpointKey(hero,campaign))||'null'));}catch{return null;}}
export function clearM08Checkpoint(hero,storage=m08Storage(),campaign=true){try{storage?.removeItem(m08CheckpointKey(hero,campaign));return true;}catch{return false;}}
export function saveM08Checkpoint({hero,stage,done,reads,storage=m08Storage(),campaign=true}){
 if(!storage)return false;
 if(stage===0||stage===9)return clearM08Checkpoint(hero,storage,campaign);
 if(!Number.isInteger(stage)||stage<1||stage>8)return false;
 const objectives=new Set(done),expected=m08RequiredDone(stage);
 if(!expected.every(id=>objectives.has(id)))return false;
 const logSet=new Set(reads),record=validateM08Checkpoint({version:M08_CHECKPOINT_VERSION,stage,done:expected,reads:LOG_IDS.filter(id=>logSet.has(id)),identityRecovered:stage>=4&&objectives.has('identite-janus')});
 if(!record)return false;
 try{storage.setItem(m08CheckpointKey(hero,campaign),JSON.stringify(record));return true;}catch{return false;}
}
