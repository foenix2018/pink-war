import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {STREET_BAYS,createStreetDressing} from '../dist/hideout-district-dressing.js';
import {DISTRICT_ENTRIES} from '../dist/hideout-district-layout.js';
test('the eight occupied facade bays leave all portal widths and the street open',()=>{
 for(const a of STREET_BAYS)for(const p of Object.values(DISTRICT_ENTRIES))if(a.z===p.z){
  const [a0,a1]=[a.x-a.w/2,a.x+a.w/2], [p0,p1]=[p.x-p.width/2,p.x+p.width/2];
  assert.ok(a1<=p0+.003||a0>=p1-.003,JSON.stringify({a0,a1,p0,p1}));
 }
 const scene=createStreetDressing(T,{low:true}),bounds=new T.Box3().setFromObject(scene.root);
 assert.ok(bounds.max.z<12.25);assert.equal(scene.snapshot().bays,8);
 const lights=scene.root.children.filter(o=>o.isPointLight);assert.equal(lights.length,2);
 assert.ok(lights.every(m=>!m.visible));
 scene.update({x:-6,z:15.3,elevation:0});assert.ok(lights.every(m=>m.visible));
 scene.update({x:0,z:8.9,elevation:0});assert.ok(lights.every(m=>!m.visible));scene.dispose();
});
