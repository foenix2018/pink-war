import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03DepotDispatch} from '../dist/m03-depot-dispatch.js';
test('dispatch details are grouped and do not enter the aisle or trolley volume',()=>{
  let detailed=0;
  for(const compact of [false,true]){
    const root=makeM03DepotDispatch(T,{compact});
    assert.equal(root.children.length,6);
    let tris=0;const p=new T.Vector3();
    for(const {geometry} of root.children){
      const a=geometry.getAttribute('position');
      tris+=(geometry.index?.count??a.count)/3;
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i);
        assert.ok(Number.isFinite(p.x+p.y+p.z));
        if(p.y>.14)assert.ok(p.z>-28.05&&p.x>35.55&&p.x<36.72);
      }
    }
    if(compact) assert.ok(tris<detailed);else detailed=tris;
    assert.ok(tris<1100);
  }
});
