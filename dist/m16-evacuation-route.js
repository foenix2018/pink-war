import {suitStage} from './armor-progression.js';
import {readRefugeCycle,cycleEnforced} from './refuge-mission-cycle.js';
const KEY='pink-wars-m16-evacuation-film-v1';
const heroOf=x=>x==='lylu'?'lylu':'ghju',outfit=suitStage,safeWeapon=x=>Math.max(0,Math.min(10,Math.floor(Number(x)||0)));
function session(){try{return globalThis.sessionStorage;}catch{return null;}}
function progress(){try{return globalThis.localStorage;}catch{return null;}}
export function evacuationURL({characterId,suit,partnerSuit,weapon,search='',storage=session()}){
 const character=heroOf(characterId),state={version:1,character,suit:outfit(suit),partnerSuit:outfit(partnerSuit),weapon:safeWeapon(weapon)};
 try{if(!storage)return null;storage.setItem(KEY,JSON.stringify(state));}catch{return null;}
 const q=new URLSearchParams(search);for(const k of ['resume','autostart','vr','aerial','debug','suit','goeland3d'])q.delete(k);
 q.set('character',character);q.set('film','mission');q.set('suit',String(state.suit));q.set('partnerSuit',String(state.partnerSuit));
 return './m16-evacuation.html?'+q;
}
export function readEvacuation({search='',storage=session(),progressStorage=progress()}={}){
 const q=new URLSearchParams(search),character=heroOf(q.get('character'));
 if(q.get('film')==='mission')try{
  const v=JSON.parse(storage?.getItem(KEY)??'null'),cycle=readRefugeCycle(character,progressStorage);
  // M16 deliberately removes its checkpoint after completion. The session handoff
  // is written only after the actual debrief has recorded completion.
  if(v?.version===1&&v.character===character&&Number(progressStorage?.getItem('pink-wars-last-cleared'))>=16&&(!cycleEnforced(progressStorage,search)||(cycle?.phase==='returning'&&cycle.lastReturn===16)))
   return {mission:true,character,suit:outfit(v.suit),partnerSuit:outfit(v.partnerSuit),weapon:safeWeapon(v.weapon),seen:v.seen===true};
 }catch{}
 return {mission:false,character,suit:outfit(q.get('suit')||6),partnerSuit:outfit(q.get('partnerSuit')||q.get('suit')||6),weapon:0};
}
export function markEvacuationSeen(storage=session()){try{const v=JSON.parse(storage?.getItem(KEY)??'null');if(v?.version===1){storage.setItem(KEY,JSON.stringify({...v,seen:true}));return true;}}catch{}return false;}

// Media progress is scoped to the existing, valid mission handoff in sessionStorage.
// The campaign checkpoint, equipment inventory and localStorage are not changed.
function matchMedia(state,value){return !!state?.mission&&!state.seen&&value?.version===1&&!value.seen&&value.character===state.character&&outfit(value.suit)===state.suit&&outfit(value.partnerSuit)===state.partnerSuit&&safeWeapon(value.weapon)===state.weapon;}
export function readEvacuationMediaTime(state,storage=session()){
 try{const v=JSON.parse(storage?.getItem(KEY)??'null');const t=Number(v?.mediaTime);return matchMedia(state,v)&&Number.isFinite(t)?Math.max(0,Math.min(27.55,t)):0;}catch{return 0;}
}
export function markEvacuationMediaTime(state,seconds,storage=session()){
 try{const v=JSON.parse(storage?.getItem(KEY)??'null'),t=Number(seconds);if(!matchMedia(state,v)||!Number.isFinite(t)||t<0)return false;storage.setItem(KEY,JSON.stringify({...v,mediaTime:Math.max(0,Math.min(27.55,t))}));return true;}catch{return false;}
}
