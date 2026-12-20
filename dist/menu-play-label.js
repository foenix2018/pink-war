import {chapterForMode} from './score-catalogue.js';
// Libellé du bouton principal selon la destination choisie (pur, testé : tests/495).
export function playLabel({loading=false,mode='campaign',resume=()=>false,resumeM03=false,resumeM04=false}={}){
  if(loading)return 'CHARGEMENT…';
  if(mode==='noxlab')return 'ENTRER DANS LE LABORATOIRE';
  if(mode==='training')return 'ALLER AU STAND';
  if(mode==='hideout')return 'ALLER À LA PLANQUE';
  if(mode==='arena')return 'LANCER LA SURVIE';
  if(!(mode==='ligne9'||mode==='foret'||/^campaign\d*$/.test(mode)))return 'ALLER AU STAND';
  const level=chapterForMode(mode);
  const again=level===3?resumeM03:level===4?resumeM04:resume(level);
  return (again?'CONTINUER':'DÉMARRER')+' LE NIVEAU '+String(level).padStart(2,'0');
}
