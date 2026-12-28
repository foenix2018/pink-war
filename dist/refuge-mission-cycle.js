import {missionMinimumSuit} from './armor-progression.js';
// Story-mode custody of equipment. Separate from ownership, nano economy and checkpoints.
const heroes=h=>h==='lylu'?'lylu':'ghju';
export const cycleKey=h=>'pink-wars-refuge-cycle-v1-'+heroes(h);
const browserStorage=()=>{try{return globalThis.localStorage;}catch{return null;}};
const validLevel=n=>Number.isInteger(n)&&n>=1&&n<=20;
const targetOf=(level,beat)=>({level:Number(level),beat:beat||'chapter'});
export const sphereFor=h=>heroes(h)==='lylu'?'cara':'gaby';
export function cycleEnforced(storage=browserStorage(),search=globalThis.location?.search||''){
 try{const q=new URLSearchParams(search);return !!storage&&storage.getItem('pink-wars-story-mode-v1')!=='replay'&&(!q.has('debug')||q.get('debug')==='cycle')&&!q.has('aerial')&&!q.has('creator')&&!q.has('rehearsal')&&!q.has('preview')&&q.get('official')!=='0'&&q.get('source')!=='refuge-nox';}catch{return false;}
}
export function readRefugeCycle(hero,storage=browserStorage()){
 try{const s=JSON.parse(storage?.getItem(cycleKey(hero))||'null');return s?.version===1&&validLevel(s.level)&&['preparing','deployed','returning'].includes(s.phase)?s:null;}catch{return null;}
}
function save(hero,state,storage){try{if(!storage)return false;storage.setItem(cycleKey(hero),JSON.stringify(state));return state;}catch{return false;}}
function empty(level,beat){return {version:1,...targetOf(level,beat),phase:'preparing',suit:null,weapon:null,sphere:false,brief:false};}
export function sameCycleTarget(s,level,beat='chapter'){
 return !!s&&s.level===Number(level)&&(s.beat===beat||Number(level)===1&&['chapter','creuset'].includes(s.beat)&&['chapter','creuset'].includes(beat));
}
export function beginRefugeCycle(hero,{level,beat='chapter',storage=browserStorage(),returning=false}={}){
 const s=readRefugeCycle(hero,storage);
 if(s?.phase==='returning')return s;
 if(s?.phase==='deployed'){
  if(!returning)return s;
  return save(hero,{...s,phase:'returning',brief:false},storage);
 }
 if(!validLevel(Number(level)))return s;
 if(s&&sameCycleTarget(s,level,beat))return s;
 // A change of next operation invalidates the briefing, not already worn gear.
 return save(hero,{...empty(level,beat),suit:s?.suit??null,weapon:s?.weapon??null,sphere:!!s?.sphere},storage);
}
export function cycleChecklist(s){
 if(!s)return [];
 if(s.phase==='returning')return [s.suit!=null&&'Déposer la tenue au vestiaire',s.weapon!=null&&'Déposer les armes à l’armurerie',s.sphere&&'Déposer la sphère sur son socle'].filter(Boolean);
 if(s.phase==='preparing')return [s.suit==null&&'Équiper une tenue au vestiaire',s.suit!=null&&s.suit<missionMinimumSuit(s.level)&&'Tenue '+missionMinimumSuit(s.level)+' minimum requise',s.weapon==null&&'Prendre une arme à l’armurerie',!s.sphere&&'Récupérer la sphère au hall',!s.brief&&'Valider le briefing au forum'].filter(Boolean);
 return [];
}
export function cycleAction(hero,action,value,{storage=browserStorage(),nextLevel,nextBeat='chapter'}={}){
 const s=readRefugeCycle(hero,storage);if(!s||s.phase==='deployed')return false;
 const taking=['suit','weapon','sphere','brief'].includes(action);
 if(taking&&s.phase!=='preparing')return false;
 if(action==='suit'&&(!Number.isInteger(value)||value<1||value>6))return false;
 if(action==='weapon'&&(!Number.isInteger(value)||value<0||value>10))return false;
 if(action==='brief'&&Number(value)!==s.level)return false;
 const n={...s};
 if(action==='suit')n.suit=value;
 else if(action==='weapon')n.weapon=value;
 else if(action==='sphere')n.sphere=true;
 else if(action==='brief')n.brief=true;
 else if(action==='stow-suit')n.suit=null;
 else if(action==='stow-weapon')n.weapon=null;
 else if(action==='stow-sphere')n.sphere=false;
 else return false;
 if(n.phase==='returning'&&!cycleChecklist(n).length)return save(hero,{...empty(validLevel(Number(nextLevel))?nextLevel:n.level,nextBeat),lastReturn:n.lastReturn},storage);
 return save(hero,n,storage);
}
export function authorizeRefugeDeparture(hero,{level,beat='chapter',suit,weapon,storage=browserStorage()}={}){
 const s=readRefugeCycle(hero,storage);
 if(!sameCycleTarget(s,level,beat)||s.phase!=='preparing'||cycleChecklist(s).length||suit!==s.suit||suit<missionMinimumSuit(level)||weapon!==s.weapon)return false;
 return save(hero,{...s,phase:'deployed',beat:beat||'chapter'},storage);
}
export function finishRefugeMission(hero,{level,beat='chapter',suit,weapon,sphere=true,storage=browserStorage()}={}){
 const s=readRefugeCycle(hero,storage);
 if(s?.phase==='returning')return s;
 // No duplicate debrief may create a second return after deposits.
 if(s?.phase==='preparing'&&s.lastReturn===level)return s;
 if(s?.phase==='deployed'&&!sameCycleTarget(s,level,beat))return s;
 const target=s?.phase==='deployed'?s:empty(level,beat);
 return save(hero,{...target,phase:'returning',suit:Number.isInteger(suit)?suit:target.suit??1,weapon:Number.isInteger(weapon)?weapon:target.weapon??(heroes(hero)==='lylu'?0:7),sphere:level===20?false:sphere,brief:false,lastReturn:level},storage);
}
export function cycleTarget(level,beat){
 if(!beat)return targetOf(level,'chapter');
 return targetOf(beat.before-1,beat.key);
}
export function refugeCycleURL(hero,{renderer,quality,from,vr=false}={}){
 const q=new URLSearchParams({character:heroes(hero),entrance:'mission-cycle'});
 if(renderer==='webgl')q.set('renderer',renderer);
 if(quality)q.set('quality',quality);
 if(from)q.set('from',String(from));
 if(vr)q.set('vr','1');
 return './planque.html?'+q;
}

export function missionReturnURL(hero,{level,beat='chapter',suit,weapon,storage=browserStorage(),search=globalThis.location?.search||''}={}){
 if(!cycleEnforced(storage,search))return null;
 const s=readRefugeCycle(hero,storage);
 if(s?.phase!=='returning')finishRefugeMission(hero,{level,beat,suit,weapon,storage});
 const q=new URLSearchParams(search);
 return refugeCycleURL(hero,{renderer:q.get('renderer'),quality:q.get('quality'),from:level,vr:q.get('vr')==='1'});
}
export function requiresRefugePreparation(hero,{level,beat='chapter',storage=browserStorage(),search='',legacyResume=false}={}){
 if(!cycleEnforced(storage,search))return false;
 const s=readRefugeCycle(hero,storage);
 if(!s)return !legacyResume;
 return s.phase!=='deployed'||!sameCycleTarget(s,level,beat);
}
