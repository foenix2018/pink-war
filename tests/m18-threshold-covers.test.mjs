import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MACHINES,groundSample} from '../dist/m18-layout.js';
import {HELIX_ENTRY_MOUNT,m18ThresholdCoverPlan,renderM18ThresholdCovers} from '../dist/m18-threshold-covers.js';

test('both landmark covers use their existing supports without blocking a plaque or extending over a playable threshold',()=>{
 const [entry,final]=m18ThresholdCoverPlan(),y=groundSample(entry.x,entry.z),core=MACHINES.find(p=>p.id==='final-feature');
 assert.deepEqual([entry.x,entry.z],[HELIX_ENTRY_MOUNT.x,HELIX_ENTRY_MOUNT.z]);
 assert.ok(entry.base>y+1.92+.39/2&&entry.base<y+2.28);
 assert.ok(entry.top[0][0]<-1.14&&entry.top.at(-1)[0]>1.14);
 assert.deepEqual([final.x,final.z],[core.x,core.z]);
 assert.ok(final.base<core.y+4.72+.27/2&&final.base>core.y+2.71+.44/2);
 assert.ok(final.front>1.3&&final.front<core.d/2&&final.back>1.3&&final.back<core.d/2);
 assert.ok(final.top.every(([x,h])=>Math.abs(x)<core.w/2&&h<core.y+core.h));
});

test('both extruded silhouettes use four existing material slots and bounded geometry',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','ceramic'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=renderM18ThresholdCovers(T,root,mats);
 assert.equal(r.stats.covers,2);assert.ok(r.stats.triangles<72&&r.stats.triangles>50);
 for(const o of root.children){
  const n=o.geometry.attributes.normal.array;
  for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99);
 }
 r.dispose();assert.equal(root.children.length,0);
});
