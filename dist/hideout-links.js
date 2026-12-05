import {readMissionQuality} from './mission-quality.js';
import {recordHideoutArrival,hideoutURL} from './hideout-state.js';
import {missionDebriefCopy} from './mission-debrief-copy.js';

const STYLE_ID='pink-wars-mission-debrief-style';
const selector='.pw-debrief-sheet';
function styles(doc){
 if(doc.getElementById(STYLE_ID))return;
 const style=doc.createElement('style');style.id=STYLE_ID;
 style.textContent=`
.pw-debrief-host {background:none!important;border:0!important;box-shadow:none!important;padding:0!important;text-align:left!important;width:min(35rem,100%)!important;max-width:min(35rem,100%)!important;max-height:calc(100dvh - 26px)!important;overflow:auto!important;scrollbar-width:thin}
#shade:has(.pw-debrief-host){background:#111b23!important;place-items:center!important;align-content:center!important;box-sizing:border-box;padding:12px!important;overflow:auto!important}
#shade:has(.pw-debrief-host)::before{display:none!important}
#shade .pwb-content.pw-debrief-host{min-height:0!important;padding:0!important}
body:has(.pw-debrief-host) :is(.fracture-session-actions,.pw-hud,.pw-minimal-action,#quality,#m02-touch-controls,#hud){visibility:hidden!important;pointer-events:none!important}
dialog.pw-debrief-host {width:min(35rem,calc(100% - 24px))!important}
.pw-debrief-host > :not(.pw-debrief-sheet), #shade:has(.pw-debrief-host) :is(#home,#start,.pwb-back) {display:none!important}
.pw-debrief-sheet {box-sizing:border-box;display:block;width:100%;margin:0;padding:clamp(16px,4vw,27px);background:#f4f1e9;color:#1b2527;border:1px solid #d5d0c4;border-radius:4px;box-shadow:0 12px 26px #070d18aa;text-shadow:none!important;font:400 1rem/1.38 system-ui,sans-serif;text-align:left}
.pw-debrief-sheet .pw-debrief-stamp {color:#465958;display:block;font:800 .69rem/1.3 system-ui,sans-serif;letter-spacing:.11em;text-transform:uppercase}
.pw-debrief-sheet h2 {mask-image:none!important;-webkit-mask-image:none!important;display:block;margin:.23rem 0 .58rem;color:#172222;font:750 clamp(1.34rem,4vw,1.94rem)/1.08 system-ui,sans-serif;text-transform:none!important;font-family:system-ui,sans-serif!important;font-weight:750!important;letter-spacing:-.025em!important}
.pw-debrief-sheet section {margin:0;padding:.48rem 0;border-top:1px solid #d4d8cf}
.pw-debrief-sheet section h3 {margin:0 0 .16rem;color:#23504c;font:800 .72rem/1.25 system-ui,sans-serif;letter-spacing:.055em;text-transform:uppercase}
.pw-debrief-sheet section p {margin:0;color:#242b2a;font:400 .94rem/1.38 system-ui,sans-serif;max-width:none;letter-spacing:normal}
.pw-debrief-sheet .pw-hideout-return {display:flex;align-items:center;justify-content:center;min-height:44px;margin:.49rem 0 0;padding:.35rem .85rem;border:1px solid #244e49;border-radius:4px;background:#244e49;color:#fff;text-decoration:none;text-align:center;font:700 .94rem/1.2 system-ui,sans-serif}
.pw-debrief-sheet .pw-hideout-return:focus-visible {outline:3px solid #277572;outline-offset:3px}
#pink-story-final.pw-debrief-overlay[open] {position:fixed;inset:0;z-index:500;box-sizing:border-box;display:grid;place-items:center;width:100%;height:100%;max-width:none;max-height:none;margin:0;border:0;padding:12px;background:#121b24eb;overflow:auto}
.pw-debrief-sheet .pw-debrief-choices {display:grid;gap:7px;margin-top:.7rem}
.pw-debrief-sheet .pw-debrief-choices button {display:block;min-height:44px;background:#244e49;color:#fff;border:1px solid #244e49;border-radius:4px;font:700 .94rem/1.2 system-ui,sans-serif;padding:.48rem}
@media (max-height:450px){.pw-debrief-sheet{padding:14px 19px}.pw-debrief-sheet section{padding:.32rem 0}.pw-debrief-sheet h2{margin:.19rem 0 .43rem}}
`;
 doc.head.appendChild(style);
}
function node(doc,tag,txt,className){
 const el=doc.createElement(tag);if(txt)el.textContent=txt;if(className)el.className=className;return el;
}
export function clearHideoutDebrief(parent){
 if(!parent)return;
 parent.querySelector(selector)?.remove();parent.classList.remove('pw-debrief-host');
}
export function addHideoutDebrief(parent,{level,characterId='ghju',game=null,choice=null}={}){
 const copy=missionDebriefCopy(level,{characterId,choice});
 if(!parent||!copy)return null;
 const doc=parent.ownerDocument??document;
 const existing=parent.querySelector(selector);
 if(existing?.dataset.level===String(level)&&existing.dataset.hero===characterId)return existing.querySelector('[data-hideout-return]');
 clearHideoutDebrief(parent);styles(doc);
 recordHideoutArrival({level,characterId,game,choice,completed:true});
 try {
  const best=Number(localStorage.getItem('pink-wars-last-cleared'))||0;
  if(level>best)localStorage.setItem('pink-wars-last-cleared',String(level));
 }catch{}
 const article=node(doc,'article',null,'pw-debrief-sheet');article.dataset.level=String(level);article.dataset.hero=characterId;
 const title=node(doc,'h2',copy.title);title.id='pw-debrief-title';article.setAttribute('aria-labelledby',title.id);
 article.append(node(doc,'span','Compte rendu · Mission '+String(level).padStart(2,'0'),'pw-debrief-stamp'),title);
 for(const [label,text] of [['Bilan',copy.summary],['Ce qu’on a appris',copy.learned],['Suite à donner',copy.next]]){
  const section=node(doc,'section');section.append(node(doc,'h3',label),node(doc,'p',text));article.append(section);
 }
 const link=node(doc,'a','Retour au refuge','pw-hideout-return');link.dataset.hideoutReturn='';
 link.href=hideoutURL({characterId,level,entrance:level<20?'mission':null,renderer:new URLSearchParams(location.search).get('renderer'),quality:readMissionQuality(location.search)});
 article.append(link);parent.classList.add('pw-debrief-host');parent.append(article);
 const shade=parent.closest('#shade');if(shade){shade.setAttribute('role','region');shade.setAttribute('aria-label','Compte rendu de la mission');}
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
