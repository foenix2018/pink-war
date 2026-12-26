import {test} from 'node:test';import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';import {createRempart} from '../dist/enemy-rempart.js';import {rangedMuzzle,enemyDurability} from '../dist/enemy-combat.js';
import {updateRempartRotor,rempartShotTube} from '../dist/rempart-profile.js';
import {ArenaGame} from '../dist/game-logic.js';
const enemy=()=>({form:'bulwark',x:0,z:0,elevation:0,yaw:0,ranged:true,awareness:'patrol',aimPitch:0,aimYaw:0});
function simulate(actor,e,t,dt,speed,shot=-99){e.z-=speed*dt;actor.position.set(e.x,0,e.z);e.lastShotAt=shot;updateRempartRotor(e,t,shot>=0&&t-shot<.38);actor.userData.animate(t,0,speed>0,e,t);}
function bottom(actor,boneNames){let y=Infinity;const p=new T.Vector3();for(const mesh of actor.children[0].children){const g=mesh.geometry,ids=g.attributes.skinIndex;for(let i=0;i<ids.count;i++){if(!boneNames.has(actor.userData.skeleton.bones[ids.getX(i)].name))continue;mesh.applyBoneTransform(i,p.fromBufferAttribute(g.attributes.position,i));y=Math.min(y,p.y);}}return y;}
test('B-11 V3 uses native articulation and separate rotary cannon, with reduced mobile mesh',()=>{const high=createRempart(),low=createRempart({detail:'low'}),m12=createRempart({chassisFinish:'m12'});assert.equal(high.userData.skeleton.bones.length,42);assert.equal(m12.userData.skeleton.bones.length,41);assert.ok(high.userData.designRevision.includes('V3'));assert.ok(low.userData.modelStats.triangles<high.userData.modelStats.triangles*.6);assert.ok(high.userData.modelStats.batches<=7);assert.equal(enemyDurability(1,'bulwark'),400);console.log(high.userData.modelStats,low.userData.modelStats);[high,low,m12].forEach(a=>a.userData.dispose());});
test('shared cannon origin stays aligned through aim and movement; new rotor spins and decelerates',()=>{const a=createRempart(),e=enemy();let max=0,barrelMax=0;for(let i=1;i<=150;i++){const t=i/60;e.aimPitch=.18*Math.sin(t*2);e.aimYaw=.18*Math.cos(t*2);simulate(a,e,t,1/60,1.4,i<70?t:-99);const v=a.userData.muzzle().origin,m=rangedMuzzle(e);max=Math.max(max,v.distanceTo(new T.Vector3(m.x,m.y,m.z)));const tube=rempartShotTube(e),actual=a.userData.muzzle(tube.index).origin,expected=rangedMuzzle(e,tube);barrelMax=Math.max(barrelMax,actual.distanceTo(new T.Vector3(expected.x,expected.y,expected.z)));if(i===60)assert.ok(a.userData.rotorSpeed>20);}console.log('muzzle max delta',max,'barrel delta',barrelMax);assert.ok(max<.002);assert.ok(barrelMax<.002);assert.ok(a.userData.rotorSpeed<1);a.userData.dispose();});
test('walking, running and guard use finite continuous bone poses and keep boots on deck',()=>{for(const fps of [30,60,120]){const a=createRempart({detail:'low'}),e=enemy(),foot=new Set(['mixamorigRightFoot','mixamorigLeftFoot']);let floorMin=Infinity,max=0,last=null;for(let i=1;i<=fps*3;i++){const t=i/fps,speed=t<1?1.4:t<2?3.1:0;e.coverCrouch=t>=2?.27*(1-Math.exp(-(t-2)*6)):0;e.combatPose=t>=2?'guard':'';simulate(a,e,t,1/fps,speed);if(i%Math.max(1,fps/30|0)===0){const y=bottom(a,foot);floorMin=Math.min(floorMin,y);assert.ok(Number.isFinite(y));const b=a.userData.skeleton.bones.find(b=>b.name==='mixamorigHead'),p=b.getWorldPosition(new T.Vector3());if(last)max=Math.max(max,p.distanceTo(last));last=p;}}console.log(fps,'floor min',floorMin,'head displacement per 30Hz',max);assert.ok(floorMin>-.002);assert.ok(max<.18);a.userData.dispose();}});
test('neutral pose has a wide stance and the shield moves inward in guard',()=>{
 const a=createRempart(),e=enemy(),s=a.userData.skeleton;
 const sample=(name,x,y,z)=>{const slot=s.bones.findIndex(b=>b.name==='mixamorig'+name);return new T.Vector3(x,y,z).applyMatrix4(s.boneInverses[slot]).applyMatrix4(s.bones[slot].matrixWorld);};
 const shoulder=sample('LeftForeArm',.865,1.015,.318);
 const l=sample('LeftFoot',.48,.06,0),r=sample('RightFoot',-.48,.06,0);
 assert.ok(l.x-r.x>.93);
 e.combatPose='guard';for(let i=1;i<=60;i++)simulate(a,e,i/60,1/60,0);
 const guard=sample('LeftForeArm',.865,1.015,.318);
 assert.ok(guard.x<shoulder.x-.1);assert.ok(guard.z>shoulder.z+.1);a.userData.dispose();
});

test('real ArenaGame B-11 fires from revolving barrels, only after contact, and damages player',()=>{
 const g=new ArenaGame([],()=>.5);g.beginWave();g.wave=11;g.spawned=5;g.spawnEnemy();g.toSpawn=0;g.nextWave=Infinity;const e=g.enemies[0];
 assert.equal(e.form,'bulwark');Object.assign(e,{x:0,z:0,elevation:0,yaw:0,patrolAngle:Math.PI,patrolTimer:30,homeX:0,homeZ:0});Object.assign(g.player,{x:0,z:28,elevation:0});
 for(let i=0;i<90;i++)g.step(1/60);
 assert.equal(e.awareness,'patrol');assert.equal(e.rempartRotor.speed,0);assert.ok(!e.rempartShot);
 g.drainEvents();g.player.z=-10;let shots=0,spooled=false,previousPhase=null;const barrels=new Set();
 for(let i=0;i<240;i++){
  g.step(1/60);if(!shots&&e.rempartRotor.speed>1)spooled=true;
  for(const event of g.drainEvents().filter(ev=>ev.type==='enemy-shot'&&ev.id===e.id)){
   shots++;assert.ok(e.rempartRotor.speed>15,'cannon must already rotate at every shot');assert.equal(event.barrel,e.rempartShot.index);barrels.add(event.barrel);
   const expected=rangedMuzzle(e,e.rempartShot);assert.ok(Math.hypot(event.x-expected.x,event.y-expected.y,event.z-expected.z)<.001);
   const center=rangedMuzzle(e);assert.ok(Math.hypot(event.x-center.x,event.y-center.y,event.z-center.z)>.09);
   if(previousPhase!==null)assert.notEqual(e.rempartShot.phase,previousPhase);previousPhase=e.rempartShot.phase;
   assert.ok(g.bullets.some(b=>b.id===event.bulletId&&b.hostile));
  }
 }
 console.log('Engine shots:',shots,'distinct barrels:',[...barrels],'player HP:',g.player.hp);
 assert.ok(spooled&&shots>=3&&barrels.size>=2);assert.ok(g.player.hp<100);
});
