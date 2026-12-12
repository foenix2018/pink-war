import test from 'node:test';
import assert from 'node:assert/strict';
import {densityPlan,buildCollisions,objectiveStations,GUIDES} from '../dist/m16-layout.js';
import {plannedSasPractical} from '../dist/m16-sas-service-practical.js';

test('les luminaires de l’accès ont un ancrage et leur pied coïncide avec le volume physique',()=>{
 const items=densityPlan().islands,solids=buildCollisions();
 const lamps=items.filter(p=>plannedSasPractical(p));
 assert.ok(lamps.length>=8);
 for(const p of lamps){
  const q=plannedSasPractical(p),[u,h,z]=q.foot;
  assert.ok(Math.abs(u)+.17<q.w*.5&&Math.abs(z)+.16<q.d*.5&&h<.10);
  assert.ok(Math.abs(q.body[0])<q.w*.5&&q.body[1]>2);
  const x=p.x+(p.rot?z:u),zz=p.z+(p.rot?u:z);
  assert.ok(solids.some(c=>c.kind==='m16-density'&&Math.abs(c.x-x)<1e-8&&Math.abs(c.z-zz)<1e-8&&c.height===1.98));
  for(const wp of GUIDES.slice(0,3).flat())assert.ok(Math.hypot(wp.x-x,wp.z-zz)>1.2);
 }
 const gate=objectiveStations().find(p=>p.id==='gate');
 assert.equal(gate.x,-151.55);assert.equal(gate.z,84);
 assert.equal(plannedSasPractical({sector:'archives',link:false}),null);
});
