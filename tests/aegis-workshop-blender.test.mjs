import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {loadAegisWorkshopKit,ATELIER_BYTES,ATELIER_PARTS} from '../dist/aegis-workshop-blender.js';

test('Blender workshop kit is compact and has four complete assemblies',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/atelier.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,ATELIER_BYTES);
 assert.ok(packed.length<38_000);
 const kit=await loadAegisWorkshopKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,4);assert.ok(kit.stats().triangles<2600);
 kit.dispose();
});

test('static workshop parts batch across two screens without mutating interactive nodes',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/atelier.glb.gz',import.meta.url)));
 const kit=await loadAegisWorkshopKit(async()=>new Uint8Array(raw));
 const root=new T.Group(),t=new T.Group(),mount=new T.Group(),screen=new T.Group(),stand=new T.Group();
 root.position.z=8;
 mount.add(screen);screen.position.y=.27;screen.rotation.x=-.48;
 root.add(t,mount,stand);
 const another=mount.clone();another.position.x=1.1;root.add(another);
 const nodes=[t,mount,screen,stand,another,another.children[0]], before=nodes.map(n=>n.position.toArray());
 const placements=nodes.map((n,i)=>[ATELIER_PARTS[[0,1,2,3,1,2][i]],n]);
 const finishes=Object.fromEntries(['Graphite','Steel','Blanket','Accent'].map(n=>[n,new T.MeshStandardMaterial()]));
 const active=kit.mount(T,root,placements,finishes,{low:true});
 assert.equal(active.assemblies,6);assert.equal(active.batches,4);assert.ok(active.triangles<4200);
 assert.deepEqual(nodes.map(n=>n.position.toArray()),before);
 assert.ok(root.children.filter(n=>n.isMesh).every(m=>m.receiveShadow&&!m.castShadow));
 const bounds=new T.Box3().setFromObject(root);assert.ok(bounds.max.y<.80&&bounds.min.y>=0&&bounds.min.z>7.72&&bounds.max.z<8.24);
 kit.dispose();
 assert.ok(root.children.find(n=>n.isMesh).geometry.attributes.position.count>0);
 for(const g of active.geometries)g.dispose();for(const m of Object.values(finishes))m.dispose();
});
