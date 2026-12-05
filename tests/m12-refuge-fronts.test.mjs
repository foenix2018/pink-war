import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BUILDINGS,LOCKED_BUILDINGS,buildCollisions} from '../dist/m12-layout.js';
import {refugeFacadePlates} from '../dist/m12-refuge-plates.js';
import {M12_FRONT_RECESS,planM12RefugeFront,attachM12RefugeFronts} from '../dist/m12-refuge-fronts.js';

const plans=LOCKED_BUILDINGS.map(b=>planM12RefugeFront(b,()=>.93));
test('the remaining closed facades keep their solid bodies and physical signs',()=>{
 const signs=refugeFacadePlates(BUILDINGS);
 assert.equal(plans.length,13);
 for(const [i,p] of plans.entries()){
  assert.ok(p.door.high<p.h-.455&&p.door.low>.677);
  for(const s of p.slots){
   assert.ok(Math.abs(s.u)+s.w/2<p.w/2-.23);
   assert.ok(s.high<p.h-.455);
   assert.ok(s.low>=p.door.high+.1||Math.abs(s.u)>(s.w+p.door.w)/2+.11);
   const sign=signs.find(m=>m.index===i+1&&m.face==='south');
   if(sign)assert.ok(s.high<sign.y-p.y-.32||s.low>sign.y-p.y+.32||Math.abs(s.u-sign.along)>(s.w+sign.w)/2+.08);
  }
  assert.ok(p.slots.some(s=>s.cut>=.13));
 }
 assert.ok(M12_FRONT_RECESS>=.4);
});

test('the front consumes the same draws as the authored window row and retains intact lighting in other areas',()=>{
 for(const b of BUILDINGS){
  const [x,z,y,w,d,h]=b;let n=0,count=0;
  planM12RefugeFront(b,()=>{n++;return .6;});
  for(let xx=x-w/2+.7;xx<x+w/2-.45;xx+=2.4)for(let yy=y+2.35;yy<y+h-.6;yy+=2.65)count++;
  assert.equal(n,count);
 }
});
test('a ray passes through a real masonry aperture then stops on the recessed pane',()=>{
 const mats=Object.fromEntries(['concrete','steel','dark','glass','warm'].map(k=>[k,new T.MeshBasicMaterial()]));
 const root=new T.Group(),start=JSON.stringify(buildCollisions()),stats=attachM12RefugeFronts(T,plans,{mats,mesh(g,m){const o=new T.Mesh(g,m);root.add(o);return o;}});
 assert.equal(stats.buildings,13);assert.ok(stats.windows>42);assert.equal(stats.batches,4);
 assert.ok(stats.triangles<2100);
 const p=plans[0],slot=p.slots[0],x=p.x+slot.u+.15,y=p.y+(slot.low+slot.high)/2;
 const ray=new T.Raycaster(new T.Vector3(x,y,p.z+1),new T.Vector3(0,0,-1));
 const hit=ray.intersectObjects(root.children)[0];
 assert.ok(hit&&hit.object.material===mats.warm);
 assert.ok(hit.point.z<p.z-.25&&hit.point.z>p.z-.43);
 assert.equal(JSON.stringify(buildCollisions()),start);
});
