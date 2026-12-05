import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {createHelixLabInstrumentation,HELIX_LAB_INSTRUMENTS,HELIX_LAB_MANIFOLD,helixLabConnections} from '../dist/m10-lab-instrumentation.js';
import {FIXTURES,INTERACTIONS,ROOMS} from '../dist/m10-layout.js';

test('three readable panels and their connections follow the original laboratory apparatus',()=>{
 const cabinet=FIXTURES.find(f=>f.kind==='paillasse'),room=ROOMS.find(r=>r.id==='laboratoires');
 assert.deepEqual(HELIX_LAB_INSTRUMENTS.map(s=>s.z),[-76,-72,-68]);
 assert.ok(HELIX_LAB_MANIFOLD.y+ .87 <room.y+4.2);
 for(const pipe of helixLabConnections()){
  const stations=HELIX_LAB_INSTRUMENTS.find(s=>s.id===pipe.id);
  assert.deepEqual(pipe.tap,[-26.75,13.17,stations.z-1.05]);
  assert.deepEqual(pipe.outlet,[HELIX_LAB_MANIFOLD.x,HELIX_LAB_MANIFOLD.y,stations.z-1.05]);
  const points=[pipe.tap,...pipe.elbows,pipe.outlet];
  for(const [x,y,z] of points){
   assert.ok(Math.abs(x-cabinet.x)<cabinet.hx&&Math.abs(z-cabinet.z)<cabinet.hz);
   assert.ok(y>room.y&&y<room.y+4.2);
   assert.ok(INTERACTIONS.every(it=>Math.hypot(x-it.x,z-it.z)>5));
  }
 }
});

test('both graphics profiles share one atlas, four meshes and no added lights',()=>{
 for(const low of [false,true]){
  const calls=[];
  const ctx=Object.fromEntries(['fillRect','fillText','beginPath','moveTo','lineTo','stroke','save','restore','translate'].map(k=>[k,(...x)=>calls.push([k,...x])]));
  const root=new T.Group();
  const model=createHelixLabInstrumentation(T,root,{low,makeCanvas:(width,height)=>({width,height,getContext:()=>ctx})});
  const group=root.children[0],faces=group.children.find(o=>o.name.startsWith('HELIX / relevés'));
  assert.ok(calls.some(([type,t])=>type==='fillText'&&t.startsWith('B02')));
  assert.equal(model.stats().instruments,3);assert.equal(model.stats().hoses,3);
  assert.equal(group.children.length,4);assert.ok(group.children.every(m=>m.isMesh));
  assert.ok(model.stats().triangles<2500);
  assert.equal(faces.geometry.getIndex().count/3,6);
  assert.ok(faces.geometry.attributes.normal.getX(0)>.99);
  assert.equal(faces.material.map.image.width,320);
  assert.equal(faces.material.map.image.height,528);
  model.dispose();assert.equal(root.children.length,0);
 }
});
