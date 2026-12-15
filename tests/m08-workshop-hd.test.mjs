import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,buildCollisions} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {attachWorkshopRollers,planWorkshopRollers,planWorkshopDoors,renderWorkshopHDBed,renderWorkshopHDTaskLights,WORKSHOP_TASKS} from '../dist/m08-workshop-hd.js';
const conveyors=buildCollisions().filter(o=>o.kind==='assembly');

test('each conveyor keeps all rollers but submits them in one shared batch',()=>{
 for(const b of conveyors)for(const low of [false,true]){
  const out=[],material=new T.MeshStandardMaterial(),p=planWorkshopRollers(b,low);
  const stats=attachWorkshopRollers(T,material,b,o=>out.push(o),low);
  assert.deepEqual(stats,{rollers:p.length,batches:1}); assert.equal(out[0].count,p.length);
  assert.ok(p.length>50&&p.every(x=>x>b.x-b.hx&&x<b.x+b.hx));
  assert.ok(out[0].isInstancedMesh&&out[0].geometry.index);
  material.dispose();out[0].geometry.dispose();out[0].dispose();
 }
});
test('tooling fits inside the original bed and side covers leave the drive hardware accessible',()=>{
 for(const b of conveyors){
  const {doors,drives}=planWorkshopDoors(b),M=new Proxy({},{get:(_,p)=>p}),placed=[];
  const result=renderWorkshopHDBed(b,{M,piece:(...i)=>placed.push(i)});
  assert.equal(result.drives,4);assert.equal(result.tooling,4);
  for(const p of doors)if(p.side<0)assert.ok(drives.every(a=>Math.abs(p.x-a)>=.76+p.w/2));
  assert.ok(placed.every(([,x,y,z,w,h,d])=>Math.abs(x-b.x)+w/2<=b.hx&&Math.abs(z-b.z)+d/2<=b.hz&&y+h<=b.height));
 }
});
test('all four extra task lights hang from solid bands and aim at their own work beds',()=>{
 const bands=janusRoofBands(AREAS.find(a=>a.id==='ateliers'));
 const parts=[];
 assert.equal(renderWorkshopHDTaskLights(new Proxy({},{get:(_,p)=>p}),(name,x,y,z)=>parts.push({name,x,y,z})),4);
 assert.equal(parts.filter(p=>p.name==='coolOpal').length,4);
 for(const l of WORKSHOP_TASKS){
  assert.ok(bands.some(b=>l.z-.30>b.from&&l.z+.30<b.to));
  assert.ok(conveyors.some(o=>l.aim[2]===o.z&&Math.abs(l.x-o.x)<o.hx));
 }
});
