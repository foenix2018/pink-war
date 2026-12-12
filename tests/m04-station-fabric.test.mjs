import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,ENCOUNTERS,INTERACTIONS} from '../dist/m04bis-layout.js';

test('cooling headers block shots and leave JANUS encounter and interaction positions clear',()=>{
 const obstacles=buildCollisions(), game=new ArenaGame(obstacles,()=>.5,createTraversal(),'ghju');
 const pipes=obstacles.filter(o=>o.kind==='coolant-feeder');
 assert.equal(pipes.length,2);
 for(const p of pipes){
  assert.ok(game.blockedByShot({x:p.x-2,y:1,z:p.z},{x:p.x+2,y:1,z:p.z}));
  for(const u of [...INTERACTIONS,...Object.values(ENCOUNTERS).flatMap(e=>e.units)]){
   assert.ok(Math.abs(u.x-p.x)>p.hx+.56||Math.abs(u.z-p.z)>p.hz+.56);
  }
 }
});
test('drone remains clear of storage racks and allows passage below the crane',()=>{
 const obstacles=buildCollisions(), d=obstacles.find(o=>o.kind==='suspended-survey-drone');
 assert.ok(d.y>4);
 for(const r of obstacles.filter(o=>o.kind==='rack')){
  assert.ok(Math.abs(r.x-d.x)>r.hx+d.hx||Math.abs(r.z-d.z)>r.hz+d.hz);
 }
 const game=new ArenaGame(obstacles,()=>.5,createTraversal(),'lylu');
 const shot=(y)=>game.blockedByShot({x:d.x,y,z:d.z-3},{x:d.x,y,z:d.z+3});
 assert.equal(shot(1.7),false);assert.equal(shot(d.y+.60),true);
});
test('shots pass under unsupported pipe spans and across the empty annular crane opening',()=>{
 const shapes=buildCollisions(), left=shapes.find(o=>o.kind==='coolant-feeder');
 const game=new ArenaGame([left],()=>.5,createTraversal(),'ghju');
 const cross=y=>game.blockedByShot({x:left.x-2,y,z:left.z},{x:left.x+2,y,z:left.z});
 assert.equal(cross(.14),false);assert.equal(cross(1.0),true);
 const ring=new ArenaGame(shapes.filter(o=>o.kind==='crown-deck'),()=>.5,createTraversal(),'lylu');
 const vertical=(x,z)=>ring.blockedByShot({x,y:8,z},{x,y:10,z});
 assert.equal(vertical(0,-64),false);assert.equal(vertical(0,-54),true);
});
test('the containment roof admits the live breach and covers both sides and the rear deck',()=>{
 const game=new ArenaGame(buildCollisions().filter(o=>o.kind==='containment-roof'),()=>.5,createTraversal(),'ghju');
 const hit=(x,z)=>game.blockedByShot({x,y:17,z},{x,y:20,z});
 assert.equal(hit(0,-64),false);
 for(const [x,z] of [[-25,-64],[25,-64],[0,-90],[0,-46]])assert.equal(hit(x,z),true);
});
