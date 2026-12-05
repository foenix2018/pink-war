import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {WALLS,buildCollisions} from '../dist/m14-layout.js';
import {planM14YardWallFolds,attachM14YardWallFolds} from '../dist/m14-yard-wall-folds.js';

test('folds occupy only the solid west-facing wall spans at both yards',()=>{
 const plan=planM14YardWallFolds(WALLS);
 assert.deepEqual(plan.map(p=>p.type).sort(),['lab-e-1-1','lab-e-11','transfer-e-1-1','transfer-e-11']);
 for(const {wall:w,sections} of plan){
  const p=sections.flat();
  assert.ok(p.every(([x,y,z])=>x<=w.x-w.w/2&&x>w.x-w.w/2-.96&&y>w.y+3.3&&y<w.y+w.h&&Math.abs(z-w.z)<w.d/2));
  assert.ok(sections.every((s,i)=>i===0||s[0][2]>sections[i-1][0][2]));
 }
});

test('folds have finite normals and UVs, three batches, and leave the colliders alone',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['paint','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM14YardWallFolds(T,root,WALLS,M);
 assert.deepEqual(p,{walls:4,triangles:280,batches:3});
 for(const o of root.children){
  const g=o.geometry,ns=g.getAttribute('normal');
  assert.equal(g.getAttribute('uv').count,ns.count);
  assert.ok(ns.array.every(Number.isFinite));
  for(let i=0;i<ns.count;i++)assert.ok(Math.hypot(ns.getX(i),ns.getY(i),ns.getZ(i))>.99);
 }
 assert.equal(JSON.stringify(buildCollisions()),c);
});
