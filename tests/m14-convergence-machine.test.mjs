import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {MACHINES,OBJECTIVE_STATIONS,buildCollisions} from '../dist/m14-layout.js';
import {CONVERGENCE_MACHINE_ORIGIN as origin,convergenceArcGeometry,convergenceMachineState,createConvergenceMachine} from '../dist/m14-convergence-machine.js';

test('a gimbal arc has capped thickness and finite facet normals',()=>{
 const g=convergenceArcGeometry(T,3,.2,.3,.1,1.3,12);
 g.computeBoundingBox();
 assert.equal(g.attributes.position.count/3,12*8+4);
 assert.ok(g.boundingBox.min.z<-.14&&g.boundingBox.max.z>.14);
 assert.ok([...g.attributes.normal.array].every(Number.isFinite));
 g.dispose();
});

test('both visual profiles remain inside the existing machine collider and out of the console approaches',()=>{
 for(const compact of [false,true]){
  const placeholder=MACHINES.find(a=>a.id==='brain'),core=buildCollisions().find(a=>a.kind==='brain');
  assert.equal(placeholder.x,origin.x);assert.equal(core.z,origin.z);
  const scene=new T.Scene(),mats=Object.fromEntries(['steel','dark','copper'].map(n=>[n,new T.MeshStandardMaterial()]));
  const art=createConvergenceMachine(T,scene,mats,{compact});
  for(let i=0;i<32;i++)art.update(.04);
  const machine=new T.Box3().setFromObject(scene,true);
  assert.ok(machine.min.x>core.x-core.hx&&machine.max.x<core.x+core.hx);
  assert.ok(machine.min.y>core.y&&machine.max.y<core.y+core.height);
  assert.ok(machine.min.z>core.z-core.hz&&machine.max.z<core.z+core.hz);
  for(const id of ['pink','disrupt'])assert.ok(OBJECTIVE_STATIONS.find(o=>o.id===id).z>machine.max.z+2);
  assert.ok(art.stats().batches<=15&&art.stats().triangles<=(compact?4500:6800));
  art.dispose();assert.equal(scene.children.length,0);
  for(const m of Object.values(mats))m.dispose();
 }
});

test('coupling, interruption and reduced motion affect visual state without a geometry rebuild',()=>{
 const scene=new T.Group(),m=new T.MeshStandardMaterial(),art=createConvergenceMachine(T,scene,{dark:m,steel:m},{compact:true});
 assert.equal(convergenceMachineState(), 'idle');
 const count=art.stats().triangles;
 art.setState(true,false);assert.equal(art.stats().state,'linked');
 art.update(.05,true);assert.equal(art.stats().angle,0);
 art.update(.05,false);const speed=art.stats().angle;assert.ok(speed>.009);
 art.setState(true,true);art.update(.05,false);
 assert.equal(art.stats().state,'perturbed');
 assert.ok(art.stats().angle-speed<speed);
 assert.equal(art.stats().triangles,count);
 art.dispose();m.dispose();
});
