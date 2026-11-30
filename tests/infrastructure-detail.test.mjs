import test from 'node:test';
import assert from 'node:assert/strict';
import {railDetail,pipeDetail} from '../dist/infrastructure-detail.js';
test('rails keep centerline, height and mobile density',()=>{
 for(const [a,b] of [[[0,0,0],[10,0,0]],[[1,4,1],[1,8,11]],[[0,0,0],[5,1,7]]]){
  const normal=railDetail(a,b),low=railDetail(a,b,{compact:true});
  assert.ok(normal.length>low.length);assert.ok(low.length>3);
  assert.ok(normal.every(p=>p.kind==='box'?p.p.every(Number.isFinite):p.a.every(Number.isFinite)&&p.b.every(Number.isFinite)&&p.w>0));
  for(const p of normal.filter(p=>p.kind==='box'))assert.ok(p.p[1]>=Math.min(a[1],b[1])&&p.p[1]<=Math.max(a[1],b[1])+1.15+1e-8);
 }
 assert.deepEqual(railDetail([0,0,0],[0,2,0]),[]);
});
test('pipe flanges stay along original axial extent for horizontal and vertical lines',()=>{
 for(const [a,b] of [[[0,0,0],[0,12,0]],[[2,3,4],[12,3,4]],[[0,0,0],[2,4,8]]]){
  const len=Math.hypot(...b.map((v,i)=>v-a[i])),u=b.map((v,i)=>(v-a[i])/len);
  for(const compact of [false,true])for(const p of pipeDetail(a,b,.2,{compact})){
   for(const q of [p.a,p.b]){const t=q.reduce((n,x,i)=>n+(x-a[i])*u[i],0);assert.ok(t>=-1e-8&&t<=len+1e-8);}
   assert.ok(p.w>0&&p.w<=.26+1e-8);
  }
 }
});
