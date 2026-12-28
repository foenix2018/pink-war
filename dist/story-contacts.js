import {readCampaignProgress} from './campaign-progress.js';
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
export const MARA_ARRIVAL_LEVEL=13;
/** Dernier chapitre pour lequel Tony tient seul les briefings et les messages. */
export const ANTONY_LAST_LEVEL=MARA_FIRST_LEVEL-1;

/** Interlocuteur d'un chapitre : celui qui écrit le message de FIN de ce chapitre et prépare son briefing. */
export const contactForLevel=level=>Number.isInteger(level)&&level>=MARA_FIRST_LEVEL?MARA:ANTONY;

const heroOf=h=>h==='lylu'?'lylu':'ghju';
const SIGNATURE_KEY='pw-signature-1-';
const HIDEOUT_KEY='pink-wars-hideout-v1-';

/**
 * Mara a-t-elle rejoint AEGIS pour ce héros ? Oui à la sortie de l'interlude II.
 * Les anciennes sauvegardes sans champ done conservent leur issue;
 * un chapitre 13+ terminé indique que la frontière a déjà été franchie.
 * `read(key)` renvoie la chaîne stockée ou null (localStorage en jeu, table en test).
 */
export function maraArrived(hero,read){
 const get=key=>{try{return read(key);}catch{return null;}};
 const h=heroOf(hero);
 try{
  const save=JSON.parse(get(SIGNATURE_KEY+h)||'null');
  if(save&&save.done!==false&&typeof save.outcome==='string'&&save.outcome)return true;
 }catch{}
 try{
  const profile=JSON.parse(get(HIDEOUT_KEY+h)||'null');
  if(profile&&Array.isArray(profile.completed)&&profile.completed.some(n=>Number.isInteger(n)&&n>=MARA_ARRIVAL_LEVEL))return true;
 }catch{}
 return false;
}

/** Même chose avec le stockage du navigateur (jamais d'exception). */
export function maraArrivedInBrowser(hero,storage=(()=>{try{return globalThis.localStorage;}catch{return null;}})()){
 const get=key=>{try{return storage?.getItem(key)??null;}catch{return null;}};
 if(maraArrived(hero,get))return true;
 // Histoire uses the same shared campaign boundary as pendingCampaignBeat;
 // free replay continues to respect the selected hero's own saved dossier.
 if(!storage||get('pink-wars-story-mode-v1')==='replay')return false;
 if(maraArrived(heroOf(hero)==='ghju'?'lylu':'ghju',get))return true;
 try{return Object.entries(readCampaignProgress(storage)).some(([n,p])=>Number(n)>=MARA_ARRIVAL_LEVEL&&p.state!=='unplayed');}catch{return false;}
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
