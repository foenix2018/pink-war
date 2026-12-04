import test from 'node:test';
import assert from 'node:assert/strict';
import {M11_RESCUE_BUILDINGS,civilBuildingParts,civilLocalToWorld,CIVIL_PORTAL} from '../dist/rigid-civil-buildings.js';
import {m11RescueCrownPlan,addM11RescueCrowns} from '../dist/m11-rescue-crowns.js';

test('the three rescue buildings have distinct shells seated on their existing slabs',()=>{
 const plans=m11RescueCrownPlan();
 assert.equal(plans.length,3);
 assert.equal(new Set(plans.map(p=>p.section.length)).size,3);
 for(const p of plans){
  const {site}=p,{parts,sign}=civilBuildingParts(site),slab=parts.find(b=>b.id==='roof-slab');
  assert.ok(p.base>slab.y-slab.h/2&&p.base<slab.y+slab.h/2);
  assert.ok(p.base>CIVIL_PORTAL.height&&p.base>sign.y+.16);
  assert.ok(p.z1>-site.d/2&&p.z2<site.d/2);
  assert.ok(p.section[0][0]>-site.w/2&&p.section.at(-1)[0]<site.w/2);
  for(const q of parts.filter(b=>b.id.startsWith('service-roof-'))){
   assert.ok(q.v-q.d/2>p.z1&&q.v+q.d/2<p.z2);
   for(const u of [q.u-q.w/2,q.u+q.w/2]){
    const i=p.section.findIndex(v=>v[0]>=u),[a,b]=p.section.slice(i-1,i+1);
    assert.ok(a[1]+(b[1]-a[1])*(u-a[0])/(b[0]-a[0])>q.y+q.h/2+.1);
   }
  }
 }
});

test('world-space roof facets face upwards and do not protrude over either Poste C threshold',()=>{
 const caps=[];
 const kit={sector(){},rod(){},quad(a,b,c,d){caps.push([a,b,c,d])}};
 assert.equal(addM11RescueCrowns(kit,{low:true}),21);
 for(let i=0;i<caps.length;i+=3){
  const [a,b,c]=caps[i];
  const n=(b[2]-a[2])*(c[0]-a[0])-(b[0]-a[0])*(c[2]-a[2]);
  assert.ok(n>0&&[a,b,c].flat().every(Number.isFinite));
 }
 const site=M11_RESCUE_BUILDINGS.find(x=>x.id==='poste-c');
 const points=caps.slice(-18).flat();
 const [, ,front]=civilLocalToWorld(site,0,0,site.d/2),[,,back]=civilLocalToWorld(site,0,0,-site.d/2);
 assert.ok(points.every(([,y,z])=>z>back&&z<front&&y>site.y+CIVIL_PORTAL.height));
});
