import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M03_WORKSHOP_FIXTURES,M03_WORKSHOP_FIXTURE_SOLIDS} from '../dist/m03-workshop-equipment-plan.js';
import {createM03WorkshopEquipment} from '../dist/m03-workshop-equipment.js';
import {INTERACTIONS,extraObstacles} from '../dist/m03-layout.js';
import {sectorObstacles} from '../dist/m03-sector.js';
const asset=readFileSync(new URL('../dist/assets/m03-atelier-equipements.glb.gz',import.meta.url));
const raw=gunzipSync(asset),meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx-.025&&Math.abs(a.z-b.z)<a.hz+b.hz-.025;
const tick=()=>new Promise(r=>setImmediate(r));
test('the workshop furniture preserves the manifest and hydraulic-objective paths',async()=>{
 const model=await load(),obstacles=sectorObstacles(meta,extraObstacles());
 for(const [i,spec] of M03_WORKSHOP_FIXTURES.entries()){
  const hull=M03_WORKSHOP_FIXTURE_SOLIDS[i],b=new T.Box3().setFromObject(model.getObjectByName(spec.name));
  const size=b.getSize(new T.Vector3()),tol=.008;
  assert.ok(size.x<=spec.w+tol&&size.z<=spec.d+tol&&b.max.y<=spec.h+tol,JSON.stringify({name:spec.name,size,max:b.max}));
  assert.ok(!obstacles.some(o=>o.kind!==hull.kind&&(o.y||0)<hull.y+hull.height&&(o.y||0)+o.height>hull.y&&!o.walkableSurface&&overlap(hull,o)),spec.name);
  assert.ok(!INTERACTIONS.some(o=>overlap(hull,{...o,hx:1.75,hz:1.75})));
 }
});
test('a single small Blender pack replaces the fallback and tolerates a failed download',async()=>{
 const parent=new T.Group(),material=new T.MeshStandardMaterial(),M={paint:material,dark:material,galva:material};
 const ready=createM03WorkshopEquipment(T,parent,M,{low:true,load});
 ready.update({x:-6,z:24});assert.equal(ready.stats().state,'idle');
 ready.update({x:8,z:24});for(let i=0;i<30&&ready.stats().state==='loading';i++)await tick();
 assert.equal(ready.stats().state,'ready');assert.ok(ready.stats().triangles>0&&ready.stats().triangles<=3800);assert.equal(ready.stats().meshes,6);assert.equal(ready.stats().sites,2);
 assert.ok(asset.byteLength<50_000);
 assert.equal(parent.children[0].children.length,1);
 const fallback=createM03WorkshopEquipment(T,parent,M,{low:true,load:async()=>{throw Error('offline');}});
 fallback.update({x:8,z:24});await tick();assert.equal(fallback.stats().state,'fallback');
 assert.equal(parent.children[1].children[0].children.length,2);
});
