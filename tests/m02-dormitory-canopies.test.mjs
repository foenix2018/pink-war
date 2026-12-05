import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M02_DORMITORIES,civilBuildingParts} from '../dist/rigid-civil-buildings.js';
import {m02DormitoryCanopyPlans,buildM02DormitoryCanopies} from '../dist/m02-dormitory-canopies.js';

test('each dorm has a distinct hood seated above the existing slab and clear of the service bay',()=>{
 const plans=m02DormitoryCanopyPlans();
 assert.equal(plans.length,3);
 assert.equal(new Set(plans.map(v=>JSON.stringify(v.cover))).size,3);
 for(const p of plans){
  const slab=civilBuildingParts(p.site).parts.find(v=>v.id==='roof-slab');
  const bay=civilBuildingParts(p.site).parts.find(v=>v.id==='service-roof-bay');
  assert.ok(p.base<slab.y+slab.h*.5&&p.base>2.9);
  assert.ok(p.back>bay.v+bay.d*.5);
  assert.ok(p.width<p.site.w&&p.front-p.site.d/2<.24);
 }
});

test('three canopies have outward facing roofs and reuse existing material buffers',()=>{
 const M={corrugated:'roof',paintedMetal:'end',steel:'mount'};
 const group=new Set();let faces=0;
 const r=buildM02DormitoryCanopies({M,sites:M02_DORMITORIES,
  quad(m,o,u,v){assert.ok(u[2]*v[0]-u[0]*v[2]>0);group.add(m);faces+=2;},
  triangle(m){group.add(m);faces++;},
  box(m){group.add(m);faces+=12;}
 });
 assert.equal(r.canopies,3);assert.equal(r.folds,11);
 assert.equal(group.size,3);assert.ok(faces<150);
});
