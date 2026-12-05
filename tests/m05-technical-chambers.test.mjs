import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS,DOORS,createTraversal} from '../dist/ligne9-layout.js';
import {M05_TECH_CHAMBERS,m05TechnicalChamberPlan,renderM05TechnicalChamber} from '../dist/m05-technical-chambers.js';
const get=id=>ROOMS.find(r=>r.id===id);

test('the pressure chamber and Orme get distinct upper sections within their rooms',()=>{
 assert.deepEqual(M05_TECH_CHAMBERS,['chambre','orme']);
 const a=m05TechnicalChamberPlan(get('chambre')),b=m05TechnicalChamberPlan(get('orme'));
 assert.notEqual(a.axis,b.axis);
 assert.equal(a.section[3][1],get('chambre').ceiling);
 const t=createTraversal();
 assert.equal(t.height(-10,80),0);
 assert.equal(t.height(35,88),0);
 const door=DOORS.find(o=>o.id==='orme');
 assert.ok(Math.min(...b.section.map(v=>v[1]))-b.depth>door.height+.20);
 assert.ok(Math.min(...a.section.map(v=>v[1]))-a.depth>9.7);
 assert.equal(m05TechnicalChamberPlan(get('pompes')),null);
});

test('folded liners face down, stay clear of all fixtures and do not enter the anchor crown',()=>{
 const M=Object.fromEntries(['plate','concrete','ceiling','dark','whiteTile','steel','cyan','white'].map(x=>[x,x]));
 for(const id of M05_TECH_CHAMBERS){
  let faces=[];const s=renderM05TechnicalChamber(get(id),{M,quad:(...f)=>faces.push(f)});
  const o=faces.filter(([m,a,u,v])=>Math.abs(u[2]*v[0]-u[0]*v[2])>.01);
  assert.ok(o.every(([m,a,u,v])=>u[2]*v[0]-u[0]*v[2]<0));
  assert.equal(s.panels,faces.length);
  assert.ok(s.panels<80);
  if(id==='chambre'){
   const nearAnchor=faces.filter(([m,a,u,v])=>m==='steel'&&a[0]>-14&&a[0]<-6&&a[2]>76&&a[2]<84);
   assert.equal(nearAnchor.length,0);
  }
  faces=[];
 }
});
