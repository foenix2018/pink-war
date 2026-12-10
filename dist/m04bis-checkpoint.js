import {DOORS,STAGES,STAGE_INDEX} from './m04bis-layout.js';
import {LOGS} from './m04-story.js';
import {m02bisKit} from './m02bis-kit-data.js';
export const JANUS_CHECKPOINT='pink-wars-edition-4bis-v1-';
const heroOK=h=>h==='ghju'||h==='lylu';
const relays=['relais-ouest','relais-est'],stabs=['stab-1','stab-2','stab-3'];
const names=['poste','scanner',...relays,...stabs];
export function validJanusCheckpoint(s,hero){
 if(!heroOK(hero)||!s||s.version!==1||s.hero!==hero||!Object.hasOwn(STAGE_INDEX,s.stage)||s.stage==='fin')return null;
 const n=STAGE_INDEX[s.stage];
 if(![s.opened,s.done,s.reads].every(v=>Array.isArray(v)&&v.length<32))return null;
 const opened=[...new Set(s.opened)],done=[...new Set(s.done)],reads=[...new Set(s.reads)];
 if(opened.some(v=>!DOORS.some(d=>d.id===v))||done.some(v=>!names.includes(v))||reads.some(v=>!Object.hasOwn(LOGS,v)))return null;
 if(n>=STAGE_INDEX.sas&&!done.includes('poste'))return null;
 if(n>=STAGE_INDEX.cour&&(!opened.includes('sas')||!done.includes('scanner')))return null;
 if(n>=STAGE_INDEX.maintenance&&(!opened.includes('maintenance')||!relays.every(v=>done.includes(v))))return null;
 if(n>=STAGE_INDEX.gardien&&!stabs.every(v=>done.includes(v)))return null;
 return {version:1,hero,stage:STAGES[n].id,opened,done,reads,kit:m02bisKit(s.kit,hero)};
}
export function readJanusCheckpoint(storage,hero){
 try{return validJanusCheckpoint(JSON.parse(storage?.getItem(JANUS_CHECKPOINT+hero)??'null'),hero);}catch{return null;}
}
export function writeJanusCheckpoint(storage,hero,s){
 const v=validJanusCheckpoint(s,hero);if(!storage||!v)return false;
 try{storage.setItem(JANUS_CHECKPOINT+hero,JSON.stringify(v));return true;}catch{return false;}
}
