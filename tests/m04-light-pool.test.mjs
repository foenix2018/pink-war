import test from 'node:test';
import assert from 'node:assert/strict';
import {makeM04LightSelector} from '../dist/m04-light-pool.js';

const zones=['quai','sas','cour','hangar','atelier','relais-est','maintenance','anneau','portique'];
function before(lights,p,zone,limit){
 const ordered=lights.map(o=>[o,(p.x-o.x)**2+(p.y-o.y)**2+(p.z-o.z)**2]).
  filter(([o,d])=>d<o.distance**2*1.45).sort(([a,da],[b,db])=>zones.includes(zone)?
   (b.intensity*(b.accent?1.30:1)/(db+5))-(a.intensity*(a.accent?1.30:1)/(da+5)):da-db);
 return Array.from({length:limit},(_,i)=>ordered[i]?.[0]);
}
test('keep exactly the same lights, ordered, in each room and for both light pool sizes',()=>{
 const lights=Array.from({length:240},(_,i)=>({x:i%19-9,y:2+i%4,z:i%37-18,distance:11+i%6,intensity:5+i%13,accent:i%7===0}));
 const tie={x:0,y:0,z:0,distance:10,intensity:50,accent:true};
 lights.unshift({...tie},{...tie},{...tie});
 for(const limit of [3,5]){
  const select=makeM04LightSelector(limit);
  for(const zone of [...zones,null,'serveur'])for(let i=-40;i<=40;i+=2){
   const p={x:i,y:2,z:-i/2};
   const actual=select(lights,p,zone);const expected=before(lights,p,zone,limit);
   for(let j=0;j<limit;j++)assert.equal(actual[j],expected[j],`${zone} ${i} lamp ${j}`);
  }
  const a=select(lights,{x:0,y:0,z:0},null);
  const b=select(lights,{x:1000,y:0,z:0},null);
  assert.equal(a,b,'reuse the output buffer');assert.deepEqual(b,Array(limit).fill(undefined));
 }
});
