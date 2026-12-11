import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {createStaseCare,staseCareMode,staseCarePlan} from '../dist/m13-stase-care.js';
import {createM13DoorController} from '../dist/m13-motor-doors.js';

test('stase: two desks and five side modules fit the existing medical row and leave the four doors clear',()=>{
 const {bench,pod}=staseCarePlan(L),doors=createM13DoorController(L.ROOMS,L.Y).sites.filter(s=>s.id.startsWith('stase-'));
 assert.deepEqual(bench.map(p=>p.id),['stase-console','stase-console-east']);
 assert.equal(pod.length,5);assert.equal(doors.length,4);
 for(const p of pod){
  assert.ok(p.x+.23<p.t.x+p.t.w/2&&p.z+.28<p.t.z+p.t.d/2&&p.z-.46>p.t.z-p.t.d/2);
  assert.ok(p.x-.23>p.t.x-p.t.w/2);
 }
 for(const p of bench)for(const d of doors)assert.ok(Math.hypot(p.x-d.x,p.z-d.z)>6);
});
test('stase: Blender equipment matches the original positions and tracks the original release flags',async()=>{
 const root=new T.Group();
 const buffer=Uint8Array.from(await readFile(new URL('../dist/assets/m13/stase-care.pwm.gz',import.meta.url))).buffer;
 const a=createStaseCare(T,root,L,{dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()},{
  fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);
 const s=a.stats();assert.equal(s.mode,'blender');assert.equal(s.batches,11);assert.ok(s.bytes<26000);assert.ok(s.triangles<8200);
 assert.equal(staseCareMode(['stase']),'maintien');
 a.update(['stase','stase-power']);assert.equal(a.stats().state,'isolee');
 a.update(['quarantine-data']);assert.equal(a.stats().state,'liberee');
 a.update([]);assert.equal(a.stats().state,'maintien');
 a.dispose();assert.equal(root.children.length,0);
});
