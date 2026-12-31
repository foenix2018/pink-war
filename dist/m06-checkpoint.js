// N06 durable progression: validated objectives and documents only. Never
// store arbitrary coordinates, partial countdowns, enemy HP or pickups.
const MAX_STAGE=9;
const BREAKERS=Object.freeze(['disj-1','disj-2','disj-3']);
const REQUIRED=Object.freeze([[2,'cle'],[3,'commande'],[5,'varenne'],...BREAKERS.map(id=>[6,id]),[7,'kim'],[9,'noyau']]);
const DOORS=Object.freeze([[3,'portail'],[7,'coeur'],[9,'quai']]);
const READS=new Set(['bon-p0','wagon','plaque','cadence','consigne','requisition','journal-n08','depart']);
const SAID=new Set(['intro','ferraille','cle','portail','portailOk','coulee','couleeOk','varenne','chaine','disj1','disj2','disj3','chaineOk','pont','kim','requisition','coeur','n08','n08Adapt','n08Mi','n08Ok','noyau','nox','sortie']);
const hero=id=>id==='lylu'?'lylu':'ghju';
export const m06Storage=()=>{try{return globalThis.localStorage;}catch{return null;}};
export const m06CheckpointKey=(id,campaign=true)=>(campaign?'pink-wars-m06-checkpoint-v1-':'pink-wars-preview-m06-checkpoint-v1-')+hero(id);
export const m06GpuCheckpointKey=(id,campaign=true)=>'pinkwars:n6:gpu-recovery:'+(campaign?'campaign:':'preview:')+hero(id);
export function isM06Campaign(search='',storage=m06Storage()){
 const q=new URLSearchParams(search);let replay=false;try{replay=storage?.getItem('pink-wars-story-mode-v1')==='replay';}catch{}
 return !replay&&q.get('source')!=='replay'&&q.get('source')!=='exploration'&&q.get('replay')!=='1'&&q.get('official')!=='0'&&!['creator','debug','aerial','preview','rehearsal'].some(k=>q.has(k));
}
export function normalizeM06Checkpoint(s,id){
 if(s?.version!==1||s.characterId!==hero(id)||!Number.isInteger(s.stage)||s.stage<0||s.stage>MAX_STAGE||!['done','opened','said','reads'].every(k=>Array.isArray(s[k])&&new Set(s[k]).size===s[k].length))return null;
 const {stage}=s,done=new Set(s.done),opened=new Set(s.opened),reads=new Set(s.reads),said=new Set(s.said);
 const required=REQUIRED.filter(([step])=>stage>=step).map(([,id])=>id);
 const doors=DOORS.filter(([step])=>stage>=step).map(([,id])=>id);
 const allowed=new Set([...required,...(stage===5?BREAKERS:[]),...(stage===9?['nox']:[])]);
 if(!required.every(id=>done.has(id))||[...done].some(id=>!allowed.has(id))||stage===5&&BREAKERS.every(id=>done.has(id)))return null;
 if(doors.length!==opened.size||!doors.every(id=>opened.has(id)))return null;
 if([...reads].some(id=>!READS.has(id))||(stage===9)!==reads.has('journal-n08')||[...said].some(id=>!SAID.has(id)))return null;
 const adaptations=Number.isSafeInteger(s.adaptations)&&s.adaptations>=0?s.adaptations:0;
 return {version:1,characterId:hero(id),stage,done:[...done],opened:doors,said:[...said],reads:[...reads],adaptations};
}
export function readM06Checkpoint(id,storage=m06Storage(),campaign=true){try{return normalizeM06Checkpoint(JSON.parse(storage?.getItem(m06CheckpointKey(id,campaign))||'null'),id);}catch{return null;}}
export function writeM06Checkpoint(id,s,storage=m06Storage(),campaign=true){const valid=normalizeM06Checkpoint(s,id);if(!valid||!storage)return false;try{storage.setItem(m06CheckpointKey(id,campaign),JSON.stringify(valid));return true;}catch{return false;}}
export function clearM06Checkpoint(id,storage=m06Storage(),campaign=true){try{storage?.removeItem(m06CheckpointKey(id,campaign));}catch{}}
