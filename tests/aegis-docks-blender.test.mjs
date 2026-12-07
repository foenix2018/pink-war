import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createCompanionDockArt,loadAegisDockKit,DOCK_BYTES} from '../dist/aegis-companion-docks.js';

test('Blender dock fittings fit both existing companion anchors and cost less geometry',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/bornes.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,DOCK_BYTES);
 assert.ok(packed.length<115_000);
 const kit=await loadAegisDockKit(async()=>new Uint8Array(raw));
 const active=createCompanionDockArt(T,new Map(),{low:true,dockKit:kit});
 const legacy=createCompanionDockArt(T,new Map(),{low:true});
 assert.deepEqual(active.snapshot().blender,{assemblies:2,batches:4});
 assert.ok(active.snapshot().triangles<legacy.snapshot().triangles,JSON.stringify([active.snapshot().triangles,legacy.snapshot().triangles]));
 const shell=active.root.children.filter(n=>n.name==='AEGIS / Blender');
 const bounds=new T.Box3();for(const mesh of shell)bounds.expandByObject(mesh);
 assert.ok(bounds.max.x<3&&bounds.min.x> -3&&bounds.min.z>6.61&&bounds.max.z<7.77&&bounds.max.y<1.65,JSON.stringify(bounds));
 kit.dispose();active.dispose();legacy.dispose();
});

test('both normal and unavailable asset modes preserve separate lift and vortex ownership',()=>{
 const fallback={mount(){throw Error('offline');}};
 for(const opts of [{low:true},{low:true,dockKit:fallback}]){
  const art=createCompanionDockArt(T,new Map(),opts);
  assert.equal(art.snapshot().blender,null);
  for(let i=1;i<=16;i++)art.update(i*.05,{x:0,z:7},'charge-cara');
  let [g,c]=art.snapshot().effects;assert.equal(g.active,false);assert.equal(c.active,true);assert.ok(c.lift>.12);assert.equal(g.lift,0);
  for(let i=17;i<=32;i++)art.update(i*.05,{x:0,z:7},'charge-gaby');
  [g,c]=art.snapshot().effects;assert.equal(g.active,true);assert.equal(c.active,false);assert.ok(g.lift>.12);assert.ok(c.lift<.015);
  art.dispose();
 }
});
