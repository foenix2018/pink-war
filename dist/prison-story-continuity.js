// Narrative continuity follows the same shared two-hero campaign marker as pendingCampaignBeat.
// A missing/legacy marker is intentionally neutral: do not claim events the player has not lived.
const browserStorage=()=>{try{return globalThis.localStorage;}catch{return null;}};
export function prisonStoryStatus(storage=browserStorage()){
 let started=false;
 for(const hero of ['ghju','lylu']){
  try{const r=JSON.parse(storage?.getItem('pink-wars-prix-du-choix-'+hero)||'null');
   if(r?.version!==1)continue;
   if(r.completed===true)return 'completed';
   if(r.started===true)started=true;
  }catch{}
 }
 return started?'started':'unknown';
}
export const PRISON_RESCUE_HISTORY=' GHJU a été capturée en protégeant les survivants. LYLU, Cara et Gaby l’ont retrouvée à la prison du BIO-LAB. Trois détenus ont été évacués avec eux par le Shaheen. D’autres restent enfermés derrière la porte blindée, fermée pour contenir les machines. AEGIS connaît désormais l’emplacement de la prison.';
export const PRISON_CAPTURE_HISTORY=' GHJU est restée en arrière pour protéger les survivants et a été capturée. Gaby a rejoint LYLU. Le sauvetage n’est pas encore terminé.';
export function prisonHistorySuffix(storage){
 const status=prisonStoryStatus(storage);
 return status==='completed'?PRISON_RESCUE_HISTORY:status==='started'?PRISON_CAPTURE_HISTORY:'';
}
export const PRISON_RESCUE_BRIEF='GHJU et trois détenus ont été évacués. Les autres restent prisonniers ; AEGIS connaît leur emplacement. ';
