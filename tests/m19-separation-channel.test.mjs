import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {MACHINES,INTERACTIONS} from '../dist/m19-layout.js';
import {createSeparationChannel,separationPlaque,separationProfile} from '../dist/m19-separation-channel.js';

test('the approach from the west sees its physical plaque within the last station envelope',()=>{
 const f=MACHINES.find(v=>v.id==='final-feature'),p=separationPlaque(f);
 const approach=INTERACTIONS.find(s=>s.id==='s8-0'),dx=approach.x-p.x,dz=approach.z-p.z;
 assert.ok(dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw)>6);
 assert.ok(Math.abs(p.x-f.x)<f.w/2&&Math.abs(p.z-f.z)+p.w/2<f.d/2);
 assert.ok(p.y+p.h/2<f.y+f.h);
});

test('three shaped channels share geometry batches, and existing states change only their appearance',()=>{
 const f=MACHINES.find(v=>v.id==='final-feature'),mat=new T.MeshStandardMaterial(),p=new T.Group();
 for(const compact of [false,true]){
  const art=createSeparationChannel(T,p,{steel:mat},f,{compact});
  const b=new T.Box3().setFromObject(p,true),z=f.d/2,x=f.w/2;
  for(const [axis,origin,pad] of [['x',f.x,x],['z',f.z,z]])assert.ok(b.min[axis]>=origin-pad&&b.max[axis]<origin+pad);
  assert.ok(b.min.y>=f.y&&b.max.y<f.y+f.h&&p.children[0].children.every(o=>o.isMesh));
  assert.equal(art.stats().channels,3);assert.ok(art.stats().batches===6&&art.stats().triangles<=(compact?4200:5200));
  assert.equal(separationProfile().phase,'veille');
  art.setPhase(true,false);assert.equal(art.stats().phase,'isolé');
  art.setPhase(true,true);assert.equal(art.stats().phase,'maintenu');
  art.dispose();assert.equal(p.children.length,0);
 }
 mat.dispose();
});
