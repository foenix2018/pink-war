import {mountMissionDebriefAppearance,clearMissionDebriefAppearance} from './mission-outcome.js';
import {missionReturnURL} from './refuge-mission-cycle.js';
import {creusetNextURL} from './m01-creuset-route.js';
import {appendMissionQuality,readMissionQuality} from './mission-quality.js';
import {recordHideoutArrival,hideoutURL,chapterURL} from './hideout-state.js';
import {missionDebriefCopy} from './mission-debrief-copy.js';
import {readStoryMode} from './story-map-model.js';
import {mountMissionSms} from './mission-sms.js';
import {nextChapterOf} from './mission-sms-script.js';
import {alerteURL} from './i3-recit.js';
import {prisonCampaignURL,readPrisonRescue} from './prison-campaign-route.js';
import {contactForLevel} from './story-contacts.js';
import {sablesCampaignURL,signatureCampaignURL} from './m21-campaign-route.js?v=interludes-123-1';

const STYLE_ID='pink-wars-mission-debrief-style';
const selector='.pw-debrief-sheet';
const recordedGames=new WeakSet(),recordedHosts=new WeakMap();
function styles(doc){
 if(doc.getElementById(STYLE_ID))return;
 const style=doc.createElement('style');style.id=STYLE_ID;
 style.textContent=`
.pw-debrief-host {background:#000!important;border:0!important;box-shadow:none!important;padding:0!important;text-align:left!important;width:min(34rem,100%)!important;max-width:min(34rem,100%)!important;max-height:calc(100dvh - 26px)!important;overflow:auto!important;scrollbar-width:thin}
#shade:has(.pw-debrief-host), #pink-story-final.pw-debrief-overlay[open] {background:#000!important;background-image:none!important;place-items:center!important;align-content:center!important;box-sizing:border-box;padding:12px!important;overflow:auto!important}
#shade:has(.pw-debrief-host)::before,#shade:has(.pw-debrief-host)::after,.pw-debrief-host::before,.pw-debrief-host::after{display:none!important}
#shade .pwb-content.pw-debrief-host{min-height:0!important;padding:0!important}
body:has(.pw-debrief-host) :is(.fracture-session-actions,.pw-hud,.pw-minimal-action,#quality,#m02-touch-controls,#hud){visibility:hidden!important;pointer-events:none!important}
dialog.pw-debrief-host {width:min(34rem,calc(100% - 24px))!important}
dialog.pw-debrief-host::backdrop,#pink-story-final.pw-debrief-overlay::backdrop{background:#000!important;backdrop-filter:none!important}
.pw-debrief-host > :not(.pw-debrief-sheet), #shade:has(.pw-debrief-host) :is(#home,#start,.pwb-back) {display:none!important}
.pw-debrief-sheet {box-sizing:border-box;display:block;width:100%;margin:0;padding:clamp(16px,4vw,27px);background:#000;color:#9acbff;border:0;box-shadow:none;text-shadow:none!important;font:400 .94rem/1.38 system-ui,sans-serif;text-align:left}
.pw-debrief-sheet .pw-debrief-stamp {color:#81bdff;display:block;font:800 .69rem/1.3 ui-monospace,monospace;letter-spacing:.085em;text-transform:uppercase}
.pw-debrief-sheet h2 {mask-image:none!important;-webkit-mask-image:none!important;display:block;margin:.23rem 0 .58rem;color:#a8d3ff;font:750 clamp(1.34rem,4vw,1.94rem)/1.08 system-ui,sans-serif;text-transform:none!important;font-family:system-ui,sans-serif!important;font-weight:750!important;letter-spacing:-.025em!important}
.pw-debrief-sheet section {margin:0;padding:.48rem 0;border-top:1px solid #17395c}
.pw-debrief-sheet section h3 {margin:0 0 .16rem;color:#77b7ff;font:800 .72rem/1.25 ui-monospace,monospace;letter-spacing:.045em;text-transform:uppercase}
.pw-debrief-sheet section p {margin:0;color:#9acbff;font:400 .94rem/1.38 system-ui,sans-serif;max-width:none;letter-spacing:normal}
.pw-debrief-sheet .pw-debrief-signature {margin:.19rem 0 .57rem;color:#81bdff;font:italic 600 .81rem/1.25 system-ui,sans-serif}
.pw-debrief-sheet .pw-debrief-actions {display:grid;grid-template-columns:1fr 1fr;gap:8px}
.pw-debrief-sheet .pw-debrief-actions a {box-sizing:border-box;display:flex;align-items:center;justify-content:center;min-height:44px;padding:.3rem .6rem;border:1px solid #3874af;border-radius:4px;background:#000;color:#9acbff;text-decoration:none;text-align:center;font:700 .88rem/1.2 system-ui,sans-serif}
.pw-debrief-sheet .pw-debrief-actions a[data-hideout-return] {background:#112941}
.pw-debrief-sheet .pw-debrief-actions a:focus-visible {outline:2px solid #90c5ff;outline-offset:2px}
#pink-story-final.pw-debrief-overlay[open] {position:fixed;inset:0;z-index:500;display:grid;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0}
.pw-debrief-sheet .pw-debrief-choices {display:grid;gap:7px;margin-top:.7rem}
.pw-debrief-sheet .pw-debrief-choices button {display:block;min-height:44px;background:#112941;color:#9acbff;border:1px solid #3874af;border-radius:4px;font:700 .94rem/1.2 system-ui,sans-serif;padding:.48rem}
@media (max-width:320px){.pw-debrief-sheet .pw-debrief-actions{grid-template-columns:1fr}}
@media (max-height:450px){.pw-debrief-sheet{padding:14px 19px}.pw-debrief-sheet section{padding:.32rem 0}.pw-debrief-sheet h2{margin:.19rem 0 .43rem}}
`;
 doc.head.appendChild(style);
}
const safeStorage=()=>{try{return localStorage;}catch{return null;}};
function node(doc,tag,txt,className){
 const el=doc.createElement(tag);if(txt)el.textContent=txt;if(className)el.className=className;return el;
}
export function clearHideoutDebrief(parent,{resetCredit=true}={}){
 if(!parent)return;
 if(resetCredit&&recordedHosts.has(parent)){recordedGames.delete(recordedHosts.get(parent));recordedHosts.delete(parent);}
 clearMissionDebriefAppearance(parent);
 parent.querySelector(selector)?.remove();parent.classList.remove('pw-debrief-host');
}
export function addHideoutDebrief(parent,{level,characterId='ghju',game=null,choice=null,record=true,noxFound=false}={}){
 let copy=missionDebriefCopy(level,{characterId,choice});
 if(copy&&noxFound&&level===6)copy={...copy,next:String(copy.next||'')+' NOX-1, retrouvé en pièces dans les débris, est ramené à l\u2019atelier nano : il sera remonté à chaque mission, avec ses propres nanos.'};
 if(!parent||!copy)return null;
 const doc=parent.ownerDocument??document;
 const existing=parent.querySelector(selector);
 if(existing?.dataset.level===String(level)&&existing.dataset.hero===characterId)return existing.querySelector('[data-hideout-return]');
 clearHideoutDebrief(parent,{resetCredit:false});styles(doc);
 const shouldRecord=record&&(!game||!recordedGames.has(game));
 if(shouldRecord){recordHideoutArrival({level,characterId,game,choice,noxFound,completed:true});if(game){recordedGames.add(game);recordedHosts.set(parent,game);}}
 if(shouldRecord)try {
  const best=Number(localStorage.getItem('pink-wars-last-cleared'))||0;
  if(level>best)localStorage.setItem('pink-wars-last-cleared',String(level));
 }catch{}
 const renderer=new URLSearchParams(location.search).get('renderer'),quality=readMissionQuality(location.search);
 const link=node(doc,'a','Retour au refuge');link.dataset.hideoutReturn='';
 const mandatoryReturn=(record||game)?missionReturnURL(characterId,{level,suit:game?.nano?.profile?.equippedSuit,weapon:game?.weaponIndex}):null;
 link.href=mandatoryReturn||hideoutURL({characterId,level,entrance:level<20?'mission':null,renderer,quality});
 const home=node(doc,'a','Accueil');home.dataset.debriefHome='';
 const homeParams=new URLSearchParams({character:characterId==='lylu'?'lylu':'ghju'});
 if(renderer==='webgl')homeParams.set('renderer','webgl');
 home.href='./index.html?'+appendMissionQuality(homeParams,quality);
 // Mode Histoire : le compte rendu est un échange de messages avec Tony (chapitres 1 à 15) puis Mara Voss (mission-sms.js) ; « Rejouer un niveau » garde la fiche écrite.
 const smsMode=new URLSearchParams(location.search).get('sms'),story=readStoryMode(safeStorage())==='story';
 // Same route for the written or SMS report. Chapter 1's report appears AFTER
 // the Creuset; chapters 1–4 retain their specialized written links.
 const nextLevel=nextChapterOf(level),nextURL=level===1?creusetNextURL(characterId,location.search):level===16?alerteURL(characterId,location.search):level===8?sablesCampaignURL(characterId,location.search):level===12?signatureCampaignURL(characterId,location.search):level===13&&!readPrisonRescue(characterId)?.completed?prisonCampaignURL(characterId,location.search):nextLevel&&chapterURL(nextLevel,{characterId,renderer,quality});
 const filmURL=level===20?'./epilogue.html?'+appendMissionQuality(homeParams,quality):null;
 if(smsMode!=='0'&&story){
  let next=null;if((nextURL&&!mandatoryReturn)||filmURL){next=node(doc,'a',filmURL?'Revoir l’épilogue':'Mission suivante');next.href=nextURL||filmURL;}
  const sms=mountMissionSms(doc,parent,{level,characterId,choice,noxFound:noxFound&&level===6,links:{home,next,hideout:link},instant:smsMode==='instant'});
  if(sms){
   parent.classList.add('pw-debrief-host');
   mountMissionDebriefAppearance(parent,{mission:level,characterId});
   doc.dispatchEvent(new Event('pink-wars-mission-debrief'));
   const shade=parent.closest('#shade');if(shade){shade.setAttribute('role','dialog');shade.setAttribute('aria-modal','true');shade.setAttribute('aria-label','Compte rendu de la mission');}
   return link;
  }
 }
 const article=node(doc,'article',null,'pw-debrief-sheet');article.dataset.level=String(level);article.dataset.hero=characterId;
 const title=node(doc,'h2',copy.title);title.id='pw-debrief-title';article.setAttribute('aria-labelledby',title.id);
 article.append(node(doc,'span','Compte rendu · Mission '+String(level).padStart(2,'0'),'pw-debrief-stamp'),title);
 for(const [label,text] of [['Bilan',copy.summary],['Ce qu’on a appris',copy.learned],['Suite à donner',copy.next]]){
  const section=node(doc,'section');section.append(node(doc,'h3',label),node(doc,'p',text));article.append(section);
 }
 const actions=node(doc,'nav',null,'pw-debrief-actions');actions.setAttribute('aria-label','Quitter le compte rendu');
 actions.append(link,home);
 if((story&&nextURL&&!mandatoryReturn&&![1,2,3,4].includes(level))||filmURL){const next=node(doc,'a',filmURL?'Revoir l’épilogue':'Mission suivante');next.href=filmURL||nextURL;next.dataset.debriefNext='';actions.prepend(next);}
 article.append(node(doc,'p',contactForLevel(level).signature,'pw-debrief-signature'),actions);
 parent.classList.add('pw-debrief-host');parent.append(article);
 mountMissionDebriefAppearance(parent,{mission:level,characterId});
 doc.dispatchEvent(new Event('pink-wars-mission-debrief'));
 const shade=parent.closest('#shade');if(shade){shade.setAttribute('role','dialog');shade.setAttribute('aria-modal','true');shade.setAttribute('aria-label','Compte rendu de la mission');}
 requestAnimationFrame(()=>{if(link.isConnected&&link.getClientRects().length)link.focus({preventScroll:true});});
 return link;
}
export function showHideoutDebriefChoice(container,choose){
 const doc=container.ownerDocument??document;
 styles(doc);container.classList.add('pw-debrief-overlay');
 const shell=node(doc,'article',null,'pw-debrief-sheet');
 shell.append(node(doc,'span','Avant l’extraction · Mission 02','pw-debrief-stamp'),node(doc,'h2','Un choix au quai'));
 const s=node(doc,'section');
 s.append(node(doc,'p','Le départ est imminent. Tu peux libérer les prisonniers du convoi 03 ou emporter les archives HELIX. Pas les deux.'));
 const buttons=node(doc,'div',null,'pw-debrief-choices');
 for(const [key,label]of [['escort','Libérer les prisonniers'],['proof','Emporter les archives HELIX']]){
  const button=node(doc,'button',label);button.type='button';button.addEventListener('click',()=>choose(key),{once:true});buttons.append(button);
 }
 shell.append(s,buttons);container.append(shell);
 return shell;
}
