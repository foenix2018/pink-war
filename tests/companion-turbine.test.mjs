import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {Assembly} from '../dist/geo.js';
import {createCompanionModel} from '../dist/companion-model.js';
import {addCompanionTurbine} from '../dist/companion-turbine-geometry.js';
test('Blender-authored underside uses only the three existing chassis batches, and finite compact geometry',()=>{
 const mats=[0x7e93a4,0x101923,0xff65b1].map(color=>new T.MeshStandardMaterial({color}));
 const a=new Assembly();addCompanionTurbine(T,a,mats,.151);
 assert.equal(a.items.length,3);assert.equal(a.items.reduce((s,i)=>s+i.geometry.attributes.position.count/3,0),1612);
 for(const [i,item]of a.items.entries()){
  assert.equal(item.material,mats[i]);
  const p=item.geometry.attributes.position,n=item.geometry.attributes.normal;
  for(let k=0;k<p.count;k++){
   assert.ok(Number.isFinite(p.getX(k))&&Number.isFinite(p.getY(k))&&Number.isFinite(p.getZ(k)));
   assert.ok(p.getY(k)<-.113&&p.getY(k)>-.134,'module under body only');
   assert.ok(Math.hypot(p.getX(k),p.getZ(k))<.098);
   assert.ok(Math.abs(Math.hypot(n.getX(k),n.getY(k),n.getZ(k))-1)<.001);
  }
  item.geometry.dispose();
 }
 mats.forEach(m=>m.dispose());
});
for(const [defensive,name,radius,color]of [[true,'Gaby',.151,0xff65b1],[false,'Cara',.148,0x57baff]]){
 test(name+' retains the upward/downward shell, iris and orbital stabilizer with the new underside',()=>{
  const root=new T.Group(),m=createCompanionModel(T,root,defensive),meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o);});
  assert.equal(m.stats().turbine,true);assert.ok(m.stats().draws<=12&&m.stats().triangles<28000);
  const gyro=root.getObjectByName(name+' / orbital stabilizer'),pupil=root.getObjectByName(name+' / phase pupil');
  assert.ok(gyro);assert.equal(pupil.material.emissive.getHex(),color);
  for(const s of meshes.filter(o=>o.isSkinnedMesh)){
   const p=s.geometry.attributes.position;for(let i=0;i<p.count;i++)assert.ok(p.getY(i)>=-radius*.77-1e-6,'physical rest shell is clipped just above module');
  }
  const lamp=meshes.find(o=>o.name===name+' / chassis / 3');
  assert.ok(lamp);assert.equal(lamp.material.emissive.getHex(),color);
  const p=lamp.geometry.attributes.position;let underside=0;
  for(let k=0;k<p.count;k++)if(p.getY(k)<-radius*.83)underside++;
  assert.ok(underside>100,'new underside uses original emissive material');
  const angle=gyro.rotation.z;m.update(.02,{pulse:1});assert.notEqual(gyro.rotation.z,angle);
  m.dispose();
 });
}
