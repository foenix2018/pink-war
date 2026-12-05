import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,createTraversal,FLOORS,LIFT} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {planM08ServiceRoofs,renderM08ServiceRoofs} from '../dist/m08-workshop-archive-roofs.js';

test('ARCHIVES and JANUS workshops get different roof sections without closing roof slots',()=>{
 const rows=planM08ServiceRoofs(AREAS);
 assert.equal(rows.length,10);
 assert.deepEqual(new Set(rows.map(v=>v.id)),new Set(['archives','ateliers']));
 for(const p of rows){
  const a=AREAS.find(a=>a.id===p.id);
  assert.ok(janusRoofBands(a).some(s=>p.from>s.from&&p.to<s.to));
  assert.ok(p.section.every(([x,h])=>x>a.x1&&x<a.x2&&h>=p.y));
  assert.ok(p.section[3][1]-p.y>1.3);
 }
 const t=createTraversal(),deck=FLOORS.find(f=>f.id==='passerelle');
 assert.ok(deck);
 assert.equal(t.height((deck.x1+deck.x2)/2,(deck.z1+deck.z2)/2),deck.height);
 assert.ok(rows.every(p=>p.section.at(-1)[0]<LIFT.x-LIFT.hx));
});

test('both envelope families reuse existing materials and consist of upper faces only',()=>{
 const M=Object.fromEntries(['panel','graphite','plate','concrete','corrugated','dark'].map(x=>[x,x]));
 const panels=[],caps=[];
 const r=renderM08ServiceRoofs(AREAS,M,{quad:(...f)=>panels.push(f),box:(...f)=>caps.push(f)});
 assert.equal(r.buildings,2);assert.equal(r.bands,10);assert.equal(r.panels,65);
 assert.ok(panels.every(([m,o,u,v])=>m&&o[1]>8.97&&o[1]+u[1]>8.97&&o[1]+v[1]>8.97));
 assert.ok(panels.filter(([,a,u,v,t])=>!t).every(([,a,u,v])=>u[2]*v[0]-u[0]*v[2]>0));
 assert.equal(caps.length,15);
});
