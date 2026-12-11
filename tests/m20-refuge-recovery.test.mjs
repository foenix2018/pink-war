import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m20-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {parsePWM} from '../dist/blender-models.js';
import {recoveryPlans,recoveryCollisions} from '../dist/m20-refuge-recovery.js';

const floor=L.FLOORS.find(f=>f.id==='sector-0');
const places=recoveryPlans(floor),added=recoveryCollisions(floor),all=L.buildCollisions(['s0-1']);

test('the recovery bay takes only clear grounded floor and preserves the radio and through route',()=>{
 assert.equal(places.length,4);
 assert.equal(all.filter(o=>o.kind==='refuge-recovery-furniture').length,4);
 for(const p of added){
  assert.equal(L.groundSample(p.x,p.z),12);
  assert.ok(p.x-p.hx>floor.x1&&p.x+p.hx<floor.x2&&p.z-p.hz>floor.z1&&p.z+p.hz<floor.z2);
  assert.ok(!all.some(o=>o.id!==p.id&&o.y<p.y+p.height&&p.y<o.y+o.height&&Math.abs(o.x-p.x)<o.hx+p.hx+.09&&Math.abs(o.z-p.z)<o.hz+p.hz+.09),p.id);
 }
 const game=new ArenaGame([],()=>.5,{...L.createTraversal(),navigation:null});
 game.mode='campaign';game.nextWave=Infinity;game.obstacles=all;
 Object.assign(game.player,{x:-140,z:125,elevation:12,grounded:true,verticalSpeed:0});
 for(const [x,z] of [[-140,122],[-140,115],[-129,115],[-128.8,123],[-126.5,124.5],[-125.5,125.3],[-126.5,124.5],[-128.8,123],[-129,115],[-140,115],[-140,100]]){
  for(let f=0;f<1600;f++){
   const dx=x-game.player.x,dz=z-game.player.z,dist=Math.hypot(dx,dz);
   if(dist<.27)break;
   const yaw=Math.atan2(-dx,-dz);
   game.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
   assert.ok(game.player.grounded&&Math.abs(game.player.elevation-12)<.03);
  }
  assert.ok(Math.hypot(x-game.player.x,z-game.player.z)<.27,x+','+z);
 }
});
test('both Blender meshes fit their colliders and share a small download',()=>{
 let bytes=0,triangles=0;
 for(const p of new Map(places.map(p=>[p.model,p])).values()){
  const zip=readFileSync(new URL('../dist/assets/m20/refuge-'+p.model+'.pwm.gz',import.meta.url));
  const raw=gunzipSync(zip),m=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  bytes+=zip.length;triangles+=m.triangles;
  for(const a of m.primitives){
   const b=a.geometry.attributes.position;
   for(let i=0;i<b.count;i++){
    assert.ok(Math.abs(b.getX(i))<=p.w/2+.001);
    assert.ok(b.getY(i)>=-.001&&b.getY(i)<=p.h+.001);
    assert.ok(Math.abs(b.getZ(i))<=p.d/2+.001);
   }
   a.geometry.dispose();
  }
 }
 assert.ok(bytes<24_000&&triangles<2200);
});
