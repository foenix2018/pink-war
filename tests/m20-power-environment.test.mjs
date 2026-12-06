import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m20-layout.js';
import {dressM20PowerProp,isM20PowerProp} from '../dist/m20-power-environment.js';
const known=[...L.FIXTURES,...L.STORY_PROPS];
const supported=known.filter(isM20PowerProp);
function spy(prop,compact=false){
 const boxes=[],rods=[],lights=[];
 const result=dressM20PowerProp(prop,{
 box:(...a)=>boxes.push(a),beam:(...a)=>rods.push(a),light:(...a)=>lights.push(a),compact
 });
 return {result,boxes,rods,lights};
}
test('only existing furniture in gallery and emergency station is replaced',()=>{
 assert.equal(supported.length,18);
 for(const p of known){
  const before=JSON.stringify(p),s=spy(p);
  assert.equal(s.result,isM20PowerProp(p),p.id);
  if(s.result)assert.ok(s.boxes.length+s.rods.length>=15,p.id);
  else assert.equal(s.boxes.length+s.rods.length,0,p.id);
  assert.equal(JSON.stringify(p),before);
 }
 assert.equal(L.DEVICES.filter(d=>['s1-1','s2-0','s2-1'].includes(d.id)).length,3);
});
test('collider envelopes still cover equipment in both detail profiles',()=>{
 for(const compact of [false,true])for(const p of supported){
  const {x,y,z,w,h,d}=p;
  const ensure=(a,half)=>{const lim=[w/2,h/2,d/2],m=[x,y+h/2,z];a.forEach((v,i)=>assert.ok(Math.abs(v-m[i])+half[i]<=lim[i]+.031,p.id+' '+[a,half]+' on axis '+i));};
  const {boxes,rods,lights}=spy(p,compact);for(const q of boxes)ensure(q.slice(0,3),q.slice(3,6).map(v=>v/2));
  for(const [a,b,r] of rods){
   const delta=b.map((v,i)=>v-a[i]),len=Math.hypot(...delta);
   assert.ok(len>.001,p.id);const pad=delta.map(v=>r*Math.sqrt(Math.max(0,1-(v/len)**2)));
   ensure(a,pad);ensure(b,pad);
  }
  for(const l of lights)assert.ok(l[5]<=9,p.id+' uses a local practical light');
 }
});
test('compact mode cuts repetitive fasteners and cooling fins',()=>{
 const count=(compact)=>supported.reduce((sum,p)=>{const s=spy(p,compact);return sum+s.boxes.length+s.rods.length;},0);
 assert.ok(count(true)<.90*count(false));
});
