import {test} from 'node:test';
import assert from 'node:assert/strict';
import {MEDICAL_BAY,M07_DOSSIER_READER,MEDICAL_CASES,archiveSolids,memoryPhase} from '../dist/m07-medical-bay-spec.js';
import {buildCollisions,INTERACTIONS} from '../dist/m07-layout.js';

test('the archive recess is open along the accessible inspection aisle with the dossier reader mounted on the wall',()=>{
 const boxes=buildCollisions().filter(o=>['building','medical-prop'].includes(o.kind));
 const isBlocked=(x,z,r=.36)=>boxes.some(o=>Math.abs(x-o.x)<o.hx+r&&Math.abs(z-o.z)<o.hz+r);
 for(let z=MEDICAL_BAY.z2+2;z>MEDICAL_BAY.z1+.65;z-=.25)assert.equal(isBlocked(75.34,z),false,z);
 assert.equal(archiveSolids().length,3);
 assert.equal(MEDICAL_CASES.length,2);
 assert.equal(isBlocked(75.34,MEDICAL_BAY.z1-.8),true);
 assert.equal(INTERACTIONS.find(i=>i.id==='doc-dossier').z,M07_DOSSIER_READER.z);
});
test('the fragment is sensory and closes into a local protected state',()=>{
 assert.equal(memoryPhase(null).label,'sleeping');assert.equal(memoryPhase(0).label,'carrier');
 assert.equal(memoryPhase(4).label,'water');assert.equal(memoryPhase(8).label,'interval');
 assert.equal(memoryPhase(8,{chapter:'dossier'}).label,'marks');
 assert.equal(memoryPhase(24,{seen:true}).label,'sealed');
 assert.equal(memoryPhase(3,{reduced:true}).strength,memoryPhase(5,{reduced:true}).strength);
});
