import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {buildM07MillWall,finishM07MillStone} from '../dist/m07-mill-finish.js';

const walls=[
 [12,5.5,.8,12,-33,516], [5,3.2,.8,8.5,-23,236], [3,6.2,.8,16.5,-23,156],
 [.8,4.4,10,6,-28,436], [.8,2.2,6,18,-30,276],
];
for(const [w,h,d,x,z,originalTris] of walls){
 test(`mur du moulin ${x}/${z} : volumes, joints et maillage indexé dans la même emprise`,()=>{
  const seed=x*1.17+z*.51;
  const g=finishM07MillStone(T,buildM07MillWall(T,w,h,d,seed),{height:h,seed});
  g.computeBoundingBox();
  const b=g.boundingBox,p=g.attributes.position,q=g.index;
  assert.ok(b.max.x<=w*.5+1e-6&&b.min.x>=-w*.5-1e-6);
  assert.ok(b.max.z<=d*.5+1e-6&&b.min.z>=-d*.5-1e-6);
  assert.ok(b.min.y>=-h*.5-1e-6&&b.max.y<=h*.5+1e-6&&b.max.y>=h*.5-.25);
  assert.ok(q.count/3<originalTris*.91);
  assert.ok(Object.values(g.attributes).reduce((sum,a)=>sum+a.array.byteLength,q.array.byteLength)<originalTris*3*44*.70);
  const a=new T.Vector3(),v=new T.Vector3(),u=new T.Vector3();
  for(let i=0;i<q.count;i+=3){
   a.fromBufferAttribute(p,q.getX(i));v.fromBufferAttribute(p,q.getX(i+1)).sub(a);
   u.fromBufferAttribute(p,q.getX(i+2)).sub(a);
   assert.ok(v.cross(u).lengthSq()>1e-14);
  }
  for(const name of ['uv','normal','color'])assert.ok(g.attributes[name].array.every(Number.isFinite));
 });
}
