import {test} from 'node:test';
import assert from 'node:assert/strict';
import {CEILINGS,DOORS,ROOMS} from '../dist/m02-extension-layout.js';
import {m02AnnexPlans,buildM02AnnexRoofs} from '../dist/m02-enclave-annex-roofs.js';

test('each of the three enclave annexes has its own structure over the retained slab',()=>{
 const plans=m02AnnexPlans(ROOMS);
 assert.deepEqual(plans.map(v=>v.id),['dispensaire','radio','monte-charge']);
 assert.equal(new Set(plans.map(v=>v.spans.length)).size,3);
 for(const p of plans){
  const c=CEILINGS.find(v=>v.room===p.id);
  assert.ok(p.y>=c.y&&p.y<=c.y+c.height&&p.y>3.28);
  assert.ok(p.z0>p.room.z1&&p.z1<p.room.z2);
  assert.equal(p.spans[0][1],p.y);
  assert.equal(p.spans.at(-1)[1],p.y);
  assert.ok(p.spans.every(([x,h])=>x>p.room.x1&&x<p.room.x2&&h<=p.y+1.5));
  assert.ok(p.y>Math.max(...DOORS.filter(d=>d.id===p.id).map(d=>d.height)));
 }
});

test('roofs use upward cover faces and less than 145 triangles in the existing buckets',()=>{
 const M={concrete:'concrete',facade:'facade',plate:'plate',corrugated:'corrugated',helixBlack:'helixBlack'};
 let count=0;
 const r=buildM02AnnexRoofs({rooms:ROOMS,M,
  quad(m,o,u,v){assert.ok(m&&u[2]*v[0]-u[0]*v[2]>0);count+=2;},
  triangle(m,a,b,c){assert.ok(m&&Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>1e-4);count++;},
  box(m){assert.ok(m);count+=12;}
 });
 assert.equal(r.annexes,3);assert.equal(r.slopes,17);
 assert.ok(count<145);
});
