import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS} from '../dist/m04-layout.js';
import {m04HangarRoofPlan,renderM04HangarRoof,m04HangarLantern,m04HangarRoofCollisions} from '../dist/m04-hangar-roof.js';

test('JANUS has four genuinely open skylight bays between the steel sections',()=>{
 const r=AREAS.find(a=>a.id==='hangar');
 const area=p=>(p.x2-p.x1)*(p.z2-p.z1);
 for(const pad of [0,.2]){
  const {solid,panes}=m04HangarRoofPlan(r,pad);
  assert.equal(panes.length,4);assert.equal(solid.length,7);
  assert.ok(Math.abs([...solid,...panes].reduce((n,p)=>n+area(p),0)-(r.x2-r.x1+2*pad)*(r.z2-r.z1+2*pad))<1e-8);
  for(const p of panes){const x=(p.x1+p.x2)/2,z=(p.z1+p.z2)/2;assert.ok(!solid.some(s=>s.x1<x&&s.x2>x&&s.z1<z&&s.z2>z));}
 }
 const roof=[],ceiling=[],parts=[],shell=[];
 const stats=renderM04HangarRoof(r,{glass:'glass',steel:'steel'},{floorRect:(...a)=>roof.push(a),ceilRect:(...a)=>ceiling.push(a),piece:(...a)=>parts.push(a),quad:(...a)=>shell.push(a)});
 assert.equal(roof.length,7);assert.equal(ceiling.length,7);assert.equal(stats.panes,40);
 assert.equal(shell.filter(p=>p[0]==='glass').length,80);
 assert.ok(shell.filter(p=>p[0]==='glass').every(p=>p[1][1]>r.roof));
 const colliders=m04HangarRoofCollisions(r);
 assert.equal(colliders.filter(c=>c.kind==='toiture').length,7);
 const fascia=colliders.find(c=>c.kind==='hangar-fascia');
 assert.equal(fascia.y,8);assert.equal(fascia.y+fascia.height,r.roof);
 assert.equal(fascia.x,r.x2);assert.equal(fascia.hz*2,r.z2-r.z1);
 assert.equal(colliders.filter(c=>c.surface==='glass').length,4);
 for(const [i,p] of m04HangarRoofPlan(r).panes.entries()){
  const {eave,top,ridge}=m04HangarLantern(r,p),ramps=colliders.slice(7+i*2,9+i*2);
  assert.ok(top>eave+1.5);
  assert.ok(Math.abs((ramps[0].y+ramps[0].height+ramps[0].slope*(ridge-ramps[0].z))-top)<1e-8);
  assert.ok(Math.abs((ramps[1].y+ramps[1].height+ramps[1].slope*(ridge-ramps[1].z))-top)<1e-8);
 }
});

test('the relay and workshop roofs no longer overlap; the service finish preserves headroom',async()=>{
 const {m04AtelierRoofPlan,renderM04ServiceCeilings}=await import('../dist/m04-service-ceilings.js');
 const w=AREAS.find(a=>a.id==='atelier'),r=AREAS.find(a=>a.id==='relais-est');
 const area=p=>(p.x2-p.x1)*(p.z2-p.z1);
 for(const pad of [0,.2]){
  const segments=m04AtelierRoofPlan(w,r,pad);
  assert.equal(segments.length,3);
  assert.ok(Math.abs(segments.reduce((n,p)=>n+area(p),0)+(r.x2-r.x1+2*pad)*(r.z2-r.z1+2*pad)-(w.x2-w.x1+2*pad)*(w.z2-w.z1+2*pad))<1e-8);
  assert.ok(segments.every(p=>p.x2<=r.x1-pad||p.z2<=r.z1-pad||p.z1>=r.z2+pad));
 }
 const pieces=[];assert.ok(renderM04ServiceCeilings({},(...p)=>pieces.push(p))>100);
 assert.ok(pieces.every(p=>p[2]>3.7&&p[5]>0));
});
