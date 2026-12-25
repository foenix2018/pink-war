// Adapt AEGIS to the very same pause component used by the campaign.
// No mission retry/restart: the refuge is persistent and has no checkpoint.
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {registerPauseGraphics} from './pause-graphics.js?v=1';
import {mountCreatorSetting} from './creator-mode.js';

export function mountRefugePause({title,canvas,canOpen,onPause,onResume,onHome,onVR,view,quality,applyQuality,commands,toggleSlot,onOpenRequest,onRefuge}){
 const unregister=registerPauseGraphics(canvas,{quality,apply:applyQuality});
 const menu=createPauseMenu({title,canOpen,onPause,onResume,onHome,onVR,view});
 // Move the original campaign pause icon into the refuge HUD (not a copy).
 // VR remains an action inside the pause dialog, not a second overlay icon.
 menu.setVisible(false);
 menu.dialog.id='pause-dialog';
 const toggle=menu.actions.querySelector('[data-session="pause"]');
 if(toggleSlot){
  toggle.id='refuge-pause-toggle';toggle.classList.add('pw-glass');
  toggle.setAttribute('aria-controls','pause-dialog');
  if(onOpenRequest)toggle.onclick=onOpenRequest;
  toggleSlot.replaceChildren(toggle);
 }
 const refugeButton=document.createElement('button');
 refugeButton.type='button';refugeButton.textContent='Fonctions de la planque';
 refugeButton.dataset.pauseAction='refuge';refugeButton.setAttribute('aria-controls','refuge-menu');refugeButton.setAttribute('aria-expanded','false');
 refugeButton.onclick=()=>{menu.hide();onRefuge?.();};
 if(onRefuge)menu.dialog.querySelector('[data-pause-action="vr"]').before(refugeButton);

 const content=menu.dialog.querySelector('.fracture-settings-content');
 mountCreatorSetting(content);
 if(commands?.content)content.append(commands.content.cloneNode(true));
 const vrButton=menu.dialog.querySelector('[data-pause-action="vr"]');
 vrButton.hidden=true;
 return{show:menu.show,hide:menu.hide,get isOpen(){return menu.isOpen;},dialog:menu.dialog,refugeButton,
  setVRAvailable(value){vrButton.hidden=!value;},
  dispose(){unregister();toggle.remove();menu.dispose();}};
}
