// Pause : la vue 3P / FPS se change dès l'ouverture (bouton OPTIONS), sans passer par les réglages, et la partie reprend aussitôt.
// À la manette, Triangle fait le changement directement ; la croix directionnelle et R1 parcourent les boutons des pauses qui n'avaient pas de navigation.
import {bindViewButton} from './view-options.js';
import {DesktopGamepadInput,desktopButtonPressed,readGamepadList} from './desktop-input.js';
export function mountPauseView(after,{getView,onSelect,canChange,resume=()=>{}}={}){
 const button=document.createElement('button');button.type='button';button.className='secondary-button pw-pause-view';button.dataset.pauseView='';after.after(button);
 return bindViewButton(button,{getView,canChange,onSelect:next=>{onSelect(next);resume();}});
}
// Uniquement pour les boîtes <dialog> dont la page ne gère pas la manette. OPTIONS reste géré par la page.
export function mountPausePad(dialog,{view=()=>dialog.querySelector('[data-pause-view],#mission-view'),resume=()=>{},navigate=true}={}){
 dialog.dataset.pwOwnPad='';const pads=new DesktopGamepadInput();let frame=0,previous=[],key=null;
 function poll(){
  if(!dialog.open){frame=0;return;}
  frame=requestAnimationFrame(poll);
  const pad=pads.select(readGamepadList(),{focused:!document.hidden}),current=pad?Array.from(pad.buttons,desktopButtonPressed):[];
  // Un bouton encore tenu à l'ouverture ne valide rien.
  if(key!==pads.activeKey){key=pads.activeKey;previous=current;return;}
  const edge=i=>current[i]&&!previous[i],step=edge(13)?1:edge(12)?-1:0,cross=edge(5),back=edge(1),swap=edge(3);previous=current;
  if(swap){const b=view();if(b&&!b.disabled&&b.getClientRects().length)b.click();return;}
  if(!navigate)return;
  const choices=[...dialog.querySelectorAll('summary,button,a[href],select,input')].filter(n=>!n.disabled&&n.getClientRects().length);
  const at=choices.indexOf(document.activeElement);
  if(step&&choices.length)choices[at<0?0:(at+step+choices.length)%choices.length].focus();
  else if(cross)(choices[at]||choices[0])?.click();
  else if(back)resume();
 }
 const start=()=>{if(dialog.open&&!frame){key=null;previous=[];pads.reset();frame=requestAnimationFrame(poll);}};
 const watch=new MutationObserver(start);watch.observe(dialog,{attributes:true,attributeFilter:['open']});start();
 return {dispose(){watch.disconnect();cancelAnimationFrame(frame);}};
}
