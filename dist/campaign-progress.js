import {readM20CampaignSave} from './m20-continuity.js?v=1';
import {readM06Checkpoint} from './m06-checkpoint.js?v=1';
import {readM07Checkpoint} from './m07-checkpoint.js?v=1';
import {readM08Checkpoint} from './m08-checkpoint.js?v=1';
import {readM01Checkpoint,readM01ExtensionCheckpoint,readRebuiltCheckpoint} from './checkpoint-index.js';
import {readM19Checkpoint} from './m19-checkpoint-index.js';
import {readJanusCheckpoint} from './m04bis-checkpoint.js';
import {readM02CampaignCheckpoint} from './m02-campaign-checkpoint.js';
import {readM03CampaignSave} from './m03-reconstruction-save.js?v=checkpoint-continuity-2';
import {CHAPTER_ROUTES,HIDEOUT_KEY,readHideoutProfile} from './hideout-state.js';
import {chapterForMode} from './score-catalogue.js';

const HEROES=['ghju','lylu'];
const LABELS={completed:'Terminé',checkpoint:'En cours · checkpoint sauvegardé',unplayed:'Non parcouru'};

function localProgressStorage(){
 try{return globalThis.localStorage;}catch{return null;}
}

function readJSON(storage,key){
 try{return JSON.parse(storage?.getItem(key)??'null');}catch{return null;}
}

export function readCampaignCheckpoint(level,hero,storage=localProgressStorage()){
 if(!storage)return null;
 level=Number(level);
 if(level===1)return readRebuiltCheckpoint(hero,storage)||readM01ExtensionCheckpoint(hero,storage)||readM01Checkpoint(hero,storage);
 if(level===2)return readM02CampaignCheckpoint(hero,storage);
 if(level===3)return readM03CampaignSave(hero,storage);
 if(level===4){const saved=readJanusCheckpoint(storage,hero);return saved?.stage!=='quai'?saved:null;}
 if(level===19)return readM19Checkpoint(hero,storage);
 if(level===6){const saved=readM06Checkpoint(hero,storage,true);return saved?.stage>0?saved:null;}
 if(level===7){const saved=readM07Checkpoint(hero,storage,true);return saved?.stage>0?saved:null;}
 if(level===8)return readM08Checkpoint(hero,storage,true);
 if(level===20){const active=readM20CampaignSave(hero,storage);if(active)return active;}
 // The early missions restore their checkpoints within the current session.
 if(level<9||!CHAPTER_ROUTES[level])return null;
 const chapter=String(level).padStart(2,'0'),keyVersion=level===13?3:1;
 const save=readJSON(storage,`pink-wars-m${chapter}-checkpoint-v${keyVersion}-${hero}`);
 if(save?.version!==1||!Number.isInteger(save.stage)||save.stage<(level<15?1:0)||
    !Array.isArray(save.done)||save.done.length!==save.stage||!save.done.every(id=>typeof id==='string'&&id)||
    (save.reads!==undefined&&!Array.isArray(save.reads)))return null;
 return save;
}

export function readCampaignProgress(storage=localProgressStorage()){
 const completed=new Set();
 const profiles=HEROES.map(hero=>readJSON(storage,HIDEOUT_KEY+hero)).filter(profile=>profile?.version===1);
 const records=profiles.length?profiles:[readHideoutProfile('ghju',storage)];
 for(const record of records)if(Array.isArray(record.completed)){
  for(const level of record.completed)if(Number.isInteger(level)&&CHAPTER_ROUTES[level])completed.add(level);
 }
 return Object.fromEntries(Object.keys(CHAPTER_ROUTES).map(key=>{
  const level=Number(key);
  if(completed.has(level))return [level,{state:'completed',heroes:[]}];
  const heroes=HEROES.filter(hero=>readCampaignCheckpoint(level,hero,storage));
  return [level,{state:heroes.length?'checkpoint':'unplayed',heroes}];
 }));
}

export function updateChapterProgress(menu){
 const progress=readCampaignProgress();
 for(const button of menu.querySelectorAll('button[data-chapter]:not([data-chapter="breach"])')){
  const {state,heroes}=progress[chapterForMode(button.dataset.chapter)];
  let label=button.querySelector('.pw-chapter-state-label');
  if(!label){
   const dot=button.ownerDocument.createElement('span');
   dot.className='pw-chapter-state-dot';
   dot.setAttribute('aria-hidden','true');
   label=button.ownerDocument.createElement('span');
   label.className='pw-chapter-state-label';
   button.prepend(dot);
   button.append(label);
  }
  const description=LABELS[state]+(heroes.length?' · '+heroes.map(hero=>hero.toUpperCase()).join(' et '):'');
  label.textContent=' '+description;
  button.title=description;
  button.dataset.chapterState=state;
 }
}
