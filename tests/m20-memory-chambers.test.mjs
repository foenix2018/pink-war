import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {STORY_PROPS,buildCollisions} from '../dist/m20-layout.js';
import {MEMORY_PROP_IDS,renderM20MemoryProp} from '../dist/m20-memory-chambers.js';

test('visual furniture for Chambre PINK, archives and veille fits all original collider envelopes',()=>{
 const collisions=buildCollisions(),origin=new T.Vector3(),Y=new T.Vector3(0,1,0),tmp=new T.Object3D();
 for(const compact of [false,true])for(const id of MEMORY_PROP_IDS){
  const p=STORY_PROPS.find(p=>p.id===id);
  assert.ok(p&&p.sector>=3&&p.sector<=5);
  assert.ok(collisions.some(c=>c.x===p.x&&c.z===p.z&&c.hx===p.w/2&&c.hz===p.d/2&&c.height===p.h));
  const box=new T.BoxGeometry(1,1,1),cylinder=new T.CylinderGeometry(1,1,1,16),sphere=new T.SphereGeometry(1);
  const geo={chamfer:box,cyl:cylinder,sphere},mats={},materials=[];
  const bounds=new T.Box3(),e=new T.Box3();let count=0;
  const add=(g,key,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
   tmp.position.set(x,y,z);tmp.rotation.set(rx,ry,rz);tmp.scale.set(sx,sy,sz);tmp.updateMatrix();
   g.computeBoundingBox();bounds.union(e.copy(g.boundingBox).applyMatrix4(tmp.matrix));materials.push(key);count++;
  };
  const toolkit={
   T,geo,mats,compact,rounded:(x,y,z,w,h,d,m)=>add(box,m,x,y,z,w,h,d),
   cyl:(x,y,z,r,h,m)=>add(cylinder,m,x,y,z,r,h,r),
   inst:(g,m,...a)=>add(geo[g],m,...a),
   beam:(a,b,w,m,g)=>{const a0=new T.Vector3(...a),dir=new T.Vector3(...b).sub(a0);
    tmp.position.copy(a0.addScaledVector(dir,.5));tmp.quaternion.setFromUnitVectors(Y,dir.clone().normalize());tmp.scale.set(w,dir.length(),w);tmp.updateMatrix();
    geo[g].computeBoundingBox();bounds.union(e.copy(geo[g].boundingBox).applyMatrix4(tmp.matrix));materials.push(m);count++;
   },
   ring:(x,y,z,r,t,m)=>{const g=new T.TorusGeometry(r,t,5,20);add(g,m,x,y,z,1,1,1,-Math.PI/2);g.dispose();},
   mesh:(g,m,x,y,z)=>{add(g,m.type,x,y,z);g.dispose();},
   light:(x,y,z)=>assert.ok(Number.isFinite(x+y+z)),
  };
  assert.equal(renderM20MemoryProp(p,toolkit),true);
  assert.ok(count>=(p.kind==='bench'?22:30),`${id} detail budget`);
  origin.set(p.x,p.y,p.z);bounds.translate(origin.clone().negate());
  const eps=.035;
  assert.ok(bounds.min.x>=-p.w/2-eps&&bounds.max.x<=p.w/2+eps,`${id}: width ${bounds.min.x}, ${bounds.max.x}`);
  assert.ok(bounds.min.z>=-p.d/2-eps&&bounds.max.z<=p.d/2+eps,`${id}: depth ${bounds.min.z}, ${bounds.max.z}`);
  assert.ok(bounds.min.y>=-eps&&bounds.max.y<=p.h+eps,`${id}: height ${bounds.min.y}, ${bounds.max.y}`);
  if(p.kind==='cradle'){
   assert.equal(materials.includes(p.id.endsWith('-0')?'transferRose':'transferBlue'),true);
   assert.equal(materials.includes(p.id.endsWith('-0')?'transferBlue':'transferRose'),false);
  }
  for(const g of new Set(Object.values(geo)))g.dispose();
  for(const m of Object.values(mats))m.dispose();
 }
 assert.equal(renderM20MemoryProp(STORY_PROPS.find(p=>p.sector===7),{}),false);
});
