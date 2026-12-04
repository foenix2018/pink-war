import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS} from '../dist/m06-layout.js';
import {m06RoofSpans} from '../dist/m06-roof-spans.js';
import {m06HeadHousePlan,renderM06FoundryEnvelope} from '../dist/m06-foundry-envelope.js';
test('the casting façade creates two distinct skylines without covering the real skylights',()=>{
 const a=AREAS.find(a=>a.id==='coulee'),b=AREAS.find(a=>a.id==='chaine');
 const plan=m06HeadHousePlan(a,b),[casting,line]=plan.ranges;
 assert.equal(plan.front,66);
 assert.ok(Math.max(...casting.peaks.map(p=>p[1]))>22);
 assert.ok(Math.max(...line.peaks.map(p=>p[1]))<19);
 for(const [j,g] of plan.ranges.entries()){
  const last=m06RoofSpans([a,b][j]).at(-1);assert.ok(g.z1>last.from&&g.z1<last.to);
  assert.equal(g.peaks[0][0],g.x1);assert.equal(g.peaks.at(-1)[0],g.x2);
 }
});
test('all façade pieces remain above the gameplay gateway without extra lights',()=>{
 const M=new Proxy({},{get:(_,key)=>key}),door=DOORS.find(d=>d.id==='portail');
 const Ys=[],t=renderM06FoundryEnvelope({AREAS,M,quad:(m,o,u,v)=>Ys.push(o[1],o[1]+u[1],o[1]+v[1]),box:(m,x,X,y,Y)=>Ys.push(y,Y),brace:(m,a,b)=>Ys.push(a[1],b[1]),low:true});
 assert.deepEqual(t,{halls:2,facets:18});
 assert.ok(Math.min(...Ys)>door.height);
});
