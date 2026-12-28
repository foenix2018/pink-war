import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,starterWeaponIndex} from '../dist/game-logic.js';
import {HIDEOUT_KEY,LOADOUT_REVISION,readHideoutProfile} from '../dist/hideout-state.js';
import {NANO_STORAGE_PREFIX,freshNanoProfile} from '../dist/nano-forge.js';
import {M02_CHECKPOINT_KEY} from '../dist/m02-checkpoint-index.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
import {m02bisKit,captureM02bisKit,restoreM02bisKit} from '../dist/m02bis-kit.js';
import {planM02bisCheckpoint} from '../dist/m02bis-checkpoint-migration.js';
import {rehearseM02bisExtraction,rehearseM02bisPreparation,M02_CANON_CHOICE} from '../dist/m02bis-handoff.js';
import {linesFor as m03Lines} from '../dist/m03-story.js';
import {chapterStory} from '../dist/story-chapters.js';

const fixture=()=>{const values=new Map();return {values,source:{
 getItem:key=>values.get(key)??null,
 setItem(){throw Error('Storage source can never be written');},
 removeItem(){throw Error('Storage source can never be deleted');},
 }};};
test('Old GHJU and LYLU checkpoints copy equipment without making up an extraction decision',()=>{
 for(const hero of ['ghju','lylu']){
  const original=Object.freeze({version:2,characterId:hero,stage:'x-rue',streetStage:3,patrolCleared:true,
    health:44,shield:13,charges:3,weaponIndex:starterWeaponIndex(hero),owned:Object.freeze([0,5,7]),ammo:Object.freeze([0,5,7]),dualAmmo:Object.freeze({left:6,right:8})});
  const result=planM02bisCheckpoint(original,hero);
  assert.equal(result.data.y,12);assert.equal(result.data.choice,null);
  assert.equal(result.data.kit.health,44);assert.equal(result.data.kit.shield,13);
  assert.deepEqual(result.data.kit.ammo,[0,5,7]);assert.equal(result.data.kit.owned.includes(7),hero==='ghju');
  assert.equal(planM02bisCheckpoint(original,hero==='ghju'?'lylu':'ghju'),null);
 }
});
test('Checkpoint restores zero magazines and charges, rejects wrong heroes and never forces a locked arm',()=>{
 const game=new ArenaGame([],Math.random,null,'lylu');game.mode='campaign';game.missionLevel=2;game.enableArmorShield();
 const original=game.weaponIndex;
 assert.equal(restoreM02bisKit(game,{hero:'ghju',health:9}),false);
 assert.ok(restoreM02bisKit(game,{hero:'lylu',health:49,shield:13,charges:0,weaponIndex:10,owned:[10,7],ammo:[0,1]}));
 assert.equal(game.weaponIndex,original);assert.equal(game.ownedWeapons.has(10),false);
 assert.equal(game.player.hp,49);assert.equal(game.player.shield,13);assert.equal(game.charges,0);assert.equal(game.ammo[0],0);
 assert.equal(m02bisKit({hero:'lylu',health:null},'lylu'),null);
});
test('Street, tower and dock reinitialisation keep the same injured hero and kit',()=>{
 for(const hero of ['ghju','lylu']){
  let stage=8;const e=createMarketEncounter({T,hero,scene:new T.Scene(),stage:()=>stage});
  const g=e.game,i=g.weaponIndex;g.ammo[i]=5;g.player.hp=51;g.player.shield=14;g.charges=1;
  stage=10;e.streetStart(stage,{x:0,z:53,y:0,yaw:0});
  assert.equal(g.player.hp,51);assert.equal(g.ammo[i],5);
  stage=15;e.towerStart(stage,{x:0,z:-83,y:0,yaw:0});
  assert.equal(g.player.hp,51);assert.equal(g.player.shield,14);
  stage=19;e.enableDock({x:10,z:-88.8,y:0,yaw:0});
  assert.equal(g.charges,1);assert.equal(g.ammo[i],5);assert.equal(g.player.hp,51);
  const kit=captureM02bisKit(g,hero);e.reset(8);restoreM02bisKit(g,kit,{recover:true});
  assert.equal(g.player.hp,100);assert.equal(g.ammo[i],5);
 }
});
test('Real AEGIS preparation rehearses loadout, armor, recharge and service without consuming the original',()=>{
 for(const hero of ['ghju','lylu']){
  const {source,values}=fixture(),i=starterWeaponIndex(hero);
  const profile={version:1,completed:[1],lastChapter:2,selectedWeapon:i,owned:[i],missionWeapons:[i],activeLoadout:{level:2,slots:[i],selected:i},loadoutRevision:LOADOUT_REVISION,rested:true,recharged:true,charges:4,pendingLevel:2,preparedAt:32,servicedSuit:4};
  values.set(HIDEOUT_KEY+hero,JSON.stringify(profile));values.set(NANO_STORAGE_PREFIX+hero,JSON.stringify({...freshNanoProfile(),suitStage:4,equippedSuit:4,discovered:['tenue-2','tenue-3','tenue-4']}));
  const game=new ArenaGame([],Math.random,null,hero);
  const m=rehearseM02bisPreparation(game,{hero,source});
  assert.ok(m.applied);assert.equal(m.kit.armorLevel,4);assert.equal(m.kit.weaponIndex,i);assert.equal(m.kit.charges,4);
  assert.equal(m.kit.health,100);assert.equal(m.kit.shield,game.shieldCapacity);
  assert.equal(JSON.parse(m.writes[HIDEOUT_KEY+hero]).pendingLevel,null);
  assert.equal(readHideoutProfile(hero,source).pendingLevel,2);
  assert.equal(readHideoutProfile(hero,source).servicedSuit,4);
 }
});
test('The two extraction branches propose exactly the canonical choice, without altering a stable checkpoint',()=>{
 const {source,values}=fixture();
 values.set(M02_CANON_CHOICE,'proof');values.set('pink-wars-last-cleared','12');values.set(M02_CHECKPOINT_KEY+'lylu','original');
 for(const choice of ['proof','escort']){
  const result=rehearseM02bisExtraction({hero:'lylu',stage:22,choice,source,search:'?renderer=webgl&quality=low'});
  assert.equal(result.writes[M02_CANON_CHOICE],choice);
  assert.equal(result.writes['pink-wars-last-cleared'],'12');
  assert.equal(result.next,'./niveau3.html?character=lylu&renderer=webgl&quality=low');
  assert.match(chapterStory(2,'lylu',result.writes[M02_CANON_CHOICE]).text,choice==='escort'?/prisonniers du convoi 03 sont libres/:/caisses du convoi 03/);
  const heard=m03Lines('ines', 'lylu',result.writes[M02_CANON_CHOICE]).map(line=>line.text).join(' ');
  assert.match(heard,choice==='escort'?/quatorze/i:/caisses HELIX/i);
  assert.equal(JSON.parse(result.writes[HIDEOUT_KEY+'lylu']).choice,choice);
  assert.ok(!Object.hasOwn(result.writes,M02_CHECKPOINT_KEY+'lylu'));
 }
 assert.equal(rehearseM02bisExtraction({hero:'lylu',stage:21,choice:'proof',source}),null);
 assert.equal(values.get(M02_CANON_CHOICE),'proof');assert.equal(values.get(M02_CHECKPOINT_KEY+'lylu'),'original');
});

