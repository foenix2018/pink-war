import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {planM14Furniture} from '../dist/m14-room-props.js';
import {planM14Chairs} from '../dist/m14-desk-chairs.js';
import {BENCH_ASSETS,selectM14LabBenches,createM14LabBenches} from '../dist/m14-lab-benches.js';
const plans=selectM14LabBenches(planM14Furniture(L.chapterSpaces()));
test('only the two research rooms receive new benches; only Optics has a chair',()=>{
 assert.deepEqual(plans.map(p=>p.type),['optics','samples']);
 assert.deepEqual(planM14Chairs(plans).map(p=>p.desk),[plans[0].id]);
 assert.ok(plans.every(p=>p.y===32&&p.depth===1.75&&p.front===1));
});
test('both Blender models stay over the existing footprint and within download budget',async()=>{
 const root=new T.Group();
 const a=createM14LabBenches(T,root,plans.map(p=>({...p,fallback:{visible:true}})),{
  fetchImpl:async url=>({ok:true,arrayBuffer:async()=>Uint8Array.from(await readFile(url)).buffer}),
 });
 assert.deepEqual(await a.ready,[true,true]);
 const s=a.stats();assert.equal(s.mode,'blender');
 assert.ok(s.benches.every(p=>p.batches===6&&p.triangles<1700&&p.bytes<20000));
 assert.ok(s.benches.reduce((n,p)=>n+p.bytes,0)<32000);
 for(const p of plans){
  const g=root.getObjectByName('Recherche / '+p.type);assert.ok(g);
  assert.deepEqual(g.position.toArray(),[p.x,p.y,p.z]);assert.equal(g.rotation.y,p.face);
  for(const mesh of g.children){
   mesh.geometry.computeBoundingBox();const {min,max}=mesh.geometry.boundingBox;
   assert.ok(min.y>=-.00001&&max.y<1.53);
   assert.ok(Math.max(-min.x,max.x)<p.front*.5&&Math.max(-min.z,max.z)<p.depth*.5);
  }
 }
 a.dispose();assert.equal(root.children.length,0);
});
test('when one asset is unavailable its original furniture stays visible',async()=>{
 const root=new T.Group(),chosen=plans.map(p=>({...p,fallback:{visible:true}}));
 const a=createM14LabBenches(T,root,chosen,{fetchImpl:async url=>({ok:url===BENCH_ASSETS.optics,arrayBuffer:async()=>Uint8Array.from(await readFile(url)).buffer})});
 assert.deepEqual(await a.ready,[true,false]);
 assert.deepEqual(chosen.map(p=>p.fallback.visible),[false,true]);
 assert.deepEqual(a.stats().benches.map(p=>p.mode),['blender','native']);
 a.dispose();
});
