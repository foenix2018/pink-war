// Vallée de la planque : quand on y arrive, et par où on en repart. Module pur (aucun DOM ni rendu), testable sous Node.
import {appendMissionQuality} from './mission-quality.js';
import {readStoryMode} from './story-map-model.js?v=histoire-2-chute88-epilogue1';
import {readHideoutProfile} from './hideout-state.js';
import {readCampaignCheckpoint} from './campaign-progress.js?v=janus-04';
import {readRefugeCycle} from './refuge-mission-cycle.js';
import {readPrequelProgress} from './m00-playable-state.js';

const heroOf=id=>id==='lylu'?'lylu':'ghju';
export const VALLEE_KEY='pink-wars-vallee-v1-';
// V1 was written as soon as the valley rendered. V2 is a receipt only once
// the destination refuge has actually initialized and drawn its first frame.
export const VALLEE_ARRIVAL_KEY='pink-wars-vallee-arrival-v2-';
/** `depuis` : 'film' = arrivée par le chemin ; 'planque' = sortie libre, on ressort par le sas. */
export function valleeURL({characterId='ghju',quality=null,renderer=null,depuis='film'}={}){
 const q=new URLSearchParams({character:heroOf(characterId),depuis:depuis==='planque'?'planque':'film'});
 if(renderer==='webgl')q.set('renderer','webgl');
 return './vallee.html?'+appendMissionQuality(q,quality);
}
/** La porte du fond : on entre dans la planque par le sas de départ en mission. */
export function planqueDepuisVallee({characterId='ghju',quality=null,renderer=null,depuis='film'}={}){
 const q=new URLSearchParams({character:heroOf(characterId),entrance:'surface',origine:depuis==='planque'?'libre':'intro'});
 if(renderer==='webgl')q.set('renderer','webgl');
 return './planque.html?'+appendMissionQuality(q,quality);
}
export const arriveeSurface=params=>params.get('entrance')==='surface';
export function valleeVue(hero,storage){try{const h=heroOf(hero);return storage?.getItem(VALLEE_ARRIVAL_KEY+h)==='1'||storage?.getItem(VALLEE_KEY+h)==='1'&&!!readRefugeCycle(h,storage);}catch{return false;}}
export function noterVallee(hero,storage){try{const h=heroOf(hero);storage?.setItem(VALLEE_ARRIVAL_KEY+h,'1');storage?.setItem(VALLEE_KEY+h,'1');}catch{}}
// Free exploration of the refuge cannot mark the playable prequel finished.
// Accept a missing origin on older links only if the prequel is complete.
export function confirmerArriveeVallee(params,hero,storage){
 if(!arriveeSurface(params)||params.get('origine')==='libre'||readStoryMode(storage)!=='story'||!readPrequelProgress(storage,heroOf(hero)).finished)return false;
 noterVallee(hero,storage);return valleeVue(hero,storage);
}
/** Après le préquel : la vallée en mode Histoire, la carte des chapitres en mode « Rejouer ». */
export function apresPrequel(storage,{characterId='ghju',quality=null}={}){
 return readStoryMode(storage)==='story'?valleeURL({characterId,quality}):'./index.html?screen=chapters';
}
/** Histoire jamais commencée par ce héros : l'accueil ouvre le préquel, puis la vallée. */
export function storyIntroStep(hero,storage){
 if(hero!=='ghju'&&hero!=='lylu'||!storage||readStoryMode(storage)!=='story'||valleeVue(hero,storage))return null;
 try{if(readHideoutProfile(hero,storage).completed.length||readCampaignCheckpoint(1,hero,storage))return null;return readPrequelProgress(storage,hero).finished?'vallee':'prequel';}catch{return null;}
}
export function histoireACommencer(hero,storage){return storyIntroStep(hero,storage)!==null;}
