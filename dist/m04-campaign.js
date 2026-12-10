import {HIDEOUT_KEY,readHideoutProfile,recordHideoutArrival} from './hideout-state.js';
import {JANUS_CHECKPOINT} from './m04bis-checkpoint.js';

export function m04NextChapterURL(base,hero){
 const previous=new URL(base),next=new URL('./ligne9.html',previous);
 next.searchParams.set('source','campaign');
 next.searchParams.set('autostart','1');
 next.searchParams.set('character',hero==='lylu'?'lylu':'ghju');
 for(const k of ['renderer','quality','vr'])if(previous.searchParams.has(k))next.searchParams.set(k,previous.searchParams.get(k));
 return next.href;
}

export function finishM04Campaign(storage,hero,game){
 if(!storage||!['ghju','lylu'].includes(hero))return false;
 try{
  // Write before the end cinematic, so leaving the scene does not lose the unlock.
  const key='pink-wars-last-cleared',previous=Number(storage.getItem(key));
  if(!Number.isFinite(previous)||previous<4)storage.setItem(key,'4');
  const current=readHideoutProfile(hero,storage);
  if(!current.completed.includes(4)||current.lastChapter!==4||game){
   recordHideoutArrival({level:4,characterId:hero,completed:true,game,storage});
  }
  // Retire only this completed run, only after the actual hero profile was saved.
  const written=JSON.parse(storage.getItem(HIDEOUT_KEY+hero)??'null');
  if(!written?.completed?.includes(4)||written.lastChapter!==4)return false;
  storage.removeItem(JANUS_CHECKPOINT+hero);
  return true;
 }catch{return false;}
}
