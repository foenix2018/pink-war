import {mountCelPauseButton} from './cel-style.js';
// Un seul ordre pour toutes les pauses : Reprendre, vue, réglages, checkpoint, niveau, actions propres, VR, accueil.
// L'ordre est posé dans la page (pas seulement à l'écran) pour que la croix de la manette le suive.
const RANKS=[
  ['.fracture-primary,[data-pause-action="resume"],[data-pause-slot="resume"]',0],['[data-pause-view],#mission-view',1],
  ['[data-pw-cel-toggle]',1.5],['[data-pause-action="settings"],#pause-settings,[data-pause-slot="settings"]',2],['[data-pause-action="checkpoint"]',3],['[data-pause-action="restart"]',4],
  ['[data-pause-action="vr"],#pause-vr,[data-pause-slot="vr"]',6],['[data-pause-action="home"],#quit-button,[data-pause-slot="home"]',7]];
export const pauseRank=node=>RANKS.find(([selector])=>node.matches?.(selector))?.[1]??5;
export function orderPauseButtons(container){
  if(!container?.children)return;
  mountCelPauseButton(container);
  const sort=()=>{
    const now=[...container.children],wanted=[...now].sort((a,b)=>pauseRank(a)-pauseRank(b));
    if(wanted.some((node,i)=>node!==now[i]))container.append(...wanted);
  };
  sort();
  if(globalThis.MutationObserver)new MutationObserver(sort).observe(container,{childList:true});
}
