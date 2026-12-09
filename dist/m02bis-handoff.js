import {m02bisNextChapter} from './m02bis-journey.js';
import {HIDEOUT_KEY,applyHideoutPreparation,recordHideoutArrival} from './hideout-state.js';
import {configureNanoForge} from './nano-forge.js';
import {WEAPONS,weaponAllowedForCharacter} from './game-logic.js';
import {captureM02bisKit,m02bisKit,isolateM02bisSelection} from './m02bis-kit.js';

const choices=['escort','proof'];
const heroes=['ghju','lylu'];
export const M02_CANON_CHOICE='pink-wars-m02-choice';
const progress='pink-wars-last-cleared';

// Snapshot writes are shadow-only; there is deliberately no method to commit
// them here. The untouched stable build owns all real campaign writes.
export function m02bisShadowStorage(source){
 const data=new Map();
 return {
  getItem(key){return data.has(key)?data.get(key):source?.getItem(key)??null;},
  setItem(key,value){data.set(key,String(value));},
  removeItem(key){data.set(key,null);},
  proposed(){return Object.fromEntries(data);}
 };
}
export function rehearseM02bisExtraction({hero,stage,choice,kit,search,source}={}){
 if(!heroes.includes(hero)||stage!==22||!choices.includes(choice))return null;
 const storage=m02bisShadowStorage(source),validated=m02bisKit(kit,hero);
 storage.setItem(M02_CANON_CHOICE,choice);
 const prior=Number(storage.getItem(progress));
 storage.setItem(progress,Math.max(2,Number.isFinite(prior)?Math.floor(prior):0));
 const game=validated?{weaponIndex:validated.weaponIndex,ownedWeapons:validated.owned,player:{hp:validated.health,shield:validated.shield},charges:validated.charges}:null;
 recordHideoutArrival({level:2,characterId:hero,completed:true,choice,game,storage});
 return {rehearsal:true,next:m02bisNextChapter(hero,search),writes:storage.proposed(),profileKey:HIDEOUT_KEY+hero};
}
// Rehearsal uses an actual detached engine, with only private shadow storage.
// Never pass a game which is live in the campaign or preview.
export function rehearseM02bisPreparation(game,{hero,source}={}){
 if(!heroes.includes(hero)||game?.characterId!==hero||game.nano||game.missionLevel)return null;
 const storage=m02bisShadowStorage(source);
 game.mode='campaign';game.missionLevel=2;
 game.nanoWeapons=WEAPONS;game.nanoWeaponAllowed=i=>weaponAllowedForCharacter(i,hero);
 isolateM02bisSelection(game);configureNanoForge(game,{storage});game.enableArmorShield();game.enableProjectedShields();
 const applied=applyHideoutPreparation(game,{storage});
 return {rehearsal:true,applied,kit:captureM02bisKit(game,hero),writes:storage.proposed()};
}
