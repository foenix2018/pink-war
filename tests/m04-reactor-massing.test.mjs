import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planM04ReactorMassing,attachM04ReactorMassing} from '../dist/m04-reactor-massing.js';
const o={x:0,z:-64,hx:6,hz:6,height:9};
test('reactor rings stay within the existing footprint and taper upward',()=>{
 const plan=planM04ReactorMassing(o);
 const radial=([x,,z])=>Math.hypot(x-o.x,z-o.z);
 assert.ok(plan.rings.flat().every(p=>radial(p)<=o.hx));
 assert.ok(radial(plan.rings.at(-1)[0])<radial(plan.rings[0][0]));
});
test('feet stay inside the old collider; the crown grows up outside the portal core',()=>{
 const M=new Proxy({},{get(o,k){return o[k]||=new T.MeshStandardMaterial()}});
 const meshes=[],s=attachM04ReactorMassing(T,o,{M,add:m=>meshes.push(m),low:true});
 assert.equal(s.risers,6);assert.ok(s.batches<=7&&s.triangles<800);
 for(const m of meshes){
  const p=m.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const r=Math.hypot(p.getX(i)-o.x,p.getZ(i)-o.z);
   assert.ok(r<6.001);if(p.getY(i)>8.8)assert.ok(r>2.65);
  }
  assert.ok(m.geometry.attributes.normal.array.every(Number.isFinite));
 }
});
