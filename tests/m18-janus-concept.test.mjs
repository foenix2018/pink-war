import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {janusEnvelope,renderJanusConcept} from '../dist/m18-janus-concept.js';

test('the JANUS concept uses the existing west opening and places the glazed pitch above the original slab',()=>{
 const r=L.ROOMS.find(x=>x.id==='sector-1');
 const plan=janusEnvelope(r);
 assert.equal(plan.base,r.height+r.h+.355);
 assert.ok(plan.roofHigh>plan.base);
 assert.equal(plan.opening.z,r.z);
 assert.ok(L.WALLS.filter(p=>Math.abs(p.x-plan.opening.x)<.001&&Math.abs(p.z-r.z)<20)
  .every(p=>p.z<r.z?p.z+p.d/2<=plan.opening.min:p.z-p.d/2>=plan.opening.max));
 const root=new T.Group();
 const mats=Object.fromEntries(['copper','paint','dark','concrete','steel'].map(x=>[x,new T.MeshStandardMaterial()]));
 const render=renderJanusConcept(T,root,r,mats,{compact:true});
 assert.equal(render.stats.panes,8);
 assert.equal(render.stats.clearOpening,10);
 assert.ok(render.stats.triangles<16000&&render.stats.batches<=9);
 assert.equal(root.children.length,1);
 render.dispose();
 assert.equal(root.children.length,0);
});
