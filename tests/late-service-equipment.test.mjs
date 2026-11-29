import test from 'node:test';
import assert from 'node:assert/strict';
import {dressServiceEquipment,dressServerRack} from '../dist/late-service-equipment.js';
const p={x:12,y:4,z:-17,w:3.3,d:2.7,h:2.5};
function collect(compact=false){
 const boxes=[],cylinders=[],beams=[];
 return {boxes,cylinders,beams,kit:{compact,box:(...a)=>boxes.push(a),cyl:(...a)=>cylinders.push(a),beam:(...a)=>beams.push(a)}};
}
function checkBoxes(boxes){
 for(const [x,y,z,w,h,d] of boxes){
  assert.ok([x,y,z,w,h,d].every(Number.isFinite));assert.ok(Math.min(w,h,d)>0);
  assert.ok(Math.abs(x-p.x)+w/2<=p.w/2+.00001);
  assert.ok(Math.abs(z-p.z)+d/2<=p.d/2+.00001);
  assert.ok(y-h/2>=p.y-.00001&&y+h/2<=p.y+p.h+.00001);
 }
}
for(const kind of ['cargo','utility'])test(kind+' is a component assembly inside its original footprint',()=>{
 const a=collect(),b=collect(true);
 assert.equal(dressServiceEquipment({...p,material:kind},a.kit),true);
 assert.equal(dressServiceEquipment({...p,material:kind},b.kit),true);
 assert.ok(a.boxes.length>20);assert.ok(b.boxes.length<=a.boxes.length);
 checkBoxes(a.boxes);checkBoxes(b.boxes);
 assert.equal(dressServiceEquipment({...p,material:'existing'},a.kit),false);
});
test('server rack has multiple separate modules, and mobile uses fewer components',()=>{
 const a=collect(),b=collect(true);dressServerRack(p,a.kit);dressServerRack(p,b.kit);
 checkBoxes(a.boxes);checkBoxes(b.boxes);
 assert.ok(a.boxes.length>50&&b.boxes.length<a.boxes.length);assert.equal(a.beams.length,4);
});
