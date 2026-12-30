import test from 'node:test';
import assert from 'node:assert/strict';
import {creatorMode,creatorSuit,creatorLaunchURL} from '../dist/creator-mode.js';
import {inspectionWaypoints} from '../dist/creator-inspection.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createCompanionSkills} from '../dist/companion-skills.js';
import {NANO_STORAGE_PREFIX,readNanoProfile,NANO_PICKUP_DWELL} from '../dist/nano-forge.js';

test('creator permission and a launch choice are both needed to use an unlocked suit',()=>{
 const enabled={getItem:()=> '1'},disabled={getItem:()=> '0'};
 const play=new URLSearchParams('creator=play&suit=3');
 assert.equal(creatorSuit(play,disabled),null);
 assert.equal(creatorSuit(play,enabled),3);
 assert.equal(creatorSuit(new URLSearchParams('creator=play&suit=99'),enabled),7);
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
  for(const level of [1,9,20])for(const stage of [1,2,3,4,5,6,7]){
   globalThis.location={search:`?creator=play&suit=${stage}`};
   const game=new ArenaGame([],()=>.5,null,'lylu');
   game.configureWeaponAccess({mode:'campaign',level});
   assert.equal(game.nano.profile.suitStage,7);
   assert.equal(game.suitStage,stage);
   assert.equal(game.player.doubleJumpEnabled,stage>=2);
   assert.equal(game.player.jetpackEnabled,stage>=3);
   assert.equal(game.grappleEnabled,stage>=4);
   assert.equal(game.arcEnabled,stage>=6);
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

test('Creator play keeps real salvage across re-entry without exporting test gear or spending',()=>{
 const ghju=NANO_STORAGE_PREFIX+'ghju',lylu=NANO_STORAGE_PREFIX+'lylu';
 const store=new Map([['pink-wars-mode-createur','1'],[ghju,JSON.stringify({version:1,balance:95,totalCollected:120,equippedSuit:1,discovered:['matrice']})]]);
 const saved={getItem:key=>store.get(key),setItem:(key,value)=>store.set(key,value)};
 const flat={height:()=>0,surfaces:()=>[],routes:[],lifts:[]};
 globalThis.localStorage=saved;
 globalThis.location={search:'?creator=play&suit=6'};
 const open=(hero,level)=>new ArenaGame([],()=>.5,flat,hero).configureWeaponAccess({mode:'campaign',level});
 const kill=(g,id)=>{
  const e={id,x:4,z:0,elevation:0,tier:3,form:'synth',hp:1,aimHeight:1.4};
  g.enemies.push(e); g.damageEnemy(e,10,{x:4,y:1,z:0});
  assert.equal(g.nano.drops.length,1);
  Object.assign(g.player,{x:4,z:0,elevation:0,grounded:true});
  g.nextWave=Infinity;g.toSpawn=0;
  g.step(1/60,{});
  assert.equal(g.nano.drops.length,1);
  for(let i=0;i<60*NANO_PICKUP_DWELL;i++)g.step(1/60,{});
  assert.equal(g.nano.drops.length,0);
 };
 try{
  let game=open('ghju',12);
  assert.equal(game.suitStage,6);
  assert.ok(game.fabricateNano('impact'));
  assert.ok(game.nano.profile.balance<95);
  kill(game,101);
  assert.equal(readNanoProfile('ghju').balance,110);
  assert.equal(readNanoProfile('ghju').totalCollected,135);
  assert.deepEqual(readNanoProfile('ghju').upgrades,{});
  assert.deepEqual(readNanoProfile('ghju').discovered,['matrice']);
  game=open('ghju',12);
  assert.equal(game.nano.profile.balance,110);
  kill(game,102); game.step(1/60,{});
  assert.equal(readNanoProfile('ghju').balance,125);
  assert.equal(open('ghju',13).nano.profile.balance,125);
  const other=open('lylu',12);
  assert.equal(other.nano.profile.balance,0);
  assert.equal(store.has(lylu),false);
  kill(other,103);
  assert.equal(readNanoProfile('lylu').balance,15);
  assert.equal(readNanoProfile('ghju').balance,125);
  globalThis.location.search='';
  const regular=open('ghju',12);
  assert.equal(regular.suitStage,1);
  assert.equal(regular.nano.profile.balance,125);
 }finally{delete globalThis.location;delete globalThis.localStorage;}
});