test('Switching carried weapons in the preview enforces slots without persisting to AEGIS',()=>{
 const {values,source}=fixture(),hero='lylu';
 values.set(HIDEOUT_KEY+hero,JSON.stringify({version:1,lastChapter:2,activeLoadout:{level:2,slots:[8,0],selected:0},loadoutRevision:LOADOUT_REVISION}));
 let activity=0;
 const tracked={...source,setItem(){activity++;}};
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:tracked});
 try{
  const {game}=createMarketEncounter({T,hero,scene:new T.Scene(),stage:()=>8});
  assert.equal(restoreM02bisKit(game,{hero,owned:[0,8],slots:[8,0],weaponIndex:0}),true);
  assert.equal(game.selectWeapon(8),true);
  assert.equal(game.selectWeapon(10),false);
  assert.equal(game.weaponIndex,8);assert.ok(game.carriedWeapons.includes(0));
  assert.equal(activity,0);assert.equal(readHideoutProfile(hero,source).activeLoadout.selected,0);
 }finally{if(descriptor)Object.defineProperty(globalThis,'localStorage',descriptor);else delete globalThis.localStorage;}
});

test('Cutover rehearsal takes abilities from the manufactured equipped suit, not URL, old armor or another hero',async()=>{
 const {rehearseM02bisLaunch}=await import('../dist/m02bis-handoff.js');
 const {createM02bisMobility,updateM02bisMobility}=await import('../dist/m02bis-mobility.js');
 const {source,values}=fixture();
 const hero='lylu',keys={lylu:NANO_STORAGE_PREFIX+'lylu',ghju:NANO_STORAGE_PREFIX+'ghju'};
 const save=(level,discovered)=>JSON.stringify({...freshNanoProfile(),suitStage:level,equippedSuit:level,discovered});
 values.set(keys.lylu,save(6,['tenue-2','tenue-4']));
 values.set(keys.ghju,save(6,['tenue-2','tenue-3','tenue-4','tenue-5','tenue-6']));
 const before=[...values.entries()];
 const launch=(key,checkpoint)=>rehearseM02bisLaunch(new ArenaGame([],Math.random,null,key),{hero:key,source,checkpoint});
 const old={version:2,characterId:hero,stage:'x-rue',streetStage:2,armorLevel:6};
 const lower=launch(hero,old);
 assert.equal(lower.mobility.stage,2);assert.equal(lower.checkpoint.data.kit.armorLevel,6);
 assert.ok(lower.mobility.doubleJump&&!lower.mobility.jetpack);
 assert.equal(lower.disposition,'ready-to-rehearse');
 const motion=createM02bisMobility(),at={x:0,z:30,y:0};
 updateM02bisMobility(motion,at,.016,{jump:true,suit:6,verified:lower.mobility});
 assert.equal(motion.jetpackEnabled,false);
 const ultimate=launch('ghju');
 assert.equal(ultimate.mobility.stage,6);assert.ok(ultimate.mobility.jetpack);
 const {EXTENDED_JETPACK_SECONDS}=await import('../dist/armor-progression.js');
 assert.equal(ultimate.mobility.jetpackDuration,EXTENDED_JETPACK_SECONDS);
 assert.deepEqual(ultimate.reasons,[]);
 assert.equal(ultimate.disposition,'ready-to-rehearse');
 assert.equal(launch('ghju',old).reasons[0],'checkpoint-unmapped');
 assert.deepEqual([...values.entries()],before);
});

