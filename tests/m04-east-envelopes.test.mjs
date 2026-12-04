import {test} from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,createTraversal} from '../dist/m04-layout.js';
import {m04AtelierRoofPlan} from '../dist/m04-service-ceilings.js';
import {m04EastEnvelopePlans,renderM04EastEnvelopes} from '../dist/m04-east-envelopes.js';

test('east volumes rest entirely on their own distinct roof slab, below no active traversal',()=>{
 const list=m04EastEnvelopePlans(AREAS);
 assert.equal(list.length,2);
 const a=AREAS.find(a=>a.id==='atelier'),b=AREAS.find(a=>a.id==='relais-est');
 const t=createTraversal(),slabs=m04AtelierRoofPlan(a,b);
 for(const p of list){
  const area=p.id===a.id?a:b;
  assert.ok(p.base<area.roof+.3&&p.base>area.roof+.27);
  const x1=p.profile[0][0],x2=p.profile.at(-1)[0];
  const supports=p.id===a.id?slabs:[b];
  assert.ok(supports.some(s=>x1>s.x1&&x2<s.x2&&p.front>s.z1&&p.rear<s.z2));
  assert.equal(t.height((x1+x2)/2,(p.front+p.rear)/2),0);
 }
 assert.ok(Math.max(...list[0].profile.map(v=>v[1]+list[0].base))>9);
 assert.ok(Math.max(...list[1].profile.map(v=>v[1]+list[1].base))<7.4);
});

test('roofs and entry shade add bounded upper detail and no low obstruction',()=>{
 const M=Object.fromEntries(['steel','dark','plate','corrugated'].map(x=>[x,x]));
 const q=[],boxes=[];
 const r=renderM04EastEnvelopes(AREAS,M,{quad:(...f)=>q.push(f),box:(...f)=>boxes.push(f)});
 assert.equal(r.panels,10);assert.equal(r.facades,1);assert.equal(r.buildings,2);
 for(const [m,o,u,v] of q){
  assert.ok(typeof m==='string');
  assert.ok(o[1]>4.15&&o[1]+u[1]>4.15&&o[1]+v[1]>4.15&&o[1]+u[1]+v[1]>3.5);
 }
 const top=q.filter(([m,o,u,v])=>m==='corrugated'||(m==='steel'&&o[0]>80));
 assert.equal(top.length,10);
 assert.ok(top.every(([m,o,u,v])=>u[2]*v[0]-u[0]*v[2]>0));
 assert.ok(boxes.length<=10);
});
