import {test} from 'node:test';
import assert from 'node:assert/strict';
import {WRECKS,FLOOD_ORDER,floodStage} from '../dist/m05-flood-setpiece.js';
import {WATER,ROOMS} from '../dist/ligne9-layout.js';

test('both trainwrecks are entirely above the rail pit, never over the accessible platform',()=>{
 const pit=WATER.find(w=>w.id==='voies');
 for(const car of WRECKS){
   const halfX=car.length*.5+.35,halfZ=car.width*.5+Math.abs(car.yaw)*halfX+.1;
   assert.ok(car.x-halfX>pit.x1&&car.x+halfX<pit.x2,car.id);
   assert.ok(car.z-halfZ>pit.z1&&car.z+halfZ<pit.z2,car.id);
 }
});
test('escape water onset is staggered, progressive, and respects the old height bound',()=>{
 assert.ok(Object.keys(FLOOD_ORDER).every(id=>ROOMS.some(r=>r.id===id)));
 const phase=(id,progress,active=true)=>floodStage(id,{progress,active});
 assert.equal(phase('chambre',0).visible,true);assert.equal(phase('sas',0).visible,false);
 assert.equal(phase('voie',.05).visible,true);assert.equal(phase('sas',.05).visible,false);
 assert.ok(phase('chambre',.64).y>phase('chambre',.28).y);
 assert.equal(phase('chambre',1).y,.55);assert.equal(phase('sas',1).y,.55);
 assert.equal(phase('sas',1,false).visible,false);assert.equal(phase('orme',1).visible,false);
});
