import test from 'node:test';
import assert from 'node:assert/strict';
import {decorateTile,I2_MATERIALS} from '../dist/i2-dressing.js';
import {I2_MOTOR_BAYS,i2AuxIndicator,i2MotorBay} from '../dist/i2-motor-kit.js';
import {zones} from '../dist/signature-story.js';
const get=(fn,...args)=>{const a=[];fn((...p)=>a.push(p),...args);return a;};
test('moteurs et tuyauteries ancrés dans trois cases pleines, hors du passage accroupi',()=>{
 const g=zones[2][3];
 for(const [tile,variant] of Object.entries(I2_MOTOR_BAYS)){
  const [i,j]=tile.split(',').map(Number);
  assert.equal(g[j][i],'#');
  assert.notEqual(g[j+1][i],'#');
  const actual=get(decorateTile,g,2,i,j);
  for(const [m,x,y,z,w,h,d] of get(i2MotorBay,variant)){
   assert.ok(I2_MATERIALS[m]&&Math.abs(x)+w/2<=1.5&&Math.abs(z)+d/2<=1.5&&y+h/2<=3.55);
   assert.ok(actual.some(p=>p[0]===m&&p[1]===i*3+x&&p[2]===y&&p[3]===j*3+z));
  }
 }
 assert.equal(g[7][13],'A');
});
test('le voyant de l’auxiliaire ne prétend pas tourner après validation ni pendant la coupure',()=>{
 assert.equal(i2AuxIndicator({used:false},false),'amber');
 assert.equal(i2AuxIndicator({used:true},false),'window');
 assert.equal(i2AuxIndicator({used:true},true),'dark');
 assert.equal(i2AuxIndicator({used:false},true),'dark');
});
