import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildCollisions as m04} from '../dist/m04-layout.js';
import {buildCollisions as m05} from '../dist/ligne9-layout.js';
import {createFareBarrier} from '../dist/m05-turnstiles.js';
import {createJanusMedicalTrain} from '../dist/m04-art.js';
const mats=keys=>Object.fromEntries(keys.split(' ').map(k=>[k,new T.MeshStandardMaterial()]));
const tris=g=>{let n=0;g.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;});return n;};
function inside(g,o){
 const b=new T.Box3().setFromObject(g),e=.002;
 for(const [k,lo,hi] of [['x',o.x-o.hx,o.x+o.hx],['y',o.y||0,(o.y||0)+o.height],['z',o.z-o.hz,o.z+o.hz]]){
  assert.ok(b.min[k]>=lo-e,k+' lower '+b.min[k]+' < '+lo);
  assert.ok(b.max[k]<=hi+e,k+' upper '+b.max[k]+' > '+hi);
 }
}
test('M04 train uses four different rail vehicles and remains inside authored train collision',()=>{
 const o=m04().find(o=>o.kind==='train');assert.ok(o);
 const M=mats('ledWhite glass dark white steel'),S=mats('galv rubber paintWhite pipeRed');
 for(const low of [false,true]){
  const g=createJanusMedicalTrain(T,o,M,S,low);
  assert.equal(g.length,4);assert.ok(g[0].name.endsWith('LOCO'));assert.ok(g[3].name.endsWith('FRET'));
  for(const v of g){inside(v,o);assert.ok(tris(v)>500&&tris(v)<60000);}
 }
});
test('M05 fare readers stay in closed collision spans and preserve the original three-metre passages',()=>{
 const spans=m05().filter(o=>o.kind==='turnstiles').sort((a,b)=>a.x-b.x);assert.equal(spans.length,3);
 const M=mats('dark steel plate red black glass');
 for(const o of spans){
  const normal=createFareBarrier(T,o,M),low=createFareBarrier(T,o,M,true);
  inside(normal,o);inside(low,o);
  assert.ok(tris(low)<tris(normal));assert.ok(normal.children.length<=6);
 }
 for(let i=1;i<spans.length;i++)assert.ok(spans[i].x-spans[i].hx-(spans[i-1].x+spans[i-1].hx)>=2.999);
});
