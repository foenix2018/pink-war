// Place du film « Le jour de la Chute » dans l'histoire : préquel jouable → film → vallée. Module pur (aucun DOM).
// Le film n'écrit aucune progression : il rend la main à la suite que l'histoire aurait ouverte sans lui.
import {heroOf} from './m00-playable-state.js';
import {continuationTarget} from './m00-continuation.js';
import {apresPrequel} from './vallee-route.js?v=arrival-receipt-3';
import {appendMissionQuality} from './mission-quality.js';
/** `retour` : 'histoire' = après le préquel joué ; 'prequel' = ouvert depuis l'écran d'entrée du préquel. */
export function filmURL({characterId='ghju',quality=null,renderer=null,retour='histoire'}={}){
 const q=new URLSearchParams({character:heroOf(characterId),retour:retour==='prequel'?'prequel':'histoire'});
 if(renderer==='webgl')q.set('renderer','webgl');
 return './prologue.html?'+appendMissionQuality(q,quality);
}
export function apresFilm(params,storage,{hero=null,quality=null}={}){
 const h=heroOf(params.get('character')||hero),renderer=params.get('renderer');quality=params.get('quality')||quality;
 if(params.get('retour')==='prequel'){const q=new URLSearchParams({character:h});if(renderer==='webgl')q.set('renderer','webgl');return './prequel-jouable.html?'+appendMissionQuality(q,quality);}
 return continuationTarget(storage,{hero:h,quality,renderer})||apresPrequel(storage,{characterId:h,quality});
}
