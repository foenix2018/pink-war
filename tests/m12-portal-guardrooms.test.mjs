import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {TOWERS} from '../dist/m12-layout.js';
import {SOUTH_PORTAL} from '../dist/m12-refuge-shell-plan.js';
import {m12GuardroomPlans,attachM12PortalGuardrooms} from '../dist/m12-portal-guardrooms.js';
test('the two new guard rooms keep their old footprint at ground and clear the main entrance above',()=>{
 const plans=m12GuardroomPlans(TOWERS);
 assert.equal(plans.length,2);
 for(const {x,y,z,sections} of plans){
  assert.ok(sections.slice(0,3).flat().every(([X,Y,Z])=>Math.abs(X-x)<1.301&&Math.abs(Z-z)<1.301));
  assert.ok(sections.flat().every(([x])=>Math.abs(x-SOUTH_PORTAL.x)>SOUTH_PORTAL.inside.at(-1)[0]));
  assert.ok(sections.at(-1)[0][1]>y+10);
 }
});
test('a single transparent batch and two closed roofs',()=>{
 const root=new T.Group(),m=new Proxy({}, {get(o,k){return o[k]??=new T.MeshStandardMaterial()}});
 const r=attachM12PortalGuardrooms(T,root,TOWERS,m);
 assert.ok(r.panes>=14&&r.triangles<650&&r.batches<=5);
 assert.equal(root.children.filter(o=>o.material.transparent).length,1);
});
