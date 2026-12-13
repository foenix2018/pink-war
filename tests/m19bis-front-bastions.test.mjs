import test from 'node:test';
import assert from 'node:assert/strict';
import {frontBastionPads} from '../dist/m19bis-front-bastions.js';
import {BUNKERS,FRONT_PATH,segmentDistance} from '../dist/m19bis-front-plan.js';
import {COLLISIONS,height,createTraversal} from '../dist/m19bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';

test('both fixed Bastions sit on solid footings outside each bunker and the walking lane',()=>{
 const pads=frontBastionPads(height),game=new ArenaGame(COLLISIONS,()=>.5,createTraversal());
 assert.equal(pads.length,2);
 for(const p of pads){
  const c=COLLISIONS.find(c=>c.id===p.id+'/socle');
  assert.ok(c?.height>.30&&c.height<1.6);
  assert.ok(segmentDistance(p.x,p.z,FRONT_PATH)>5.5);
  assert.ok(BUNKERS.every(b=>Math.abs(p.x-b.x)>=b.hw+p.hx||Math.abs(p.z-b.z)>=b.hd+p.hz));
  assert.ok(COLLISIONS.filter(x=>x!==c).every(q=>Math.abs(p.x-q.x)>=q.hx+p.hx||Math.abs(p.z-q.z)>=q.hz+p.hz));
  for(const x of [-p.hx,0,p.hx])for(const z of [-p.hz,0,p.hz]){
   const y=height(p.x+x,p.z+z);
   assert.ok(p.foot<y&&p.top>y);
  }
  assert.ok(FRONT_PATH.some(([x,z])=>!game.blocked({x,z,y:height(x,z)+1.66},{x:p.x,z:p.z,y:p.y+p.scale*.73})));
 }
});
