import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachVesperEvacDecor,VESPER_REPLIS} from '../dist/m00-vesper-evac-decor.js';
test('the aid shelters appear only in the evacuation view and keep the vehicle lanes clear',()=>{
 const city=new T.Group(),r=attachVesperEvacDecor(T,city);
 assert.equal(r.stats().stops,2);assert.ok(r.stats().draws<=7);
 assert.equal(VESPER_REPLIS.length,2);
 for(let i=0;i<6;i++) {r.update(i);assert.equal(r.group.visible,i===3);}
 const b=new T.Box3().setFromObject(r.group);
 assert.ok(b.min.x>9.245);assert.ok(b.max.y<3.3);
 r.dispose();assert.equal(city.children.length,0);
});
