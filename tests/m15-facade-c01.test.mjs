import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {C01,c01Collisions,createC01Facade} from '../dist/m15-facade-c01.js';
import {groundSample,createTraversal,ACCESS_DOOR,START,buildCollisions} from '../dist/m15-layout.js';
import {m15WorldCollisions} from '../dist/m15-environment.js';

test('the C-01 exterior is a geometric envelope with one zone sign, not an image',()=>{
 const scene=new T.Scene(),base=new T.MeshStandardMaterial(),titles=[];
 const facade=createC01Facade(T,{root:scene,light:()=>{},grade_metal:base,groundAt:groundSample,
  sign:(name)=>{titles.push(name);return new T.Group();},compact:true});
 assert.deepEqual(titles,['LABORATOIRE C‑01']);
 assert.ok(facade.stats().triangles<16000&&facade.stats().batches===10);
 assert.equal(facade.stats().window,true);assert.equal(facade.stats().dishes,2);assert.equal(facade.stats().facadeDetails,true);
 assert.ok(new T.Box3().setFromObject(facade.root).max.y>38);
 facade.dispose();base.dispose();assert.equal(scene.children.length,0);
});
test('the player can cross the new tunnel on the original entrance axis',()=>{
 const solids=c01Collisions(),real=buildCollisions();
 for(const c of solids)assert.deepEqual(real.find(v=>v.id===c.id),c);
 const game=new ArenaGame(m15WorldCollisions(),()=>.5,createTraversal());game.reset();
 game.toSpawn=0;game.nextWave=Infinity;game.invulnerable=1e9;
 Object.assign(game.player,START,{elevation:START.y,verticalSpeed:0,grounded:true});
 for(let i=0;i<1200&&game.player.z>91.2;i++)game.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
 assert.ok(Math.abs(game.player.x-C01.x)<.001);
 assert.ok(game.player.z<=91.28&&game.player.z>ACCESS_DOOR.fixed);
 assert.ok(Math.abs(game.player.elevation-8)<.03);
});
