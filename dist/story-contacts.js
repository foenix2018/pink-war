// Qui parle au joueur, et quand. Module pur (aucun DOM ni rendu) : testable sous Node.
//
// Canon (retouche « Tony / Mara ») : jusqu'au chapitre 15 inclus, le commandement d'AEGIS est tenu par ANTONY,
// chef du commandement : c'est lui qui prépare les briefings à la planque et qui écrit en fin de mission. Mara Voss,
// ancienne responsable des transferts civils d'ORDRE, rejoint AEGIS à l'interlude II (« La Signature », après le chapitre 12). Elle reprend les briefings à partir du chapitre 16.
// Les humains qui servent ORDRE l'ont accepté : Mara en est le visage, et elle l'assume.

export const ANTONY=Object.freeze({id:'antony',name:'Tony',title:'Chef du commandement AEGIS',signature:'Tony · AEGIS'});
export const MARA=Object.freeze({id:'mara',name:'Mara Voss',title:'AEGIS · ancienne responsable des transferts civils',signature:'Mara Voss · AEGIS'});

/** Premier chapitre où Mara assure les briefings (elle rejoint AEGIS après le chapitre 12). */
export const MARA_FIRST_LEVEL=16;
/** Dernier chapitre pour lequel Tony tient seul les briefings et les messages. */
export const ANTONY_LAST_LEVEL=MARA_FIRST_LEVEL-1;

/** Interlocuteur d'un chapitre : celui qui écrit le message de FIN de ce chapitre et prépare son briefing. */
export const contactForLevel=level=>Number.isInteger(level)&&level>=MARA_FIRST_LEVEL?MARA:ANTONY;

const heroOf=h=>h==='lylu'?'lylu':'ghju';
const SIGNATURE_KEY='pw-signature-1-';
const HIDEOUT_KEY='pink-wars-hideout-v1-';

/**
 * Mara a-t-elle rejoint AEGIS pour ce héros ? Oui dès que l'interlude II a une issue enregistrée,
 * ou que le chapitre 16 (ou un chapitre suivant) est terminé.
 * `read(key)` renvoie la chaîne stockée ou null (localStorage en jeu, table en test).
 */
export function maraArrived(hero,read){
 const get=key=>{try{return read(key);}catch{return null;}};
 const h=heroOf(hero);
 try{
  const save=JSON.parse(get(SIGNATURE_KEY+h)||'null');
  if(save&&typeof save.outcome==='string'&&save.outcome)return true;
 }catch{}
 try{
  const profile=JSON.parse(get(HIDEOUT_KEY+h)||'null');
  if(profile&&Array.isArray(profile.completed)&&profile.completed.some(n=>Number.isInteger(n)&&n>=MARA_FIRST_LEVEL))return true;
 }catch{}
 return false;
}

/** Même chose avec le stockage du navigateur (jamais d'exception). */
export function maraArrivedInBrowser(hero,storage=(()=>{try{return globalThis.localStorage;}catch{return null;}})()){
 return maraArrived(hero,key=>storage?storage.getItem(key):null);
}

/** Qui présente le briefing à la planque pour le prochain chapitre. */
export function briefingHost(hero,read){
 try{const p=JSON.parse(read(HIDEOUT_KEY+heroOf(hero))||'null');
  if(Array.isArray(p?.completed)&&p.completed.some(n=>Number.isInteger(n)&&n>=ANTONY_LAST_LEVEL))return MARA;
 }catch{}
 return ANTONY;
}

/** Texte du briefing de Tony à son poste de commandement (jamais plus que ce que le joueur a le droit de savoir). */
export function antonyBriefingLine(nextTitle,nextText){
 if(!nextTitle)return 'Plus d’opération en attente. Les rapports sont à jour ; reste au refuge, ça ne durera pas.';
 return 'Prochaine opération : '+nextTitle+'. '+String(nextText||'').trim();
}
