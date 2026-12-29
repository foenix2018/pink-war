import {appendMissionQuality,readMissionQuality} from './mission-quality.js';
import {recordHideoutArrival,readHideoutProfile,hideoutURL} from './hideout-state.js';
import {cycleEnforced,readRefugeCycle,finishRefugeMission,refugeCycleURL} from './refuge-mission-cycle.js';
import {readStoryMode} from './story-map-model.js';
export const PRISON_BEAT='prix-du-choix';
export const PRISON_LEVEL=13;
export const prisonKey=hero=>'pink-wars-prix-du-choix-'+(hero==='lylu'?'lylu':'ghju');
const normHero=hero=>hero==='lylu'?'lylu':'ghju';
const defaultStorage=()=>{try{return globalThis.localStorage;}catch{return null;}};
export function readPrisonRescue(hero,storage=defaultStorage()){
 try{const p=JSON.parse(storage?.getItem(prisonKey(hero))||'null');return p?.version===1?p:null;}catch{return null;}
}
export function prisonCampaignReplay(search='',storage=defaultStorage()){
 const q=new URLSearchParams(search);
 return q.get('replay')==='1'||q.get('source')==='replay'||q.has('creator')||q.has('debug')||q.has('aerial')||q.get('official')==='0'||readStoryMode(storage)==='replay';
}
export function prisonCampaignURL(hero,search='',{storage=defaultStorage(),replay=prisonCampaignReplay(search,storage)}={}){
 const q=new URLSearchParams(search);let original=normHero(hero);
 // Resume the interrupted operation with the hero who actually started it.
 if(!replay){const active=['ghju','lylu'].filter(h=>{const s=readPrisonRescue(h,storage);return s?.started&&!s.completed;});if(active.length===1)original=active[0];}
 const u=new URLSearchParams({character:'lylu',returnCharacter:original,source:replay?'replay':'campaign',autostart:'1'});
 if(replay)u.set('replay','1');else u.set('resume','1');
 if(q.get('renderer')==='webgl')u.set('renderer','webgl');
 const capturedSuit=q.get('suit')??readRefugeCycle(original,storage)?.suit??readHideoutProfile(original,storage)?.armorLevel;
 if(Number.isInteger(Number(capturedSuit))&&Number(capturedSuit)>=1&&Number(capturedSuit)<=6)u.set('capturedSuit',String(capturedSuit));
 if(q.get('vr')==='1')u.set('vr','1');
 return './interlude-prix-du-choix.html?'+appendMissionQuality(u,readMissionQuality(q.toString(),storage));
}
export function prisonContinuationAllowed(hero,storage=defaultStorage()){
 // N13 and rescue are a single interrupted operation, not a fictional trip
 // back to the refuge while GHJU is still in custody.
 const candidates=[normHero(hero),normHero(hero)==='lylu'?'ghju':'lylu'];
 return candidates.some(h=>{const r=readPrisonRescue(h,storage),c=readRefugeCycle(h,storage);return !!r?.started&&!r.completed&&c?.phase==='deployed'&&c.level===13&&['chapter',PRISON_BEAT].includes(c.beat);});
}
export function beginPrisonCapture(hero,{game=null,search='',storage=defaultStorage()}={}){
 hero=normHero(hero);const replay=prisonCampaignReplay(search,storage);
 if(replay)return {replay:true,hero};
 // Record real usage and N13 cleared, without triggering a refuge return yet.
 // Preserve completion and wear idempotently if the cutscene is reopened.
 const prior=readPrisonRescue(hero,storage);
 if(!prior?.started&&!prior?.completed){
  if(game)recordHideoutArrival({characterId:hero,level:13,game,completed:false,storage});
  recordHideoutArrival({characterId:hero,level:13,completed:true,storage});
  try{const best=Number(storage?.getItem('pink-wars-last-cleared'))||0;if(best<13)storage?.setItem('pink-wars-last-cleared','13');}catch{}
  try{storage?.setItem(prisonKey(hero),JSON.stringify({version:1,started:true,completed:false,returnCharacter:hero}));}catch{}
 }
 return {replay:false,hero};
}
export function finishPrisonRescue(hero,{search='',storage=defaultStorage()}={}){
 hero=normHero(hero);const q=new URLSearchParams(search),renderer=q.get('renderer'),quality=readMissionQuality(q.toString(),storage),replay=prisonCampaignReplay(search,storage);
 if(replay){const u=new URLSearchParams({screen:'chapters',character:hero});if(renderer==='webgl')u.set('renderer',renderer);return './index.html?'+appendMissionQuality(u,quality);}
 const prior=readPrisonRescue(hero,storage);
 try{storage?.setItem(prisonKey(hero),JSON.stringify({...prior,version:1,started:true,completed:true,returnCharacter:hero}));}catch{}
 // Legacy campaign access can run the rescue directly after an already
 // cleared chapter13. Never mark chapter14 nor overwrite LYLU's equipment
 // with GHJU's or vice versa.
 const profile=readHideoutProfile(hero,storage),cycle=readRefugeCycle(hero,storage);
 if(cycleEnforced(storage,search)){
  finishRefugeMission(hero,{level:13,beat:cycle?.beat===PRISON_BEAT?PRISON_BEAT:'chapter',suit:cycle?.suit??profile.armorLevel,weapon:cycle?.weapon??profile.selectedWeapon,storage});
  return refugeCycleURL(hero,{renderer,quality,from:13,vr:q.get('vr')==='1'});
 }
 return hideoutURL({characterId:hero,level:13,entrance:'mission',renderer,quality});
}
