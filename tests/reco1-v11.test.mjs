import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {rangedMuzzle,enemyDurability} from '../dist/enemy-combat.js';
import {createReco1} from '../dist/reco1.js';

test('REC-01 V11 · mêmes articulations sur les deux profils et matériaux optiques isolés',()=>{
 const full=createReco1(),low=createReco1({detail:'low'}),other=createReco1({detail:'low'});
 assert.equal(full.userData.nativeSkeleton.bones.length,41);
 assert.equal(low.userData.skeleton.bones.length,18);
 assert.ok(low.userData.modelStats.triangles<.5*full.userData.modelStats.triangles);
 assert.ok(low.userData.modelStats.batches<=9);
 assert.notEqual(low.userData.optics,other.userData.optics);
 assert.equal(low.children[0].children[0].geometry,other.children[0].children[0].geometry);
 for(const a of [full,low]){
  for(const mesh of a.children[0].children){
   const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
   assert.ok(position.array.every(Number.isFinite));
   assert.equal(position.count,skinIndex.count);
   for(let i=0;i<position.count;i+=3){
    assert.ok(skinIndex.getX(i)<18);assert.equal(skinWeight.getX(i),1);
    assert.equal(skinIndex.getX(i),skinIndex.getX(i+2));
   }
  }
  a.userData.dispose();
 }
 other.userData.dispose();
});

test('REC-01 · création en jeu, appuis, prise en main et tir en mouvement',()=>{
 const factory=createEnemyFactory({monster:{envMap:null}},{detail:'low'});
 assert.equal(enemyDurability(1,'seer'),750);
 for(const elite of [false,true]){
  const a=factory.create(elite,true,'seer'),scene=new T.Scene();scene.add(a);
  assert.match(a.userData.designRevision,/V11/);
  const e={id:1,form:'seer',hp:750,x:1,z:0,elevation:.32,yaw:.7,elite,ranged:true,awareness:'patrol'};
  const motions=new Set();
  for(let i=1;i<=240;i++){
   const t=i/60,speed=i<60?0:i<120?1.55:i<180?4:0;
   e.z-=speed/60;e.awareness=i>=141?'engaged':'patrol';
   e.aimPitch=.11*Math.sin(t);e.aimYaw=.12*Math.cos(t);
   e.coverCrouch=i>180?.63*Math.sin((i-180)*Math.PI/60)**2:0;
   if(i===141||i%20===0&&i>141)e.lastShotAt=t;
   a.position.set(e.x,e.elevation,e.z);a.rotation.y=e.yaw;
   a.userData.animate(t,0,speed>0,e,t);
   const diag=a.userData.reco1Pose.diagnostics();motions.add(a.userData.nativeMotion);
   assert.ok(diag.soleY>=-.002&&diag.soleY<.028);
   if(i<141)assert.ok(diag.gripError<.005);
   if(e.lastShotAt===t||i>160){
    const b=rangedMuzzle(e);
    assert.ok(a.userData.muzzle().origin.distanceTo(new T.Vector3(b.x,b.y,b.z))<.001);
   }
  }
  assert.deepEqual([...motions],['idle','walkRifle','run','rifle']);
  a.removeFromParent();
 }
});
test('REC-01 · la galerie charge la variante native V11',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 assert.match(read('galerie.html'),/REC-01","RECONNAISSANCE","Reconnaissance blindée V11/);
 assert.match(read('gallery-3d.js'),/createReco1\(\{detail:tabletOrMobile\?'low':'high'\}\)/);
});
