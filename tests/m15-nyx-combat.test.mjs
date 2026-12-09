import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';
import * as L from '../dist/m15-layout.js';
import {createM15Mission} from '../dist/m15-mission.js';
import {NYX_GENERATORS,NYX_STAGE,NYX_HP,createNyxEncounter,nyxDamage,nyxPhase,restoreNyxCheckpoint} from '../dist/m15-nyx.js';
import {NYX_APPROACH,NYX_ENTRY,NYX_LAB} from '../dist/m15-nyx-lab-spec.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';
const phaseStart=L.INTERACTIONS.findIndex(i=>i.id===NYX_STAGE);
const target=L.INTERACTIONS[phaseStart];
const storageFor=(character='ghju',saved=null)=>{
 const values=new Map();
 const key='pink-wars-m15-checkpoint-v1-'+character;
 values.set(key,JSON.stringify({version:1,stage:phaseStart,done:L.INTERACTIONS.slice(0,phaseStart).map(x=>x.id),reads:['ridge'],...(saved?{nyx:saved}:{})}));
 return {getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k),dump:()=>JSON.parse(values.get(key))};
};
const move=(game,x,z,y=14)=>Object.assign(game.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
function testMission(character='ghju',saved=null){
 const storage=storageFor(character,saved);
 const game=new ArenaGame([],()=>.3,L.createTraversal(),character);
 game.replaceObstacles=colliders=>{game.obstacles=colliders;}; // combat exercises authoritative geometry, not the unrelated full navigation rebuild
 const mission=createM15Mission({game,characterId:character,campaign:true,storage});
 mission.start({resume:true});
 if(!saved){
  move(game,target.x,target.z);
  mission.update();
  assert.ok(game.enemies.some(e=>!e.m15Nyx));
  game.enemies=[];
  mission.update();
  game.enemies=[];
  mission.update();
  game.enemies=[];
  mission.update();
  assert.equal(mission.nyx,null,'old arena stays free of NYX');
  assert.equal(mission.nyxGate.open,true,'sas unlocked after the ordinary waves');
  move(game,NYX_ENTRY.x,NYX_ENTRY.z,NYX_ENTRY.y);
 }
 mission.update();
 return {mission,game,storage};
}
const get=e=>({x:e.x,y:e.elevation+1.6,z:e.z});
function advance(game,controller,seconds){
 for(let f=0;f<seconds/.033;f++){game.time+=.033;controller.update(.033);}
}
test('adds NYX after the ordinary late waves, before extraction, on both legacy chapter saves',()=>{
 for(const character of ['ghju','lylu']){
  const {mission,game,storage}=testMission(character);
  const e=game.enemies.find(e=>e.m15Nyx);
  assert.ok(e);
  assert.equal(e.hp,NYX_HP);
  assert.equal(mission.stageId,NYX_STAGE);
  assert.equal(mission.nyx.phase,1);
  assert.equal(mission.nyx.clones.length,3);
  assert.ok(mission.done.includes('truth'));
  assert.ok(mission.reads.includes('ridge'));
  assert.equal(storage.dump().nyx.hp,NYX_HP);
  assert.equal(mission.available('evac'),false);
 }
});
test('phases cannot be skipped by overkill, all physical feeds gate phase three, open core alone permits final damage',()=>{
 const {mission,game}=testMission();
 const e=game.enemies.find(e=>e.m15Nyx);
 const damage=(amount,zone='torso')=>game.damageEnemy(e,amount,get(e),zone,1);
 damage(1e6);mission.update();
 assert.equal(e.hp,30000);assert.equal(mission.nyx.phase,2);
 damage(1e6);mission.update();
 assert.equal(e.hp,16001);assert.equal(mission.nyx.phase,2);
 assert.equal(mission.interact(),null);
 for(const g of NYX_GENERATORS){
  move(game,g.x,g.z+1.82);
  assert.equal(mission.interact()?.id,g.id);
  assert.equal(mission.interact(),null);
 }
 damage(1e6);mission.update();
 assert.equal(e.hp,16000);assert.equal(mission.nyx.phase,3);
 damage(1e6,'nyx-core');assert.equal(e.hp,16000);
 move(game,NYX_LAB.x,NYX_LAB.z-3);
 advance(game,mission,5);
 assert.equal(mission.nyx.coreOpen,true);
 damage(1e6,'torso');assert.equal(e.hp,16000);
 damage(1e6,'nyx-core');assert.ok(e.hp<=0);
 mission.update();
 assert.equal(mission.stageId,NYX_STAGE);assert.equal(mission.nyxGate.open,true);
 move(game,NYX_APPROACH.x,NYX_APPROACH.z,NYX_APPROACH.y);mission.update();
 assert.equal(mission.stageId,'evac');assert.equal(mission.completed,false);
});
test('checkpoint restores phase and generator results without replaying the family or earlier waves',()=>{
 const data={hp:19020,isolated:NYX_GENERATORS.slice(0,2).map(g=>g.id)};
 const {mission,game,storage}=testMission('lylu',data);
 assert.equal(mission.nyx.phase,2);assert.equal(mission.nyx.hp,data.hp);
 assert.deepEqual(mission.nyx.isolated,data.isolated);
 assert.deepEqual(mission.reads,['ridge']);
 assert.equal(game.enemies.length,1);
 mission.restoreCheckpoint();mission.update();
 assert.equal(mission.nyx.hp,data.hp);assert.deepEqual(storage.dump().nyx,data);
 assert.equal(restoreNyxCheckpoint({hp:0,isolated:[]}),null);
 assert.equal(restoreNyxCheckpoint({hp:50,isolated:['unknown']}).hp,16001);
});
test('the 3D neural core can be struck from the front only when the shutter is open',()=>{
 const game=new ArenaGame([],()=>.3,L.createTraversal(),'ghju');
 game.obstacles=m15WorldCollisions();
 game.nextWave=Infinity;move(game,NYX_LAB.x,NYX_LAB.z-1);
 const boss=createNyxEncounter(game);
 const e=boss.spawn({hp:16000,isolated:NYX_GENERATORS.map(g=>g.id)});
 const hit=(front)=>{
  const side=front?1:-1,dx=-Math.sin(e.yaw),dz=-Math.cos(e.yaw),h=e.elevation+1.71;
  return traceEnemyHit({x:e.x+dx*side*6,y:h,z:e.z+dz*side*6},{x:e.x-dx*side*4,y:h,z:e.z-dz*side*4},e);
 };
 assert.notEqual(hit(true)?.zone,'nyx-core');
 const m={update:dt=>boss.tick(dt)};
 advance(game,m,5);
 assert.equal(boss.state().coreOpen,true);
 assert.equal(hit(true)?.zone,'nyx-core');
 assert.notEqual(hit(false)?.zone,'nyx-core');
 assert.equal(nyxPhase(16000),3);
 assert.equal(nyxDamage({amount:100,zone:'nyx-core',phase:3,hp:500,coreOpen:true}),290);
});
test('physical generators are on the arena floor and do not intersect existing scene obstacles',()=>{
 const obstacles=m15WorldCollisions({open:[L.ACCESS_DOOR.id]});
 for(const g of NYX_GENERATORS){
  assert.equal(L.groundSample(g.x,g.z),g.y);
  assert.ok(!obstacles.some(b=>!b.walkableSurface&&Math.abs(g.x-b.x)<b.hx+.82&&Math.abs(g.z-b.z)<b.hz+.73&&(b.y||0)+b.height>g.y&&b.y<g.y+1.55));
 }
});
