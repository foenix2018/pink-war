import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS} from '../dist/m10-layout.js';
import {m10LateralEavePlan,addM10LateralEaves} from '../dist/m10-lateral-eaves.js';
test('the four eaves wrap the actual room edge, entirely above the glazing and away from both doors',()=>{
 const eaves=m10LateralEavePlan(ROOMS);
 assert.equal(eaves.length,4);
 for(const a of eaves){
  const r=ROOMS.find(x=>x.id===a.id);
  assert.ok(a.points.every(([x,y])=>y>r.y+4.2&&y<r.y+4.83&&Math.abs(x-r.doorX)>3.18));
  assert.ok(a.z1>r.z1&&a.z2<=r.z2+.401);
 }
});
test('the two eave profiles differ and add no more than 200 triangles within the existing batches',()=>{
 const g=[],material=new T.MeshStandardMaterial();
 const count=addM10LateralEaves(T,{add(geo){g.push((geo.index?.count??geo.attributes.position.count)/3);}},ROOMS,
  {steel:material,frost:material,seal:material});
 assert.equal(count.eaves,4);
 assert.equal(g.reduce((s,n)=>s+n,0),count.triangles);
 assert.ok(count.triangles<200);
 assert.notEqual(g[0],g.at(-2));
});
