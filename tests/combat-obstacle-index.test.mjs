import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createCombatObstacleIndex} from '../dist/combat-obstacle-index.js';
import {segmentBox,traceShotCollider,makeShotBeam} from '../dist/world-collision.js';
import * as L4 from '../dist/m04-layout.js';
import * as L7 from '../dist/m07-layout.js';
import * as L10 from '../dist/m10-layout.js';
import * as L17 from '../dist/m17-layout.js';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function winner(a,b,boxes){
 let nearest=null;
 for(const o of boxes){const q=traceShotCollider(a,b,o);if(q&&(!nearest||q.t<=nearest.t))nearest={...q,o};}
 return nearest;
}
test('exact candidates preserve material, ties, rotated boxes, slopes and shot parts on four authentic layouts',()=>{
 const rand=rng(731);
 for(const [chapter,L] of [[4,L4],[7,L7],[10,L10],[17,L17]]){
  const boxes=L.buildCollisions();
  const index=createCombatObstacleIndex({profile:true});index.sync(boxes);
  let hits=0;
  for(let i=0;i<360;i++){
   const o=boxes[Math.floor(rand()*boxes.length)];
   const a={x:o.x+(rand()-.5)*8,y:(o.y||0)+rand()*3,z:o.z+(rand()-.5)*8};
   const b={x:a.x+(rand()-.5)*16,y:a.y+(rand()-.5)*5,z:a.z+(rand()-.5)*16};
   const pad=i%4===0?.81:0,expected=winner(a,b,boxes),actual=winner(a,b,index.forSegment(boxes,a,b));
   assert.deepEqual(actual,expected,`shot ${chapter}/${i}`);
   if(actual)hits++;
   const test=o=>!o.walkableSurface&&segmentBox(a,b,pad?{...o,hx:o.hx+pad,hz:o.hz+pad}:o)!==null;
   assert.equal(index.forSegment(boxes,a,b,pad).some(test),boxes.some(test),`obstacle ${chapter}/${i}`);
  }
  assert.ok(hits>18,`fixtures not exercised for chapter ${chapter}`);
  const s=index.stats();assert.ok(s.candidates<s.linear/3,JSON.stringify({chapter,...s}));
 }
});
test('index refreshes on moved shot bounds, in-place swaps and replacements; vertical doors remain live',()=>{
 const beam={x:0,z:0,hx:.12,hz:.12,height:2,shotBounds:{x:12,z:0,hx:1.04,hz:1.1,height:3},shotParts:[makeShotBeam([12,0,-1],[12,3,1],.17,'metal')]};
 const closed={x:12.15,z:0,hx:.04,hz:.75,height:2};
 const arr=[beam,closed];const index=createCombatObstacleIndex({profile:true});
 const a={x:11,y:1.50,z:0},b={x:13,y:1.50,z:0};
 index.sync(arr);assert.equal(winner(a,b,index.forSegment(arr,a,b)).o,beam);
 closed.y=4;index.sync(arr);assert.equal(index.stats().rebuilds,1);
 beam.shotBounds.x=40;index.sync(arr);assert.equal(winner(a,b,index.forSegment(arr,a,b)),null);
 arr[0]={...closed,y:0};index.sync(arr);assert.equal(winner(a,b,index.forSegment(arr,a,b)).o,arr[0]);
 assert.deepEqual(index.forSegment(arr.slice(),a,b),arr);
});
test('combat state and emitted events are identical through active AI and volleys',()=>{
 for(const [chapter,L] of [[4,L4],[7,L7],[10,L10],[17,L17]]){
  const init=disable=>{
   const g=new ArenaGame(L.buildCollisions(),rng(126),L.createTraversal(),'ghju');
   g.combatIndexDisabled=disable;g.combatIndexProfile=true;
   g.configureWeaponAccess({mode:'campaign',level:chapter});g.nextWave=Infinity;g.invulnerable=1e9;g.spawned=0;
   const start=L.START||{x:0,z:80};Object.assign(g.player,start,{elevation:g.surfaceHeight(start.x,start.z,g.time,99),grounded:true});
   const px=g.player.x,pz=g.player.z;
   for(let i=0;i<7;i++){
    const x=px+(i-3)*2.1,z=pz-9-i%3;
    g.wave=5;g.toSpawn=1;g.activePortals=[{id:i+1,x,z,yaw:0,openedAt:0}];g.spawnEnemy();
    const e=g.enemies.at(-1);e.attackTimer=.2+i*.05;e.awareness='engaged';e.lastSeenAt=0;e.lastKnownX=px;e.lastKnownZ=pz;
   }
   g.drainEvents();return g;
  };
  const cold=init(true),fast=init(false);
  for(let i=0;i<75;i++){
   for(const g of [cold,fast]){
    const p=g.player;const a={x:p.x,y:p.elevation+1.55,z:p.z};
    g.trigger(i%10<7,1/60,a,{x:Math.sin(i*.1)*.39,y:0,z:-1});g.step(1/60,{x:i%20<10?.24:-.24,z:0,yaw:0});
   }
   assert.deepEqual(fast.drainEvents(),cold.drainEvents(),`chapter ${chapter} step ${i}`);
   const states=p=>{const {worldCanWalk,...state}=p;return state;};assert.deepEqual(states(fast.player),states(cold.player));assert.deepEqual(fast.bullets,cold.bullets);
   assert.deepEqual(fast.enemies.map(e=>{const {worldCanWalk,worldBounds,...state}=e;return state;}),cold.enemies.map(e=>{const {worldCanWalk,worldBounds,...state}=e;return state;}));
  }
  const stat=fast._combatIndex.stats(); assert.ok(stat.queries>35&&stat.candidates<stat.linear/3,JSON.stringify(stat));
 }
});
test('chapter 13 and non-campaign contexts do not opt in',()=>{
 const boxes=L4.buildCollisions();
 for(const mode of ['campaign','arena','hideout']){
  const g=new ArenaGame(boxes,rng(411));
  g.configureWeaponAccess({mode,level:mode==='campaign'?13:5});g.step(1/60);
  assert.equal(g._combatIndex,undefined);
 }
});
