import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {terrainHeight,waterAt,PATH} from '../dist/foret.js';
import {millBankTrail,millBankTrailClear,buildMillBankTrail} from '../dist/m07-mill-bank-trail.js';
import {attachM07WinchApron} from '../dist/m07-winch-apron.js';
test('the treatment follows the old trail, starts east of the ford and finishes before the mill',()=>{
 for(const z of [-18,-14,-9,-4,0,4]){
   const [x,w]=millBankTrail(z);
   assert.ok(w>1&&w<1.5);
   for(const q of [-1,0,1])assert.ok(terrainHeight(x+q*w,z)>waterAt(x+q*w,z)+.12);
   assert.ok(millBankTrailClear(x,z));
   assert.ok(!millBankTrailClear(x+2,z));
 }
 assert.deepEqual(PATH.slice(7,11),[[-15,8],[-6,-4],[0,-18],[8,-34]]);
 assert.equal(millBankTrail(7.7),null);
 assert.equal(millBankTrail(-23),null);
});
test('the apron and the new trail really share the same texture instance',async()=>{
 const tex=new T.Texture(),mapReady=Promise.resolve(tex),scene=new T.Scene();
 const a=attachM07WinchApron(T,scene,terrainHeight,{low:true,mapReady});
 const b=buildMillBankTrail(T,scene,terrainHeight,{low:true,mapReady});
 assert.deepEqual(await Promise.all([a.ready,b.ready]),[true,true]);
 assert.equal(a.mesh.material.map,tex);
 assert.equal(b.mesh.material.map,tex);
});
test('the fade and track markings are in a single indexed mesh, not overlays',()=>{
 const g0=new T.Group(),lo=buildMillBankTrail(T,g0,terrainHeight,{low:true});
 const g1=new T.Group(),hi=buildMillBankTrail(T,g1,terrainHeight);
 assert.equal(g0.children.length,1);
 assert.equal(g1.children.length,1);
 const g=lo.mesh.geometry,p=g.getAttribute('position'),c=g.getAttribute('color');
 assert.ok(g.index&&lo.stats.triangles<1100&&lo.stats.triangles<hi.stats.triangles);
 assert.ok(c.getW(0)===0&&c.getW(8)===0&&c.getW(9*21+4)>.7);
 for(let i=0;i<51*9;i++)assert.ok(Math.abs(p.getY(i)-terrainHeight(p.getX(i),p.getZ(i)))<.03);
});
