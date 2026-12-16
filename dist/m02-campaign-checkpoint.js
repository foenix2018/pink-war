import {recoverM02ServicePosition} from './m02bis-service-furniture.js?v=usages-1';
import {readM02Checkpoint} from './m02-checkpoint-index.js';
import {planM02bisCheckpoint} from './m02bis-checkpoint-migration.js';
import {m02bisKit} from './m02bis-kit-data.js';
import {canOccupy,STAGES} from './m02bis-world.js?v=usages-1-sas-lateral-1';
import {transitRestore} from './m02bis-transit.js?v=transit-1-sas-lateral-1';
export const M02_CAMPAIGN_KEY='pink-wars-m02-campaign-v1-';
export const M02_PREVIEW_KEY='pink-wars-edition-2bis-arrivee-1-';
export const M02_CHOICE='pink-wars-m02-choice';
export const m02ChoiceValid=choice=>choice==='escort'||choice==='proof';
export function validateM02CampaignSave(s,hero){
 if(!s||s.version!==1||s.hero!==hero||!['ghju','lylu'].includes(hero)||![s.x,s.z,s.yaw,s.y].every(Number.isFinite))return null;
 const n=s.stage;
 if(!Number.isInteger(n)||n<0||n>=STAGES.length||n===20||n===22&&!m02ChoiceValid(s.choice))return null;
 const floor=n>=12?transitRestore(s.x,s.z,s.y):0;
 const place=recoverM02ServicePosition(s.x,s.z,(x,z)=>canOccupy(x,z,true,.27,n>=3,n>=6,n>=9,n>=10,n>=12,n>=14,n>=14,n>=15,n>=18,n>=19));
 if(!place&&floor<=0)return null;
 return {...s,...place,y:floor,choice:n===22?s.choice:null,kit:m02bisKit(s.kit,hero)};
}
export function readM02CampaignCheckpoint(hero,storage){
 try{
  const current=validateM02CampaignSave(JSON.parse(storage?.getItem(M02_CAMPAIGN_KEY+hero)??'null'),hero);
  if(current)return current;
  const legacy=readM02Checkpoint(hero,storage),plan=legacy&&planM02bisCheckpoint(legacy,hero);
  if(!plan)return null;
  return validateM02CampaignSave({version:1,hero,...plan.data,savedAt:legacy.savedAt,imported:true},hero);
 }catch{return null;}
}
export function readM02CampaignChoice(hero,storage){
 try{
  // Completed campaign decisions are kept per hero, even when restarting 02.
  // A scoped choice from the other hero must never affect this playthrough.
  const scoped=storage?.getItem(M02_CHOICE+'-'+hero);
  if(m02ChoiceValid(scoped))return scoped;
  const profile=JSON.parse(storage?.getItem('pink-wars-hideout-v1-'+hero)??'null');
  if(m02ChoiceValid(profile?.choice))return profile.choice;
  const other=storage?.getItem(M02_CHOICE+'-'+(hero==='lylu'?'ghju':'lylu'));
  if(m02ChoiceValid(other))return null;
  const legacy=storage?.getItem(M02_CHOICE);
  return m02ChoiceValid(legacy)?legacy:null;
 }catch{return null;}
}
