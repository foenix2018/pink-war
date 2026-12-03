import test from 'node:test';
import assert from 'node:assert/strict';
import {DAM_CREST_GANTRIES,m11GantryCollisions,buildM11DamGantries} from '../dist/m11-dam-gantries.js';
import * as L from '../dist/m11-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
test('gantries are assembled as steel infrastructure, with ten physical feet and five safe spans',()=>{
 const boxes=m11GantryCollisions();
 assert.equal(boxes.filter(o=>o.kind==='dam-gantry-foot').length,10);
 assert.equal(boxes.filter(o=>o.kind==='dam-gantry-span').length,5);
 assert.ok(boxes.filter(o=>o.kind==='dam-gantry-span').every(o=>o.y-25>4.5));
 const calls=[],k={};for(const id of ['box','rod','cylinder','trimSign','sector'])k[id]=(...a)=>calls.push([id,...a]);
 assert.equal(buildM11DamGantries(k,{low:true}).portiques,5);
 assert.equal(calls.filter(a=>a[0]==='sector').length,5);
 assert.equal(calls.filter(a=>a[0]==='trimSign').length,10);
 assert.ok(calls.filter(a=>a[0]==='rod').length>=135);
 assert.ok(calls.filter(a=>a[0]==='cylinder').length>=80);
});
test('real player crosses all five gantries without touching an upright',()=>{
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju');g.reset('ghju');
 g.nextWave=Infinity;g.toSpawn=0;g.invulnerable=1e9;
 Object.assign(g.player,{x:-16,z:-43,elevation:25,grounded:true});
 const crossed=new Set();
 for(let i=0;i<6200&&g.player.x<101;i++){
  g.step(1/60,{x:1,yaw:0,moveYaw:0});
  assert.ok(Math.abs(g.player.elevation-25)<.08);
  for(const p of DAM_CREST_GANTRIES)if(g.player.x>p.x)crossed.add(p.code);
 }
 assert.equal(crossed.size,5);assert.ok(g.player.x>=101);
});
