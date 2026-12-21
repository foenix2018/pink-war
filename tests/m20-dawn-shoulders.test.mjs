import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {attachDawnShoulders,planDawnShoulders} from '../dist/m20-dawn-shoulders.js';
const source=read(new URL('../dist/m20-layout.js',import.meta.url),'utf8');
const layers=JSON.parse(source.match(/export const BRIDGES=(\[[^\n]+?\])/)[1]);
for(const compact of [false,true])test('Shoulders stay beside the path, sample the same ground, and fade at the ends ('+compact+')',()=>{
 const y=(x,z)=>12 + .023*x-.015*z,g=planDawnShoulders(layers,y,compact);
 assert.ok(g.idx.length/3<(compact?1500:2500)); assert.ok(g.pos.length>0&&g.color.length===g.pos.length/3*4);
 for(let i=0;i<g.pos.length/3;i++){
  const [x,h,z]=g.pos.slice(i*3,i*3+3),a=g.color[i*4+3];
  assert.ok(Math.abs(x-105)>2.6&&Math.abs(x-105)<5.4&&Math.abs(h-y(x,z)-.049)<1e-8);
  assert.ok(a>=0&&a<=1);
  if([-114,-63,-23,23].includes(z))assert.equal(a,0);
 }
});
test('Both new seamless textures use lightweight WebP payloads',()=>{
 for(const key of ['diffuse','normal']){
  const b=read(new URL('../dist/assets/m20/aube-accotements-'+key+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');assert.ok(b.length<300000);
 }
});
test('If either texture fails, stock terrain draws normally and the partial load is disposed',async()=>{
 let disposed=0;
 const loader={loadAsync(url){return url.includes('diffuse')?Promise.resolve({dispose(){disposed++;}}):Promise.reject(Error('offline'));}};
 const o=attachDawnShoulders({}, {add(){assert.fail('never mounts');}},layers,()=>12,{loader});
 assert.equal(await o.ready,false); assert.equal(disposed,1); o.dispose();
});
