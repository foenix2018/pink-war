import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS} from '../dist/m10-layout.js';
import {m10RoofVaultPlan,attachM10RoofVaults} from '../dist/m10-helix-roof-vaults.js';
test('matching roof contacts, two distinct round silhouettes over existing lab volumes',()=>{
 const p=m10RoofVaultPlan(ROOMS);
 assert.deepEqual(p.map(s=>s.id),['laboratoires','archives']);
 for(const {room:r,profile,center:[x,z]} of p){
  assert.ok(profile[0][0]>r.y+4&&profile[0][0]<r.y+4.3);
  assert.ok(profile.every(([,w,d])=>x-w>r.x1&&x+w<r.x2&&z-d>r.z1&&z+d<r.z2));
 }
 assert.ok(p[1].profile.at(-1)[0]-p[0].profile.at(-1)[0]>5);
});
test('one transparent batch and a bounded profile on compact',()=>{
 const root=new T.Group(),p=attachM10RoofVaults(T,root,ROOMS,{low:true});
 assert.equal(p.stats.vaults,2);assert.equal(p.stats.panes,56);assert.ok(p.stats.batches<=7&&p.stats.triangles<1600);
 assert.equal(root.children.filter(o=>o.material.transparent).length,1);
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 p.dispose();assert.equal(root.children.length,0);
});
