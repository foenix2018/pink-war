import {showHideoutDebriefChoice,addHideoutDebrief} from './hideout-links.js';
import {linesFor} from './m02-extension-story.js';
// Preview-only. The canonical debrief is displayed without writing the campaign result or AEGIS profile.
export function showBisFinale(dialog,{hero,choice,onChoice}){
 function recap(key){
  dialog.replaceChildren();dialog.setAttribute('aria-label','Compte rendu du chapitre 02 bis');
  addHideoutDebrief(dialog,{level:2,characterId:hero,choice:key,record:false});
  const address=new URL('./niveau3.html',location.href);
  address.searchParams.set('character',hero);
  const original=new URLSearchParams(location.search);
  for(const name of ['renderer','quality'])if(original.has(name))address.searchParams.set(name,original.get(name));
  const next=document.createElement('a');next.className='bis-next';next.textContent='Ouvrir le chapitre 3';next.href=address;
  const helper=document.createElement('p');helper.style.fontSize='.75rem';helper.textContent='Aperçu : ce choix reste dans la sauvegarde du 2 bis. La campagne et son choix restent inchangés.';
  dialog.querySelector('.pw-debrief-sheet')?.append(next,helper);
 }
 dialog.replaceChildren();dialog.setAttribute('aria-label','Le convoi des absents');
 if(choice)recap(choice);
 else{
  const sheet=showHideoutDebriefChoice(dialog,key=>{onChoice(key);recap(key);});
  const part=document.createElement('section');
  for(const l of linesFor('fin',hero)){const p=document.createElement('p');p.textContent=l.speaker.name+' : '+l.text;part.append(p);}
  sheet.querySelector('.pw-debrief-choices')?.before(part);
 }
 if(!dialog.open)dialog.showModal();
}
