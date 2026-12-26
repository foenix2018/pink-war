// Interlude III dans l'histoire : ORDRE remonte le canal que Mara a ouvert à la fin du chapitre 16 et attaque la planque. Module pur.
import {hideoutURL,chapterURL} from './hideout-state.js';
import {appendMissionQuality} from './mission-quality.js';
import {lireI3} from './i3-save.js';
const heroDe=h=>h==='lylu'?'lylu':'ghju',reglages=(search='')=>{const q=new URLSearchParams(search);return {quality:q.get('quality'),renderer:q.get('renderer')==='webgl'?'webgl':null};};
export const CONTRE_ATTAQUE_KEY='ordre-contre-attaque';
/** Le poste de défense, au sommet. */
export function contreAttaqueURL(hero,search='',plus={}){const {quality,renderer}=reglages(search),q=new URLSearchParams({character:heroDe(hero),...plus});if(renderer)q.set('renderer',renderer);return './interlude3.html?'+appendMissionQuality(q,quality);}
/** La planque en alerte rouge : on y rejoint l'échelle du sommet. */
export function alerteURL(hero,search=''){const {quality,renderer}=reglages(search),q=new URLSearchParams({character:heroDe(hero),from:'16',entrance:'mission',alerte:'1'});if(renderer)q.set('renderer',renderer);return './planque.html?'+appendMissionQuality(q,quality);}
/** Alerte en cours : demandée par l'histoire, ou chapitre 16 terminé sans que l'assaut ait été repoussé. */
export function alerteActive(hero,{params,completed=[],histoire=false,storage}={}){
 if(params?.get('alerte')==='1')return true;if(!histoire||!completed.includes(16)||completed.includes(17))return false;return !lireI3(heroDe(hero),storage).fini;
}
export function contreAttaqueLiens(hero,search=''){
 const {quality,renderer}=reglages(search),q=new URLSearchParams({character:heroDe(hero)});if(renderer)q.set('renderer',renderer);
 return {accueil:'./index.html?'+appendMissionQuality(q,quality),suite:chapterURL(17,{characterId:heroDe(hero),renderer,quality}),planque:hideoutURL({characterId:heroDe(hero),level:16,entrance:'mission',renderer,quality})};
}
const FIL=[
 ['m','C’est terminé. Les capteurs de la vallée ne voient plus que des carcasses.'],
 ['p','Les remparts tiennent. Pas Roche. La sergente n’est pas redescendue.'],
 ['m','ORDRE a remonté le canal que j’ai ouvert avec toi. C’est mon signal qui les a menés jusqu’à la porte.'],
 ['p','Sans ton alerte, on dormait quand ils sont arrivés. Sa tasse est encore sur la table de garde.'],
 ['m','Ne me cherche pas d’excuses. J’ai coupé l’ancien canal et changé toutes les clés.'],
 ['p','Parmi eux, il y avait des humains. Volontaires. Ils tiraient sur des familles.'],
 ['m','Ils ont choisi leur camp en connaissance de cause. D’autres hésitent encore, à Vesper. Ce sont ceux-là qu’il faut atteindre.'],
 ['p','{autre} est déjà en bas, avec les réparations de la porte.'],
 ['m','Bien. ORDRE sait où nous sommes : on ne peut plus attendre. Rassemble la résistance de Vesper, avant qu’il ne rassemble une autre armée.'],
];
export const contreAttaqueFil=hero=>FIL.map(([w,t])=>({from:w==='m'?'mara':'player',text:t.replace('{autre}',heroDe(hero)==='lylu'?'GHJU':'LYLU')}));
