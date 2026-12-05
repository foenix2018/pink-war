import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,FLOORS,INTERACTIONS} from '../dist/m04-layout.js';
import {m04PassageCrownPlans,renderM04PassageCrowns} from '../dist/m04-janus-passage-crowns.js';

const plans=m04PassageCrownPlans(AREAS);
test('only the inspection chamber and maintenance passage are roofed',()=>{
 assert.deepEqual(plans.map(p=>p.id),['sas','maintenance']);
 assert.ok(!m04PassageCrownPlans(AREAS.filter(a=>a.id==='hangar')).length);
});
for(const p of plans){
 const a=AREAS.find(a=>a.id===p.id),xs=p.cross.map(q=>q[0]);
 test(p.id+' : follows existing slab and preserves walkable geometry',()=>{
  assert.ok(p.base>a.roof+.29&&p.base<a.roof+.3);
  assert.ok(p.z1>a.z1&&p.z2<a.z2&&xs[0]>a.x1&&xs.at(-1)<a.x2);
  assert.ok(xs.every((x,i)=>i===0||x>xs[i-1]));
  for(const ramp of FLOORS)assert.ok(ramp.z2<p.z1||ramp.z1>p.z2||ramp.x2<xs[0]||ramp.x1>xs.at(-1));
  assert.ok(DOORS.find(e=>e.id===p.id).height<p.base);
  const target=INTERACTIONS.find(e=>e.id===(p.id==='sas'?'scanner':'doc-maintenance'));
  assert.ok(target.z>p.z1&&target.z<p.z2&&(target.y||0)<p.base);
 });
}
test('real roof slopes differ and emit valid upward and outward triangles only',()=>{
 assert.equal(plans[0].cross.length,8);assert.equal(plans[1].cross.length,6);
 const M=Object.fromEntries(['panel','steel','plate','corrugated','dark'].map(x=>[x,x]));
 const faces=[];
 const out=renderM04PassageCrowns(AREAS,M,(m,p,u,v,t)=>{assert.ok(m);assert.ok([...p,...u,...v].every(Number.isFinite));faces.push({p,n:[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],t});});
 assert.ok(faces.every(({p,n,t})=>!t?n[1]>0:(n[2]>0)===plans.some(x=>x.z2===p[2])));
 assert.equal(out.triangles,faces.reduce((n,x)=>n+(x.t?1:2),0));
 assert.ok(out.triangles<=72);
});
