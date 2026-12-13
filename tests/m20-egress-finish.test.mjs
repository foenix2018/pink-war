import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import * as L from '../dist/m20-layout.js';
import {makeEgressSurfacing,egressFloorHardware,renderEgressUnderCanopy} from '../dist/m20-egress-finish.js';

test('egress surfacing fills its existing footprint and follows the original ground',()=>{
 for(const compact of [false,true]){
  const g=makeEgressSurfacing(T,L,{compact});
  const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i);
   assert.ok(x>98&&x<112&&z>=-108&&z<=-64);
   assert.ok(Math.abs(p.getY(i)-L.groundSample(x,z)-.049)<.002);
   assert.ok(n.getY(i)>.7);
  }
  assert.ok(g.index.count/3<=2200);
  assert.ok(new Set(g.attributes.color.array).size>90);
  g.dispose();
 }
});

test('runoff gratings are flush, outside the central walking lane; floor is unbroken',()=>{
 const items=egressFloorHardware(L),t=L.createTraversal();
 assert.equal(items.filter(p=>p.m==='steel').length,8);
 for(const p of items){
  assert.ok(p.x-p.w/2>=98&&p.x+p.w/2<=112&&p.top<.07);
  if(p.m==='steel'||p.m==='rubber') assert.ok(Math.abs(p.x-105)-p.w/2>=5.5);
 }
 for(let z=-67;z>=-124;z-=.25){
  assert.ok(Math.abs(t.height(105,z,0,12)-12)<.14,z.toString());
 }
});

test('canopy fixtures use existing posts, stay outside the central lane, and add no world collision',()=>{
 const parts=[],pipes=[],lights=[];
 const result=renderEgressUnderCanopy(L,{box:(...p)=>parts.push(p),beam:(...p)=>pipes.push(p),light:(...p)=>{lights.push(p);return p;}});
 assert.equal(result.length,4);assert.equal(pipes.length,8);
 const posts=L.STRUCTURE_POSTS.filter(p=>p.id.startsWith('post-link-7-')&&p.x<105);
 for(const [x,y,z,w] of parts){
  assert.ok(x+w/2<=99.2);assert.ok(posts.some(p=>z>=p.z-.35&&z<=p.z+.35));
  assert.ok(y>12.2);
 }
 const opened=L.GATES.map(p=>p.after),after=L.buildCollisions(opened),before=L.buildCollisions([]);
 assert.ok(before.some(p=>p.kind==='gate-closed'&&p.z===-73&&p.hx===6.15));
 assert.ok(!after.some(p=>p.kind==='gate-closed'&&p.z===-73));
 assert.ok(!after.some(p=>p.y<13.7&&p.y+p.height>12.2&&p.z>-106&&p.z<-64&&Math.abs(p.x-105)<p.hx+.56));
});


test('the apron matches the road seam then fades into the original terrace',()=>{
 const g=makeEgressSurfacing(T,L,{compact:true,apron:true}),p=g.attributes.position,c=g.attributes.color;
 assert.equal(c.itemSize,4);
 for(let i=0;i<p.count;i++){
  const z=p.getZ(i);assert.ok(z>=-114&&z<=-105);
  if(z===-105)assert.equal(c.getW(i),1);
  if(z===-114)assert.equal(c.getW(i),0);
 }
 g.dispose();
});
