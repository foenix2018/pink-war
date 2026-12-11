import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planVesperEntrances,attachVesperStreetFinish} from '../dist/m00-vesper-street-finish.js';

test('Vesper entrance details cover all ten buildings by use',()=>{
 const doors=planVesperEntrances();
 assert.equal(doors.length,10);
 assert.equal(new Set(doors.map(p=>p.fittings)).size,5);
 for(const d of doors)assert.ok(Math.abs(d.edge)-.67>9.245);
});
test('new Vesper street and station materials do not enter either vehicle lane',()=>{
 const city=new T.Group(),c=attachVesperStreetFinish(T,city,{compact:true}),h=attachVesperStreetFinish(T,new T.Group());
 assert.equal(c.stats().platforms,1);
 assert.ok(c.stats().draws<=10);
 assert.ok(c.stats().triangles<6300&&c.stats().triangles<h.stats().triangles);
 for(const o of c.group.children){
  const p=o.geometry.getAttribute('position');
  for(let i=0;i<p.count;i++)assert.ok(Math.abs(p.getX(i))>9.245);
 }
 c.dispose();h.dispose();assert.equal(city.children.length,0);
});
