import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,DOORS,extensionObstacles} from '../dist/m02-extension-layout.js';
import {m02DockFront,attachM02DockFront} from '../dist/m02-quai-facade.js';

test('loading bay plate and knee braces leave the true width and height in front of the convoy gate',()=>{
 const gate=DOORS.find(d=>d.id==='convoi'),wall=extensionObstacles();
 const parts=m02DockFront(ROOMS,DOORS,wall);
 assert.deepEqual(parts.map(p=>p.faces.length),[22,36]);
 for(const f of parts[0].faces)for(const [x,y,z] of f.pts){
  assert.ok(x<=gate.fixed-.12&&x>gate.fixed-1.30);
  if(y<gate.height)assert.ok(Math.abs(z-gate.centre)>gate.width/2+.1);
 }
 for(const f of parts[1].faces)for(const [x,y,z] of f.pts){
  assert.ok(x>14&&x<46);assert.ok(z<=-82.14&&z>-82.8);assert.ok(y>4.8&&y<8);
 }
 assert.deepEqual(m02DockFront(ROOMS,DOORS,[]),[]);
});
test('north front and folded gate canopy emit outward, non-degenerate triangles',()=>{
 const mats=Object.fromEntries(['steel','plate','helixRed','helixBlack'].map(m=>[m,new T.MeshStandardMaterial()]));
 const meshes=[],s=attachM02DockFront(T,ROOMS,DOORS,extensionObstacles(),{M:mats,add:o=>meshes.push(o)});
 assert.deepEqual(s,{parts:2,triangles:124,batches:6});
 for(const m of meshes){
  const n=m.geometry.attributes.normal;
  for(let i=0;i<n.count;i++)assert.ok(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))>.98);
 }
 const top=meshes.find(m=>m.name.includes('auvent')&&m.material===mats.plate).geometry.attributes.normal;
 assert.ok(Array.from({length:top.count},(_,i)=>top.getY(i)).some(y=>y>.9));
});
