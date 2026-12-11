import test from 'node:test';
import assert from 'node:assert/strict';
import {MORNING_CAPS,MORNING_VENTS,buildMorningFixtures} from '../dist/m20-morning-roof-fixtures.js';
const mats=Object.fromEntries(['steel','shade','coat','worn','aluminum','black'].map(n=>[n,n]));
test('rail segments stay on their original parapets and all posts overlap their base plate',()=>{
 const ops=[];
 const stats=buildMorningFixtures(mats,(...a)=>ops.push(a));
 assert.equal(stats.parapets,3);
 assert.equal(stats.vents,2);
 assert.ok(stats.pieces<380);
 for(const {x,z,top,axis} of MORNING_CAPS){
  const front=axis==='x';
  const posts=ops.filter(([,a,y,b,w,h,d])=>h===.410&&y===.695&&(front?b===z:a===x)&&Math.abs(front?a-x:b-z)>0.003);
  assert.ok(posts.length>=8);
  for(const [,a,y,b,w,h,d] of posts){
   const plate=ops.find(([,cx,cy,cz,,ph])=>cx===a&&cz===b&&cy===top+.05&&ph===.026);
   assert.ok(plate&&plate[2]+plate[5]/2>y-h/2);
   assert.ok(ops.some(([,cx,cy,cz,pw,ph,pd])=>cy===.922&&Math.abs(cx-a)<= (pw+w)/2&&Math.abs(cz-b)<(pd+d)/2&&cy-ph/2<y+h/2));
  }
 }
 assert.ok(ops.every(([,x,y,z,w,h,d])=>[x,y,z,w,h,d].every(Number.isFinite)&&y+h/2<=1.002));
});
test('both vent hoods remain on the tiled roof and leave the actor and camera corridor open',()=>{
 const ops=[];buildMorningFixtures(mats,(...a)=>ops.push(a));
 for(const {x,z,w,h,d} of MORNING_VENTS){
  assert.ok(Math.abs(x)-w/2>4&&Math.abs(x)+w/2<5.51&&z-d/2> -3.51);
  const own=ops.filter(([,a,y,b])=>Math.abs(a-x)<w/2+.1&&Math.abs(b-z)<d/2+.04);
  const foot=own.find(([,a,y,b])=>a===x&&y===.083&&b===z);
  assert.ok(foot[2]-foot[5]/2<.055);
  assert.ok(own.filter(([,a,y,b,ww,hh])=>hh===.029).length===5);
  assert.ok(Math.max(...own.map(([,a,y,b,ww,hh])=>y+hh/2))<h+.005);
 }
});
