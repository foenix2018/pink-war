import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {segmentBox,footprintContains} from '../dist/world-collision.js';
test('M15 four research buildings have authored side partitions, and exterior zones have field cover',()=>{
 assert.equal(L.PARTITIONS.length,16);
 for(const room of L.ROOMS.filter(r=>r.id!=='pods'))assert.equal(L.PARTITIONS.filter(p=>p.id.startsWith(room.id+'-')).length,4);
 for(const id of ['access','security','arena','evac'])assert.ok(L.ACCESS_COVER.filter(p=>p.id.startsWith(id+'-')).length>=3);
 const cols=L.buildCollisions({open:[L.ACCESS_DOOR.id]});
 for(const p of [...L.PARTITIONS,...L.ACCESS_JAMBS,...L.ACCESS_COVER]){
  const c=cols.find(v=>v.id===p.id);assert.ok(c,p.id);assert.equal(c.hx,p.w/2);assert.equal(c.hz,p.d/2);assert.equal(c.height,p.h);
  for(const g of L.GUIDES)for(let i=1;i<g.length;i++){const a=g[i-1],b=g[i],steps=Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.2));for(let j=0;j<=steps;j++){const t=j/steps,x=a.x+(b.x-a.x)*t,z=a.z+(b.z-a.z)*t,y=L.groundSample(x,z);assert.ok(!(Math.abs(y-c.y)<2&&footprintContains(c,x,z,.5)),p.id+' intersects guide');}}
  for(const q of [...L.INTERACTIONS,...L.SUPPLIES,...Object.values(L.ENCOUNTERS).flat(),...Object.values(L.REINFORCEMENTS).flat()])assert.ok(!(Math.abs(q.y-c.y)<2&&footprintContains(c,q.x,q.z,.5)),p.id+' intersects spawn/objective');
 }
});
test('M15 gate blocks movement and projectile trace until unlocked, then its leaf collider disappears',()=>{
 const d=L.ACCESS_DOOR,closed=L.buildCollisions(),opened=L.buildCollisions({open:[d.id]}),leaf=closed.find(c=>c.id===d.id);
 assert.ok(leaf);assert.equal(opened.some(c=>c.id===d.id),false);
 const a={x:d.centre,z:d.fixed+2,y:d.y+1.4},b={x:d.centre,z:d.fixed-2,y:d.y+1.4};
 assert.notEqual(segmentBox(a,b,leaf),null);
 assert.ok(opened.some(c=>c.id==='access-jamb-1'));
});
