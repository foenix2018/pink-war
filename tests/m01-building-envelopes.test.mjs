import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,DOORS,ARCHIVES_SKYLIGHTS} from '../dist/m01-extension-layout.js';
import {buildVesperEnvelopes,vesperEnvelopePlan} from '../dist/m01-building-envelopes.js';
test('the greenhouse roof rises from the two existing glazed walls and closes both ends',()=>{
 const {glass,arch,bays}=vesperEnvelopePlan(ROOMS);
 assert.deepEqual(arch[0],[glass.x1,glass.ceiling]);
 assert.deepEqual(arch.at(-1),[glass.x2,glass.ceiling]);
 assert.equal(bays[0],glass.z1);assert.equal(bays.at(-1),glass.z2);
 assert.ok(arch.every(([x,y],i)=>i===0||x>arch[i-1][0]&&y>=glass.ceiling));
 assert.ok(Math.max(...arch.map(p=>p[1]))>glass.ceiling+4);
});
test('garage span waterline follows the walls and the archive keeps its entrance and skylights',()=>{
 const {garage,teeth,hall}=vesperEnvelopePlan(ROOMS);
 assert.equal(teeth[0].x1,garage.x1);assert.equal(teeth.at(-1).x2,garage.x2);
 const door=DOORS.find(d=>d.id==='accueil');
 assert.ok(door.height<3.46);assert.equal(door.fixed,hall.z2);
 assert.ok(ARCHIVES_SKYLIGHTS.every(s=>s.z+s.d/2<hall.z2-.08));
 teeth.forEach(({x1,crest,x2,eave,top},i)=>{
  assert.ok(x1<crest&&crest<x2&&top-eave>2&&eave>=garage.ceiling);
  if(i)assert.equal(teeth[i-1].x2,x1);
 });
});
test('the build emits real topology and stays within the mobile envelope budget',()=>{
 const materials=Object.fromEntries(['glass','frame','stone','paintedMetal','corrugated'].map(id=>[id,new T.MeshStandardMaterial()]));
 for(const low of [true,false]){
  const mesh=[],plates=[],boxes=[];
  const stats=buildVesperEnvelopes(T,ROOMS,{M:materials,quad:(...v)=>plates.push(v),box:(...v)=>boxes.push(v),add:m=>mesh.push(m),low});
  assert.deepEqual(stats,{glassBays:8,garageSpans:3,canopies:1});
  assert.ok(plates.filter(([m])=>m===materials.glass).length>=50);
  let faces=plates.length*2+boxes.length*12;
  for(const {geometry:g} of mesh){
   faces+=(g.index?.count||g.attributes.position.count)/3;
   assert.ok(g.attributes.position.array.every(Number.isFinite));
  }
  assert.ok(faces<1550,faces);
  assert.ok(mesh.length<=5);
 }
});
