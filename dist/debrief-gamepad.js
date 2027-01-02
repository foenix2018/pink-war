// Manette sur la fiche de fin de mission (échange de messages ou compte rendu) : la boucle du niveau est arrêtée,
// rien ne lisait plus la manette et « Retour planque » restait hors d'atteinte. Croix gauche/droite (ou haut/bas, stick)
// pour choisir, R1 pour valider ; pendant l'échange, R1 affiche tout d'un coup (« Passer »).
import {DesktopGamepadInput,desktopButtonPressed,readGamepadList} from './desktop-input.js';

export function mountDebriefGamepad(dialog){
 if(!dialog||typeof requestAnimationFrame!=='function'||globalThis.__PW_MENU_PAD_NAV)return;
 const pad=new DesktopGamepadInput();let previous=[],key=null,stick=0;
 function poll(){
  if(!dialog.open||!dialog.isConnected)return;
  const current=pad.select(readGamepadList(),{focused:!document.hidden});
  const pressed=current?Array.from(current.buttons,desktopButtonPressed):[];
  // Un bouton encore tenu depuis le jeu ne doit rien valider : on repart de son état à la prise en main.
  if(key!==pad.activeKey){key=pad.activeKey;previous=pressed;}
  const edge=i=>pressed[i]&&!previous[i];
  const axis=Number(current?.axes?.[0])||0,direction=axis>.6?1:axis<-.6?-1:0,moved=direction&&direction!==stick;stick=direction;
  const choices=[...dialog.querySelectorAll('a[href],button')].filter(n=>!n.disabled&&n.getClientRects().length);
  if(choices.length){
   let index=choices.indexOf(document.activeElement);
   const step=edge(15)||edge(13)||moved&&direction>0?1:edge(14)||edge(12)||moved&&direction<0?-1:0;
   if(step){index=index<0?0:(index+step+choices.length)%choices.length;choices[index].focus();}
   else if(edge(5))(choices[index]??choices[0]).click();
  }
  previous=pressed;requestAnimationFrame(poll);
 }
 requestAnimationFrame(poll);
}
