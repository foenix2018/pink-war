import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {terrainHeight,waterAt,PATH} from '../dist/foret.js';
import {m07DrumProfiles} from '../dist/m07-futs-meshes.js';
import {barrelDepot,attachM07BarrelDepot} from '../dist/m07-barrel-depot.js';

test('six replacement drums are outside the path and water, and do not overlap one another',()=>{
 const p0=PATH[5],p1=PATH[6],dx=p1[0]-p0[0],dz=p1[1]-p0[1];
 for(const [i,[x,z]] of barrelDepot.entries()){
  assert.ok(Math.abs((x-p0[0])*dz-(z-p0[1])*dx)/Math.hypot(dx,dz)>4);
  assert.ok(terrainHeight(x,z)-waterAt(x,z)>.85);
  for(const [v,w] of barrelDepot.slice(i+1))assert.ok(Math.hypot(v-x,w-z)>.92);
 }
});
test('three distinct Blender profiles include ribs, separate plugs and recessed covers',()=>{
 for(const [v,f] of m07DrumProfiles){
  assert.ok(v.length>198&&v.length<280);
  assert.deepEqual(new Set(f.map(f=>f[3])),new Set([0,1,2]));
  for(const [a,b,c] of f){
   assert.ok(a!==b&&b!==c&&c!==a&&a<v.length&&b<v.length&&c<v.length);
   const p=new T.Vector3(...v[a]),q=new T.Vector3(...v[b]).sub(p),r=new T.Vector3(...v[c]).sub(p);
   assert.ok(q.cross(r).length()>1e-6);
  }
 }
 assert.notDeepEqual(m07DrumProfiles[0],m07DrumProfiles[1]);
});
test('one indexed drum mesh and one grounded patch reuse the actual scene atlases',async()=>{
 const root=new T.Scene(),map=new T.Texture(),gravel=new T.Texture();
 const {body,soil,ready,stats}=attachM07BarrelDepot(T,root,terrainHeight,{map,footingMap:Promise.resolve(gravel)});
 assert.equal(await ready,true);
 assert.equal(root.children.length,2);
 assert.equal(body.material.map,map);assert.equal(soil.material.map,gravel);
 assert.ok(body.geometry.index&&soil.geometry.index&&stats.triangles<3000);
 const p=body.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++)assert.ok(p.getY(i)>=terrainHeight(p.getX(i),p.getZ(i))-.013);
});
