import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BAY_SERVICES,makeM01BayServices} from '../dist/m01bis-bay-services.js';
import {BAY_SERVICES_PLACEMENT} from '../dist/m01bis-station-rooms-plan.js?v=remise-v67';
import {COLLIDERS,OPENING,moveStation} from '../dist/m01bis-world.js';
import {isM01StationSafe} from '../dist/m01bis-station-safety.js';
test('ten coherent fixtures on the east wall, compact build is batched',()=>{
 assert.equal(BAY_SERVICES.sections.length,10);
 assert.equal(new Set(BAY_SERVICES.sections).size,10);
 const groups=[true,false].map(low=>makeM01BayServices(T,{low}));
 const counts=groups.map(g=>g.children.reduce((s,n)=>s+n.geometry.attributes.position.count/3,0));
 assert.ok(counts[0]<5000&&counts[1]<7200&&counts[0]<counts[1],String(counts));
 for(const g of groups){
  assert.equal(g.children.length,3);g.updateMatrixWorld(true);
  for(const s of g.children)assert.ok(s.geometry.attributes.color.count===s.geometry.attributes.position.count&&!s.castShadow);
  const a=new T.Box3().setFromObject(g);
  assert.ok(a.min.x>=12.432&&a.max.x<12.739&&a.min.z>-29.60&&a.max.z< -26.55);
 }
});
test('guarded mounting stays off the vehicle line, safe station and original shutter control',()=>{
 const f=BAY_SERVICES_PLACEMENT.footprint;
 assert.ok(COLLIDERS.some(c=>c.join(',')===f.join(',')));
 assert.ok(f[0]-f[2]>12.4);
 const p={x:2,z:-28};
 for(let i=0;i<60;i++)moveStation(p,0,-.12,1,1);
 assert.ok(p.z< -34.8&&Math.abs(p.x-2)<.01,JSON.stringify(p));
 assert.equal(isM01StationSafe(p),true);
 assert.deepEqual(OPENING.find(x=>x.id==='porte-remise').at,[5.49,-36.30]);
});
