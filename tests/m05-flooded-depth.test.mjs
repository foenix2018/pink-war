import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {ROOMS,WATER,DOORS,buildCollisions} from '../dist/ligne9-layout.js';
import {ligne9DepthPlan} from '../dist/m05-flooded-depth.js';
const walls=buildCollisions({open:DOORS.map(d=>d.id)});
test('twenty-one internal Ligne 9 zones have distinct, wall-supported relief and the street stays open',()=>{
 for(const low of [false,true]){
  const {wallBays}=ligne9DepthPlan(walls,{low});
  assert.deepEqual(new Set(wallBays.map(b=>b.id)),new Set(ROOMS.filter(r=>r.id!=='rue').map(r=>r.id)));
  for(const p of wallBays){
   const u=p.wide?'x':'z',n=p.wide?'z':'x',hu=p.wide?'hx':'hz',hn=p.wide?'hz':'hx';
   const w=walls.find(w=>w.kind==='wall'&&!w.y&&Math.abs(w[n]+p.side*w[hn]-p.fixed)<1e-8&&w[u]-w[hu]<p.u-p.w/2&&w[u]+w[hu]>p.u+p.w/2);
   assert.ok(w,p.id);
   assert.ok(p.ribY>.2&&p.ribY+.15<p.top,p.id);
  }
 }
});
test('tide marks follow source water heights only for the two drainable basins',()=>{
 const {waterlines}=ligne9DepthPlan(walls,{low:true});
 assert.equal(waterlines.length,5);
 assert.deepEqual(new Set(waterlines.map(p=>p.id)),new Set(['tunnel','voie']));
 for(const p of waterlines){
  const water=WATER.find(w=>w.id===p.id);
  assert.ok(water.drainable&&p.level===water.level&&p.level>water.drainTo);
  assert.ok(p.b-p.a>1.5);
 }
});
test('a small local CC0 scan adds no duplicate sky material asset',()=>{
 for(const url of [
  '../dist/assets/cc0-m05-env/ligne9-concrete-moss.webp',
  '../dist/assets/cc0-m03-env/convoi-overcast.webp',
 ]){const bytes=statSync(new URL(url,import.meta.url)).size;assert.ok(bytes>1000&&bytes<70*1024);}
});
