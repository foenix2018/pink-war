import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {AREAS,DOORS,buildCollisions} from '../dist/m04-layout.js';
import {m04DepthPlan,STATION_SYSTEMS} from '../dist/m04-station-depth.js';
const walls=buildCollisions({open:DOORS.map(d=>d.id)});
test('JANUS wall relief lies on existing walls and outside door spans',()=>{
 for(const low of [true,false]){
  const {bays}=m04DepthPlan(walls,{low});
  assert.deepEqual(new Set(bays.map(b=>b.zone)),new Set(['quai','cour','hangar','atelier','anneau']));
  assert.ok(bays.length>=35&&bays.length<=124);
  for(const p of bays){
   const u=p.wide?'x':'z',n=p.wide?'z':'x',hu=p.wide?'hx':'hz',hn=p.wide?'hz':'hx';
   const wall=walls.find(w=>w.kind==='wall'&&!w.y&&Math.abs(w[n]+p.side*w[hn]-p.wall)<1e-8&&w[u]-w[hu]<p.u-p.w/2&&w[u]+w[hu]>p.u+p.w/2);
   assert.ok(wall);
  }
 }
});
test('functional ground sets are clear of the utility silhouette foundations',()=>{
 for(const r of STATION_SYSTEMS)for(const a of AREAS){
  assert.ok(r.x-(r.w+1)/2>a.x2||r.x+(r.w+1)/2<a.x1||r.z-(r.d+1)/2>a.z2||r.z+(r.d+1)/2<a.z1,r.id+' : '+a.id);
 }
});
test('the JANUS CC0 panorama is local and small',()=>{
 const s=statSync(new URL('../dist/assets/cc0-m04-env/janus-qwantani-night.webp',import.meta.url));
 assert.ok(s.size>1024&&s.size<25*1024);
});
