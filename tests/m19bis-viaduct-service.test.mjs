import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {height,PIERS,ROUTES,createTraversal,COLLISIONS} from '../dist/m19bis-layout.js';
import {planApproachViaduct,renderApproachViaduct} from '../dist/m19bis-viaduct-service.js';

const p=planApproachViaduct(PIERS,height);
test('three pier caps meet the intact deck and the two stumps remain broken',()=>{
 const shapes=[],parts=[];
 const s=renderApproachViaduct(T,p,{add:(g,m)=>shapes.push(g),block:(...v)=>parts.push(v),rod(){}});
 assert.deepEqual(s,{bearings:3,spans:2,stumps:2,sleepers:40});
 for(const q of p.supports){
  assert.ok(q.shaftTop>q.foot+3,'pier is rooted in the original landscape');
  if(!q.linked)continue;
  const bottom=q.axis-p.thickness*.5;
  const pieces=parts.filter(o=>Math.abs(o[1][2]-q.z)<.001);
  const c=pieces.find(o=>o[0]==='concrete'),pads=pieces.filter(o=>o[0]==='dark'&&o[2][0]===.65);
  assert.equal(pads.length,2);
  assert.ok(c[1][1]-c[2][1]*.5<q.shaftTop);
  for(const [,v,d] of pads)assert.ok(v[1]+d[1]*.5>=bottom);
 }
 assert.equal(shapes.length,2);
 for(const g of shapes){
  const n=g.getAttribute('normal'),v=g.getAttribute('position');
  assert.ok(v.array.every(Number.isFinite));
  assert.ok(Array.from({length:n.count},(_,i)=>n.getY(i)).some(n=>n>.97),'upper deck faces up');
  const u=g.getAttribute('uv');
  for(let i=0;i<u.count;i+=3){
   const area=(u.getX(i+1)-u.getX(i))*(u.getY(i+2)-u.getY(i))-(u.getY(i+1)-u.getY(i))*(u.getX(i+2)-u.getX(i));
   assert.ok(Math.abs(area)>.001);
  }
  g.dispose();
 }
 assert.deepEqual(p.spans[0].at(1),p.spans[1].at(0));
});
test('both ground routes remain separated from the piers and from the elevated service deck',()=>{
 const ground=createTraversal();
 for(const r of ROUTES)for(const [x,z] of r.points){
  for(const s of p.supports)assert.ok(Math.hypot(s.x-x,s.z-z)>4,r.id);
  assert.ok(Number.isFinite(ground.height(x,z)));
 }
 assert.ok(PIERS.every(([x,z])=>COLLISIONS.some(c=>c.x===x&&c.z===z&&c.kind==='concrete')));
});
