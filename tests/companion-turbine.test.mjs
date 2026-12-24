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
  assert.equal(m.stats().turbine,true);assert.ok(m.stats().draws<=17&&m.stats().triangles<45000);assert.equal(m.stats().revision,"phase-shell-v4");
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

test('V3 shutter and visual rotor are single batched meshes, flight mist is opt-in and charging wins',()=>{
 for(const defensive of [true,false]){
  const root=new T.Group(),m=createCompanionModel(T,root,defensive),name=m.name||m.stats().name;
  const shutter=root.getObjectByName(name+' / V3 shutter'),rotor=root.getObjectByName(name+' / V3 rotor');
  assert.ok(shutter?.isMesh&&rotor?.isMesh);
  assert.equal(shutter.morphTargetInfluences.length,1);
  const a=shutter.geometry.attributes.position,b=shutter.geometry.morphAttributes.position[0];assert.equal(a.count,b.count);
  let distinct=0;for(let i=0;i<a.count;i++){if(a.getX(i)!==b.getX(i)||a.getY(i)!==b.getY(i))distinct++;assert.ok(Number.isFinite(a.getX(i)+b.getX(i)+a.getY(i)+b.getY(i)+a.getZ(i)+b.getZ(i)));}
  assert.ok(distinct>1000);
  for(let i=0;i<60;i++)m.update(.016);assert.equal(m.stats().mist,false);assert.equal(m.stats().rotor,0);
  for(let i=0;i<60;i++)m.update(.016,{flight:true});assert.equal(m.stats().mist,true);const angle=m.stats().rotor;assert.notEqual(angle,0);
  for(let i=0;i<60;i++)m.update(.016,{flight:true,charging:true});assert.equal(m.stats().mist,false);assert.equal(m.stats().rotor,angle);assert.equal(m.stats().shutter,1);assert.ok(m.stats().opening<.0001);
  for(let i=0;i<60;i++)m.update(.016,{charging:true,speaking:true});assert.equal(m.stats().shutter,0);assert.equal(m.stats().mist,false);
  m.update(.016,{flight:true});assert.equal(m.stats().mist,true);m.update(0,{flight:true});assert.equal(m.stats().mist,false);
  m.update(.016,{flight:true});m.update(.016,{flight:true,active:false});assert.equal(m.stats().mist,false);
  m.reset();assert.equal(m.stats().shutter,0);assert.equal(m.stats().rotor,0);assert.equal(m.stats().mist,false);
  let blink=false;for(let i=0;i<480;i++){m.update(.016,{flight:false});if(m.stats().shutter>.30)blink=true;}assert.ok(blink);
  const disposed=[];for(const obj of [shutter,rotor])obj.geometry.addEventListener('dispose',()=>disposed.push(obj.name));
  m.dispose();m.dispose();assert.equal(disposed.length,2);
 }
});
