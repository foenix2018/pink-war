import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {tpsShotRay,tpsAimFrame,readTpsMuzzle} from '../dist/third-person-aim.js';
import {createPlayerCover} from '../dist/player-cover.js';
import {moveInArena} from '../dist/game-logic.js';

test('3P aim emits each fictional projectile at the active rendered hand muzzle, not the camera',()=>{
 const gun=new T.Group(),tip=new T.Object3D(),left=new T.Object3D();gun.add(tip,left);
 gun.position.set(.5,1.3,1.4);gun.rotation.x=.25;tip.position.set(.08,.14,-.38);left.position.set(-.33,.14,-.38);
 gun.userData.flashFor=h=>h==='left'?left:tip;
 const model={gun},camera=new T.PerspectiveCamera();camera.position.set(.5,2.1,5);camera.lookAt(.5,3.8,-7);
 const leftRay=tpsShotRay(T,{camera,model,hand:'left'}),rightRay=tpsShotRay(T,{camera,model,hand:'right'});
 assert.deepEqual(leftRay.origin.toArray(),left.getWorldPosition(new T.Vector3()).toArray());
 assert.ok(rightRay.origin.distanceTo(leftRay.origin)>.39);
 assert.ok(leftRay.origin.distanceTo(camera.position)>3);
 const pose=tpsAimFrame(T,{camera,enabled:true,aiming:true});assert.ok(pose.aimTarget.y>camera.position.y);
 assert.equal(tpsAimFrame(T,{camera,enabled:false,aiming:true}).aimTarget,undefined);
 assert.ok(readTpsMuzzle(T,model,'right').equals(rightRay.origin));
});

test('aim always pivots the hero while covered; at the corner the hero peeks and retracts',()=>{
 const w={x:0,z:0,hx:3,hz:.24,height:2.6},boxes=[w],p={x:0,z:.88,elevation:0,grounded:true};
 const c=createPlayerCover(null),dt=1/60,yaw=-Math.PI*.50;
 const step=(aim=false,heading=yaw)=>{
  const d=c.step(p,boxes,{dt,yaw:heading,aim});
  if(d)moveInArena(p,d.vx*dt,d.vz*dt,.55,boxes);
  return c.snapshot();
 };
 step();c.press();for(let i=0;i<35;i++)step();const idle=c.yaw(yaw);
 for(let i=0;i<28;i++)step(true);
 assert.ok(Math.abs(Math.atan2(Math.sin(c.yaw(yaw)-idle),Math.cos(c.yaw(yaw)-idle)))>.6);
 assert.equal(c.snapshot().lean,0);
 p.x=1.25;step();p.x=2.49;step();
 for(let i=0;i<70;i++)step(true,-1.13);
 assert.ok(p.x>3.32,JSON.stringify(p));assert.ok(c.snapshot().lean>.85);assert.equal(c.active,true);
 for(let i=0;i<65;i++)step(false,-1.13);
 assert.ok(p.x<2.96,JSON.stringify(p));assert.ok(c.snapshot().lean<.02);assert.equal(c.active,true);
});

test('the authentic GHJU and LYLU arm chains keep the weapon aimed upward while the hands stay on the grips',async()=>{
 const {createCharacterKit,createSoldier}=await import('../dist/soldier.js');
 const {CHARACTERS}=await import('../dist/characters.js'),{buildGun}=await import('../dist/weapons.js');
 const {GRIP}=await import('../dist/hands.js');
 for(const hero of CHARACTERS){
  const kit=createCharacterKit(new T.Texture());kit.setPalette(hero.armor);
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(k=>[k,new T.MeshStandardMaterial()]));
  const model=createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),hero);
  model.setWeapon(8);const target=new T.Vector3(2.4,8,-14);
  for(let i=0;i<32;i++)model.animate(i*.03,false,0,0,i===31?1:0,.03,{aim:true,aimTarget:target});
  const muzzle=readTpsMuzzle(T,model,'right'),d=new T.Vector3(0,0,-1).transformDirection(model.gun.matrixWorld);
  const alignment=d.dot(target.clone().sub(muzzle).normalize());
  assert.ok(alignment>.981,String(alignment));
  const m=model.gun.userData.hand,wrist=m.localToWorld(new T.Vector3(...GRIP.wrist));
  assert.ok(model.arms[1].hand.getWorldPosition(new T.Vector3()).distanceTo(wrist)<.045);
  model.dispose();
 }
});

test('couvert: GHJU et LYLU changent de main de tir et gardent les poignets sur les poignées',async()=>{
 const {createCharacterKit,createSoldier}=await import('../dist/soldier.js');
 const {CHARACTERS}=await import('../dist/characters.js');
 const {buildGun}=await import('../dist/weapons.js');
 const {GRIP}=await import('../dist/hands.js');
 const wrist=glove=>glove.localToWorld(new T.Vector3(...GRIP.wrist));
 for(const hero of CHARACTERS){
  const kit=createCharacterKit(new T.Texture());
  kit.setPalette(hero.armor);
  const mats=Object.fromEntries(['dark','steel','armor','armorLight','rose','pale','violet','cyan'].map(k=>[k,new T.MeshStandardMaterial()]));
  const model=createSoldier(kit,()=>buildGun({mats,gloves:kit.gloves,sleeve:false,makeFlash:p=>{const f=new T.Object3D();p.add(f);return f;}}),hero);
  model.root.scale.setScalar(model.heightScale);
  for(const index of [0,8]){
   model.setWeapon(index);
   const {hand,support,flash}=model.gun.userData;
   const initialFlash=flash.position.clone();
   for(const side of [1,-1,1]){
    for(let i=0;i<16;i++)model.animate(i*.04,false,0,0,i===15?1:0,.04,{aim:true,shoulderSide:side,shoulderBlend:side,aimTarget:new T.Vector3(0,1.7,-16)});
    const joints=model.jointPositions();
    const firing=side===-1?joints.leftWrist:joints.rightWrist;
    const free=side===-1?joints.rightWrist:joints.leftWrist;
    assert.ok(firing.distanceTo(wrist(hand))<.035,`${hero.id} arme ${index} main ${side}: ${firing.distanceTo(wrist(hand))}`);
    assert.equal(Math.sign(hand.scale.x),side);
    const muzzle=readTpsMuzzle(T,model,'right');
    assert.ok(muzzle.x*side>.055,`${hero.id} arme ${index} bouche ${muzzle.x}`);
    assert.ok(muzzle.z<-.30,JSON.stringify(muzzle));
    assert.ok(flash.position.equals(initialFlash));
    if(index===8){
     assert.ok(support.visible);
     assert.equal(Math.sign(support.scale.x),-side);
     assert.ok(free.distanceTo(wrist(support))<.035,`${hero.id} arme ${index} main d’appui ${side}: ${free.distanceTo(wrist(support))}`);
    }
   }
  }
  model.dispose();
 }
});
