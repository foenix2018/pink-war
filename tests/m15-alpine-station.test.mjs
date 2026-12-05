import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {alpineActualHeight,alpineRoofProfile,buildAlpineStation} from '../dist/m15-alpine-station.js';
import {distantRelief,mountainTint,m15AlpineSnow} from '../dist/m15-environment.js';
import {attachM15EntryPortals} from '../dist/m15-entry-portals.js';
import {ROOMS} from '../dist/m15-layout.js';

test('secondary roofs stay above the four structural decks and keep different silhouettes',()=>{
 const heights=[];
 for(const r of ROOMS){
  if(r.id==='pods'){assert.equal(alpineRoofProfile(r,.5,.5),null);continue;}
  for(let i=0;i<=10;i++)for(let j=0;j<=10;j++){
   const [x,y,z]=alpineRoofProfile(r,i/10,j/10);
   assert.ok(Math.abs(x-r.x)<r.w/2 && Math.abs(z-r.z)<r.d/2+.63);
   assert.ok(y>r.height+r.h+.36);
   assert.ok(Math.abs(y-alpineActualHeight(r,x,z))<.00001);
  }
  heights.push(alpineRoofProfile(r,.5,.48)[1]-(r.height+r.h+.36));
 }
 assert.equal(new Set(heights.map(h=>h.toFixed(2))).size,4);
});

test('exterior shells are cheap meshes with the access and both room approaches unobstructed',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['concrete','dark','steel','paint','blue','pink'].map(n=>[n,new T.MeshStandardMaterial()]));
 const stats=buildAlpineStation(T,ROOMS,{root,mats,box(){},beam(){},compact:true});
 assert.equal(stats.roofs,4);assert.equal(stats.lanterns,32);assert.ok(stats.triangles<1150);
 attachM15EntryPortals(T,root,ROOMS,mats);
 root.updateMatrixWorld(true);
 const inWay=(x,y,z)=>new T.Raycaster(new T.Vector3(x,y,z),new T.Vector3(0,0,-1),0,8).intersectObjects(root.children);
 for(const x of [-111.8,-110,-108.2])assert.deepEqual(inWay(x,9.7,94),[]);
 for(const r of ROOMS.filter(r=>r.id==='lab'||r.id==='archives')){
  for(const x of [r.x-4.3,r.x,r.x+4.3])assert.deepEqual(inWay(x,r.height+1.65,r.z+r.d/2+4),[]);
  assert.ok(inWay(r.x,r.height+6.6,r.z+r.d/2+4).length>0);
 }
});

test('glacial relief rises beyond the authored physical square only, with dark routes and light upper névés',()=>{
 for(let z=-190;z<=190;z+=19) for(let x=-190;x<=190;x+=19)assert.equal(distantRelief(x,z),0);
 for(const [x,z] of [[-164,-288],[-21,-314],[125,-294]])assert.ok(distantRelief(x,z)>125);
 assert.ok(distantRelief(20,-191)<.5);
 assert.equal(m15AlpineSnow(0,0,160,1),0);
 assert.equal(m15AlpineSnow(22,-300,28,1),0);
 assert.ok(m15AlpineSnow(-21,-314,174,1.3)>.35);
 assert.ok(mountainTint(-21,-314,174,false,1.3)[2]>1.8);
 assert.ok(mountainTint(-21,-314,174,true,1.3)[2]<.65);
});
