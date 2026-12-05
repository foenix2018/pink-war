import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ARCHIVES_SKYLIGHTS,ROOMS,archivesHallRoof} from '../dist/m01-extension-layout.js';
import {m01ArchiveWingPlan,attachM01ArchiveWingRoofs} from '../dist/m01-archive-wing-plan.js';

test('archives wings have separate profiles; both real hall skylights and the greenhouse are untouched',()=>{
 const wings=m01ArchiveWingPlan();
 assert.deepEqual(wings.map(p=>p.room.id),['registres','herbiers']);
 const hall=ROOMS.find(r=>r.id==='hall'),serre=ROOMS.find(r=>r.id==='serre');
 assert.equal(ARCHIVES_SKYLIGHTS.length,2);
 for(const p of wings){
  const r=p.room;
  assert.ok(p.base<r.ceiling+.3&&p.base>r.ceiling+.27);
  assert.ok(p.z1>r.z1&&p.z2<r.z2&&p.z2<hall.z1);
  assert.ok(p.profile.every(([x,h])=>x>r.x1&&x<r.x2&&x<serre.x1&&h>r.ceiling));
  for(const s of ARCHIVES_SKYLIGHTS){
   assert.ok(p.profile.at(-1)[0]<s.x-s.w/2);
   assert.ok(archivesHallRoof().every(rect=>!(s.x>rect.x1&&s.x<rect.x2&&s.z>rect.z1&&s.z<rect.z2)));
  }
 }
 assert.notDeepEqual(wings[0].profile,wings[1].profile);
});

test('both closed roof forms render under 80 triangles using the existing stone and metal',()=>{
 const M=Object.fromEntries(['stone','paintedMetal','corrugated'].map(k=>[k,new T.MeshStandardMaterial()]));
 const meshes=[],s=attachM01ArchiveWingRoofs(T,{M,add:o=>meshes.push(o)});
 assert.equal(s.roofs,2);assert.ok(s.triangles<=80&&s.triangles>45);
 for(const o of meshes){
  const n=o.geometry.attributes.normal.array;
  for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99);
  o.geometry.dispose();
 }
});
