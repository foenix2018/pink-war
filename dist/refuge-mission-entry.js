import {requiresRefugePreparation,refugeCycleURL,readRefugeCycle,cycleEnforced} from './refuge-mission-cycle.js';
import {readCampaignCheckpoint} from './campaign-progress.js';
import {readCreusetSave} from './m01-creuset-state.js';
// The public campaign URL is not a shortcut around the station checklist.
// Direct creator/debug URLs and existing legacy checkpoints remain supported.
export function missionCycleRedirect(level,beat='chapter',{search=globalThis.location?.search||'',storage=globalThis.localStorage}={}){
 const q=new URLSearchParams(search),hero=q.get('character')==='lylu'?'lylu':'ghju';
 if(!cycleEnforced(storage,q)||!(q.get('source')==='campaign'||q.get('official')==='1'||q.get('route')==='campaign'))return null;
 const legacy=!readRefugeCycle(hero,storage)&&q.get('resume')==='1'&&(beat==='creuset'?readCreusetSave(hero,storage).checkpoint:!!readCampaignCheckpoint(level,hero,storage));
 return requiresRefugePreparation(hero,{level,beat,storage,search:q,legacyResume:legacy})?refugeCycleURL(hero,{renderer:q.get('renderer'),quality:q.get('quality'),vr:q.get('vr')==='1'}):null;
}
export async function requireMissionCycleEntry(level,beat='chapter'){
 if(typeof location==='undefined'||/niveau2bis\.html$|m18bis\.html$/.test(location.pathname))return;
 let url;try{url=missionCycleRedirect(level,beat);}catch{return;}
 if(url){location.replace(url);await new Promise(()=>{});}
}
