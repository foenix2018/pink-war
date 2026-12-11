import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {parsePWM} from '../dist/blender-models.js';
import {chapterSpaces,createTraversal,buildCollisions} from '../dist/m20-layout.js';
import {planM20Gallery,gallerySpacePlan,galleryCollisions} from '../dist/m20-gallery-workrooms.js';

const spaces=chapterSpaces(),plans=planM20Gallery(spaces),colliders=buildCollisions(['s0-1','s1-1']);

test('the two technical rooms have distinct equipment within the original walls',()=>{
 assert.deepEqual(plans.map(p=>p.room.title),['CONTRÔLE / MAINTENANCE','POSTE TECHNIQUE']);
 assert.equal(gallerySpacePlan(spaces).furniture.length,spaces.furniture.length-2);
 assert.deepEqual(colliders.filter(c=>c.kind==='gallery-furniture'),galleryCollisions(spaces));
 for(const p of plans){
  assert.ok(!colliders.some(c=>c.id?.startsWith(p.replaces+'-part-')));
  for(const f of p.furniture){
   assert.ok(Math.abs(f.x-p.room.x)+f.w/2<=p.room.w/2-.12);
   assert.ok(Math.abs(f.z-p.room.z)+f.d/2<=p.room.d/2-.12);
  }
 }
});

test('all four authored models fit the rotated collision footprints and download budget',()=>{
 let triangles=0,bytes=0;
 for(const p of plans.flatMap(s=>s.furniture)){
  const packed=readFileSync(new URL('../dist/assets/m20/galerie-'+p.name+'.pwm.gz',import.meta.url));
  const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  assert.ok(model.triangles>150&&model.triangles<=1800);
  bytes+=packed.byteLength;triangles+=model.triangles;
  for(const m of model.primitives){
   const v=m.geometry.attributes.position;
   for(let i=0;i<v.count;i++){
    assert.ok(Math.abs(v.getX(i))<=p.localW/2+.001,p.id);
    assert.ok(Math.abs(v.getZ(i))<=p.localD/2+.001,p.id);
    assert.ok(v.getY(i)>=-.001&&v.getY(i)<=p.h+.001,p.id);
   }
   m.geometry.dispose();
  }
 }
 assert.ok(bytes<45_000&&triangles<4000);
});

test('both rooms admit an unassisted round trip through the original doors',()=>{
 for(const p of plans){
  const sx=Math.round(Math.sin(p.yaw)),cz=Math.round(Math.cos(p.yaw)),at=(u,n)=>({
   x:p.room.x+u*cz+n*sx,z:p.room.z-u*sx+n*cz,
  });
  const g=new ArenaGame([],()=>.5,{...createTraversal(),navigation:null});
  g.mode='campaign';g.nextWave=Infinity;g.obstacles=colliders;
  const start=at(0,p.depth/2+.62);
  Object.assign(g.player,{...start,elevation:12,grounded:true,verticalSpeed:0});
  for(const q of [at(0,p.depth*.15),at(0,-1.1),at(-1.63,-1.1),at(1.57,-1.1),at(0,.65),start]){
   for(let i=0;i<360;i++){
    const dx=q.x-g.player.x,dz=q.z-g.player.z,dist=Math.hypot(dx,dz);
    if(dist<.20)break;
    const yaw=Math.atan2(-dx,-dz);
    g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
    assert.ok(g.player.grounded&&Math.abs(g.player.elevation-12)<.03);
   }
   assert.ok(Math.hypot(q.x-g.player.x,q.z-g.player.z)<.20,p.room.id+' '+q.x+','+q.z);
  }
 }
});
