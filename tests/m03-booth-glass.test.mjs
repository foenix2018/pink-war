import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.module.min.js';
import {fitM03BoothGlass} from '../dist/m03-booth-glass.js';

test('only the hut pane opts out of transmission on compact devices',()=>{
  for(const compact of [false,true]){
    const root=new T.Group(),pane=new T.Group();
    pane.userData.name='PW_BoothGlass.001';
    const m=new T.MeshPhysicalMaterial({transmission:.92});
    const sky=new T.MeshPhysicalMaterial({transmission:.4});
    pane.add(new T.Mesh(new T.PlaneGeometry(),m));
    root.add(pane,new T.Mesh(new T.PlaneGeometry(),sky));
    assert.equal(fitM03BoothGlass(root,{compact}),1);
    assert.equal(sky.transmission,.4);
    assert.equal(m.transmission,compact?0:.92);
    assert.equal(m.depthWrite,!compact);
    assert.equal(m.transparent,compact);
    assert.equal(m.clearcoat,.24);
  }
});
test('cour.glb exports actual transmissive glazing under its own named node',()=>{
  const b=readFileSync(new URL('../dist/assets/m03-reconstruction/cour.glb',import.meta.url));
  const d=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
  const pane=d.nodes.find(n=>n.name?.startsWith('PW_BoothGlass'));
  assert.ok(pane);
  const geos=n=>n.mesh!==undefined?[n]:n.children?.flatMap(i=>geos(d.nodes[i]))??[];
  assert.ok(geos(pane).some(n=>d.meshes[n.mesh].primitives.some(p=>d.materials[p.material].extensions?.KHR_materials_transmission?.transmissionFactor>.8)));
});
