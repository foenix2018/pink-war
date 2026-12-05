import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,createTraversal,HEIGHTS} from '../dist/m06-layout.js';
import {m06RoofSpans} from '../dist/m06-roof-spans.js';
import {planM06FoundryAnnexes,renderM06FoundryAnnexes} from '../dist/m06-foundry-annexes.js';

test('cabin and loading bay have their own shape and preserve every skylight break',()=>{
 const rows=planM06FoundryAnnexes(AREAS);
 assert.equal(rows.length,6);
 assert.equal(rows.filter(p=>p.id==='cabine').length,1);
 for(const p of rows){
  const a=AREAS.find(a=>a.id===p.id);
  assert.ok(m06RoofSpans(a).some(s=>p.from>s.from&&p.to<s.to));
  assert.ok(p.section.every(([x,h])=>x>a.x1&&x<a.x2&&h>=p.base));
  assert.ok(Math.max(...p.section.map(v=>v[1]))>p.base+1.4);
 }
 const t=createTraversal();assert.equal(t.height(-23,48),HEIGHTS.cabine);
 assert.equal(t.height(-8,48),0);
 assert.equal(t.height(91,-13),HEIGHTS.pont);
});

test('upper steel skins reuse material buckets and keep the underpass untouched',()=>{
 const M=Object.fromEntries(['oxidised','graphite','corrugated','plate','dark'].map(x=>[x,x]));
 const faces=[],seams=[];
 const r=renderM06FoundryAnnexes({areas:AREAS,M,quad:(...f)=>faces.push(f),box:(...f)=>seams.push(f)});
 assert.equal(r.annexes,2);assert.equal(r.bays,6);assert.equal(r.panels,35);
 assert.ok(faces.every(([m,o,u,v])=>m&&o[1]>7.9&&o[1]+u[1]>7.9&&o[1]+v[1]>7.9));
 assert.ok(faces.filter(([,a,u,v,t])=>!t).every(([,a,u,v])=>u[2]*v[0]-u[0]*v[2]>0));
 assert.equal(seams.length,18);
});
