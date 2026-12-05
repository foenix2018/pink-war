import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {midChapterSpaces,buildCollisions} from '../dist/m12-layout.js';
import {chapterSpaceCollisions} from '../dist/campaign-space-plan.js';
import {segmentBox,traceShotCollider} from '../dist/world-collision.js';

const plan=midChapterSpaces(),before=chapterSpaceCollisions(plan),after=buildCollisions();
const tables=plan.furniture.filter(f=>f.kind==='bench'||f.kind==='control');
const movement=({ballistic,shotParts,shotBounds,...other})=>other;
test('all three rebuilt annex tables drop the obsolete ballistic cabinet and hold the authored furniture route',()=>{
 assert.deepEqual(tables.map(f=>f.room),['generateurs','assaut','civils-extraction']);
 for(const f of tables){
  const at=(u,h,side)=>({x:f.x+u,y:f.y+h,z:f.z+side});
  const old=before.filter(c=>c.id?.startsWith(f.id+'-part-')),now=after.filter(c=>c.id?.startsWith(f.id+'-part-'));
  assert.deepEqual(now.map(movement),old);
  assert.equal(now.filter(c=>c.shotParts).length,1);
  const oldCast=(a,b)=>old.some(c=>segmentBox(a,b,c)!==null);
  const cast=(a,b)=>now.some(c=>traceShotCollider(a,b,c)!==null);
  assert.ok(oldCast(at(-.49,.51,-1),at(-.49,.51,1)),'removed cabinet used to stop shots');
  assert.equal(cast(at(-.49,.51,-1),at(-.49,.51,1)),false,'under-table gap is now empty');
  assert.equal(cast(at(-.49,.51,1),at(-.49,.51,-1)),false,'gap clear both ways');
  assert.ok(cast(at(-.73,.51,-1),at(-.73,.51,1)),'leg');
  assert.ok(cast(at(0,.899,-1),at(0,.899,1)),'worktop');
  const player={x:f.x-.49,z:f.z-1,elevation:f.y,worldBounds:{min:-200,max:200}};
  moveInArena(player,0,2,.55,now);assert.ok(player.z<f.z);
 }
});
test('a live game shot through the empty desk reaches a target while the leg intercepts it',()=>{
 const f=tables.find(f=>f.room==='assaut'),pieces=after.filter(c=>c.id?.startsWith(f.id+'-part-'));
 function simulate(offset){
  const bounds={min:-200,max:200},g=new ArenaGame(pieces,()=>.5,{routes:[],lifts:[],height:()=>f.y,surfaces:()=>[],bounds});
  g.nextWave=Infinity;g.wave=2;g.spawnEnemy();g.toSpawn=0;
  Object.assign(g.player,{x:f.x+offset,z:f.z-1.6,elevation:f.y,grounded:true});
  const enemy=g.enemies[0];Object.assign(enemy,{x:f.x+offset,z:f.z+1.6,elevation:f.y,homeHeight:f.y,grounded:true,speed:0,stunnedUntil:1e6});
  const hp=enemy.hp;
  g.bullets.push({id:900,x:f.x+offset,y:f.y+.65,z:f.z-1.6,vx:0,vy:0,vz:136,life:2,damage:20,splash:0,hostile:false,weapon:'vortex'});
  g.step(.034,{});
  return {hit:enemy.hp<hp,impact:g.drainEvents().find(e=>e.type==='impact')};
 }
 const empty=simulate(-.49),leg=simulate(-.73);
 assert.ok(empty.hit&&empty.impact.enemy);
 assert.ok(!leg.hit&&leg.impact?.surface==='metal');
});
