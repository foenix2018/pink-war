// Vallée de la planque : quand on y arrive, et par où on en repart. Module pur (aucun DOM ni rendu), testable sous Node.
import {appendMissionQuality} from './mission-quality.js';
import {readStoryMode} from './story-map-model.js?v=histoire-2-chute88-epilogue1';
import {readHideoutProfile} from './hideout-state.js';
import {readCampaignCheckpoint} from './campaign-progress.js?v=janus-04';

const heroOf=id=>id==='lylu'?'lylu':'ghju';
export const VALLEE_KEY='pink-wars-vallee-v1-';
/** `depuis` : 'film' = arrivée par le chemin ; 'planque' = sortie libre, on ressort par le sas. */
export function valleeURL({characterId='ghju',quality=null,renderer=null,depuis='film'}={}){
 const q=new URLSearchParams({character:heroOf(characterId),depuis:depuis==='planque'?'planque':'film'});
 if(renderer==='webgl')q.set('renderer','webgl');
 return './vallee.html?'+appendMissionQuality(q,quality);
}
/** La porte du fond : on entre dans la planque par le sas de départ en mission. */
export function planqueDepuisVallee({characterId='ghju',quality=null,renderer=null}={}){
 const q=new URLSearchParams({character:heroOf(characterId),entrance:'surface'});
 if(renderer==='webgl')q.set('renderer','webgl');
 return './planque.html?'+appendMissionQuality(q,quality);
}
export const arriveeSurface=params=>params.get('entrance')==='surface';
export function valleeVue(hero,storage){try{return storage?.getItem(VALLEE_KEY+heroOf(hero))==='1';}catch{return false;}}
export function noterVallee(hero,storage){try{storage?.setItem(VALLEE_KEY+heroOf(hero),'1');}catch{}}
/** Après le préquel : la vallée en mode Histoire, la carte des chapitres en mode « Rejouer ». */
export function apresPrequel(storage,{characterId='ghju',quality=null}={}){
 return readStoryMode(storage)==='story'?valleeURL({characterId,quality}):'./index.html?screen=chapters';
}
/** Histoire jamais commencée par ce héros : l'accueil ouvre le préquel, puis la vallée. */
export function histoireACommencer(hero,storage){
 if(hero!=='ghju'&&hero!=='lylu'||!storage||readStoryMode(storage)!=='story'||valleeVue(hero,storage))return false;
 try{return !readHideoutProfile(hero,storage).completed.length&&!readCampaignCheckpoint(1,hero,storage);}catch{return false;}
}
