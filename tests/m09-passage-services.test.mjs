import test from 'node:test';
import assert from 'node:assert/strict';
import {DATA,linkEnds,linkPoint} from '../dist/m09-layout.js';
import {gardenGuideIndex,gardenGuideInsets,gardenServicePlan} from '../dist/m09-passage-services.js';
test('garden inset guide follows each link without selecting details above eye level',()=>{
 const near=gardenGuideIndex(),insets=gardenGuideInsets();
 assert.ok(insets.length>50);
 for(const l of DATA.links){
  const [a,b]=linkEnds(l),n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/2);
  const p=linkPoint(l,Math.round(n*.52)/n);
  assert.ok(near(p.x,p.height+.035,p.z),l.id);
  assert.equal(near(p.x,p.height+1,p.z),false,l.id);
  assert.ok(insets.some(i=>i.id===l.id),l.id);
 }
});
test('greenhouse hangers connect exactly to roof nodes and clear the walking volume',()=>{
 for(const p of DATA.platforms.filter(p=>p.id==='research'||p.id==='pavilion'))
  for(const s of gardenServicePlan(p)){
   assert.equal(s.hangers.length,3);assert.ok(s.y-p.y>3.5);
   for(const {from,to} of s.hangers){
    assert.ok(to[1]>=from[1]+2);
    const n=((to[0]-p.x)/(p.r*.83))**2+((to[2]-(p.z-3))/(p.r*.70))**2+((to[1]-p.y)/(p.r*.65))**2;
    assert.ok(Math.abs(n-1)<1e-8);
   }
  }
});
test('direction labels use real rail supports and point along the named traversal',async()=>{
 const {gardenRailWayfinding}=await import('../dist/m09-passage-services.js');
 const plaques=gardenRailWayfinding();
 assert.ok(plaques.length>=4);
 assert.ok(plaques.some(p=>p.id==='liberation-extraction'));
 for(const p of plaques){
  const [a,b]=linkEnds(DATA.links.find(l=>l.id===p.id));
  const dx=b.x-a.x,dz=b.z-a.z;
  assert.equal(p.support.kind,'garde-corps');
  assert.ok(Math.hypot(p.x-p.support.x,p.z-p.support.z)<.09);
  assert.equal(p.direction,(dx*Math.cos(p.yaw)-dz*Math.sin(p.yaw))>0?'→':'←');
 }
});
