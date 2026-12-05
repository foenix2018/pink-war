import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {DATA,DOORS,START} from '../dist/m09-layout.js';
import {attachM09GateCrowns,planM09GateCrowns} from '../dist/m09-gate-crowns.js';

const plans=planM09GateCrowns(DATA.colliders);
test('twin asymmetric crowns stay seated on the real roof and outside the opening',()=>{
 const door=DOORS[0],source=DATA.colliders.filter(a=>a.kind==='sas ORDRE').sort((a,b)=>a.x-b.x);
 assert.deepEqual(plans.map(p=>p.x),source.map(s=>s.x));
 assert.deepEqual(plans.map(p=>p.style),['inlet','return']);
 for(const [i,p] of plans.entries()){
  const s=source[i];assert.ok(p.rear>s.z-s.hz&&p.front<s.z+s.hz);
  assert.ok(p.nodes.every(n=>Math.abs(n.u)<s.hx&&Math.abs(n.u+p.x-door.x)>door.width*.5+.10));
  const top=s.y+s.height;
  assert.ok(p.nodes.every(({u,y})=>Math.abs(y-(top-(u<=1?(1-u)/3:(u-1)*2)))<.02));
  assert.ok(Math.min(...p.nodes.map(n=>n.y))>door.y+door.height+1.5);
 }
 assert.equal(START.z,122);
});
test('folded roofs render with real normals, no extra collider and three batches',()=>{
 const root=new T.Group(),materials=new Map(['dark','steel','facade'].map(k=>[k,new T.MeshStandardMaterial()]));
 const start=JSON.stringify(DATA.colliders),r=attachM09GateCrowns(T,root,{colliders:DATA.colliders,materials});
 assert.equal(r.crowns,2);assert.equal(r.batches,3);
 assert.ok(r.triangles>=55&&r.triangles<=80);
 assert.equal(JSON.stringify(DATA.colliders),start);
 for(const o of r.group.children){
  const n=o.geometry.attributes.normal.array;
  for(let i=0;i<n.length;i+=3)assert.ok(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<1e-4);
 }
});
