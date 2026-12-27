import {orderPauseButtons} from './pause-order.js';
import {createControllerGuide} from './desktop-input.js';
import {createSensitivityControl} from './sensitivity-options.js';
// Pause des niveaux 1 et 2 : même structure que la pause partagée (fracture-menu.js).
// Reprendre · Vue FPS/3P · Réglages · Passer en VR (si le casque est disponible) · Retour à l'accueil.
// La vue se change dès l'ouverture (Triangle à la manette) et la partie reprend ; graphismes et ombres vivent dans Réglages.
import {mountPausePad} from './pause-view.js?v=1';
const LINK='./pause-uniform.css?v=2';
export function mountMissionPause(dialog,{resumeId,vrId='mission-vr',padNavigation=true}={}){
 if(!dialog||dialog.dataset.missionPause)return null;dialog.dataset.missionPause='1';dialog.classList.add('mission-pause');
 if(!document.getElementById('mission-pause-css')){const link=document.createElement('link');link.id='mission-pause-css';link.rel='stylesheet';link.href=new URL(LINK,import.meta.url).href;document.head.append(link);}
 const title=dialog.querySelector('h2');if(title)title.textContent='En pause.';
 const kicker=document.createElement('span');kicker.className='pw-pause-kicker';kicker.textContent=(document.querySelector('header b')?.textContent||'Pink Wars').trim();
 const note=document.createElement('p');note.textContent='Le monde attend votre retour.';
 if(title){title.before(kicker);title.after(note);}
 const resume=dialog.querySelector('#'+resumeId),home=dialog.querySelector('a'),view=dialog.querySelector('#mission-view');
 const main=document.createElement('div');main.className='mission-pause-main';
 const settings=document.createElement('section');settings.className='mission-pause-settings';settings.hidden=true;settings.setAttribute('aria-label','Réglages de la partie');
 const settingsButton=document.createElement('button');settingsButton.type='button';settingsButton.textContent='Réglages';if(resume)resume.innerHTML='Reprendre <span>→</span>';if(home)home.textContent='Retour à l’accueil';
 const vrButton=document.createElement('button');vrButton.type='button';vrButton.textContent='Passer en VR';vrButton.hidden=true;
 settingsButton.dataset.pauseSlot='settings';vrButton.dataset.pauseSlot='vr';if(resume)resume.dataset.pauseSlot='resume';if(home)home.dataset.pauseSlot='home';
 const back=document.createElement('button');back.type='button';back.textContent='Retour à la pause';
 main.append(resume,...(view?[view]:[]),settingsButton,vrButton,home);orderPauseButtons(main);
 if(view)view.addEventListener('click',()=>setTimeout(()=>{if(dialog.open)resume?.click();},0));
 mountPausePad(dialog,{view:()=>view,resume:()=>resume?.click(),navigate:padNavigation});
 settings.append(createSensitivityControl(),createControllerGuide(document),back);dialog.append(main,settings);
 const show=value=>{settings.hidden=!value;main.hidden=!!value;};
 settingsButton.onclick=()=>show(true);back.onclick=()=>show(false);
 const header=document.getElementById(vrId);
 const syncVr=()=>{vrButton.hidden=!header||header.hidden||header.disabled;};
 if(header){new MutationObserver(syncVr).observe(header,{attributes:true,attributeFilter:['hidden','disabled']});syncVr();vrButton.onclick=()=>header.click();}
 dialog.addEventListener('close',()=>show(false));
 return {settings,add:(...nodes)=>back.before(...nodes)};
}
