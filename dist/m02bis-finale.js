import {missionReturnURL} from './refuge-mission-cycle.js';
import {m02bisNextChapter} from './m02bis-journey.js?v=gold-route-2';
import {showHideoutDebriefChoice,addHideoutDebrief} from './hideout-links.js';
import {linesFor} from './m02-extension-story.js';
import {missionDebriefCopy} from './mission-debrief-copy.js';
import {hideoutURL} from './hideout-state.js';

const note='Impossible d’enregistrer le choix ici. Vérifie que le navigateur autorise les sauvegardes, puis réessaie.';
const options=[['escort','Libérer les prisonniers'],['proof','Emporter les archives HELIX']];
const dialogue=hero=>linesFor('fin',hero).map(l=>l.speaker.name+' : '+l.text);
export function showBisFinale(dialog,{hero,choice,onChoice,official=false}){
 function recap(key){
  dialog.replaceChildren();dialog.setAttribute('aria-label','Compte rendu du chapitre 02');
  addHideoutDebrief(dialog,{level:2,characterId:hero,choice:key,record:false});
  const next=document.createElement('a');next.className='bis-next';const mandatory=official?missionReturnURL(hero,{level:2}):null;next.textContent=mandatory?'Retour au refuge':'Ouvrir le chapitre 3';next.href=mandatory||m02bisNextChapter(hero,location.search);
  const actions=dialog.querySelector('.pw-debrief-actions');
  if(official){
   const replay=document.createElement('a'),url=new URL(location.href);
   url.searchParams.set('resume','0');
   replay.textContent='Rejouer le chapitre 2';replay.href=url.href;
   if(!mandatory)actions?.prepend(next);else{const returnLink=actions?.querySelector('[data-hideout-return]')||actions?.querySelector('a[href*="planque.html"]');if(returnLink)returnLink.href=mandatory;actions?.querySelector('[data-pw-sms-next]')?.remove();}actions?.append(replay);requestAnimationFrame(()=>{if(dialog.open&&next.isConnected)next.focus({preventScroll:true});});
  }else{
   const helper=document.createElement('p');helper.style.fontSize='.75rem';helper.textContent='Aperçu : ce choix reste dans la sauvegarde du 2 bis. La campagne et son choix restent inchangés.';
   dialog.querySelector('.pw-debrief-sheet')?.append(next,helper);
  }
 }
 if(official)dialog.addEventListener('cancel',e=>e.preventDefault(),{once:false});
 dialog.replaceChildren();dialog.setAttribute('aria-label','Le convoi des absents');
 if(choice)recap(choice);
 else{
  // Use a reusable click handler in case storage is temporarily unavailable.
  const sheet=showHideoutDebriefChoice(dialog,()=>{});
  const group=sheet.querySelector('.pw-debrief-choices');
  for(const [index,button] of [...group.querySelectorAll('button')].entries())button.onclick=()=>{
   const key=options[index][0];
   if(onChoice(key)===false){feedback.textContent=note;return;}
   recap(key);
  };
  const part=document.createElement('section');
  for(const line of dialogue(hero)){const p=document.createElement('p');p.textContent=line;part.append(p);}
  const feedback=document.createElement('p');feedback.setAttribute('role','status');
  group.before(part);group.after(feedback);
 }
 if(!dialog.open)dialog.showModal();
}
export function showBisXRFinale(xr,{hero,choice,onChoice,search=location.search,navigate=url=>location.assign(url)}){
 let busy=false;
 const travel=async url=>{
  if(busy)return;
  busy=true;
  try{await xr.exit();navigate(url);}
  catch{busy=false;xr.showJournal(current);}
 };
 let current;
 function recap(key){
  const copy=missionDebriefCopy(2,{characterId:hero,choice:key}),params=new URLSearchParams(search);
  const mandatory=missionReturnURL(hero,{level:2,search});
  current={title:copy.title,stamp:'COMPTE RENDU · MISSION 02',lines:[copy.summary,copy.learned,copy.next],dismissible:false,choices:[
   {label:mandatory?'RETOUR AU REFUGE':'OUVRIR LE CHAPITRE 3',action:()=>{const p=new URLSearchParams(search);p.set('vr','1');void travel(mandatory?missionReturnURL(hero,{level:2,search:p}):m02bisNextChapter(hero,p));}},
   {label:'RETOUR AU REFUGE',action:()=>void travel(hideoutURL({characterId:hero,level:2,entrance:'mission',renderer:params.get('renderer'),quality:params.get('quality')}))}
  ]};
  xr.showJournal(current);
 }
 function choose(error=false){
  current={title:'Un choix au quai',stamp:'EXTRACTION · MISSION 02',lines:[...dialogue(hero),...(error?[note]:[])],dismissible:false,
   choices:options.map(([key,label])=>({label,action:()=>onChoice(key)===false?choose(true):recap(key)}))};
  xr.showJournal(current);
 }
 if(choice)recap(choice);else choose();
}
