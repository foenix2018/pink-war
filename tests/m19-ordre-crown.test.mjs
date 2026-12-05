import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MACHINES,ROOMS,buildCollisions} from '../dist/m19-layout.js';
import {planM19OrdreCrown,attachM19OrdreCrown} from '../dist/m19-ordre-crown.js';
test('the crown clears the face and all loops stay above and beside the aisle',()=>{
 const p=planM19OrdreCrown(MACHINES[0]),r=ROOMS.find(o=>o.id==='sector-6');
 assert.equal(p.looms.length,6);
 for(const l of p.looms)for(const [x,y,z] of l)assert.ok(Math.abs(x-p.feature.x)>2.70&&y>r.height+7.4&&x<r.x+r.w/2&&x>r.x-r.w/2&&z>r.z-r.d/2&&z<r.z+r.d/2);
 for(let i=0;i<p.samples;i++)for(let j=0;j<p.profile.length;j++){
  const [x,y,z]=p.at(j,i);
  assert.ok(x<r.x+r.w/2&&x>r.x-r.w/2&&y>r.height+9.9&&y<r.height+r.h&&z>r.z-r.d/2);
 }
});
test('overhead cable groups preserve the simulation colliders',()=>{
 const root=new T.Group();const M=Object.fromEntries(['steel','dark','ordreFilament','redPaint','rubber'].map(k=>[k,new T.MeshStandardMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM19OrdreCrown(T,root,MACHINES[0],M);
 assert.deepEqual(p.stats,{arcs:20,looms:6,triangles:1120,batches:5});
 const outer=root.children.find(o=>o.material===M.redPaint).geometry.attributes;
 for(let k=0;k<outer.position.count;k++)assert.ok(outer.normal.getX(k)*(outer.position.getX(k)-MACHINES[0].x)+outer.normal.getZ(k)*(outer.position.getZ(k)-MACHINES[0].z-.56)>0);
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
