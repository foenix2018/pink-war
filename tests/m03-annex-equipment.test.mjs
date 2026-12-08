import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/s19-gltf-loader.js';
import {M03_ANNEX_FIXTURES,M03_ANNEX_FIXTURE_SOLIDS} from '../dist/m03-annex-equipment-plan.js';
import {createM03AnnexEquipment} from '../dist/m03-annex-equipment.js';
import {INTERACTIONS,extraObstacles} from '../dist/m03-layout.js';
import {sectorObstacles} from '../dist/m03-sector.js';
const asset=readFileSync(new URL('../dist/assets/m03-annexe-equipements.glb.gz',import.meta.url));
const raw=gunzipSync(asset),meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
const load=()=>new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'').then(r=>r.scene);
const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx-.025&&Math.abs(a.z-b.z)<a.hz+b.hz-.025;
const tick=()=>new Promise(r=>setImmediate(r));
test('the three medical fixtures are wall-backed and leave objective paths clear',async()=>{
 const model=await load(),obstacles=sectorObstacles(meta,extraObstacles());
 for(const [i,spec] of M03_ANNEX_FIXTURES.entries()){
  const hull=M03_ANNEX_FIXTURE_SOLIDS[i],b=new T.Box3().setFromObject(model.getObjectByName(spec.name));
  const size=b.getSize(new T.Vector3()),tol=.008;
  assert.ok(size.x<=spec.w+tol&&size.z<=spec.d+tol&&b.max.y<=spec.h+tol,JSON.stringify({name:spec.name,size,max:b.max}));
  assert.ok(!obstacles.some(o=>o.kind!==hull.kind&&(o.y||0)<hull.y+hull.height&&(o.y||0)+o.height>hull.y&&!o.walkableSurface&&overlap(hull,o)),spec.name);
  assert.ok(!INTERACTIONS.some(o=>overlap(hull,{...o,hx:1.75,hz:1.75})));
 }
});
test('a single small Blender pack replaces the fallback and tolerates a failed download',async()=>{
 const parent=new T.Group(),material=new T.MeshStandardMaterial(),M={paint:material,dark:material,galva:material};
 const ready=createM03AnnexEquipment(T,parent,M,{low:true,load});
 ready.update({x:-6,z:24});for(let i=0;i<30&&ready.stats().state==='loading';i++)await tick();
 assert.deepEqual(ready.stats(),{state:'ready',triangles:3632,meshes:9,sites:3});
 assert.ok(asset.byteLength<50_000);
 assert.equal(parent.children[0].children.length,1);
 const fallback=createM03AnnexEquipment(T,parent,M,{low:true,load:async()=>{throw Error('offline');}});
 fallback.update({x:-6,z:24});await tick();assert.equal(fallback.stats().state,'fallback');
 assert.equal(parent.children[1].children[0].children.length,3);
});
