import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COMBAT_STATIONS} from '../dist/m03-layout.js';
import {attachM03LiftingBenchKit} from '../dist/m03-lifting-bench-kit.js';
test('lift hardware sits on the existing workshop bench without taking floor space',()=>{
 const o=COMBAT_STATIONS.find(o=>o.kind==='workshop-island'),g=new T.Group();
 const M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial();}});
 assert.deepEqual(attachM03LiftingBenchKit(T,g,o,M,{low:true}),{groups:2,batches:4});
 const b=new T.Box3().setFromObject(g);
 assert.ok(b.min.x>o.x-o.hx&&b.max.x<o.x+o.hx&&b.min.z>o.z-o.hz&&b.max.z<o.z+o.hz);
 assert.ok(b.min.y>.968&&b.max.y<1.38);
});
