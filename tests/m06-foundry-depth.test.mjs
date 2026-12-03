import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {DOORS,buildCollisions} from '../dist/m06-layout.js';
import {m06DepthPlan,FOUNDRY_FEEDERS} from '../dist/m06-foundry-depth.js';
import {PLAY_HALF} from '../dist/m06-horizon.js';

test('foundry side-wall modules use the solid wall spans and preserve all openings',()=>{
 const walls=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const low of [false,true]){
  const {wallBays}=m06DepthPlan(walls,{low});
  assert.deepEqual(new Set(wallBays.map(b=>b.id)),new Set(['quai','coeur','chaine','coulee','voie']));
  assert.ok(wallBays.length>=75);
  for(const p of wallBays){
   const u=p.wide?'x':'z',n=p.wide?'z':'x',hu=p.wide?'hx':'hz',hn=p.wide?'hz':'hx';
   const w=walls.find(w=>w.kind==='wall'&&!w.y&&w.look==='brick'&&Math.abs(w[n]+p.side*w[hn]-p.offset)<1e-8&&w[u]-w[hu]<p.u-p.w/2&&w[u]+w[hu]>p.u+p.w/2);
   assert.ok(w,p.id);
   assert.ok(p.y-.91>4.5&&p.y+.92<w.height,p.id);
  }
 }
});
test('four feed buildings fit beyond the playable area fence in both dimensions',()=>{
 assert.equal(FOUNDRY_FEEDERS.length,4);
 for(const a of FOUNDRY_FEEDERS)assert.ok(Math.abs(a.x)-(a.w+1)/2>PLAY_HALF||Math.abs(a.z)-(a.d+1)/2>PLAY_HALF);
});
test('the industrial sunset is a single compact local asset',()=>{
 const s=statSync(new URL('../dist/assets/cc0-m06-env/fonderie-industrial-sunset.webp',import.meta.url));
 assert.ok(s.size>1000&&s.size<25*1024);
});
