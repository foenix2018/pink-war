import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {APARTMENT_V3_FIXTURES} from '../dist/aegis-apartment-v3.js';
import {createApartmentV3Art} from '../dist/aegis-apartment-v3-art.js';
import {loadAegisSuiteKit,SUITE_GLB_BYTES,SUITE_BLENDER_SIZES,suiteModelId} from '../dist/aegis-suite-blender.js';

const compressed=readFileSync(new URL('../dist/assets/aegis-blender/suites.glb.gz',import.meta.url));
const raw=gunzipSync(compressed);
const read=async()=>new Uint8Array(raw);
test('seven Blender suites assemblies share a compact texture-free GLB',()=>{
 assert.ok(compressed.length<185_000);assert.equal(raw.length,SUITE_GLB_BYTES);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 assert.equal(j.images,undefined);assert.equal(j.scenes[0].nodes.length,7);
 assert.deepEqual(j.scenes[0].nodes.map(i=>j.nodes[i].name),Object.keys(SUITE_BLENDER_SIZES));
 for(const m of j.meshes)assert.equal(m.primitives.length,1);
});
test('all 16 original anchors receive Blender geometry inside the furniture footprints',async()=>{
 const kit=await loadAegisSuiteKit({read});
 const peaks={bed:1.2,night:1,shower:2.08,vanity:1.82,wc:.90,wardrobe:2.27};
 const tags=new Set();
 for(const f of APARTMENT_V3_FIXTURES){
  const box=new T.Box3();let triangles=0;
  assert.equal(kit.append(f,name=>name,(material,g)=>{
   tags.add(material);g.computeBoundingBox();box.union(g.boundingBox);
   triangles+=(g.index?.count??g.attributes.position.count)/3;g.dispose();
  }),true);
  assert.ok(triangles>=500&&triangles<3200,suiteModelId(f)+': '+triangles);
  assert.ok(box.min.x>=-f.w/2-.022&&box.max.x<=f.w/2+.022,JSON.stringify([f.kind,box]));
  assert.ok(box.min.z>=-f.d/2-.031&&box.max.z<=f.d/2+.041,JSON.stringify([f.kind,box]));
  assert.ok(box.min.y>=-.008&&box.max.y<=peaks[f.kind],JSON.stringify([f.kind,box]));
 }
 assert.ok(tags.has('BathGlass')&&tags.has('Blanket')&&tags.has('Mirror'));kit.dispose();
});
test('actual apartment assembly keeps its batching, with a complete procedural fallback',async()=>{
 const mat=new T.MeshStandardMaterial(),materials=new Map(['Béton sombre','Cadres anthracite','Métal brossé'].map(k=>[k,mat]));
 const baseline=createApartmentV3Art(T,materials,{low:true}),kit=await loadAegisSuiteKit({read});
 const actual=createApartmentV3Art(T,materials,{low:true,suiteKit:kit});kit.dispose();
 assert.equal(baseline.stats().blenderFixtures,0);assert.equal(actual.stats().blenderFixtures,16);
 assert.ok(actual.stats().batches<=baseline.stats().batches,JSON.stringify([baseline.stats(),actual.stats()]));
 assert.ok(actual.stats().triangles<=26_000,JSON.stringify([baseline.stats(),actual.stats()]));
 baseline.dispose();actual.dispose();mat.dispose();
});
