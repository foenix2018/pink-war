// Adapt AEGIS to the very same pause component used by the campaign.
// No mission retry/restart: the refuge is persistent and has no checkpoint.
import {createPauseMenu} from './fracture-menu.js?v=pause-restart-1';
import {registerPauseGraphics} from './pause-graphics.js?v=1';
import {mountCreatorSetting} from './creator-mode.js';

export function mountRefugePause({title,canvas,canOpen,onPause,onResume,onHome,onVR,view,quality,applyQuality,commands}){
 const unregister=registerPauseGraphics(canvas,{quality,apply:applyQuality});
 const menu=createPauseMenu({title,canOpen,onPause,onResume,onHome,onVR,view});
 // Preserve the refuge HUD's own Planque entry, not a second floating button.
 menu.setVisible(false);
 menu.dialog.id='pause-dialog';
 const content=menu.dialog.querySelector('.fracture-settings-content');
 mountCreatorSetting(content);
 if(commands?.content)content.append(commands.content.cloneNode(true));
 const vrButton=menu.dialog.querySelector('[data-pause-action="vr"]');
 vrButton.hidden=true;
 return{show:menu.show,hide:menu.hide,get isOpen(){return menu.isOpen;},dialog:menu.dialog,
  setVRAvailable(value){vrButton.hidden=!value;},
  dispose(){unregister();menu.dispose();}};
}
