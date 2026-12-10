import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {buildCollisions,createTraversal} from '../dist/m12-layout.js';
import {m12EnemyLanding} from '../dist/m12-enemy-landing.js';
import {createEnemyDestructionFX,electricFailureAnchor} from '../dist/enemy-destruction-fx.js';
import {createEnemyFactory} from '../dist/enemies.js';

test('a destroyed N12 probe and its scrap use the actual deck, not a fixed two-metre offset',()=>{
 const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal());
 const x=42,z=-40,h=16;
 assert.equal(m12EnemyLanding(game,x,z,h+3.2),h);
 assert.equal(m12EnemyLanding(game,x,z,h-1),null);
 assert.equal(m12EnemyLanding(game,170,170,20),null);
 const scene=new T.Scene(),record=[],model=new T.Group();
 scene.add(model);model.position.set(x,h+3.2,z);
 const fx=createEnemyDestructionFX(T,scene,{low:true,surfaceAt:(...p)=>m12EnemyLanding(game,...p),onSound:(kind,v)=>record.push([kind,v])});
 fx.kill(model,{id:5,form:'probe'});
 let minY=Infinity;
 for(let i=0;i<75;i++){
  fx.update(1/60);
  if(model.parent)minY=Math.min(minY,model.position.y);
 }
 assert.equal(minY,h);
 assert.ok(record.some(([kind,v])=>kind==='blast'&&Math.abs(v.y-(h+.7))<.001));
 assert.ok(record.filter(([kind])=>kind==='debris').every(([,v])=>Math.abs(v.y-(h+.03))<.001));
 assert.equal(model.parent,null);fx.dispose();
});

test('a throwing fall across a ledge reaches the lower floor or leaves the map without an explosion in the air',()=>{
 const run=(landing)=>{
  const scene=new T.Scene(),events=[],model=new T.Group(),camera=new T.PerspectiveCamera();
  camera.position.set(-5,12,0);
  model.position.set(0,14.4,0);scene.add(model);
  const fx=createEnemyDestructionFX(T,scene,{camera,low:true,surfaceAt:(x,z,y)=>x<.15&&y>=11.95?12:landing,onSound:(kind,v)=>events.push([kind,v])});
  fx.kill(model,{id:2,form:'probe'});
  for(let n=0;n<160;n++)fx.update(1/60);
  assert.equal(model.parent,null);
  fx.dispose();return events;
 };
 assert.ok(run(8).some(([kind,v])=>kind==='blast'&&Math.abs(v.y-8.7)<.001));
 assert.ok(!run(null).some(([kind])=>kind==='blast'||kind==='debris'));
});

test('the patrol shells add supported detail on the existing skeleton, with no extra mesh passes',()=>{
 const m=()=>new T.MeshStandardMaterial(),g=()=>new T.MeshBasicMaterial(),
  mats={monster:m(),monsterFace:m(),cyan:g(),rose:g(),violet:g(),pale:g()};
 const original=createEnemyFactory(mats),after=createEnemyFactory(mats,{chassisFinish:'m12'});
 const stats=o=>{const mesh=o.children.filter(x=>x.isSkinnedMesh);return [mesh.length,mesh.reduce((n,x)=>n+(x.geometry.index?.count??x.geometry.attributes.position.count)/3,0)];};
 for(const form of ['stalker','synth']){
  const a=original.create(false,form==='synth',form),b=after.create(false,form==='synth',form),[meshes,triangles]=stats(a),[newMeshes,newTris]=stats(b);
  assert.ok(b.userData.chassisFinish);assert.equal(a.userData.chassisFinish,undefined);
  assert.equal(meshes,newMeshes);assert.ok(newTris>triangles&&newTris<triangles+2300);
  assert.deepEqual(b.userData.skeleton.bones.map(b=>b.name),a.userData.skeleton.bones.map(b=>b.name));
  for(let f=0;f<28;f++){
   const t=f/60; b.position.z=f*.025;
   b.userData.animate(t,.4,true,{form,ranged:form==='synth',grounded:true,motionZ:1.5,yaw:0},t);
  }
  assert.ok(b.userData.skeleton.bones.every(x=>x.quaternion.toArray().every(Number.isFinite)));
  b.updateMatrixWorld(true);
  let min=Infinity;const pt=new T.Vector3();
  for(const mesh of b.children.filter(o=>o.isSkinnedMesh)){
   for(let v=0;v<mesh.geometry.attributes.position.count;v++){
    mesh.getVertexPosition(v,pt);pt.applyMatrix4(mesh.matrixWorld);min=Math.min(min,pt.y);
   }
  }
  assert.ok(Math.abs(min)<.008,'the visible boot meets the floor');

  const elbow=b.userData.damageJoints[3],tmp=new T.Vector3(),expected=elbow.bone.localToWorld(new T.Vector3(...elbow.offset));
  const contact=electricFailureAnchor({form},3,b,tmp);
  assert.ok(expected.distanceTo(new T.Vector3(contact.x,contact.y,contact.z))<1e-8);
 }
});

