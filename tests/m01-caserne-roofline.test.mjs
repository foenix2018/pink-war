import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,DOORS,ARCHIVES_SKYLIGHTS} from '../dist/m01-extension-layout.js';
import {m01CaserneRoofline,attachM01CaserneRoofline} from '../dist/m01-caserne-roofline.js';

test('three joined station rooms have unique sections without covering their own corridor or garage',()=>{
 const roofs=m01CaserneRoofline(ROOMS);
 assert.deepEqual(roofs.map(r=>r.room.id),['technique','cta','vestiaires']);
 assert.equal(new Set(roofs.map(r=>JSON.stringify(r.top))).size,3);
 const corridor=ROOMS.find(r=>r.id==='couloir'),garage=ROOMS.find(r=>r.id==='remise');
 for(const p of roofs){
  const r=p.room;
  assert.ok(p.base<r.ceiling+.3&&p.base>r.ceiling+.20);
  assert.ok(p.top.every(([x,h])=>x>r.x1&&x<r.x2&&h>r.ceiling+.30));
  assert.ok(p.top.at(-1)[0]<corridor.x1&&p.z1>r.z1&&p.z2<Math.min(r.z2,garage.z1));
  assert.ok(ARCHIVES_SKYLIGHTS.every(s=>s.z<p.z1));
  assert.ok(DOORS.filter(d=>d.fixed===r.x2&&d.centre>=p.z1&&d.centre<=p.z2).every(d=>d.height<p.base));
 }
});

test('three low-cost solids reuse the station materials and normals remain finite',()=>{
 const M=Object.fromEntries(['corrugated','paintedMetal','concrete','brick'].map(k=>[k,new T.MeshStandardMaterial()]));
 const meshes=[],s=attachM01CaserneRoofline(T,ROOMS,{M,add:o=>meshes.push(o)});
 assert.equal(s.roofs,3);assert.equal(meshes.length,3);assert.ok(s.triangles<120&&s.triangles>70);
 for(const o of meshes){
  const n=o.geometry.attributes.normal.array;
  for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99);
  o.geometry.dispose();
 }
});
