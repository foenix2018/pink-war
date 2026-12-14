import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m07ArchProfile,m07ArchWedge} from '../dist/m07-masonry.js';
import {m07MortarKey,finishM07StoneGeometry,M07_ASHLAR_UV} from '../dist/m07-aqueduct-finish.js';

const polar=(p,[x,y])=>Math.atan2(y*p.outer/p.rise,x);
const radial=(p,[x,y])=>Math.hypot(x,y*p.outer/p.rise);
test('recessed mortar closes all 10 radial gaps without protruding into the arch opening',()=>{
 for(const span of [5.8,8.0]){
  const p=m07ArchProfile(span,11);
  for(let j=1;j<11;j++){
   const k=m07MortarKey(p,j,11),oldLeft=m07ArchWedge(p,j-1,11),oldRight=m07ArchWedge(p,j,11);
   assert.ok(polar(p,k.points[0])<polar(p,oldLeft[2]));
   assert.ok(polar(p,k.points[1])>polar(p,oldRight[0]));
   for(const v of k.points){assert.ok(radial(p,v)>p.inner);assert.ok(radial(p,v)<p.outer);}
   assert.ok(k.depth<p.depth&&k.depth>p.depth-.15);
  }
 }
});
test('pillar UVs use actual face width and depth; moisture is shaded, not an overlapping surface',()=>{
 const g=new T.BoxGeometry(1.6,6,2.2,1,4,1),p=g.attributes.position;
 const before=p.array.slice();finishM07StoneGeometry(T,g,{ashlar:true,seed:3,base:3});
 assert.deepEqual(p.array,before);
 const uvs=g.attributes.uv,n=g.attributes.normal,c=g.attributes.color;
 for(const [axis,len] of [['z',1.6],['x',2.2]]){
  const values=[];for(let i=0;i<p.count;i++)if(n['get'+axis.toUpperCase()](i)===1)values.push(uvs.getX(i));
  assert.ok(Math.abs((Math.max(...values)-Math.min(...values))-len/M07_ASHLAR_UV[0])<1e-5);
 }
 const top=[],foot=[];for(let i=0;i<p.count;i++){if(p.getY(i)===3)top.push(c.getX(i));if(p.getY(i)===-3)foot.push(c.getX(i));}
 assert.ok(Math.max(...foot)<Math.min(...top));
});
test('aqueduct finish ships four small local maps',()=>{
 let total=0;
 for(const t of ['assises','voussoirs'])for(const kind of ['diff','normal']){
  const b=readFileSync(new URL('../dist/assets/m07-aqueduct/'+t+'-'+kind+'.webp',import.meta.url));
  assert.equal(b.toString('ascii',8,12),'WEBP');total+=b.length;
 }
 assert.ok(total<250_000);
});
