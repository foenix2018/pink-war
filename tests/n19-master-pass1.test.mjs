import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m19-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {M19_ASCENT,M19_LANDING} from '../dist/m19-grand-halls.js';
import {liftHeightAt} from '../dist/world-layout.js';
import {M19_QA_ZONES} from '../dist/m19-qa-poses.js';
test('the sentinel encounter precedes the original separate projection chamber',()=>{
 const arena=L.ROOMS.find(r=>r.id==='sector-5'),face=L.ROOMS.find(r=>r.id==='sector-6');
 assert.equal(arena.h,19);assert.equal(face.h,25);
 assert.equal(L.MACHINES[0].id,'feature');
 assert.ok(L.STAGES.findIndex(s=>s.id==='s5-2')<L.STAGES.findIndex(s=>s.id==='arena'));
 assert.ok(L.REINFORCEMENTS['s5-2'].some(e=>e.elite&&e.boss&&L.areaAt(e.x,e.z)==='sector-5'));
 assert.ok(M19_QA_ZONES.length===10);
});
test('real lift support carries a rider from the lower floor to the maintenance gallery',()=>{
 const t=L.createTraversal(),game=new ArenaGame(L.buildCollisions(),()=>.5,t);
 assert.equal(t.height(M19_ASCENT.x,M19_ASCENT.z,0),12);
 assert.equal(t.height(M19_ASCENT.x,M19_ASCENT.z,12),25);
 assert.equal(t.height(M19_LANDING.x,M19_LANDING.z,12),25);
 assert.equal(t.height(M19_LANDING.x,M19_LANDING.z,12,12.3),12);
 assert.equal(liftHeightAt({height:5},11),5);
 Object.assign(game.player,{x:M19_ASCENT.x,z:M19_ASCENT.z,elevation:12,grounded:true});
 game.settle(game.player,.01,true);
 assert.equal(game.player.onLift,M19_ASCENT.id);
 for(let i=1;i<=220;i++){
  const p=game.time;game.time=i*.05;game.updateLifts(p);game.settle(game.player,.05,true);
 }
 assert.equal(game.player.elevation,25);
});
test('citadel lightning is finite, sparse and steady in reduced-motion mode',async()=>{
 const {stormPulse,stormForks}=await import('../dist/m19-storm.js');
 assert.ok(stormForks().length>stormForks(true).length);
 assert.ok(stormForks().every(Number.isFinite));
 assert.ok(stormPulse(2.4)>.6&&stormPulse(5)<.2);
 for(const t of [0,2.4,10.4,15.2,38.2])assert.equal(stormPulse(t,true),.08);
});
