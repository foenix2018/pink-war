// A durable checkpoint stores only validated N07 milestones, never live
// enemy health, partial hold timers, scan progress or arbitrary coordinates.
// This small module also lets the chapter menu recognize a forest save.
import {M07_ENTRY_SENSORS,M07_SENSOR_DONE} from './m07-entry-sensor-plan.js?v=1';
import {VEILLE_PANEL_ID} from './m07-veille-barrier-plan.js?v=1';
const STAGES=Object.freeze(['lisiere','sousbois','gue','ruines','cascade','grotte','centre','cour','sortie']);
const RULES=Object.freeze([[3,'treuil'],[4,'ruines-wave'],[4,'vanne'],[6,'turbine'],[8,'liaison']]);
const READS=new Set(['sentier','epars','moulin','toise','relais-grotte','lettre-veille','journal','dossier']);
const SENSORS=new Set(M07_ENTRY_SENSORS.map(s=>M07_SENSOR_DONE+s.id));
export const m07Storage=()=>{try{return globalThis.localStorage;}catch{return null;}};
export const m07CheckpointKey=(hero,campaign=true)=>(campaign?'pink-wars-m07-checkpoint-v1-':'pink-wars-preview-m07-checkpoint-v1-')+(hero==='lylu'?'lylu':'ghju');
export function isM07Campaign(search='',storage=m07Storage()){
 const q=new URLSearchParams(search);let replay=false;try{replay=storage?.getItem('pink-wars-story-mode-v1')==='replay';}catch{}
 return !replay&&q.get('source')!=='replay'&&q.get('source')!=='exploration'&&q.get('replay')!=='1'&&q.get('official')!=='0'&&!['creator','debug','aerial','preview','rehearsal'].some(k=>q.has(k));
}
export function normalizeM07Checkpoint(s){
 if(s?.version!==1||!Number.isInteger(s.stage)||s.stage<0||s.stage>=STAGES.length||!Array.isArray(s.done)||!Array.isArray(s.reads))return null;
 const {stage}=s,done=new Set(s.done),reads=new Set(s.reads);
 if(done.size!==s.done.length||reads.size!==s.reads.length||[...reads].some(id=>!READS.has(id)))return null;
 const required=RULES.filter(([at])=>stage>=at).map(([,id])=>id);
 if(!required.every(id=>done.has(id))||(stage>=7&&(!reads.has('journal')||!reads.has('dossier'))))return null;
 const sensors=[...done].filter(id=>SENSORS.has(id));if(sensors.length>1||(sensors.length&&stage<1))return null;
 const allowed=new Set([...required,...sensors,VEILLE_PANEL_ID]);
 // A previously started but unfinished stage can be retried, not skipped.
 // Remove the local release/liaison marker if saved mid-sector.
 const transient=stage===3?'ruines-wave':stage===7?'liaison':null;
 if(transient)allowed.add(transient);
 if([...done].some(id=>!allowed.has(id)))return null;
 if(transient)done.delete(transient);
 return{version:1,stage,done:[...done],reads:[...reads]};
}
export function readM07Checkpoint(hero,storage=m07Storage(),campaign=true){try{return normalizeM07Checkpoint(JSON.parse(storage?.getItem(m07CheckpointKey(hero,campaign))||'null'));}catch{return null;}}
export function writeM07Checkpoint(hero,s,storage=m07Storage(),campaign=true){const value=normalizeM07Checkpoint(s);if(!value)return false;try{if(!storage)return false;storage.setItem(m07CheckpointKey(hero,campaign),JSON.stringify(value));return true;}catch{return false;}}
export function clearM07Checkpoint(hero,storage=m07Storage(),campaign=true){try{storage?.removeItem(m07CheckpointKey(hero,campaign));}catch{}}
