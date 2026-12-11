import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {archiveRackFeeds,createM13ArchiveWiring} from '../dist/m13-archive-wiring.js';

const asset=await readFile(new URL('../dist/assets/m13/archive-wiring.pwm.gz',import.meta.url));
test('archives: all eight original racks feed into close, non-walkable ceiling routes',()=>{
 const sites=archiveRackFeeds(L);
 assert.equal(sites.length,4);
 for(const s of sites){
  assert.deepEqual(s.racks.map(r=>r.z-s.z),[-3.5,3.5]);
  assert.ok(s.racks.every(r=>r.x===s.x&&r.y===s.y&&r.h===3.8));
  for(const [i,dz] of [-4.25,2.75].entries()){
   const r=s.racks[i];assert.ok(Math.abs((s.z+dz)-r.z)+.22<r.d/2);
  }
  assert.ok(s.y+3.62>L.Y+3.5);
 }
});
test('archives: actual Blender mesh touches the slab and cabinet while remaining four draw batches',async()=>{
 const root=new T.Group(),mats={steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()};
 const a=createM13ArchiveWiring(T,root,L,mats,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>Uint8Array.from(asset).buffer})});
 assert.equal(await a.ready,true);const s=a.stats();assert.equal(s.mode,'blender');assert.equal(s.batches,4);assert.equal(s.lights,0);assert.ok(s.bytes<23000);assert.ok(s.triangles<=7600);
 const b=new T.Box3().setFromObject(root);assert.ok(b.max.y>=L.Y+8&&b.max.y<L.Y+8.08);assert.ok(b.min.y>L.Y+3.5);
 a.dispose();assert.equal(root.children.length,0);
});
test('archives: a missing asset leaves the older physical fallback with toned down bands',async()=>{
 const a=createM13ArchiveWiring(T,new T.Group(),L,{steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()},
  {fetchImpl:async()=>({ok:false}),compact:true});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');assert.ok(a.stats().cords>=4);a.dispose();
});
test('archives: compact picks the reduced Blender mesh for all four pairs',async()=>{
 const compactAsset=await readFile(new URL('../dist/assets/m13/archive-wiring-compact.pwm.gz',import.meta.url));
 const a=createM13ArchiveWiring(T,new T.Group(),L,{steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()},
  {fetchImpl:async url=>({ok:url.pathname.endsWith('archive-wiring-compact.pwm.gz'),arrayBuffer:async()=>Uint8Array.from(compactAsset).buffer}),compact:true});
 assert.equal(await a.ready,true);assert.ok(a.stats().triangles<4400);assert.ok(a.stats().bytes<14000);assert.equal(a.stats().routes,4);
 a.dispose();
});
