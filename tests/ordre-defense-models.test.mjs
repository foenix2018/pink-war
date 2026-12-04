import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {makeOrdreDefenses} from '../dist/ordre-defense-models.js';
test('each fictional prop responds to impacts and is destructible independently',()=>{
 const lab=makeOrdreDefenses(T);
 assert.equal(lab.hit('other',0),false);
 assert.equal(lab.hit('camera',0),true);
 assert.equal(lab.snapshot().camera.health,1);
 lab.update(.03);
 assert.equal(lab.props[1].burst.visible,true);
 assert.equal(lab.hit('camera',.08),true);
 lab.update(1);
 assert.equal(lab.snapshot().camera.active,false);
 assert.equal(lab.snapshot().turret.health,3);
 assert.equal(lab.props[1].eye.visible,false);
 assert.equal(lab.hit('camera',2),false);
 assert.ok(lab.props[1].parts.some(p=>p.base.distanceTo(p.o.position)>.25));
 for(let i=0;i<3;i++)lab.hit('turret',2);
 lab.update(3);
 assert.equal(lab.snapshot().turret.active,false);
 lab.reset();
 assert.equal(lab.snapshot().turret.health,3);
 assert.equal(lab.snapshot().camera.health,2);
 for(const p of lab.props)for(const d of p.parts)assert.equal(d.o.position.distanceTo(d.base),0);
});

test('revision R2 has distinct silhouettes, separate lenses and accessible reset after visible damage',()=>{
 const lab=makeOrdreDefenses(T);
 const geometries=lab.props.map(p=>{
  const types=new Set();p.root.traverse(o=>{if(o.isMesh){types.add(o.geometry.type);assert.ok(o.geometry.attributes.position.count>0);}});
  return types;
 });
 assert.ok(geometries[2].has('LatheGeometry'));
 assert.ok(geometries[0].has('TubeGeometry')&&geometries[1].has('TubeGeometry'));
 for(const p of lab.props){assert.ok(p.parts.length>1);assert.equal(p.interior.visible,false);
  for(let i=0;i<p.max;i++)lab.hit(p.id,1);
 }
 lab.update(2);for(const p of lab.props){assert.equal(p.interior.visible,true);assert.equal(p.eye.visible,false);}
 lab.reset();for(const p of lab.props){assert.equal(p.interior.visible,false);assert.equal(p.eye.visible,true);}
});
