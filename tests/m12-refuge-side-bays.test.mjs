import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BUILDINGS} from '../dist/m12-layout.js';
import {m12RefugeSidePlan,attachM12RefugeSides} from '../dist/m12-refuge-side-bays.js';
const plans=BUILDINGS.flatMap(m12RefugeSidePlan);
test('twelve side panes fit within the four original side returns, clear of the main doors',()=>{
 assert.deepEqual(plans.map(p=>[p.type,p.side,p.slots.length]),[['civil',-1,2],['civil',1,2],['breach',-1,4],['breach',1,4]]);
 for(const p of plans)for(const slot of p.slots){
  assert.ok(p.front-p.back>=.19&&p.back>-.07&&p.front<.18);
  for(const [u,y] of slot.poly)assert.ok(u>p.u0&&u<p.u1&&y>.69&&y<p.h-.434);
 }
});
test('side walls retain true holes, recessed pane backs and a bounded material budget',()=>{
 const mats=Object.fromEntries(['steel','concrete','warm','glass','dark'].map(x=>[x,new T.MeshStandardMaterial()]));
 const meshes=[],s=attachM12RefugeSides(T,plans,{mats,mesh:(g,m)=>{const a=new T.Mesh(g,m);meshes.push(a);return a;}});
 assert.deepEqual(s,{sides:4,windows:12,batches:5,triangles:340});
 for(const m of meshes){
  const n=m.geometry.attributes.normal;
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98);
 }
});
