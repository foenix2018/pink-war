// Pause des niveaux 1 et 2 : même structure que la pause partagée (fracture-menu.js).
// Reprendre · Réglages · Passer en VR (si le casque est disponible) · Retour à l'accueil.
// La vue FPS/3P, les graphismes et les ombres vivent dans Réglages ; rien d'autre dans la liste principale.
const STYLE=`
dialog.mission-pause .mission-pause-main,dialog.mission-pause .mission-pause-settings{display:grid;gap:10px;margin-top:14px}
dialog.mission-pause .mission-pause-main[hidden],dialog.mission-pause .mission-pause-settings[hidden]{display:none}
dialog.mission-pause .mission-pause-main>*,dialog.mission-pause .mission-pause-settings>button{display:block;margin:0!important;text-align:center;box-sizing:border-box}
dialog.mission-pause .mission-pause-main a{text-decoration:none}`;
export function mountMissionPause(dialog,{resumeId,vrId='mission-vr'}={}){
 if(!dialog||dialog.dataset.missionPause)return null;dialog.dataset.missionPause='1';dialog.classList.add('mission-pause');
 if(!document.getElementById('mission-pause-style')){const style=document.createElement('style');style.id='mission-pause-style';style.textContent=STYLE;document.head.append(style);}
 const resume=dialog.querySelector('#'+resumeId),home=dialog.querySelector('a'),view=dialog.querySelector('#mission-view');
 const main=document.createElement('div');main.className='mission-pause-main';
 const settings=document.createElement('section');settings.className='mission-pause-settings';settings.hidden=true;settings.setAttribute('aria-label','Réglages de la partie');
 const settingsButton=document.createElement('button');settingsButton.type='button';settingsButton.textContent='Réglages';
 const vrButton=document.createElement('button');vrButton.type='button';vrButton.textContent='Passer en VR';vrButton.hidden=true;
 const back=document.createElement('button');back.type='button';back.textContent='Retour à la pause';
 main.append(resume,settingsButton,vrButton,home);if(view)settings.append(view);settings.append(back);dialog.append(main,settings);
 const show=value=>{settings.hidden=!value;main.hidden=!!value;};
 settingsButton.onclick=()=>show(true);back.onclick=()=>show(false);
 const header=document.getElementById(vrId);
 const syncVr=()=>{vrButton.hidden=!header||header.hidden||header.disabled;};
 if(header){new MutationObserver(syncVr).observe(header,{attributes:true,attributeFilter:['hidden','disabled']});syncVr();vrButton.onclick=()=>header.click();}
 dialog.addEventListener('close',()=>show(false));
 return {settings,add:(...nodes)=>back.before(...nodes)};
}
