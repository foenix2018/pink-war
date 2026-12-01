import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
const contains=(p,x,z,pad=0)=>Math.abs(x-p.x)<=p.w/2+pad&&Math.abs(z-p.z)<=p.d/2+pad;
test('M15: all nine sectors have authored walls, furnishings and open door frames',()=>{
 for(const f of L.FLOORS){
  assert.ok(L.WALLS.some(p=>p.id.startsWith(f.id+'-')),f.id+' walls');
  assert.equal(L.SECTOR_PROPS.filter(p=>p.id.startsWith(f.id+'-')).length,2,f.id+' furnishings');
  assert.ok(L.DOORWAYS.some(p=>p.id.startsWith(f.id+'-')),f.id+' doors');
 }
});
test('M15: new walls and furnishings have matching collision geometry',()=>{
 const boxes=L.buildCollisions();
 for(const p of [...L.INTERIOR_WALLS,...L.OUTDOOR_WALLS,...L.SECTOR_PROPS]){
  assert.ok(boxes.some(b=>b.x===p.x&&b.z===p.z&&b.hx===p.w/2&&b.hz===p.d/2&&b.height===p.h),p.id);
 }
 for(const p of L.OBJECTIVE_TERMINALS)assert.ok(boxes.some(b=>b.id===p.id),p.id);
});
test('M15: objectives and the principal path stay clear of new walls and props',()=>{
 const solids=[...L.INTERIOR_WALLS,...L.OUTDOOR_WALLS,...L.SECTOR_PROPS];
 for(const p of L.INTERACTIONS)for(const o of solids)assert.ok(!contains(o,p.x,p.z,.45),p.id+' '+o.id);
 for(const a of L.GUIDES)for(let i=1;i<a.length;i++){
  const p=a[i-1],q=a[i],n=Math.max(1,Math.ceil(Math.hypot(q.x-p.x,q.z-p.z)*2));
  for(let k=0;k<=n;k++)for(const o of solids)assert.ok(!contains(o,p.x+(q.x-p.x)*k/n,p.z+(q.z-p.z)*k/n,.45),o.id+' obstructs guide');
 }
});
