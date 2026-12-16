import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03DepotThreshold} from '../dist/m03-depot-threshold.js';
test('the depot inlay stays shallow and its fittings outside the usable entrance',()=>{
  let detailed=0;
  for(const compact of [false,true]){
    const root=makeM03DepotThreshold(T,{compact});
    assert.equal(root.children.length,4);
    let tris=0;const p=new T.Vector3();
    for(const {geometry} of root.children){
      const a=geometry.getAttribute('position');
      tris+=(geometry.index?.count??a.count)/3;
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i);
        assert.ok(Number.isFinite(p.x+p.y+p.z));
        if (p.y>.16) assert.ok(Math.abs(p.z+32.1)>2.57);
      }
    }
    if(compact) assert.ok(tris<detailed);else detailed=tris;
    assert.ok(tris<1200);
  }
});
