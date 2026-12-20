import test from 'node:test';
import assert from 'node:assert/strict';
import {makeM12LightSelection} from '../dist/m12-light-selection.js';

test('bounded light selection matches the prior stable ordering in both budgets and after changing source intensity',()=>{
 const sources=Array.from({length:260},(_,i)=>({position:{x:i%29-14,y:1+i%3,z:i%37-18},intensity:i%5, distance:10+i%6}));
 const tie={position:{x:0,y:0,z:0},intensity:9,distance:100};
 sources.unshift({...tie},{...tie},{...tie});
 for(const capacity of [3,5]){
  const select=makeM12LightSelection(capacity);
  for(let i=-40;i<=40;i+=2){
   sources[4].intensity=i%3===0?0:4;
   const x=i,y=2,z=-i/2;
   const expected=sources.map(l=>({l,d:Math.hypot(l.position.x-x,l.position.y-y,l.position.z-z)}))
    .filter(a=>a.l.intensity>0&&a.d<a.l.distance+12).sort((a,b)=>a.d-b.d).slice(0,capacity).map(x=>x.l);
   const actual=select(sources,x,y,z);
   for(let j=0;j<capacity;j++)assert.equal(actual[j],expected[j],`capacity ${capacity}, point ${i}, slot ${j}`);
  }
  const compact=select(sources,0,0,0);
  assert.equal(select(sources,10000,0,0),compact);
  assert.deepEqual(compact,Array(capacity).fill(undefined));
 }
});
