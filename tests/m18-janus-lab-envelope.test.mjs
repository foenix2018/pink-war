import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {janusLabEnvelopes,renderJanusLabEnvelopes} from '../dist/m18-janus-lab-envelope.js';

test('both JANUS claddings use the inside of the actual walls, stop before the opening, and fit under the slab',()=>{
 const spaces=L.chapterSpaces();
 const plans=janusLabEnvelopes(spaces.rooms);
 assert.equal(plans.length,2);
 for(const p of plans){
  const rear=spaces.walls.find(w=>w.id===p.id+'-back');
  const slab=spaces.walls.find(w=>w.id===p.id+'-ceiling');
  assert.ok(Math.abs(p.rear-(rear.x+p.dir*rear.w*.5))<1e-8);
  assert.ok(Math.abs(p.finY-slab.y)<1e-8);
  assert.ok((p.door.x-p.edge)*p.dir>.63);
  assert.equal(p.door.z,p.z);
  assert.ok(p.endZ<p.d*.5);
 }
 const root=new T.Group(),mats=Object.fromEntries(['copper','steel','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const lights=[];
 const a=renderJanusLabEnvelopes(T,root,spaces.rooms,mats,{compact:true,light:(...t)=>lights.push(t)});
 assert.equal(a.stats.rooms,2);assert.equal(a.stats.panels,60);assert.equal(a.stats.fixtures,4);
 assert.ok(a.stats.triangles<18000);
 assert.equal(lights.length,2);assert.notEqual(lights[0][3],lights[1][3]);
 assert.ok(lights.every((q,i)=>q[1]<plans[i].finY&&q[1]>plans[i].y+3));
 a.dispose();assert.equal(root.children.length,0);
});
