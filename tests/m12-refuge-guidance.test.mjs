import test from 'node:test';
import assert from 'node:assert/strict';
import {FLOORS,walkSurfaces} from '../dist/m12-layout.js';
import {refugeRouteBeacons} from '../dist/m12-refuge-guidance.js';

test('AEGIS pin lights follow the visible deck, and magenta is limited to Résonance',()=>{
 const studs=refugeRouteBeacons(),dome=FLOORS.find(f=>f.id==='resonance');
 assert.ok(studs.length>120&&studs.length<335);
 assert.ok(studs.some(p=>p.material==='pink'));assert.ok(studs.some(p=>p.material==='warm'));
 for(const p of studs){
  assert.ok(walkSurfaces(p.x,p.z).some(s=>Math.abs(p.y-s.height-.024)<1e-8));
  if(p.material==='pink'){
   assert.ok(p.x>dome.x1&&p.x<dome.x2&&p.z>dome.z1&&p.z<dome.z2);
  }
  if(p.index<10||p.index>32)assert.equal(p.material,'warm');
 }
});
