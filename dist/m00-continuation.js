// M00 uses the existing first-mission route. It never writes campaign checkpoint,
// hideout completion, equipment, health, or VALLEE_KEY; valley marks its own arrival.
import {heroOf,readPrequelProgress} from './m00-playable-state.js';
import {valleeURL,storyIntroStep} from './vallee-route.js?v=arrival-receipt-3';
import {appendMissionQuality} from './mission-quality.js';
export const SELECTED_HERO_KEY='pink-war-character';
export function continuationTarget(storage,{hero,quality=null,renderer=null}={}){const h=heroOf(hero);if(!readPrequelProgress(storage,h).finished)return null;if(storyIntroStep(h,storage)==='vallee')return valleeURL({characterId:h,quality,renderer,depuis:'film'});const q=new URLSearchParams({screen:'chapters',character:h});if(renderer==='webgl')q.set('renderer','webgl');return './index.html?'+appendMissionQuality(q,quality);}
export function continuePrequel(storage,options){const target=continuationTarget(storage,options);if(!target)return null;try{storage?.setItem(SELECTED_HERO_KEY,heroOf(options?.hero));}catch{}return target;}
