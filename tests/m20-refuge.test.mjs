import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {parsePWM} from '../dist/blender-models.js';
import {chapterSpaces,createTraversal,buildCollisions,START,GATES,DEVICES} from '../dist/m20-layout.js';
import {planM20Refuge,refugeCollisions,refugeSpacePlan} from '../dist/m20-refuge.js';

const spaces=chapterSpaces(),plan=planM20Refuge(spaces),movement=buildCollisions(['s0-1']);
test('the radio booth swaps one old desk for three bounded, walkable furnishings',()=>{
 assert.equal(plan.room.title,'LOGISTIQUE / TRANSMISSIONS');
 assert.equal(refugeSpacePlan(spaces).furniture.length,spaces.furniture.length-1);
 assert.ok(!movement.some(c=>c.id?.startsWith(plan.replaces+'-part')));
 assert.equal(refugeCollisions(spaces).length,3);
 assert.deepEqual(movement.filter(c=>c.kind==='refuge-furniture'),refugeCollisions(spaces));
 for(const p of plan.furniture){
  assert.ok(Math.abs(p.x-plan.room.x)+p.w/2<plan.room.w/2-.12);
  assert.ok(Math.abs(p.z-plan.room.z)+p.d/2<plan.room.d/2-.12);
 }
 const t=createTraversal();
 function walk(a,b){
  for(let i=0;i<=100;i++){
   const k=i/100,x=a[0]+(b[0]-a[0])*k,z=a[1]+(b[1]-a[1])*k;
   assert.equal(t.height(x,z),12);
   assert.ok(!movement.some(c=>c.y<13.7&&c.y+c.height>12.04&&
     Math.hypot(Math.max(0,Math.abs(c.x-x)-c.hx),Math.max(0,Math.abs(c.z-z)-c.hz))<.32), x+','+z);
  }
 }
 const path=[[-142.7,99.004],[-145.6,99.004],[-147.45,99.004],[-147.45,100.60],[-148.65,100.60]];
 for(let i=1;i<path.length;i++){walk(path[i-1],path[i]);walk(path[i],path[i-1]);}
 walk([START.x,START.z],[-140,94]);assert.ok(DEVICES.some(p=>p.id==='s0-1')||GATES.some(g=>g.after==='s0-1'));
});
test('actual movement solver enters and exits the booth without jumping',()=>{
 const game=new ArenaGame([],()=>.5,{...createTraversal(),navigation:null});
 game.mode='campaign';game.nextWave=Infinity;game.obstacles=movement;
 Object.assign(game.player,{x:-142.7,z:99.004,elevation:12,grounded:true,verticalSpeed:0});
 for(const [x,z] of [[-145.6,99.004],[-147.45,99.004],[-147.45,100.60],[-148.65,100.60],[-147.45,100.60],[-147.45,99.004],[-142.7,99.004]]){
  for(let f=0;f<420;f++){
   const dx=x-game.player.x,dz=z-game.player.z,dist=Math.hypot(dx,dz);
   if(dist<.20)break;
   const yaw=Math.atan2(-dx,-dz);
   game.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
   assert.ok(game.player.grounded&&Math.abs(game.player.elevation-12)<.03);
  }
  assert.ok(Math.hypot(x-game.player.x,z-game.player.z)<.20,'waypoint '+x+','+z);
 }
});
test('all Blender models fit their rotated footprints and stay lightweight',()=>{
 let tri=0,bytes=0;
 for(const p of plan.furniture){
  const packed=readFileSync(new URL('../dist/assets/m20/refuge-'+p.name+'.pwm.gz',import.meta.url));
  const raw=gunzipSync(packed);
  const model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  assert.ok(model.triangles>150&&model.triangles<2100);
  tri+=model.triangles; bytes+=packed.length;
  for(const m of model.primitives){
   const pos=m.geometry.attributes.position;
   for(let i=0;i<pos.count;i++){
    assert.ok(Math.abs(pos.getX(i))<=p.d/2+.001);
    assert.ok(Math.abs(pos.getZ(i))<=p.w/2+.001);
    assert.ok(pos.getY(i)>=-.001&&pos.getY(i)<=p.h+.001);
   }
   m.geometry.dispose();
  }
 }
 assert.ok(tri<4600&&bytes<56000);
});
