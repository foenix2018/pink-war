// Interlude III dans l'histoire : ORDRE remonte un ancien canal de Mara et attaque la planque. Module pur.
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
// Le soir même. Tout ce qui s'est joué en bas n'est pas redit : seulement ce qui reste.
const FIL=({tasse,rendus})=>[
 ['m','J’ai changé toutes les clés. Deux fois. Le canal n’existe plus.'],
 ['p','Et toi ?'],
 ['m','Je compte les lits. Il y en a un de trop. C’est idiot, je n’arrête pas de recompter.'],
 ['p',tasse?'J’ai gardé la tasse. Je ne sais pas où la mettre.':'Je n’ai pas pu prendre la tasse.'],
 ['m',tasse?'Alors garde-la à la main. Elle t’aurait dit la même chose, en plus désagréable.':'Bastien l’a laissée où elle est. Personne ne s’assoit de ce côté-là de la table.'],
 ['p',rendus?'Ceux qui ont levé les mains, ils ont parlé ?':'Certains avaient les mains levées. J’y pense.'],
 ['m',rendus?'L’un d’eux avait notre adresse dans sa poche. Pas pour la donner. Pour la trouver. D’autres cherchent, à Vesper.':'Moi aussi. Il y en a d’autres, à Vesper. Qui hésitent. Ce sont ceux-là qu’il faut atteindre.'],
 ['p','{autre} a commencé à réparer la porte. Sans rien dire.'],
 ['m','ORDRE sait où nous sommes. On ne peut plus attendre : il faut rassembler Vesper avant qu’elle n’en fasse une armée. Demain. Ce soir, reste avec eux.'],
];
export const contreAttaqueFil=(hero,{tasse=false,rendus=0}={})=>FIL({tasse,rendus}).map(([w,t])=>({from:w==='m'?'mara':'player',text:t.replace('{autre}',heroDe(hero)==='lylu'?'GHJU':'LYLU')}));
