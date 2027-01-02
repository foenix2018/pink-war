import {showMissionResult,outcomeReturnURL} from './mission-outcome.js';
// One authoritative defeat sheet. No saving, score, or progress happens here;
// chapter-specific callbacks continue to own checkpoint restoration.
export function showMissionFailure({onResume,onHome,doc=globalThis.document,mission,characterId,checkpoint=true}={}){
 return showMissionResult({kind:'failure',title:'Hors de combat',mission,characterId,doc,
   description:checkpoint?'La mission a été interrompue. Reprends au dernier point de contrôle.':'La mission a été interrompue. Tu peux recommencer.',
   actions:[{label:checkpoint?'Reprendre au dernier checkpoint':'Recommencer la mission',action:onResume,primary:true,disabled:!onResume},
    {label:'Retour à l’accueil',action:onHome||(()=>doc.location.assign(outcomeReturnURL(doc.location.href,characterId))),back:true}]});
}
