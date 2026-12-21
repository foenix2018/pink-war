import test from 'node:test';
import assert from 'node:assert/strict';
import {i2PostalWagon} from '../dist/i2-train-kit.js';
import {I2_MATERIALS} from '../dist/i2-dressing.js';
const get=n=>{const out=[];i2PostalWagon((...p)=>out.push(p),n);return out;};
test('le nouveau convoi reste dans le gabarit visuel avant et ne franchit pas le quai',()=>{
 for(let n=0;n<3;n++)for(const [m,x,y,z,w,h,d] of get(n)){
  assert.ok(I2_MATERIALS[m]);
  assert.ok(Math.abs(x)+w/2<=1.39&&(y-h/2)>=.0&&z+n*5.2-d/2>=-2.60&&z+n*5.2+d/2<=13.00);
 }
});
test('huit roues par wagon, centrées sur les deux rails sans pénétrer dans la voie',()=>{
 for(let n=0;n<3;n++){
  const wheels=get(n).filter(([m,,,,,h,,shape])=>m==='dark'&&shape==='roller'&&h===.50);
  assert.equal(wheels.length,8);
  assert.ok(wheels.every(([,x,y,,,,d])=>Math.abs(Math.abs(x)-.89)<.01&&Math.abs(y-d*.5-.09)<.001));
 }
});
test('feux blancs sur la tête, rouges sur la queue, aucun feu entre deux wagons',()=>{
 assert.deepEqual([0,1,2].map(n=>get(n).filter(([m])=>m==='white'||m==='red').map(p=>p[0])),[['white','white'],[],['red','red']]);
});
