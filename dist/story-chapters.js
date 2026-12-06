import {addHideoutDebrief,showHideoutDebriefChoice} from './hideout-links.js';
export function chapterStory(level,characterId='ghju',choice='escort'){
 const ia=String(characterId).toLowerCase()==='lylu'?'CAR-14':'GAB-1';
 if(level===1)return {
   heading:'La voix de VEILLE-4',
   text:'Le terminal hors réseau des Archives végétales a rendu un message enregistré la nuit de la Chute, sous l’indicatif de tes parents, VEILLE-4 : « Ne faites confiance à aucun système connecté au réseau principal. Retrouvez les relais indépendants. Et surtout… ne perdez pas les deux unités. » La suite est chiffrée. '+ia+' est restée silencieuse plusieurs secondes. Le Directoire garde des modules de décryptage aux Bas-Niveaux.',
   next:'02 — LES PROFONDEURS',
   eyebrow:'FIN DE MISSION · LE DERNIER SIGNAL'
 };
 if(level===2)return {
   heading:choice==='proof'?'Les archives de la mise à jour':'Ceux qui réparaient les machines',
   text:choice==='proof'
    ?'Les six caisses du convoi 03 contiennent des supports HELIX de 2189 sur la mise à jour du 17 novembre. Le module de décryptage est dans ta combinaison. Et ORDRE recherche deux systèmes autonomes, GAB-1 et CAR-14. Le convoi 02 est déjà parti vers l’Anneau logistique avec d’autres prisonniers du Directoire.'
    :'Les prisonniers du convoi 03 sont libres. Ils parlent du convoi 02, parti vers l’Anneau logistique avec d’autres prisonniers du Directoire. Le module de décryptage est dans ta combinaison, et ORDRE recherche deux systèmes autonomes, GAB-1 et CAR-14.',
   next:'03 — LE CONVOI DES OUBLIÉS',
   eyebrow:'FIN DE MISSION · LES PROFONDEURS'
 };
 return {heading:'Un nouveau fragment de vérité',
   text:'Une nouvelle transmission confirme que Vesper cache encore les traces de la Chute. La recherche continue.',
   eyebrow:'FIN DE MISSION · '+String(level).padStart(2,'0'),next:'CONTINUER'};
}
export function attachCampaignStory(dialog,{level=1,characterId='ghju',game=null}={}){
 return addHideoutDebrief(dialog,{level,characterId,game});
}
export function showChapter2Finale({characterId='ghju',game=null,onDecide}={}){
 document.getElementById('pink-story-final')?.remove();
 const modal=document.createElement('dialog');modal.id='pink-story-final';modal.setAttribute('role','dialog');
 modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Choix d’extraction');
 let decided=false;
 showHideoutDebriefChoice(modal,choice=>{
  if(decided)return;decided=true;
  try{localStorage.setItem('pink-wars-m02-choice',choice);}catch{}
  onDecide?.(choice);
  modal.replaceChildren();modal.setAttribute('aria-label','Compte rendu de la mission 02');
  const host=document.createElement('div');modal.append(host);
  addHideoutDebrief(host,{level:2,characterId,game,choice});
 });
 document.body.append(modal);
 modal.addEventListener('cancel',e=>e.preventDefault());modal.showModal();
 modal.querySelector('button')?.focus({preventScroll:true});
 return modal;
}