test('A genuinely equipped Carbonatium suit is sufficient for the isolated grapple rehearsal',async()=>{
 const {rehearseM02bisLaunch}=await import('../dist/m02bis-handoff.js');
 const {createM02bisGrapple}=await import('../dist/m02bis-grapple.js');
 const {createM02bisMobility}=await import('../dist/m02bis-mobility.js');
 const {source,values}=fixture(),hero='ghju',key=NANO_STORAGE_PREFIX+hero;
 const profile=JSON.stringify({...freshNanoProfile(),suitStage:4,equippedSuit:4,discovered:['tenue-2','tenue-3','tenue-4']});
 values.set(key,profile);
 const result=rehearseM02bisLaunch(new ArenaGame([],Math.random,null,hero),{hero,source});
 assert.equal(result.disposition,'ready-to-rehearse');
 assert.equal(result.mobility.grapple,true);
 const p={x:-20,z:93,y:0,yaw:0},motion=createM02bisMobility();
 const w=createM02bisGrapple(hero,p,motion,{stage:()=>8,gates:()=>[true,true,true,false,true,false,false,false,false,false,false],enabled:()=>result.mobility.grapple,verified:result.mobility});
 w.game.grappleAim={direction:{x:-1,y:0,z:0}};
 assert.ok(w.game.toggleGrapple());
 for(let i=0;i<120;i++)w.tick(1/60);
 assert.ok(p.x< -28&&p.x> -29.5);
 assert.equal(values.get(key),profile);
});

test('All official checkpoint positions rehearse a reversible handoff for both heroes and both endings',async()=>{
 const {rehearseM02bisLaunch}=await import('../dist/m02bis-handoff.js');
 const table=[['x-arrivee',0],['x-dispensaire',1],['x-radio',3],['x-radio',5,undefined,['batterie']],
  ['x-eclaireurs',7],['x-grille',8],...Array.from({length:4},(_,i)=>['x-rue',10+i,i]),
  ['x-tour',15],['x-badge',16],['x-coffre',17],['x-manifeste',18],['x-quai',19],['x-fin',21]];
 const {source,values}=fixture();
 for(const hero of ['ghju','lylu']){
  const official=M02_CHECKPOINT_KEY+hero;
  for(const [stage,target,streetStage,done] of table){
   const old={version:2,characterId:hero,stage,streetStage,done,health:43,ammo:[0,5],shield:10,charges:0};
   values.set(official,JSON.stringify(old));
   const next=rehearseM02bisLaunch(new ArenaGame([],Math.random,null,hero),{hero,source,checkpoint:old});
   assert.equal(next.disposition,'ready-to-rehearse',stage);assert.equal(next.checkpoint.data.stage,target);
   const p=next.checkpoint.data;
   assert.equal(p.choice,null);assert.equal(p.kit.health,43);assert.equal(p.kit.ammo[0],0);
   assert.ok(!Object.hasOwn(next.writes,official));
   for(const choice of ['proof','escort']){
    const end=rehearseM02bisExtraction({hero,stage:22,choice,source,kit:p.kit,search:'?renderer=webgl&quality=low'});
    assert.equal(end.writes[M02_CANON_CHOICE],choice);
    assert.ok(!Object.hasOwn(end.writes,official));
    assert.equal(end.next,'./niveau3.html?character='+hero+'&renderer=webgl&quality=low');
   }
   assert.deepEqual(JSON.parse(values.get(official)),JSON.parse(JSON.stringify(old)));
  }
 }
 assert.equal(values.has(M02_CANON_CHOICE),false);
});
