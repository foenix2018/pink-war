import test from 'node:test';
import assert from 'node:assert/strict';
import {caveRockBand,caveRoofRelief,m07RelayCableSpans} from '../dist/m07-cave-finish.js';
import {m07ArchProfile,m07ArchWedge} from '../dist/m07-masonry.js';

test('cave shaping only erodes the upper vault; sills are darker and wetter',()=>{
 for(let x=23;x<58;x+=2)for(let y=-.2;y<5;y+=.17){
  const n=caveRoofRelief(y,2.1,x,-89,.6);
  assert.ok(n>=0 && n<.50);
  if(y<=2.55)assert.equal(n,0);
  const c=caveRockBand(x,y,-89,.6);
  for(const key of ['r','g','b','roughness'])assert.ok(c[key]>0&&c[key]<1,key);
 }
 assert.ok(caveRockBand(0,.1,0,.5).roughness>caveRockBand(0,3.8,0,.5).roughness);
 const spans=m07RelayCableSpans({x:55.5,z:-91});
 assert.equal(spans.length,4);
 assert.ok(spans.slice(1).every(s=>[s.from,s.to].every(p=>p[1]>=2.55)));
 assert.ok(spans.every((s,i)=>i===0||JSON.stringify(spans[i-1].to)===JSON.stringify(s.from)));
});

test('each masonry arch fits between its paired piers and seats under the deck',()=>{
 for(const span of [5.4,6.1,8.05,9]){
  const top=11.4,p=m07ArchProfile(span,top);
  assert.ok(p.outer<span/2&&p.inner>0&&p.outer-p.inner>.34);
  assert.ok(Math.abs((p.base+p.rise)-top)<.03);
  for(let k=0;k<11;k++)for(const [x,y] of m07ArchWedge(p,k,11)){
   assert.ok(Math.abs(x)<span/2);
   assert.ok(y>=0&&p.base+y<=top+.03);
  }
 }
});

test('exit marker uses the west pier face and points left for the approaching reader',async()=>{
 const {m07ExitPlate}=await import('../dist/m07-masonry.js');
 const sign=m07ExitPlate({x0:66,z0:36,x1:100,z1:52,piers:6});
 assert.equal(sign.arrow,'←');
 assert.ok(sign.seeing>4);
 assert.ok(sign.offset>.8&&sign.offset<.86);
 assert.ok(sign.w+.04<2.2);
});

test('paving only trims rendered plants on the pedestrian strip and marked landing area',async()=>{
 const {m07PlantInPaving}=await import('../dist/m07-masonry.js');
 assert.equal(m07PlantInPaving(53,-6),true);
 assert.equal(m07PlantInPaving(55,12),true);
 assert.equal(m07PlantInPaving(46,-6),false);
 assert.equal(m07PlantInPaving(25,-50),false);
});
