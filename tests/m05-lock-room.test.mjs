import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {buildM05SasWinches,finishM05LockRoom,m05GalleryPuddleOutline,isM05SasWinch} from '../dist/m05-lock-room.js';
import {createFunctionalProp} from '../dist/functional-props.js';
import {buildCollisions,DOORS,INTERACTIONS} from '../dist/ligne9-layout.js';

test('Sas P9 : deux machines, mêmes volumes, même commande et tambours instanciés',()=>{
 const props=buildCollisions().filter(isM05SasWinch);
 assert.deepEqual(props.map(o=>[o.x,o.z,o.hx,o.hz,o.height]),[[-84,66,1.4,.9,2],[-84,76,1.4,.9,2]]);
 const gate=DOORS.find(o=>o.id==='ecluse');
 assert.deepEqual([gate.fixed,gate.centre,gate.width,gate.height],[-62,72,8,6]);
 const command=INTERACTIONS.find(o=>o.id==='ecluse');assert.deepEqual([command.x,command.z],[-87.5,71]);
 for(const low of [false,true]){
  const M=Object.fromEntries(['steel','dark','plate','rust','black'].map(k=>[k,new T.MeshStandardMaterial()]));
  const older=createFunctionalProp(T,'winch',{w:2.8,d:1.8,h:2,low,M});
  assert.equal(older.userData.drawCalls*2,6);
  const scene=new T.Group(),drive=buildM05SasWinches(T,scene,M,props,{low});
  assert.equal(drive.stats.count,2);assert.equal(drive.stats.lots,5);
  const g=scene.children[0],rotor=g.children.find(m=>m.name.includes('animé'));
  assert(g.children.every(m=>m.isInstancedMesh&&m.count===2));
  for(const mesh of g.children){
   mesh.geometry.computeBoundingBox();const {min,max}=mesh.geometry.boundingBox;
   assert(min.x>=-1.401&&max.x<=1.401);
   assert(min.y+(mesh===rotor?1.052:0)>=0&&max.y+(mesh===rotor?1.052:0)<=2);
   assert(min.z>=-.901&&max.z<=.901);
  }
  const old=rotor.instanceMatrix.version;assert(!drive.setProgress(0));assert.equal(rotor.instanceMatrix.version,old);
  assert(drive.setProgress(.17));assert(!drive.setProgress(.17));assert(rotor.instanceMatrix.version>old);
 }
 const boxes=[],floor=[];
 const materials=new Proxy({},{get:(_,key)=>key});
 assert.equal(finishM05LockRoom(materials,{floorRect:(m,x1,x2,z1,z2,y)=>floor.push({x1,x2,z1,z2,y}),piece:(m,x,y,z,w,h,d)=>boxes.push({x1:x-w/2,x2:x+w/2,z1:z-d/2,z2:z+d/2})}),10);
 assert(floor.every(r=>r.y<=.024&&r.x1<r.x2&&r.z1<r.z2));
 assert(boxes.filter(o=>o.x1>-63).every(o=>o.z2<68||o.z1>76));
});
test('La flaque de la galerie a un contour ovale, doux, fermé et non circulaire',()=>{
 for(const low of [false,true]){
  const ring=m05GalleryPuddleOutline(low);
  assert.equal(ring.length,low?40:64);
  const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  assert(ring.every((p,i)=>distance(p,ring[(i+1)%ring.length])<.25));
  for(let i=0;i<ring.length;i++){
   const a=ring[i], b=ring[(i+1)%ring.length], c=ring[(i+2)%ring.length];
   const u=[b[0]-a[0],b[1]-a[1]],v=[c[0]-b[0],c[1]-b[1]];
   const angle=Math.atan2(u[0]*v[1]-u[1]*v[0],u[0]*v[0]+u[1]*v[1]);
   assert(Math.abs(angle)<.35);
  }
 }
});
