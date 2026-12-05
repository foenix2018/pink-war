import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DOORS,extensionObstacles} from '../dist/m01-extension-layout.js';
import {casernePortals,attachM01CasernePortals} from '../dist/m01-caserne-portails.js';
const walls=extensionObstacles(),centers=Object.fromEntries(DOORS.map(x=>[x.id,x]));
test('both Caserne surrounds mount to authored walls and stay outside the actual doorway when below the lintel',()=>{
 const panels=casernePortals(DOORS,walls);
 assert.deepEqual(panels.map(x=>x.id),['service','portail']);
 for(const {id,panels:faces} of panels){
  const d=centers[id],xAxis=d.axis==='x';
  for(const f of faces)for(const p of f.pts){
   const u=p[xAxis?0:2]-d.centre,depth=(p[xAxis?2:0]-d.fixed)*(xAxis?-1:1);
   assert.ok(depth>=.149 && depth<.88);
   assert.ok(p[1]>=0);
   if(p[1]<d.height)assert.ok(Math.abs(u)>=d.width*.5+.013);
  }
 }
 assert.deepEqual(casernePortals(DOORS,[]),[]);
});
test('meshes are static, batched and correctly orient the roof skins and caps',()=>{
 const materials=Object.fromEntries(['steel','red','concrete','paintedMetal'].map(x=>[x,new T.MeshStandardMaterial()]));
 const meshes=[];
 const stats=attachM01CasernePortals(T,DOORS,walls,{M:materials,add:o=>meshes.push(o)});
 assert.equal(stats.portals,2);assert.equal(stats.batches,5);
 assert.ok(stats.triangles<=132);
 for(const m of meshes){
  const g=m.geometry,n=g.attributes.normal,p=g.attributes.position;
  assert.ok(g.boundingSphere.radius>0);
  assert.ok(p.array.every(Number.isFinite));
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98,'non-degenerate triangle');
 }
 const skins=meshes.find(x=>x.material===materials.paintedMetal).geometry.attributes.normal;
 assert.ok(Array.from({length:skins.count},(_,i)=>skins.getY(i)).some(y=>y>.9));
});
