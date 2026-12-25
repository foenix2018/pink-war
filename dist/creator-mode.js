import {ARMOR_STAGES,MAX_SUIT_STAGE,missionMinimumSuit} from './armor-progression.js';

const MODE_KEY='pink-wars-mode-createur';
const SUIT_KEY='pink-wars-createur-tenue';
function browserStorage(){try{return globalThis.localStorage;}catch{return null;}}
export function creatorEnabled(storage=browserStorage()){
 try{return storage?.getItem(MODE_KEY)==='1';}catch{return false;}
}
export function creatorMode(params=new URLSearchParams(globalThis.location?.search),storage=browserStorage()){
 if(!creatorEnabled(storage))return null;
 const launch=params.get('creator');
 if(launch==='control')return 'control';
 if(launch==='play')return 'play';
 return null;
}
export function creatorSuit(params=new URLSearchParams(globalThis.location?.search),storage=browserStorage()){
 if(creatorMode(params,storage)!=='play')return null;
 const stage=Number(params.get('suit'));
 return Number.isInteger(stage)&&stage>=1&&stage<=MAX_SUIT_STAGE?stage:MAX_SUIT_STAGE;
}
export function creatorLaunchURL(url,mode,stage){
 const dest=new URL(url,globalThis.location?.href??'https://pink-war.vercel.app/');
 dest.searchParams.set('creator',mode);
 dest.searchParams.set('suit',String(stage));
 if(mode==='control')for(const key of ['resume','vr'])dest.searchParams.delete(key);
 return dest;
}
/** Adresse d'un chapitre sans reprise par zone (1 à 8), rejoué depuis son début. `jeton` : autorisation de recommencer du chapitre 3. */
export function fromStart(url,level,jeton=null){
 const dest=new URL(url,globalThis.location?.href??'https://pink-war.vercel.app/');
 dest.searchParams.set('resume','0');
 if(Number(level)===3&&jeton)dest.searchParams.set('restart',jeton);
 return dest.href;
}
export function mountCreatorSetting(parent){
 const existing=parent.querySelector('#creator-setting');
 if(existing){existing.checked=creatorEnabled();return existing.closest('label');}
 const row=document.createElement('label');row.className='setting-row';
 const label=document.createElement('span');label.textContent='Mode Créateur';
 const input=document.createElement('input');input.type='checkbox';input.id='creator-setting';input.checked=creatorEnabled();
 input.onchange=()=>{try{localStorage.setItem(MODE_KEY,input.checked?'1':'0');}catch{input.checked=false;}};
 row.append(label,input);parent.append(row);
 return row;
}
/** Tenue la plus basse permise par la mission visée (le chapitre 19 commence par un largage). */
export function launchMinimumSuit(url){
 const page=String(url?.href??url),level=/(^|\/)ile\.html/.test(page)?19:Number(page.match(/niveau(\d+)/)?.[1]);
 return missionMinimumSuit(level);
}
export function chooseCreatorLaunch(url,{onPlay,onControl}){
 if(!creatorEnabled())return false;
 if(document.getElementById('creator-launch')?.open)return true;
 let last=MAX_SUIT_STAGE;
 try{last=Number(sessionStorage.getItem(SUIT_KEY))||last;}catch{}
 const dialog=document.createElement('dialog');dialog.id='creator-launch';dialog.className='panel-dialog';
 dialog.innerHTML=`<form method="dialog"><button type="submit" class="close-dialog icon-button" aria-label="Annuler">×</button></form>
 <h2>Mode Créateur</h2>
 <label class="setting-row"><span>Tenue pour jouer</span><select id="creator-suit"></select></label>
 <p>En contrôle du niveau, pilote CAR‑14 ou GAB‑1 sans combat.</p>
 <div style="display:flex;flex-wrap:wrap;gap:10px"><button type="button" class="solid-button" data-creator="play">Jouer</button><button type="button" class="secondary-button" data-creator="control">Contrôle du niveau</button></div>`;
 const select=dialog.querySelector('select');
 const least=launchMinimumSuit(url);last=Math.max(last,least);
 for(const stage of ARMOR_STAGES){const option=new Option(`${stage.level} · ${stage.name}${stage.level<least?' · sans jetpack, interdite':''}`,stage.level);option.disabled=stage.level<least;select.add(option);}
 if(least>1){const note=document.createElement('p');note.textContent='Mission avec largage : jetpack obligatoire, tenue '+least+' au minimum.';select.closest('label').after(note);}
 select.value=String(last);
 if(!select.value)select.value=String(MAX_SUIT_STAGE);
 for(const button of dialog.querySelectorAll('[data-creator]'))button.onclick=()=>{
  const stage=Number(select.value),mode=button.dataset.creator;
  try{sessionStorage.setItem(SUIT_KEY,String(stage));}catch{}
  dialog.close();(mode==='play'?onPlay:onControl)(creatorLaunchURL(url,mode,stage));
 };
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 document.body.append(dialog);dialog.showModal();return true;
}
