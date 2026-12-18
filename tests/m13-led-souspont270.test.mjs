import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {RAILS,baseInside,buildCollisions,walkSurfaces} from '../dist/m13-layout.js';
import {m13BaseRailFixtures} from '../dist/infrastructure-shot-collisions.js';
import {underdeckGuide270,paintUnderdeckLED270,renderUnderdeck270} from '../dist/m13-led-sous-pont-v270.js';

test('one housed LED replaces each former pink run without changing its carrier or walking volume',()=>{
 let guides=0;
 for(const [x,z,a,b] of RAILS){
  const from=[x,8,z],to=[a,8,b],old=m13BaseRailFixtures(from,to).filter(p=>p.kind==='beam'&&p.m==='pink');
  const g=underdeckGuide270(from,to,baseInside);assert.equal(g.length,old.length);
  for(const [i,p] of g.entries()){
   assert.equal(p.x,(old[i].a[0]+old[i].b[0])/2);assert.equal(p.z,(old[i].a[2]+old[i].b[2])/2);
   assert.equal(p.length,Math.hypot(old[i].a[0]-old[i].b[0],old[i].a[2]-old[i].b[2]));
   assert.ok(p.y<8-.5);assert.ok(Math.abs(p.outward)===1);
  }
  guides+=g.length;
 }
 assert.equal(guides,346);
 for(const x of [-14,-8,0,9,12]){
  assert.ok(walkSurfaces(x,12).some(s=>s.height===8));
  assert.ok(!buildCollisions().some(c=>c.hx&&c.hz&&c.y<9.5&&c.y+c.h>8&&Math.abs(x-c.x)<c.hx&&Math.abs(12-c.z)<c.hz));
 }
});
test('diffuser is instanced, slim and below the path, with bounded local illumination',()=>{
 const palette={},lens=paintUnderdeckLED270(T,palette);
 assert.equal(lens.index.count/3,2);
 assert.ok(palette.underdeckOpal270.emissiveIntensity>1);
 const boxes=[],meshes=[],lights=[];
 const result=renderUnderdeck270(underdeckGuide270([-15,8,15.5],[36.5,8,15.5],baseInside),{
  box(...p){boxes.push(p)},inst(...p){meshes.push(p)},light(...p){lights.push(p);return {}},compact:true
 });
 assert.equal(boxes.length,meshes.length);assert.equal(lights.length,result.emitters);
 assert.ok(lights.length<meshes.length);
 assert.ok(lights.every(p=>p[1]<7.5&&p[5]<=4));
 assert.ok(boxes.every(p=>p[1]+p[4]/2<7.6));
 assert.ok(meshes.every(p=>p[0]==='underdeckLens270'));
});
