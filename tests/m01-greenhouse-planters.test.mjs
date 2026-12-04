import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {greenhousePlanterProfile,createGreenhousePlanters} from '../dist/m01-greenhouse-planters.js';
import {extensionObstacles,roomAt} from '../dist/m01-extension-layout.js';
const beds=extensionObstacles().filter(o=>o.kind==='bed'&&roomAt(o.x,o.z)==='serre');

test('greenhouse beds have a chamfered lip, planter soil below it and no bigger footprint',()=>{
  assert.equal(beds.length,4);
  for(const o of beds){
    const p=greenhousePlanterProfile(o);
    assert.ok(p.soil.y<p.rim[2].y);
    assert.equal(p.rim[2].points.length,8);
    for(const ring of [...p.shell,...p.rim,p.soil])for(const [x,z] of ring.points)assert.ok(Math.abs(x)<=o.hx&&Math.abs(z)<=o.hz);
  }
  for(const x of [20,36]){
    const [south,north]=beds.filter(o=>o.x===x);
    assert.ok(Math.abs(south.z-north.z)-south.hz-north.hz>=10);
  }
  const basin=extensionObstacles().find(e=>e.kind==='basin');
  assert.ok(beds.every(o=>Math.abs(o.x-basin.x)-o.hx-basin.hx>3));
});
for(const low of [true,false])test(`all four beds share a bounded static batch (low=${low})`,()=>{
  const keys=['concrete','plate','soil','dark','steel','red'];
  const M=Object.fromEntries(keys.map(k=>[k,new T.MeshStandardMaterial({name:k})]));
  const root=new T.Group();
  const a=createGreenhousePlanters(T,root,{M,low});
  for(const o of beds)a.dress(o);
  const meshes=a.finish();
  assert.equal(meshes.length,6);
  assert.ok(meshes.reduce((n,m)=>n+m.geometry.attributes.position.count/3,0)<4500);
  for(const mesh of meshes){
    const a=mesh.geometry.attributes.position;
    for(let i=0;i<a.count;i++)assert.ok(beds.some(o=>Math.abs(a.getX(i)-o.x)<=o.hx+.001&&Math.abs(a.getZ(i)-o.z)<=o.hz+.001));
  }
});
