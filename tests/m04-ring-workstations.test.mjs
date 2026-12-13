import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {traceShotCollider} from '../dist/world-collision.js';
import {getShadowMode,setShadowMode} from '../dist/shadow-options.js';
import {RING_WORK_BAYS,ringWorkstationCollisions,ringWorkstationLamps,ringProjectedPose,createRingWorkShadows,paintRingWorkstations,prioritizeRingLights} from '../dist/m04-ring-workstations.js';

test('each ring workstation has a distinct task lamp fixed to its adjacent electrical tower',()=>{
 const towers=L.buildCollisions().filter(o=>o.kind==='ring-electrical-bay');
 const lamps=ringWorkstationLamps();
 assert.equal(lamps.length,2);
 assert.notEqual(lamps[0].color,lamps[1].color);
 for(const l of lamps)assert.ok(towers.some(t=>Math.abs(t.x-l.x)<t.hx+.01&&Math.abs(t.z-l.z)<t.hz&&l.y<t.height));
 const geometry=[];
 paintRingWorkstations({b:(mat,x,y,z,w,h,d)=>geometry.push([mat,x,y,z,w,h,d]),pipe:()=>{},M:new Proxy({},{get:(_,key)=>key}),low:true});
 for(const l of lamps)assert.ok(geometry.some(([m,x,y,z])=>(m==='amber'||m==='white')&&x===l.x&&z===l.z&&Math.abs(y-l.y)<.13));
});
test('contact shadow and cast shadow follow the controls and project away from the task lights',()=>{
 const previous=getShadowMode(),scene=new T.Scene(),group=new T.Group();scene.add(group);
 const fx=createRingWorkShadows(T,group),player={x:0,z:-50,elevation:0};
 try{
  setShadowMode('realistic');fx.update(player);
  const c=scene.getObjectByName('JANUS · appuis au sol'),s=scene.getObjectByName('JANUS · ombres des lampes de service');
  assert.equal(c.count,12);assert.equal(s.count,4);
  const strong=s.material.opacity;
  for(const b of RING_WORK_BAYS){
   const o=ringProjectedPose(b);
   assert.ok((o.x-b.x)*(b.x-b.lamp.x)+(o.z-b.z)*(b.z-b.lamp.z)>0);
  }
  setShadowMode('soft');fx.update(player);assert.ok(s.material.opacity<strong);
  setShadowMode('off');fx.update(player);assert.equal(s.visible,false);assert.equal(c.count,0);
  setShadowMode('realistic');fx.update({x:0,z:-18,elevation:0});assert.equal(c.count,0);assert.equal(s.count,0);
 }finally{setShadowMode(previous);fx.dispose();}
});
test('central approach and both stabilizer routes are clear; shots pass through the open bench frame',()=>{
 const obstacles=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 const game=new ArenaGame(obstacles,()=>.5,L.createTraversal(),'ghju');
 const route=(a,b)=>game.blocked({x:a[0],z:a[1],y:1.55},{x:b[0],z:b[1],y:1.55});
 assert.equal(route([0,-43],[0,-56]),false);
 for(const s of [-1,1])assert.equal(route([0,-48.3],[s*28,-48.3]),false);
 const [bench]=ringWorkstationCollisions();
 const shot=(dx,y)=>traceShotCollider({x:bench.x+dx,y,z:-51},{x:bench.x+dx,y,z:-54},bench);
 assert.ok(shot(0,.94));assert.equal(shot(0,.38),null);assert.ok(shot(1.14,.42));
 for(const b of ringWorkstationCollisions()){
  assert.ok(obstacles.some(o=>o.kind===b.kind));
  assert.ok(L.INTERACTIONS.every(it=>Math.hypot(it.x-b.x,it.z-b.z)>it.radius+b.hx));
 }
});

test('ring keeps the reactor floor wash in the same mobile light budget until power is cut',()=>{
 const ops=RING_WORK_BAYS.map(b=>[b.lamp,1]),wash=[{reactor:true,y:1.04},10],top=[{reactor:true,y:5},6];
 const sorted=[...ops,[{reactor:false,y:5},2],top,wash];
 assert.deepEqual(prioritizeRingLights(sorted,3,1),[wash,...ops]);
 assert.deepEqual(prioritizeRingLights(sorted,3,0),sorted.slice(0,3));
});
