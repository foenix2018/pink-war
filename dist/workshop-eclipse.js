import {ECLIPSE_LAB_COST} from './eclipse-knife.js';
import {rebuildEclipseAtLab} from './nano-forge.js';

export function workshopEclipseOffer(game){
 const missing=game?.nano?.profile?.eclipseCore===false;
 const balance=game?.nano?.profile?.balance??0;
 const enabled=missing&&game?.inHideout===true&&game.state==='playing'&&game.player.hp>0&&balance>=ECLIPSE_LAB_COST;
 return {missing,balance,enabled,cost:ECLIPSE_LAB_COST,
  status:!missing?'Lame déjà disponible':balance<ECLIPSE_LAB_COST?balance+' / '+ECLIPSE_LAB_COST+' nanos':'Noyau de phase manquant · '+ECLIPSE_LAB_COST+' nanos'};
}

// Mounted solely in the workshop computer’s Forge tab. The dry-run and debit
// check are repeated in the shared nanoforge, even if a stale button is used.
export function mountWorkshopEclipse(parent,getGame,onCommit=()=>{}){
 const doc=parent.ownerDocument,wrap=doc.createElement('section'),root=doc.createElement('article');
 wrap.className='pw-nano-forge';
 root.className='pw-nano-recipe';root.dataset.wtEclipse='';root.dataset.known='true';
 const title=doc.createElement('strong');title.textContent='ÉCLIPSE-01';
 const description=doc.createElement('p');description.textContent='Recréer le noyau de phase de la lame énergétique.';
 const status=doc.createElement('small');status.setAttribute('role','status');
 const button=doc.createElement('button');button.type='button';
 const feedback=doc.createElement('p');feedback.setAttribute('role','status');feedback.hidden=true;
 root.append(title,description,status,button,feedback);wrap.append(root);parent.append(wrap);
 function refresh(){
  const quote=workshopEclipseOffer(getGame());
  status.textContent=quote.status;button.disabled=!quote.enabled;
  button.textContent='Recréer · '+quote.cost+' nanos';
 }
 button.onclick=()=>{
  if(button.disabled)return;
  const ok=rebuildEclipseAtLab(getGame());
  feedback.hidden=false;feedback.textContent=ok?'Lame recréée.':'Fabrication annulée. Aucun nano dépensé.';
  refresh();if(ok)onCommit();
 };
 refresh();
 return {root,refresh,dispose(){wrap.remove();}};
}
