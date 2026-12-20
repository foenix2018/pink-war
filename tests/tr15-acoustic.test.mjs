import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {NOISE_RADIUS,propagateNoise} from '../dist/hearing.js';
import {rangedMuzzle,enemyDurability} from '../dist/enemy-combat.js';
import {createEnemyFactory} from '../dist/enemies.js';
import {Vector3} from '../dist/vendor/three.webgpu.min.js';
import {specialistCombatOrder} from '../dist/enemy-specialists.js';

function setup(){
 const g=new ArenaGame([],()=>.5);
 g.beginWave();g.wave=6;g.spawned=4;g.spawnEnemy();g.toSpawn=0;g.nextWave=Infinity;
 const e=g.enemies[0];assert.equal(e.form,'listener');assert.equal(e.ranged,true);
 Object.assign(e,{x:0,z:0,elevation:0,yaw:0,patrolAngle:Math.PI,homeX:0,homeZ:0,patrolTimer:30,attackTimer:0});
 Object.assign(g.player,{x:14,z:11,elevation:0});
 return {g,e,advance(n){for(let i=0;i<n;i++)g.step(1/60)}};
}

test('TR-15 · normal and Alpha retain distinct health curves',()=>{
 assert.equal(enemyDurability(1,'listener'),275);
 assert.ok(enemyDurability(7,'listener',true)>enemyDurability(7,'listener'));
});
test('TR-15 · a step behind the patrol triggers a search, then sight allows a burst',()=>{
 const {g,e,advance}=setup();advance(18);
 assert.deepEqual(g.emitNoise('crouch',NOISE_RADIUS.crouch),[]);advance(72);
 assert.equal(e.awareness,'patrol');
 assert.deepEqual(g.emitNoise('step',NOISE_RADIUS.step),[e.id]);assert.equal(e.awareness,'search');
 assert.equal(e.lastHeardX,14);assert.equal(e.lastHeardZ,11);
 assert.equal(specialistCombatOrder(e,{time:g.time,seen:false,threat:g.player}).canFire,false);
 advance(170);assert.equal(e.awareness,'engaged');assert.ok(e.lastShotAt>e.lastHeardAt);assert.ok(g.player.hp<100);
});
test('TR-15 · range, walls and relay do not disclose the player to OT-01',()=>{
 const {g,e}=setup();
 const at=(form,x,id)=>({form,id,x,z:0,awareness:'patrol'});
 const guard=at('stalker',-11,21),ot=at('spectre',-5,22),far=at('stalker',-19,23);
 g.enemies.push(guard,ot,far);
 assert.deepEqual(propagateNoise([e],{x:14,y:1,z:11,radius:12},[{surface:'metal'}],()=>.5,0),[]);
 assert.deepEqual(g.emitNoise('step',12),[e.id]);assert.equal(guard.awareness,'search');
 assert.equal(ot.awareness,'patrol');assert.equal(far.awareness,'patrol');
 assert.equal(g.events.filter(x=>x.type==='enemy-scan').length,1);
 g.emitNoise('step',12);assert.equal(g.events.filter(x=>x.type==='enemy-scan').length,1);
});
const pos=b=>b.getWorldPosition(new Vector3());
for(const detail of ['low','high']){
 const factory=createEnemyFactory({monster:{envMap:null}},{detail});
 const make=(elite=false)=>factory.create(elite,true,'listener');
 test('TR-15 · geometry shared and receivers independent / '+detail,t=>{
  const a=make(),b=make(),parts=a.children.filter(c=>c.isSkinnedMesh);
  assert.equal(parts.length,6);
  for(const p of parts){
   assert.ok(b.children.some(m=>m.geometry===p.geometry));
   for(const v of Object.values(p.geometry.attributes))assert.ok(v.array.every(Number.isFinite));
  }
  const n=parts.reduce((sum,p)=>sum+p.geometry.attributes.position.count/3,0);
  t.diagnostic(n+' triangles');assert.ok(n<(detail==='low'?17000:26000));
  for(let i=0;i<42;i++)for(const r of [a,b])r.userData.animate(i/60,0,false,{awareness:'search',lastHeardAt:0,alertedUntil:9,lastHeardX:r===a?12:-12,lastHeardZ:-5,x:0,z:0,yaw:0},i/60);
  for(const s of [-1,1]){
   const j='receiver-'+s;
   assert.ok(a.getObjectByName(j).rotation.y<-.3&&b.getObjectByName(j).rotation.y>.3);
   const v=a.getObjectByName(j).rotation.y;
   a.userData.animate(2,0,false,{iemUntil:3},2);assert.equal(a.getObjectByName(j).rotation.y,v);
  }
 });
 test('TR-15 · physical knee, hock and grounded sole / '+detail,()=>{
  const a=make();let flex=0,lift=0;
  for(let i=0;i<120;i++){
   const t=i/60;a.position.z=-t*3.4;a.userData.animate(t,0,true,{ranged:true,motionZ:-3.4},t);a.updateMatrixWorld(true);
   for(const s of [-1,1]){
    const knee=a.getObjectByName('leg-'+s+'-knee'),hock=a.getObjectByName('tr15-hock-'+s),foot=a.getObjectByName('leg-'+s+'-ankle');
    assert.ok(Math.abs(pos(knee).distanceTo(pos(hock))-Math.hypot(.169,.215))<1e-5);
    assert.ok(pos(foot).y>=.12899);lift=Math.max(lift,pos(foot).y);flex=Math.max(flex,Math.abs(knee.rotation.x));
    assert.ok(new Vector3(0,1,0).transformDirection(foot.matrixWorld).y>.99999);
   }
  }
  assert.ok(lift>.16&&flex>.06);
 });
 test('TR-15 · emitter matches ballistics while firing, normal and Alpha / '+detail,()=>{
  for(const elite of [false,true]){
   const actor=make(elite);
   for(const pitch of [-.5,0,.37]){
    const e={form:'listener',ranged:true,elite,x:2,z:5,elevation:1.5,yaw:.47,awareness:'engaged',aimPitch:pitch,lastShotAt:1};
    actor.position.set(e.x,e.elevation,e.z);actor.rotation.y=e.yaw;
    actor.userData.animate(1,0,false,e,1);actor.updateMatrixWorld(true);
    const target=rangedMuzzle(e);
    assert.ok(pos(actor.getObjectByName('weapon-ready-emitter')).distanceTo(new Vector3(target.x,target.y,target.z))<1e-5);
    const tool=actor.userData.armTool;
    const wrist=tool.arms[0].wrist,grip=tool.bone.parent.localToWorld(tool.targets().left);
    assert.ok(pos(wrist).distanceTo(grip)<1e-5);
   }
  }
 });
}
