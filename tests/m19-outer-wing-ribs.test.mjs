import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {WALLS,ROOMS,buildCollisions} from '../dist/m19-layout.js';
import {planM19OuterWingRibs,attachM19OuterWingRibs} from '../dist/m19-outer-wing-ribs.js';
const plans=planM19OuterWingRibs(WALLS);
test('the four upper surfaces differ by wing and leave ten metre access gaps clear',()=>{
 assert.deepEqual(plans.map(p=>p.id),['ring','ring','hall','hall']);
 assert.notDeepEqual(plans[0].heights,plans[2].heights);
 for(const p of plans){
  const room=ROOMS.find(r=>r.id===(p.id==='ring'?'sector-1':'sector-5'));
  assert.ok(p.front<room.z+room.d/2+p.w.d/2);
  assert.ok(Math.abs(p.w.x-room.x)-p.half>=5.3);
  assert.ok(p.heights.every(([y,d])=>y>2.65&&y<p.w.h-.40&&d>=0&&d<=1));
 }
});
test('four facade forms use shared material surfaces with no collision or portal changes',()=>{
 const root=new T.Group(),M=Object.fromEntries(['steel','dark','paint','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM19OuterWingRibs(T,WALLS,{mats:M,mesh(g,m){const obj=new T.Mesh(g,m);root.add(obj);return obj;}});
 assert.deepEqual(p.stats,{facades:4,triangles:240,batches:4});
 for(const m of root.children){
  const v=m.geometry.attributes.normal.array;
  for(let i=2;i<v.length;i+=3)assert.ok(v[i]>0);
 }
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
