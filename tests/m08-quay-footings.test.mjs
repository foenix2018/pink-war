import test from 'node:test';
import assert from 'node:assert/strict';
import {buildCollisions,DOORS} from '../dist/m08-layout.js';
import {m08QuayFootingProfile,renderM08QuayFooting} from '../dist/m08-quay-footings.js';
const M=Object.fromEntries(['concreteDark','dark','steel','plate','graphite'].map(m=>[m,m]));
test('the plinths remain on four real wall spans and do not cross either loading door',()=>{
 const spans=buildCollisions().filter(m08QuayFootingProfile);assert.equal(spans.length,4);
 for(const w of spans){
  const style=m08QuayFootingProfile(w),hall=style==='hall',f=hall?w.z+w.hz:w.x+w.hx;
  renderM08QuayFooting(w,style,M,(m,o,U,V,tri)=>{
   assert.ok(m);assert.equal(tri,true);
   for(const [x,y,z] of [o,o.map((v,i)=>v+U[i]),o.map((v,i)=>v+V[i])]){
    assert.ok(y>=0&&y<=.9);
    const depth=(hall?z:x)-f;assert.ok(depth>-.005&&depth<.153);
    if(!hall)for(const door of DOORS.filter(d=>d.id==='portique'||d.id==='sas'))
      assert.ok(Math.abs(z-door.centre)>=door.width/2-.001);
   }
   assert.ok(Math.hypot(U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0])>1e-5);
  });
 }
});
test('scope and triangle count are bounded in the existing material buckets',()=>{
 const spans=buildCollisions().filter(m08QuayFootingProfile);
 const count=spans.reduce((s,w)=>s+renderM08QuayFooting(w,m08QuayFootingProfile(w),M,()=>{}),0);
 assert.equal(count,122);
});
