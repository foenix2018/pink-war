import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachM03OrderLooms,m03OrderLoomRoutes} from '../dist/m03-order-looms.js';

const zones={depot:true,poste:true,usine:true};
test('red looms reuse the shared meshes and leave headroom and the dock clear',()=>{
  const routes=m03OrderLoomRoutes(T,zones);
  assert.equal(routes.length,3);
  assert.deepEqual(routes.map(r=>r.color),['red','red','red']);
  for(const route of routes){
    for(const cord of route.cords){
      const samples=cord.curve.getPoints(144);
      if(route.id==='m03-depot')assert.ok(samples.every(p=>p.y-cord.radius>5.47&&p.z>-28));
      assert.ok(samples.every(p=>p.y-cord.radius>3.18&&p.y+cord.radius<route.roof),route.id);
      assert.ok(samples[Math.floor(samples.length/2)].y<Math.min(route.a.y,route.b.y)-.35,route.id);
    }
  }
  const scene=new T.Scene(),rig=attachM03OrderLooms(T,scene,zones);
  assert.equal(rig.stats.cords,9);assert.equal(rig.stats.lights,0);assert.ok(rig.stats.batches<=12);
  for(const id of ['m03-poste','m03-usine']){
    const material=rig.root.getObjectByName(id+' / signal').material;
    const red=material.color.r,other=rig.root.getObjectByName('m03-depot / signal').material.color.r;
    assert.ok(rig.setCircuitPower(id,false));assert.ok(material.color.r<red*.2);
    assert.equal(rig.root.getObjectByName('m03-depot / signal').material.color.r,other);
    rig.setCircuitPower(id,true);assert.equal(material.color.r,red);
  }
  rig.dispose();assert.equal(scene.children.length,0);
});
