import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS} from '../dist/m18-layout.js';
import {attachHelixSectorRoofs,helixSectorRoof} from '../dist/m18-helix-roofs.js';
test('each of the seven HELIX roof volumes has its own mass and clears equipment',()=>{
 const tops=new Set();
 ROOMS.forEach((r,i)=>{
  const {rings,base}=helixSectorRoof(r,i);
  tops.add((rings.at(-1)[0][1]-base).toFixed(2));
  assert.ok(rings.flat().every(([x,y,z])=>y>=base&&Math.abs(z-r.z)<r.d/2&&Math.abs(x-r.x)<r.w*.33-1.525));
 });
 assert.equal(tops.size,7);
});
test('recessed service glazing is batched across the compound',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['steel','dark','ceramic','concrete','paint','white','glass','blue'].map(k=>[k,new T.MeshStandardMaterial()]));
 const r=attachHelixSectorRoofs(T,root,ROOMS,mats,{compact:true});
 assert.equal(r.stats.sectors,7);assert.equal(r.stats.glazedFields,24);assert.ok(r.stats.batches<=7);
 assert.ok(root.children[0].children.every(m=>m.geometry.attributes.normal.array.every(Number.isFinite)));
 r.dispose();assert.equal(root.children.length,0);
});
