// The valley is a friendly walk, not a deployment. The same saved custody
// state used in the refuge decides what the player is actually carrying.
import {cycleEnforced,readRefugeCycle} from './refuge-mission-cycle.js';
import {readHideoutProfile} from './hideout-state.js';
import {readNanoProfile,applySuitLoadout,setRefugeSuitWorn} from './nano-forge.js';
const validSuit=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max;
const validWeapon=n=>Number.isInteger(n)&&n>=0&&n<=10;
export function valleyCustody(hero,storage,search=''){
 const story=cycleEnforced(storage,search),profile=readHideoutProfile(hero,storage),nano=readNanoProfile(hero,storage),state=readRefugeCycle(hero,storage);
 const suit=story?(validSuit(state?.suit,nano.suitStage)?state.suit:null):nano.equippedSuit;
 const weapon=story?(validWeapon(state?.weapon)?state.weapon:null):null;
 return Object.freeze({story,suit,weapon,sphere:!profile.completed.includes(20)&&(story?state?.sphere===true:true),health:profile.health,shield:profile.shield});
}
export function applyValleyCustody(game,custody){
 // Local view only: no armory, nano fabrication or campaign mutation.
 game.inHideout=true;game.nano.profile.equippedSuit=custody.suit??1;
 applySuitLoadout(game);setRefugeSuitWorn(game,custody.suit!=null);
 game.grappleEnabled=false;game.arcEnabled=false;game.nano.storage=null;game.nano.salvageStorage=null;
 game.player.hp=custody.health;game.player.shield=game.shieldCapacity>0&&custody.suit!=null?Math.min(game.shieldCapacity,custody.shield):0;
 if(custody.suit==null){game.shieldCapacity=0;game.baseShieldCapacity=0;game.player.doubleJumpEnabled=false;game.player.jetpackEnabled=false;game.player.jetpackDuration=0;}
 game.player.carriedWeapons=custody.weapon==null?[]:[custody.weapon];
 if(custody.weapon!=null){game.ownedWeapons.add(custody.weapon);game.weaponIndex=custody.weapon;}
 // Leaving for fresh air does not perform a recharge or medical recovery.
 game.lastDamage=Infinity;game.regenerating=false;game.shieldCharging=false;
 game.charges=0;game.nanoEmitterUnavailable=!custody.sphere;
 // Official HUD, read-only view. No imaginary starter weapon for an unarmed
 // walk; no weapon-selection or fabrication UI outside the refuge.
 const ownedWeapons=new Set(game.player.carriedWeapons),emptyWeapon=Object.freeze({name:'Sans arme',capacity:0});
 return {mode:'campaign',characterId:game.characterId,state:'playing',get time(){return game.time;},get player(){return game.player;},enemies:[],bullets:[],charges:0,
  shieldCapacity:game.shieldCapacity,inHideout:true,refugeSuitWorn:custody.suit!=null,suitStage:custody.suit??0,hideoutArmorLevel:custody.suit??0,suitStats:custody.suit!=null?game.suitStats:null,
  ownedWeapons,carriedWeapons:[...ownedWeapons],weaponIndex:custody.weapon??-1,get weapon(){return custody.weapon==null?emptyWeapon:game.weapon;},ammo:custody.weapon==null?[]:game.ammo};
}
