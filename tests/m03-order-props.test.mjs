import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createM03OrderProps,orderPlacements} from '../dist/m03-order-props.js';
import {reconstructionOpening as L} from '../dist/m03-reconstruction-layout.js';

test('two actual public notices, two connected industrial racks, no new light slots or mission blockers',()=>{
  const scene=new T.Scene(),props=createM03OrderProps(T,scene);
  assert.deepEqual(props.stats(),{screens:2,racks:2,powered:true});
  assert.ok(orderPlacements.notices.every(n=>n.lines[0]==='AVIS AUX SURVIVANTS'));
  scene.updateMatrixWorld(true);
  for(const name of ['ORDRE / baie de données 1','ORDRE / baie de données 2','ORDRE / alimentation et faisceaux de données']){
    const node=scene.getObjectByName(name);assert.ok(node);
    const b=new T.Box3().setFromObject(node);
    assert.ok(b.max.z < -91.6 && b.min.z > -93.08,node.name);
    assert.ok(b.max.y < 3.5 && b.min.y >= .13,node.name);
    const interaction=L.INTERACTIONS.find(i=>i.id==='chaine');
    assert.ok(Math.hypot(interaction.x-b.min.x,interaction.z-b.max.z)>10);
  }
  assert.ok(!scene.children.some(o=>o.isLight));
  props.setPower(false);assert.equal(props.stats().powered,false);
  props.setPower(true);assert.equal(props.stats().powered,true);
});
