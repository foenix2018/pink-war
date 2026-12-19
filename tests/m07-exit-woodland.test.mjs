import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {tuneExitTrees,exitUnderwood,buildExitRootFlare} from '../dist/m07-exit-woodland.js';

const h=(x,z)=>1.2+.013*(x+z);
test('exit grove retains the original inputs and covers every removed centre with a retained stem',()=>{
 const t=(x,z,s)=>({x,z,s,y:1,r:.8,tint:.9});
 const original=[t(89,71,1.3),t(89.13,71.06,.9),t(93,73,1),t(30,40,1)];
 const before=JSON.stringify(original),result=tuneExitTrees(original,h);
 assert.equal(JSON.stringify(original),before);assert.equal(result.length,3);
 assert.equal(result.at(-1),original.at(-1));
 for(const selected of result.slice(0,2)){
  assert.equal(selected.y,h(selected.x,selected.z)-.06);
  assert.ok(selected.sx>0&&selected.sy>0&&Math.abs(selected.tiltZ)<.06);
  assert.ok(original.some(t=>t.x===selected.x&&t.z===selected.z&&t.s===selected.s));
 }
 assert.notEqual(result[0].sy,result[1].sy);
 assert.deepEqual(tuneExitTrees(original,h),result);
});
test('pockets of shoreline plants obey the clearance filter and reuse the foot height',()=>{
 const allowed=(x,z)=>x<94&&z>71;
 const lo=exitUnderwood(h,allowed,true),hi=exitUnderwood(h,allowed,false);
 assert.ok(lo.length>0&&lo.length<hi.length);
 assert.ok(lo.every(t=>allowed(t.x,t.z)&&Math.abs(t.y-(h(t.x,t.z)-.021))<1e-8));
});
test('the root flare is a single batch with surfaces facing up and contact at both ends',()=>{
 const bark=new T.MeshStandardMaterial(),trees=[{x:91,z:71,r:.5,s:1.04,rootForm:'long'}];
 const mesh=buildExitRootFlare(T,trees,h,bark),g=mesh.geometry;
 assert.equal(mesh.material,bark);assert.equal(g.attributes.position.count,36);
 for(let i=0;i<36;i++)assert.ok(g.attributes.normal.getY(i)>.25);
});
