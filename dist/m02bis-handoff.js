import {m02bisNextChapter} from './m02bis-journey.js';
import {HIDEOUT_KEY,applyHideoutPreparation,recordHideoutArrival} from './hideout-state.js';
import {configureNanoForge,readNanoProfile} from './nano-forge.js';
import {planM02bisCheckpoint} from './m02bis-checkpoint-migration.js';
import {JETPACK_RULES} from './locomotion.js';
import {GRAPPLE} from './grapple-logic.js';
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
 const equipped=readNanoProfile(hero,storage).equippedSuit;
 isolateM02bisSelection(game);configureNanoForge(game,{storage});
 // Global Creator mode is for free testing, never a campaign entitlement.
 if(game.nano.creator||game.suitStage!==equipped)return null;
 game.enableArmorShield();game.enableProjectedShields();
 const applied=applyHideoutPreparation(game,{storage});
 const mobility=Object.freeze({
  stage:equipped,doubleJump:game.player.doubleJumpEnabled===true,jetpack:game.player.jetpackEnabled===true,
  jetpackDuration:game.player.jetpackEnabled?(game.player.jetpackDuration||JETPACK_RULES.maxDuration):0,
  movement:game.nanoStats?.movement??1,grapple:game.grappleEnabled===true,grappleRange:game.nanoStats?.grappleRange??GRAPPLE.range,grappleSpeed:game.nanoStats?.grappleSpeed??1,arc:game.arcEnabled===true
 });
 return {rehearsal:true,applied,kit:captureM02bisKit(game,hero),mobility,writes:storage.proposed()};
}

// Test a campaign launch without mutating any of its keys. Use an explicitly
// supplied detached game and a fixture; the public preview never calls this.
export function rehearseM02bisLaunch(game,{hero,source,checkpoint=null}={}){
 if(!source?.getItem||!heroes.includes(hero)||game?.characterId!==hero)return null;
 const prep=rehearseM02bisPreparation(game,{hero,source});
 if(!prep)return null;
 const checkpointPlan=checkpoint===null?null:planM02bisCheckpoint(checkpoint,hero);
 const reasons=[];
 if(checkpoint!==null&&!checkpointPlan)reasons.push('checkpoint-unmapped');
 if(prep.mobility.arc)reasons.push('arc');
 return {rehearsal:true,mobility:prep.mobility,kit:prep.kit,checkpoint:checkpointPlan,
  disposition:reasons.length?'keep-stable':'ready-to-rehearse',reasons,writes:prep.writes};
}
