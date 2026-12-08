import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M02_CLINIC_BAYS} from '../dist/m02-clinic-bays.js';
import {M02_CARE_CURTAINS,curtainFootprint} from '../dist/medical-curtains.js';
import {createDispensaryDetails} from '../dist/dispensary-details.js';
import {DOORS,INTERACTIONS,extensionObstacles,ROOMS} from '../dist/m02-extension-layout.js';

const overlaps=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx&&Math.abs(a.z-b.z)<a.hz+b.hz;
test('four care bays match the four physical beds, away from the sole door and register',()=>{
 const room=ROOMS.find(r=>r.id==='dispensaire');
 const obstacles=extensionObstacles({open:DOORS.map(d=>d.id)});
 const beds=obstacles.filter(o=>o.clinicBay);
 assert.equal(beds.length,4);
 assert.deepEqual(beds.map(o=>[o.clinicBay,o.x,o.z,o.hx,o.hz,o.height]),M02_CLINIC_BAYS.map(b=>[b.number,b.x,b.z,b.hx,b.hz,b.height]));
 const register=INTERACTIONS.find(p=>p.id==='registre-soins');
 const protectedAreas=[{x:20,z:85.5,hx:1.55,hz:5},{...register,hx:1.35,hz:1.35}];
 for(const bed of beds){
  assert.ok(bed.z-bed.hz>room.z1+.5&&bed.z+bed.hz<room.z2-.5);
  assert.ok(!protectedAreas.some(p=>overlaps(bed,p)));
  assert.ok(!obstacles.some(o=>o!==bed&&(o.y||0)<bed.height&&overlaps(o,bed)));
  assert.ok(M02_CARE_CURTAINS.every(p=>!overlaps(bed,curtainFootprint(p))));
  assert.ok(bed.x+bed.hx<17,'leave unobstructed access at the foot of every bed');
 }
});
test('all four detailed beds and the three dividers build in the mobile profile',()=>{
 const world=new T.Group();
 const clinic=createDispensaryDetails(T,world,{low:true});
 for(const b of M02_CLINIC_BAYS)clinic.bed({...b,clinicBay:b.number});
 clinic.finish();clinic.update(1,{x:20,y:1.7,z:85});
 assert.equal(clinic.stats().beds,4);
 assert.equal(clinic.stats().curtains.panels,3);
 clinic.dispose();
});
