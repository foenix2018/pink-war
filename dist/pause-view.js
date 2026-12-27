// Pause : la vue 3P / FPS se change dès l'ouverture (bouton OPTIONS), sans passer par les réglages, et la partie reprend aussitôt.
// À la manette, Triangle fait le changement directement ; la croix directionnelle et R1 parcourent les boutons des pauses qui n'avaient pas de navigation.
import {bindViewButton} from './view-options.js';
import './desktop-input.js';
import {menuPadRegister} from './menu-pad-navigation.js';
export function mountPauseView(after,{getView,onSelect,canChange,resume=()=>{}}={}){
 const button=document.createElement('button');button.type='button';button.className='secondary-button pw-pause-view';button.dataset.pauseView='';after.after(button);
 return bindViewButton(button,{getView,canChange,onSelect:next=>{onSelect(next);resume();}});
}
// Uniquement pour les boîtes <dialog> dont la page ne gère pas la manette. OPTIONS reste géré par la page.
export function mountPausePad(dialog,{view=()=>dialog.querySelector('[data-pause-view],#mission-view'),resume=()=>{},navigate=true}={}){
 dialog.dataset.pwOwnPad='';
 const settingsBack=()=>[...dialog.querySelectorAll('.mission-pause-settings button,.fracture-settings-back')].find(b=>/retour à la pause/i.test(b.textContent)&&b.getClientRects().length&&!b.closest('[hidden]'));
 const unregister=menuPadRegister(dialog,{options:resume,back:()=>{const b=settingsBack();b?b.click():resume();},triangle:()=>{const b=view();if(b&&!b.disabled&&b.getClientRects().length&&!b.closest('[hidden]'))b.click();}});
 return {dispose:unregister};
}
