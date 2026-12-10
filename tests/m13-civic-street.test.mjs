import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CIVIC_BLOCK,CIVIC_POSES} from '../dist/m13-civic-block.js';
import {STREET_FIXTURES,STREET_LEVEL} from '../dist/m13-civic-street-plan.js';
import {CIVIC_STREET_MODEL,createM13CivicStreet} from '../dist/m13-civic-street.js';
import {buildCollisions,walkSurfaces} from '../dist/m13-layout.js';

test('civil furniture sits on its original podium clear of the walking civilians and player route',()=>{
 assert.ok(STREET_LEVEL-CIVIC_BLOCK.y<.01);
 for(const [x,z] of Object.values(STREET_FIXTURES).flat()){
  assert.ok(x>CIVIC_BLOCK.x1+1&&x<CIVIC_BLOCK.x2-1&&z>CIVIC_BLOCK.z1+1&&z<CIVIC_BLOCK.z2-1);
  assert.equal(walkSurfaces(x,z).length,0);
  for(const a of CIVIC_POSES){
   const D=a.dx*a.dx+a.dz*a.dz;
   const t=D>0?Math.max(0,Math.min(1,((x-a.x)*a.dx+(z-a.z)*a.dz)/D)):0;
   assert.ok(Math.hypot(x-a.x-a.dx*t,z-a.z-a.dz*t)>.88);
  }
 }
});
test('authored furniture is bounded, batched and safe to dispose after a failed request',async()=>{
 const root=new T.Group(),bytes=readFileSync(CIVIC_STREET_MODEL),before=JSON.stringify(buildCollisions());
 const s=createM13CivicStreet(T,root,{fetchImpl:async()=>new Response(bytes)});
 assert.ok(await s.ready);assert.deepEqual(s.stats(),{mode:'blender',triangles:3532,batches:6,bytes:bytes.length});
 assert.equal(root.children.length,1);
 for(const o of root.children[0].children){o.geometry.computeBoundingBox();assert.ok(o.geometry.boundingBox.min.y>=STREET_LEVEL-.001);}
 s.dispose();assert.equal(root.children.length,0);
 const fallback=createM13CivicStreet(T,root,{fetchImpl:async()=>new Response(null,{status:404})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().mode,'native');
 fallback.dispose();assert.equal(root.children.length,0);assert.equal(JSON.stringify(buildCollisions()),before);
});
