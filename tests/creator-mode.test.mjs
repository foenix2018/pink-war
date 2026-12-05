import test from 'node:test';
import assert from 'node:assert/strict';
import {creatorMode,creatorSuit,creatorLaunchURL} from '../dist/creator-mode.js';
import {inspectionWaypoints} from '../dist/creator-inspection.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createCompanionSkills} from '../dist/companion-skills.js';
import {NANO_STORAGE_PREFIX,readNanoProfile} from '../dist/nano-forge.js';

test('creator permission and a launch choice are both needed to use an unlocked suit',()=>{
 const enabled={getItem:()=> '1'},disabled={getItem:()=> '0'};
 const play=new URLSearchParams('creator=play&suit=3');
 assert.equal(creatorSuit(play,disabled),null);
 assert.equal(creatorSuit(play,enabled),3);
 assert.equal(creatorSuit(new URLSearchParams('creator=play&suit=99'),enabled),6);
 assert.equal(creatorMode(new URLSearchParams('creator=control'),enabled),'control');
 assert.equal(creatorSuit(new URLSearchParams('creator=control&suit=6'),enabled),null);
 const inspect=creatorLaunchURL('niveau19.html?resume=1&vr=1&character=lylu&renderer=webgl','control',6);
 assert.equal(inspect.searchParams.has('resume'),false);
 assert.equal(inspect.searchParams.has('vr'),false);
 assert.equal(inspect.searchParams.get('renderer'),'webgl');
 assert.equal(inspect.searchParams.get('character'),'lylu');
});

test('creator play gives the real abilities of the selected stage without saving fabricated suits',()=>{
 const store=new Map([['pink-wars-mode-createur','1']]);
 globalThis.localStorage={getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)};
 try{
  for(const level of [1,9,20])for(const stage of [1,2,3,4,5,6]){
   globalThis.location={search:`?creator=play&suit=${stage}`};
   const game=new ArenaGame([],()=>.5,null,'lylu');
   game.configureWeaponAccess({mode:'campaign',level});
   assert.equal(game.nano.profile.suitStage,6);
   assert.equal(game.suitStage,stage);
   assert.equal(game.player.doubleJumpEnabled,stage>=2);
   assert.equal(game.player.jetpackEnabled,stage>=3);
   assert.equal(game.grappleEnabled,stage>=4);
   assert.equal(game.arcEnabled,stage===6);
   assert.equal(createCompanionSkills({mission:level}).unlocked,true);
   assert.equal(game.nano.storage,null);
   assert.equal(game.maintenanceUse,null);
  }
  assert.equal(store.has(NANO_STORAGE_PREFIX+'lylu'),false);
  globalThis.location={search:''};
  const normal=new ArenaGame([],()=>.5,null,'lylu');normal.configureWeaponAccess({mode:'campaign',level:1});
  assert.equal(normal.suitStage,readNanoProfile('lylu').equippedSuit);
  assert.equal(normal.suitStage,1);
  assert.ok(normal.maintenanceUse);
  assert.equal(createCompanionSkills({mission:1}).unlocked,false);
 }finally{delete globalThis.location;delete globalThis.localStorage;}
});

test('the inspection camera uses the real arrival height and objective coordinates',()=>{
 const [arrival,,station]=inspectionWaypoints({START:{x:8,y:12,z:25,yaw:0},INTERACTIONS:[{x:6,y:28,z:5,label:'Relais'},{x:0,label:'incomplet'}]});
 assert.deepEqual(arrival,['Arrivée',[8,14.4,25],[8,13.85,18]]);
 assert.deepEqual(station,['Relais',[6,30.25,7.6],[6,29.15,5]]);
});
