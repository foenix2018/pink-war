import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {renderCoreDepth,coreWearPatches,CORE_MOON} from '../dist/m19-core-depth.js';
import * as L from '../dist/m19-layout.js';
test('technical facade panels, roof plant and skyline fit existing material batches',()=>{
 for(const compact of [false,true]){
  const calls={};for(const k of ['box','beam','cyl','inst'])calls[k]=[];
  const x=renderCoreDepth(L,Object.fromEntries(Object.keys(calls).map(k=>[k,(...a)=>calls[k].push(a)])),compact);
  assert.equal(x.pieces,Object.values(calls).flat(1).length);
  assert.ok(x.wallBays>=120&&x.landmarks>=12&&x.pieces<4700);
  assert.equal(x.roofUnits,2*L.ROOMS.length);
  assert.equal(x.conduits,2*L.ROOMS.length);
  for(const [px,y,pz,w,h,d] of calls.box){
   assert.ok([px,y,pz,w,h,d].every(Number.isFinite));
   assert.ok(w>0&&h>0&&d>0);
   if(y-h/2<12&&w>6&&d>5)for(const u of [-1,0,1])for(const v of [-1,0,1])
    assert.equal(L.inside(px+u*w/2,pz+v*d/2),false);
  }
  for(const [a,b] of calls.beam)assert.ok(a[1]>18&&b[1]>18);
 }
});
test('road repairs are thin overlays on the actual terrain and stay in active corridor',()=>{
 const ps=coreWearPatches(L);assert.ok(ps.length>35);
 for(const p of ps){assert.equal(p.length,4);for(const [x,y,z] of p){
  assert.ok(L.inside(x,z));
  assert.ok(Math.abs((y-L.groundSample(x,z))-.046)<1e-8);
 }}
});
test('the local compressed moonrise image is optional with fallback, no remote texture requests',()=>{
 const asset=new URL(CORE_MOON,new URL('../dist/m19-art.js',import.meta.url));
 assert.ok(statSync(asset).size<16000);
 assert.equal(readFileSync(asset).toString('ascii',8,12),'WEBP');
 const art=readFileSync(new URL('../dist/m19-art.js',import.meta.url),'utf8');
 assert.match(art,/skyTask[\s\S]+\.catch\(\(\)=>\{\}\)/);
 assert.match(art,/scanMaterials\.ready,skyTask/);
});
test('new static kit has its own two spatial collections, not a draw per panel',()=>{
 const art=readFileSync(new URL('../dist/m19-art.js',import.meta.url),'utf8');
 assert.match(art,/'depth-horizon':'depth-core'/);
 assert.match(art,/depthBatch=true;const environmentDepth=renderCoreDepth/);
 assert.match(art,/new T\.InstancedMesh\(geo\[g\],mats\[m\],matrices.length\)/);
});
