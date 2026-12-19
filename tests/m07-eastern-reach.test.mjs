import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {easternReach,easternBanks} from '../dist/m07-eastern-reach.js';

const points=Array.from({length:141},(_,i)=>({x:i-36,z:59+Math.max(0,i-123)*5/17,s:i}));
test('leaves the old course unchanged up to the distant reach; UV distances continue',()=>{
 const next=easternReach(points);
 assert.deepEqual(next.slice(0,85),points.slice(0,85));
 assert.ok(next.length<points.length);
 assert.equal(next.at(-1).x,136);
 assert.ok(next.every((p,i)=>!i||p.s>next[i-1].s));
 assert.equal(points.at(-1).x,104);
});
test('new triangles point upwards, start at the world edge, and use the exact game material',()=>{
 const mat=new T.MeshStandardMaterial(),g=new T.PlaneGeometry(200,200,140,140).rotateX(-Math.PI/2),p=g.getAttribute('position');
 for(let i=0;i<p.count;i++)p.setY(i,2+p.getZ(i)*.01);
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(p.count*3).fill(.15),3));
 const bank=easternBanks(T,new T.Mesh(g,mat),easternReach(points),()=>1.62,(_x,z)=>2+z*.01,mat,true);
 assert.equal(bank.mesh.material,mat);
 assert.equal(bank.ground(99,60),2.6);
 const pos=bank.mesh.geometry.getAttribute('position'),normal=bank.mesh.geometry.getAttribute('normal');
 for(let i=0;i<pos.count;i++){
  assert.ok(pos.getX(i)>=100 && normal.getY(i)>0);
  if(pos.getX(i)===100)assert.ok(Math.abs(pos.getY(i)-(2+pos.getZ(i)*.01))<1e-5);
 }
 assert.ok(bank.ground(119,69)<1.62);
 assert.ok(bank.ground(136,84.5)>1.62);
});
