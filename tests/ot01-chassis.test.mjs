import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector3} from '../dist/vendor/three.webgpu.min.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {SPECTRE_REVISION} from '../dist/enemy-spectre.js';
import {OT01_DISPLAY,canonicalOT01Name} from '../dist/ot01-identity.js';
import {specialistCombatOrder} from '../dist/enemy-specialists.js';
import {enemyDurability} from '../dist/enemy-combat.js';

test('OT-01 keeps legacy saves, scaling and melee orders distinct from SP-09',()=>{
 assert.equal(canonicalOT01Name('SPECTRE K-9'),'OT-01');
 assert.equal(canonicalOT01Name('SP-09'),'SP-09');
 assert.equal(enemyDurability(1,'spectre'),160);
 assert.ok(enemyDurability(10,'spectre')>160);
 const e={id:1,x:0,z:0,form:'spectre',awareness:'engaged'};
 const order=z=>specialistCombatOrder(e,{time:3,seen:true,threat:{x:0,z}});
 assert.equal(order(12).state,'spectre-stalk');
 assert.equal(order(1.3).state,'blade-strike');
});
const pos=b=>b.getWorldPosition(new Vector3());
for(const detail of ['low','high']){
 const factory=createEnemyFactory({monster:{envMap:null}},{detail});
 const actor=factory.create(false,true,'spectre'),other=factory.create(false,false,'spectre');
 const parts=actor.children.filter(c=>c.isSkinnedMesh);
 test('OT-01 shares rigid batches, not poses / '+detail,t=>{
  assert.equal(actor.name,OT01_DISPLAY);
  assert.equal(actor.userData.designRevision,SPECTRE_REVISION);
  assert.equal(actor.userData.fieldRifle,undefined);
  assert.notEqual(actor.userData.skeleton,other.userData.skeleton);
  assert.ok(parts.length<=5);
  for(const p of parts){
   assert.ok(other.children.some(m=>m.geometry===p.geometry));
   for(const a of Object.values(p.geometry.attributes))assert.ok(a.array.every(Number.isFinite));
  }
  t.diagnostic(parts.reduce((n,p)=>n+p.geometry.attributes.position.count/3,0)+' triangles, '+parts.length+' batches');
 });
 test('OT-01 gait, double joint, soles, strike and retraction / '+detail,()=>{
  const joint=n=>actor.getObjectByName(n);
  const blade=joint('spectre-blade-1');
  let ran=false,lifted=false,extended=false,reach=0,flex=0;
  for(let i=0;i<200;i++){
   const time=i/60,running=i>18&&i<98,engaged=i>=98&&i<170;
   if(running)actor.position.z-=.067;
   actor.userData.animate(time,0,running,{awareness:engaged?'engaged':'patrol',motionZ:running?-4:0,
    combatPose:i>=110&&i<135?'melee-windup':'',chargeProgress:(i-110)/25,lastMeleeAt:i>=135?135/60:-99},time);
   actor.updateMatrixWorld(true);
   assert.ok(actor.userData.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
   for(const side of [-1,1]){
    const hip=joint('leg-'+side+'-hip'),knee=joint('leg-'+side+'-knee'),hock=joint('ot01-hock-'+side),foot=joint('leg-'+side+'-ankle');
    assert.ok(Math.abs(pos(hip).distanceTo(pos(knee))-Math.hypot(.352,.146))<1e-5);
    assert.ok(Math.abs(pos(knee).distanceTo(pos(hock))-Math.hypot(.196,.276))<1e-5);
    assert.ok(pos(foot).y>=.17499);
    assert.ok(new Vector3(0,1,0).transformDirection(foot.matrixWorld).y>.99999);
    if(pos(foot).y>.21)lifted=true;
    flex=Math.max(flex,Math.abs(knee.rotation.x));
   }
   if(actor.userData.nativeMotion==='run')ran=true;
   if(i===2)assert.ok(blade.scale.y<.03);
   if(engaged&&blade.scale.y>.99)extended=true;
   if(i>=135)reach=Math.max(reach,actor.position.z-pos(joint('arm-1-wrist')).z);
  }
  assert.ok(ran&&lifted&&extended&&flex>.1&&reach>.68,JSON.stringify({ran,lifted,extended,flex,reach}));
  assert.ok(blade.scale.y<.03);
 });
}
