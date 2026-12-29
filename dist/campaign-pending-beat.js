// Canonical mandatory beats between numbered levels. Campaign progress is shared
// by the two playable siblings; never invalidate a legacy save already beyond a beat.
import {nextStoryChapter,chapterStateOf} from './story-map-model.js';
import {readCreusetSave} from './m01-creuset-state.js';
import {lireI3} from './i3-save.js';
import {creusetCampaignURL} from './m01-creuset-route.js';
import {sablesCampaignURL,signatureCampaignURL} from './m21-campaign-route.js';
import {alerteURL,contreAttaqueURL} from './i3-recit.js';
import {PRISON_BEAT,readPrisonRescue,prisonCampaignURL} from './prison-campaign-route.js';

const heroes=['ghju','lylu'];
export const CAMPAIGN_BEATS=Object.freeze([
 {key:'creuset',before:2,title:'Le Creuset des Cendres'},
 {key:'sables-muets',before:9,title:'Les Sables muets'},
 {key:'signature',before:13,title:'La Signature'},
 {key:PRISON_BEAT,before:14,title:'Le Prix du choix'},
 {key:'ordre-contre-attaque',before:17,title:'ORDRE contre-attaque'},
].map(Object.freeze));
function json(storage,key){try{return JSON.parse(storage?.getItem(key)||'null');}catch{return null;}}
function completed(beat,storage){
 return heroes.some(hero=>{
  if(beat.key==='creuset')return readCreusetSave(hero,storage).completed;
  if(beat.key==='sables-muets')return json(storage,'pink-war-sables-radio-'+hero)?.completed===true;
  if(beat.key==='signature')return json(storage,'pw-signature-1-'+hero)?.done===true;
  if(beat.key===PRISON_BEAT)return readPrisonRescue(hero,storage)?.completed===true;
  return lireI3(hero,storage).fini;
 });
}
export function pendingCampaignBeat(progress,storage,maps){
 const next=nextStoryChapter(progress,maps);
 const beat=CAMPAIGN_BEATS.find(b=>b.before===next);
 // The chapter immediately following a beat, or any later played chapter,
 // proves an older campaign already crossed this boundary. Do not reset saves.
 if(!beat||!storage||completed(beat,storage)||Object.keys(progress||{}).some(k=>Number(k)>=beat.before&&chapterStateOf(progress,Number(k))!=='unplayed'))return null;
 return beat;
}
export function campaignBeatURL(beat,hero,search,storage){
 switch(beat?.key){
  case 'creuset':return creusetCampaignURL(hero,search);
  case 'sables-muets':return sablesCampaignURL(hero,search);
  case 'signature':return signatureCampaignURL(hero,search);
  case PRISON_BEAT:return prisonCampaignURL(hero,search,{storage,replay:false});
  case 'ordre-contre-attaque':return lireI3(hero,storage).vague>0?contreAttaqueURL(hero,search,{source:'campaign'}):alerteURL(hero,search);
  default:return null;
 }
}
