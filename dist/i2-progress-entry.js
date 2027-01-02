import {showMissionInterruption} from './mission-outcome.js';
import {createRefugeLoadingProgress} from './refuge-loading-progress.js?v=1';
const progress=createRefugeLoadingProgress(document.getElementById('load'),{label:'Chargement du centre de tri…'});
globalThis.__pwI2Loading=progress;
try{await import('./i2-play.js?v=i2-right-6-pweis-quais-1-horloge-1-pas-1-cycle-1-motion-committed-2-surveillance-motion-3-signature-film-long-2');}catch(e){progress.fail('Impossible de charger le centre de tri : '+e.message);console.error(e);showMissionInterruption({error:e,mission:'signature',checkpoint:false});}
