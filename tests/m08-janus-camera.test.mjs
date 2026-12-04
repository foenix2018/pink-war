import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {JANUS_CAMERA as S,createJanusCamera,janusCameraSees} from '../dist/m08-janus-camera.js';
import {areaAt,buildCollisions,createTraversal,INTERACTIONS} from '../dist/m08-layout.js';

test('JANUS Vigie is mounted on the existing desk, as one model clear of the terminal',()=>{
 const scene=new T.Scene(),camera=createJanusCamera(T,scene);
 const desk=buildCollisions().find(b=>b.x===-82&&b.z===-30);
 assert.ok(desk);assert.ok(Math.abs(S.x-desk.x)+.31<desk.hx&&Math.abs(S.z-desk.z)+.31<desk.hz);
 assert.equal(areaAt(S.x,S.z),'securite');assert.equal(camera.root.children.length,1);
 const console=INTERACTIONS.find(i=>i.id==='surveillance');
 assert.ok(Math.hypot(console.x-S.x,console.z-S.z)>console.radius);
 assert.ok(camera.snapshot().batches>0);camera.dispose();assert.equal(scene.children.length,0);
});

test('Vigie warns visibly but only while powered, does not shoot and resets on checkpoint restore',()=>{
 const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal());game.reset();
 Object.assign(game.player,{x:-80.3,z:-24.6,elevation:0});
 assert.ok(janusCameraSees(game));
 const warnings=[],scene=new T.Scene(),cam=createJanusCamera(T,scene,{notice:s=>warnings.push(s)});
 assert.equal(cam.snapshot().visible,false);
 cam.update(game,{sector:'securite',active:true});
 assert.equal(cam.snapshot().network,true);assert.equal(cam.snapshot().detected,true);
 assert.match(warnings[0],/REPÉRÉE/);assert.equal(game.bullets.length,0);
 const start={x:-80.1,y:1.58,z:-24.8},end={x:-78.74,y:1.99,z:-37.2};
 assert.equal(cam.hitbox(start,end,.2),null);assert.ok(cam.hitbox(start,end,1));
 cam.impact(game);cam.update(game,{sector:'securite',active:true});
 assert.equal(cam.snapshot().health,1);
 cam.impact(game);cam.update(game,{sector:'securite',active:true});
 assert.equal(cam.snapshot().network,false);assert.equal(cam.hitbox(start,end,1),null);
 cam.reset();cam.update(game,{sector:'securite',active:false});
 assert.deepEqual(warnings.length,2);assert.equal(cam.snapshot().health,2);assert.equal(cam.snapshot().network,false);
 cam.update(game,{sector:'archives',active:false});assert.equal(cam.hitbox(start,end,1),null);cam.dispose();
});

test('line of sight respects scenery, range and camera facing',()=>{
 const game={player:{x:-80.3,z:-24.6,elevation:0},blocked:()=>true};
 assert.equal(janusCameraSees(game),false);game.blocked=()=>false;
 assert.equal(janusCameraSees(game),true);game.player.z=-34;
 assert.equal(janusCameraSees(game),false);game.player.z=-18;
 assert.equal(janusCameraSees(game),false);
});