test('the RPT-17 on the N12 deck retains at least three visibly planted pads throughout its gait',()=>{
 const m=()=>new T.MeshStandardMaterial(),g=()=>new T.MeshBasicMaterial(),
  mats={monster:m(),monsterFace:m(),cyan:g(),rose:g(),violet:g(),pale:g()};
 const before=createEnemyFactory(mats).create(false,true,'scuttler');
 const after=createEnemyFactory(mats,{chassisFinish:'m12'}).create(false,true,'scuttler');
 const meshes=o=>o.children.filter(o=>o.isSkinnedMesh);
 assert.equal(meshes(before).length,meshes(after).length);
 assert.deepEqual(before.userData.skeleton.bones.map(b=>b.name),after.userData.skeleton.bones.map(b=>b.name));
 const pt=new T.Vector3(),v=[];
 for(const o of meshes(after))for(let k=0;k<o.geometry.attributes.position.count;k++){
  const name=o.skeleton.bones[o.geometry.attributes.skinIndex.getX(k)].name;
  if(name.endsWith('-foot')&&o.geometry.attributes.position.getY(k)<.006)v.push([name,o,k]);
 }
 for(let i=0;i<60;i++){
  const t=i/60,mins=new Map();after.position.set(0,4,i*.035);
  after.userData.animate(t,.4,true,{form:'scuttler',grounded:true,motionZ:2.1},t);after.updateMatrixWorld(true);
  for(const [name,o,k] of v){o.getVertexPosition(k,pt).applyMatrix4(o.matrixWorld);mins.set(name,Math.min(mins.get(name)??Infinity,pt.y-4));}
  assert.equal(mins.size,6);assert.ok([...mins.values()].every(y=>y>-.006));
  assert.ok([...mins.values()].filter(y=>y<.006).length>=3);
 }
});

test('the N12 REC-01 no longer levitates in a run, without clamping genuinely airborne animation',()=>{
 const m=()=>new T.MeshStandardMaterial(),g=()=>new T.MeshBasicMaterial(),
  mats={monster:m(),monsterFace:m(),cyan:g(),rose:g(),violet:g(),pale:g()};
 const before=createEnemyFactory(mats).create(false,true,'seer');
 const after=createEnemyFactory(mats,{chassisFinish:'m12'}).create(false,true,'seer');
 let maxOld=-Infinity,deltaAir=0;
 for(let i=0;i<110;i++){
  const t=i/60,z=i*.066,grounded=i<75;
  for(const o of [before,after]){o.position.set(0,4,z);o.userData.animate(t,0,true,{form:'seer',x:0,z,grounded},t);}
  const a=before.userData.reco1Pose.diagnostics(),b=after.userData.reco1Pose.diagnostics();
  if(grounded&&b.clip==='run'){maxOld=Math.max(maxOld,a.soleY);assert.ok(b.soleY>=-.00001&&b.soleY<=.02601);}
  if(!grounded)deltaAir=Math.max(deltaAir,Math.abs(a.soleY-b.soleY));
  assert.equal(before.position.y,after.position.y);
 }
 assert.ok(maxOld>.07);assert.ok(deltaAir<1e-8);
});

test('open S-19 ducts suppress only the decorative fan covers, not the four live blades',async()=>{
 const {installProbeS19V3,S19_V3_ROTORS,S19_DISC_BATCH}=await import('../dist/probe-s19-v3.js');
 const disk=new T.Mesh();disk.name=S19_DISC_BATCH.replace(/ /g,'_').replace('/','');
 disk.userData.name=S19_DISC_BATCH;
 const source=new T.Group();source.add(disk);
 for(const id of S19_V3_ROTORS){const rotor=new T.Group();rotor.name='FAN_'+id;rotor.add(new T.Mesh());source.add(rotor);}
 const previous=globalThis.window;
 try{
  globalThis.window={};
  for(const open of [false,true]){
   const root=new T.Group(),pelvis=new T.Group();root.add(pelvis);
   const p=installProbeS19V3(root,pelvis,{showOpenDucts:open,load:async()=>({scene:source,cloneS19:s=>s.clone(true)})});
   assert.equal(await p.ready,true);
   const cover=p.visual.getObjectByName(disk.name);
   assert.equal(cover.visible,!open);
   p.animate(1,{},1);
   const front=p.visual.getObjectByName('FAN_LEFT_FRONT');
   assert.notEqual(front.rotation.y,0);
   assert.ok(front.children[0].visible);
   p.animate(2,{rotorDestroyed:[false,true]},2);
   assert.ok(front.scale.x<.02);
   assert.equal(cover.visible,!open);
  }
 }finally{if(previous===undefined)delete globalThis.window;else globalThis.window=previous;}
});
