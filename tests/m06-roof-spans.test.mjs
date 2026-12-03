import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,HEIGHTS,buildCollisions,DOORS,createTraversal} from '../dist/m06-layout.js';
import {m06RoofSpans,renderM06RoofTrim} from '../dist/m06-roof-spans.js';

test('foundry canopy and other roof bands never fill skylight spans in the collision data',()=>{
 const roofs=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>c.kind==='toiture');
 for(const a of AREAS.filter(a=>a.roof)){
  const same=roofs.filter(c=>c.x-c.hx===a.x1&&c.x+c.hx===a.x2&&Math.abs(c.y-a.roof)<1e-8);
  const spans=m06RoofSpans(a);
  assert.equal(same.length,spans.length,a.id);
  for(const [i,s] of spans.entries()){
   assert.equal(s.from,same[i].z-same[i].hz);
   assert.equal(s.to,same[i].z+same[i].hz);
   if(s.slot)assert.ok(same.every(c=>c.z+c.hz<=s.slot[0]||c.z-c.hz>=s.slot[1]),a.id+' open slot');
  }
 }
 const cabin=AREAS.find(a=>a.id==='cabine');
 assert.ok(cabin.roof-HEIGHTS.cabine>3);
 const t=createTraversal();
 assert.equal(t.height(-23,48,0,HEIGHTS.cabine),HEIGHTS.cabine);
});

test('foundry trim uses upper anchors and adds a flush floor sill only inside the core opening',()=>{
 const m=new Proxy({},{get:(_,k)=>k});
 const a=[],f=[],b=[];
 const render=(arr,low)=>renderM06RoofTrim({AREAS,M:m,low,piece:(...v)=>arr.push(v),floorRect:(...v)=>f.push(v)});
 assert.equal(render(a,true),a.length); 
 assert.equal(render(b,false),b.length);
 assert.ok(b.length>a.length&&a.length>80);
 for(const [,x,y,z,w,h,d] of b){
  assert.ok([x,y,z,w,h,d].every(Number.isFinite));
  assert.ok(y>=6.9,'attachments remain above player head on the control deck');
 }
 assert.ok(f.every(([,x1,x2,z1,z2,y])=>x1>7&&x2<13&&z1>=-22&&z2<=-20&&y<.02));
});
