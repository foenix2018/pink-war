import test from 'node:test';
import assert from 'node:assert/strict';
import {wallFinishPlan} from '../dist/architecture-finish.js';
const wall=(x,z,hx,hz,height=5,extra={})=>({kind:'wall',x,z,hx,hz,height,...extra});
test('joints and fittings remain attached to each wall and leave door gaps open',()=>{
 const walls=[wall(-5,0,4,.2),wall(5,0,4,.2),wall(14,6,.2,4,5,{y:2})];
 const plan=wallFinishPlan(walls,{style:'weathered'});
 assert.ok(plan.length>0);
 for(const p of plan){
  assert.ok(walls.some(o=>{
   const along=o.hx>o.hz;
   return p.y-p.h/2>=(o.y||0)&&p.y+p.h/2<=(o.y||0)+o.height&&
    (along?Math.abs(p.x-o.x)+p.w/2<=o.hx+.00001&&Math.abs(p.z-o.z)+p.d/2<=o.hz+.08:
     Math.abs(p.z-o.z)+p.d/2<=o.hz+.00001&&Math.abs(p.x-o.x)+p.w/2<=o.hx+.08);
  }));
 }
 assert.ok(plan.every(p=>p.x-p.w/2>=1||p.x+p.w/2<=-1));
 assert.ok(wallFinishPlan(walls,{low:true,style:'weathered'}).length<plan.length);
});
test('transparent walls and fences never receive solid opaque decorative panels',()=>{
 assert.deepEqual(wallFinishPlan([wall(0,0,5,.2,5,{look:'glass'}),wall(0,0,5,.2,5,{look:'fence'}),wall(0,0,5,.2,5,{surface:'glass'})]),[]);
});

test('Electrical trunking remains on individual opaque wall segments',()=>{
 const walls=[wall(-5,0,4,.2),wall(5,0,4,.2)];
 for(const style of ['industrial','metro'])for(const low of [false,true]){
  const parts=wallFinishPlan(walls,{style,low}).filter(p=>p.role.startsWith('trunk'));
  assert.ok(parts.length>0);for(const p of parts){assert.ok(p.x-p.w/2>=1||p.x+p.w/2<=-1);assert.ok(Math.abs(p.z)+p.d/2<=.28+1e-8);}
 }
});
