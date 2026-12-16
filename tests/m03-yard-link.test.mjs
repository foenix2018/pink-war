import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03YardLink} from '../dist/m03-yard-link.js';
test('the rear opening keeps its full traversable width at standing height',()=>{
  let detailed=0;
  for(const compact of [false,true]){
    const root=makeM03YardLink(T,{compact});
    assert.equal(root.children.length,5);
    let tris=0;const p=new T.Vector3();
    for(const {geometry} of root.children){
      const a=geometry.getAttribute('position');
      tris+=(geometry.index?.count??a.count)/3;
      for(let i=0;i<a.count;i++){
        p.fromBufferAttribute(a,i);
        assert.ok(Number.isFinite(p.x+p.y+p.z));
        if(p.y>.14&&p.y<2.8) assert.ok(Math.abs(p.z+19.4)>1.24);
      }
    }
    if(compact) assert.ok(tris<detailed);else detailed=tris;
    assert.ok(tris<500);
  }
});
