import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m20-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {parsePWM} from '../dist/blender-models.js';
import {dawnShot} from '../dist/m20-dawn-cradle.js';
import {planDawnPause,dawnPauseCollisions} from '../dist/m20-dawn-terrace.js';

const floor=L.FLOORS.find(f=>f.id==='sector-8'),plans=planDawnPause(floor),collisions=L.buildCollisions(['s7-2']);
test('both rest spaces are grounded, outside the objectives, camera lane and existing equipment',()=>{
 const added=dawnPauseCollisions(floor),others=collisions.filter(o=>o.kind!=='dawn-terrace-furniture');
 assert.deepEqual(plans.map(s=>s.id),['ouest','est']);
 assert.deepEqual(collisions.filter(o=>o.kind==='dawn-terrace-furniture'),added);
 const ep=L.MACHINES.find(p=>p.id==='final-feature');
 for(const p of added){
  assert.ok(p.x-p.hx>floor.x1&&p.x+p.hx<floor.x2&&p.z-p.hz>floor.z1&&p.z+p.hz<floor.z2);
  assert.equal(L.groundSample(p.x,p.z),floor.height);
  assert.ok(p.height<1);
  assert.ok(!others.some(o=>o.y<p.y+p.height&&p.y<o.y+o.height&&Math.abs(o.x-p.x)<o.hx+p.hx+.08&&Math.abs(o.z-p.z)<o.hz+p.hz+.08),p.id);
  for(const time of [0,2,4,6,9,15]){
   const s=dawnShot(time);
   for(let i=0;i<32;i++){
    const t=i/31,x=ep.x+s.x*t,z=ep.z+s.z*t;
    assert.ok(Math.abs(x-p.x)>p.hx+.45||Math.abs(z-p.z)>p.hz+.45,p.id);
   }
  }
  for(const q of L.INTERACTIONS.filter(q=>['s8-0','extract'].includes(q.id)))
   assert.ok(Math.hypot(p.x-q.x,p.z-q.z)>8,p.id);
 }
});
test('both banks are reachable and player movement back to the original axis remains grounded',()=>{
 const g=new ArenaGame([],()=>.5,{...L.createTraversal(),navigation:null});
 g.mode='campaign';g.nextWave=Infinity;g.obstacles=collisions;
 Object.assign(g.player,{x:105,z:-130,elevation:12,grounded:true,verticalSpeed:0});
 for(const [x,z] of [[105,-138],[94.5,-138],[94.5,-144.35],[95.7,-144.35],[94.5,-144.35],[94.5,-138],[105,-138],[113,-130],[120,-130],[120,-137.8],[120,-130],[105,-130],[105,-123]]){
  for(let f=0;f<450;f++){
   const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
   if(dist<.22)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
   assert.ok(g.player.grounded&&Math.abs(g.player.elevation-12)<.03);
  }
  assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.22,x+','+z);
 }
});
test('the two Blender models fit their envelopes and share small downloads',()=>{
 let bytes=0,triangles=0;
 for(const p of plans[0].models){
  const packed=readFileSync(new URL('../dist/assets/m20/aube-'+p.name+'.pwm.gz',import.meta.url));
  const raw=gunzipSync(packed),model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  bytes+=packed.length;triangles+=model.triangles;
  for(const m of model.primitives){
   const v=m.geometry.attributes.position;
   for(let i=0;i<v.count;i++){
    assert.ok(Math.abs(v.getX(i))<=p.width/2+.001);
    assert.ok(Math.abs(v.getZ(i))<=p.depth/2+.001);
    assert.ok(v.getY(i)>=-.001&&v.getY(i)<=p.h+.001);
   }
   m.geometry.dispose();
  }
 }
 assert.ok(bytes<22_000&&triangles<1700);
});

test('mountain runoff drains cover the south rim only, with no lip or objective obstruction',async()=>{
 const {renderDawnDrainage}=await import('../dist/m20-dawn-terrace.js');
 const f={id:'sector-8',x1:83,x2:127,z1:-152,z2:-108,height:12}, calls=[];
 const r=renderDawnDrainage(f,{box:(...a)=>calls.push(a)});
 assert.equal(r.runs,2);assert.ok(r.grates>25);
 assert.ok(calls.every(([x,y,z,w,h,d])=>x-w/2>f.x1&&x+w/2<f.x2&&z-d/2>f.z1&&z+d/2<f.z1+2.2&&y+h/2<12.12));
});
