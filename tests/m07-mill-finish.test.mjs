import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m07MillWallProfile,buildM07MillWall,finishM07MillStone} from '../dist/m07-mill-finish.js';

test('five separate battered walls keep their original envelopes and allow no floating geometry',()=>{
 for(const [w,h,d] of [[12,5.5,.8],[5,3.2,.8],[3,6.2,.8],[.8,4.4,10],[.8,2.2,6]]){
  const g=buildM07MillWall(T,w,h,d,-11.2);g.computeBoundingBox();
  assert.ok(Math.abs(g.boundingBox.min.y+h*.5)<1e-6);
  assert.ok(Math.abs(g.boundingBox.max.y-h*.5)<1e-6);
  assert.ok(Math.abs(g.boundingBox.getSize(new T.Vector3()).x-w)<1e-6);
  assert.ok(Math.abs(g.boundingBox.getSize(new T.Vector3()).z-d)<1e-6);
  const levels=new Set(m07MillWallProfile(Math.max(w,d),h,-11.2).map(p=>p.y.toFixed(3)));
  assert.ok(levels.size>4);
  assert.ok(g.attributes.position.count/3<520);
 }
});

test('the stone finish does not move the masonry; the foot is darker on vertical walls',()=>{
 const g=buildM07MillWall(T,8,4,.8,17),p=g.attributes.position;const original=p.array.slice();
 finishM07MillStone(T,g,{height:4,seed:17});
 assert.deepEqual(p.array,original);
 const n=g.attributes.normal,c=g.attributes.color,bottom=[],upper=[];
 for(let i=0;i<p.count;i++)if(Math.abs(n.getZ(i))>.98){
  if(p.getY(i)<-1.99)bottom.push(c.getX(i));else if(p.getY(i)>1.3)upper.push(c.getX(i));
 }
 assert.ok(bottom.length&&upper.length&&Math.max(...bottom)<Math.min(...upper));
 assert.ok(g.attributes.uv.array.every(Number.isFinite));
});

test('two local maps bring the texture to the mill under 135 kB total',()=>{
 let total=0;
 for(const name of ['diff','normal']){
  const webp=readFileSync(new URL('../dist/assets/m07-moulin/moellons-'+name+'.webp',import.meta.url));
  assert.equal(webp.subarray(8,12).toString('ascii'),'WEBP');total+=webp.length;
 }
 assert.ok(total<135000);
});
