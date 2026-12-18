import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m13-layout.js';
import {isM13WatchLandingProp255} from '../dist/m13-palier-surveillance-v255.js';

test('cabinet and crate coordinates retain stable collision extents',()=>{
 const p=[...L.ANNEX_PROPS,...L.DRESS_PROPS].filter(f=>isM13WatchLandingProp255(f.id));
 assert.deepEqual(p.map(x=>[x.x,x.y,x.z]),[[-157,14,59],[-139,14,59],[-145,14,69]]);
 const collision=L.buildCollisions();
 for(const x of p)assert.ok(collision.some(b=>b.kind===x.id&&b.x===x.x&&b.z===x.z&&b.hx===x.w/2&&b.hz===x.d/2));
});
test('from the arrival of the west ramp the character reaches both surveillance objectives and returns',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 Object.assign(game.player,{x:-133.5,z:64,elevation:14,grounded:true,verticalSpeed:0});
 for(const x of [-148,-156,-148,-133.5]){
  for(let f=0;f<620;f++){
   const dx=x-game.player.x;
   if(Math.abs(dx)<.16)break;
   const yaw=Math.atan2(-dx,0);
   game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dx)*2.7),yaw,moveYaw:yaw});
  }
  assert.ok(Math.abs(game.player.x-x)<.25,[x,game.player.x,game.player.elevation]);
  assert.ok(Math.abs(game.player.elevation-14)<.035,[x,game.player.elevation]);
 }
});
test('Blender meshes preserve the independent compact profile and a discrete sign lot',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit255/palier-surveillance-v255'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<11000);const glb=gunzipSync(buf);assert.ok(glb.length<75000);
  const model=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const p=model.meshes.flatMap(m=>m.primitives);
  assert.equal(model.materials.length,5);
  assert.ok(model.materials.some(m=>/Signal du poste/.test(m.name)));
  assert.ok(p.reduce((a,b)=>a+model.accessors[b.indices].count/3,0)<650);
 }
});
