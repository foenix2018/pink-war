import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M02_STREET_OBJECTIVES} from '../dist/m02-street.js';
import {buildGalleryCover,GALLERY_FRAMES} from '../dist/m02-gallery-cover.js';

const M=Object.fromEntries(['iron','dark','plaster','wall'].map(n=>[n,new T.MeshStandardMaterial()]));
test('terminal cover is roofed and grounded within its intended envelope',()=>{
 const counts=[];
 for(const low of [false,true]){
  const root=new T.Group();const meshes=buildGalleryCover(T,root,{M,low});
  const b=new T.Box3().setFromObject(root);
  assert.ok(b.min.x>-9.77&&b.max.x<-6.22&&b.min.z>12.81&&b.max.z<15.21,JSON.stringify(b));
  assert.ok(b.min.y>=0&&b.min.y<.002&&b.max.y>2.65&&b.max.y<2.87,JSON.stringify(b));
  assert.equal(meshes.length,4);
  const tris=meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
  assert.ok(tris>=700&&tris<2000,tris);counts.push(tris);
 }
 assert.ok(counts[0]>counts[1]);
});
test('existing gallery interaction and front approach stay clear of shelter collisions',()=>{
 const o=M02_STREET_OBJECTIVES[1];
 assert.deepEqual([o.x,o.z,o.y],[-8,14,0]);
 const player=.31;
 for(let z=14.39;z<=17.5;z+=.05){
  assert.ok(GALLERY_FRAMES.every(c=>Math.abs(o.x-c.x)>c.hx+player||Math.abs(z-c.z)>c.hz+player),z);
 }
 for(let z=11.6;z<=17.6;z+=.05)
  assert.ok(GALLERY_FRAMES.every(c=>Math.abs(-5.95-c.x)>c.hx+player||Math.abs(z-c.z)>c.hz+player),z);
 assert.ok(GALLERY_FRAMES.every(c=>c.x+c.hx<-6.40&&c.z+c.hz<13.20));
});
