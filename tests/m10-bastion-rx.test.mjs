import {readFileSync} from 'node:fs';
import {createBastionPose} from '../dist/bastion-rx-rig.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,traceEnemyHit} from '../dist/game-logic.js';
import {BASTION_RX,configureBastionRx,stepBastion} from '../dist/m10-bastion-rx.js';
import {createBastionModel} from '../dist/m10-bastion-model.js';
import {createM10Mission} from '../dist/m10-mission.js';
import * as L from '../dist/m10-layout.js';
import {BASTION_ARENA,buildBastionArena} from '../dist/m10-bastion-arena.js';
const pos=(x,y,z)=>({x,y,z});
const HEROES=['ghju','lylu'];
function fixture(character='ghju',values=new Map()){
 const key='pink-wars-m10-checkpoint-v1-'+character;
 if(!values.has(key))values.set(key,JSON.stringify({version:1,stage:7,done:L.INTERACTIONS.slice(0,7).map(d=>d.id)}));
 const storage={getItem:k=>values.get(k)??null,setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),character);
 const mission=createM10Mission({game,characterId:character,storage});
 game.invulnerable=1e9;mission.start({resume:true});
 Object.assign(game.player,{x:77.5,z:-64,elevation:12,grounded:true});
 mission.update();
 return {game,mission,enemy:game.enemies.find(e=>e.bastionRx),values,key};
}
function strafe(game,e,zone,amount=1450){
 const rear=zone.startsWith('radiator');
 const source={x:e.x,y:e.elevation+1.6,z:e.z+(rear?8:-8),elevation:e.elevation};
 game.damageEnemy(e,amount,pos(e.x,e.elevation+1.6,e.z),zone,1,source);
}
test('cover and traced hit regions are independent and aligned with the visible boss',()=>{
 const {game,enemy:e}=fixture();assert.ok(e);
 Object.assign(e,{x:64,z:-65,yaw:0});
 assert.equal(traceEnemyHit(pos(63.66,13.8,-73),pos(63.66,13.8,-65),e).zone,'shield');
 assert.equal(traceEnemyHit(pos(64.42,14.24,-57),pos(64.42,14.24,-65),e).zone,'radiatorR');
 assert.equal(traceEnemyHit(pos(64.46,12.98,-73),pos(64.46,12.98,-65),e).zone,'hydraulicR');
 e.rx.reactorOpen=true;
 assert.equal(traceEnemyHit(pos(64,13.61,-73),pos(64,13.61,-65),e).zone,'reactor');
 assert.equal(e.hp,28000);
 assert.equal(game.surfaceHeight(e.x,e.z),12);
});
for(const hero of HEROES)test(hero+': three BASTION phases gate the unchanged escape and preserve major checkpoints',()=>{
 const f=fixture(hero),{game,mission,enemy:e,values,key}=f;
 assert.equal(mission.stageId,'extraction');assert.equal(mission.available('extraction'),false);
 assert.equal(mission.bastion.phase,1);e.yaw=0;
 for(let i=0;i<20;i++)strafe(game,e,'shield',2000);
 assert.ok(e.hp>e.maxHp*.7);assert.equal(e.rx.phase,1);
 for(let i=0;i<5&&e.rx.phase===1;i++)strafe(game,e,'radiatorL',2000);
 mission.update();assert.equal(e.rx.phase,2);assert.equal(e.hp,e.maxHp*.7);
 assert.equal(JSON.parse(values.get(key)).bossPhase,2);
 const resumed=fixture(hero,values);
 assert.equal(resumed.enemy.rx.phase,2);assert.equal(resumed.enemy.hp,e.maxHp*.7);
 assert.equal(resumed.mission.available('extraction'),false);
 const g=resumed.game,b=resumed.enemy,m=resumed.mission;b.yaw=0;
 strafe(g,b,'hydraulicL');assert.equal(b.rx.reactorOpen,false);
 strafe(g,b,'hydraulicR');assert.equal(b.rx.reactorOpen,true);
 for(let i=0;i<4&&b.rx.phase===2;i++)strafe(g,b,'reactor',1700);
 assert.equal(b.rx.phase,3);assert.equal(b.hp,b.maxHp*.35);m.update();
 for(let i=0;i<6&&b.hp>0;i++)strafe(g,b,'head',2200);
 m.update();
 assert.equal(m.hold,null);assert.equal(m.bossDefeated,true);assert.equal(JSON.parse(values.get(key)).bossDefeated,true);
 assert.ok(g.nano.profile.discovered.includes('blindage'));
 const after=fixture(hero,values);assert.equal(after.enemy,undefined);assert.equal(after.mission.hold,null);
 Object.assign(after.game.player,{x:56,z:-60,elevation:12,grounded:true});after.mission.update();
 assert.equal(after.mission.hold.name,'extraction');
 after.game.time+=16;after.mission.update();
 assert.equal(after.mission.completed,true);assert.equal(after.mission.stageId,'fin');assert.equal(values.get(key),undefined);
});
test('shockwave warns before impact and can be jumped or blocked by cover',()=>{
 const {game:g,enemy:e}=fixture();e.x=84.5;e.z=-64;e.yaw=0;
 configureBastionRx(e,g,{phase:3});e.rx.nextAt=0;g.invulnerable=0;
 g.blocked=()=>false;
 Object.assign(g.player,{x:84.5,z:-60,elevation:12,grounded:true});
 g.time=1;stepBastion(e,g,.05);
 assert.equal(e.rx.windup.kind,'shock');assert.equal(g.player.hp,100);
 g.time=2.13;stepBastion(e,g,.05);
 assert.equal(g.player.hp,100);assert.equal(e.rx.waveAt,g.time);
 g.player.elevation=13;g.time=2.42;stepBastion(e,g,.05);assert.equal(g.player.hp,100);
 g.player.elevation=12;g.time=2.88;stepBastion(e,g,.05);assert.equal(g.player.hp,100);
 e.rx.nextAt=0;g.time=4;stepBastion(e,g,.05);g.time=5.13;stepBastion(e,g,.05);
 g.blocked=()=>true;g.time=5.42;stepBastion(e,g,.05);assert.equal(g.player.hp,100);
 g.blocked=()=>false;e.rx.waveAt=6;g.time=6.28;stepBastion(e,g,.045);assert.equal(g.player.hp,81);
});
test('measured model budget, moving panels and shield retirement',()=>{
 const {game:g,enemy:e}=fixture();const model=createBastionModel(T);let meshes=0,tris=0;
 model.traverse(o=>{if(o.isMesh){meshes++;tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
 assert.ok(meshes<50);assert.ok(tris<6000);assert.equal(e.maxHp,BASTION_RX.maxHp);
 const shield=model.getObjectByName('rx-shield'),core=model.getObjectByName('rx-core');
 model.userData.animate(1,0,false,e,g.time);
 assert.equal(shield.visible,true);assert.equal(core.visible,false);
 e.rx.reactorOpen=true;model.userData.animate(2,0,false,e,g.time);assert.equal(core.visible,true);assert.equal(shield.position.x,-1.64);
 e.rx.phase=3;e.rx.reactorOpen=false;e.rx.changedAt=0;model.userData.animate(2,0,false,e,2);assert.equal(shield.visible,false);
});
test('animated campaign arrival reserves the boss and completes before combat',()=>{
 const values=new Map();
 const key='pink-wars-m10-checkpoint-v1-ghju';
 values.set(key,JSON.stringify({version:1,stage:7,done:L.INTERACTIONS.slice(0,7).map(d=>d.id)}));
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju');g.campaignArrivalPolicy=true;
 const m=createM10Mission({game:g,storage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}});
 m.start({resume:true});g.time=.25;
 Object.assign(g.player,{x:77.5,z:-64,elevation:12,grounded:true});
 m.update();
 const e=g.enemies.find(e=>e.bastionRx);assert.ok(e.arrivalPending);assert.equal(m.bastion,null);
 g.step(1/60,{});
 g.time+=5;g.step(1/60,{});m.update();
 assert.equal(e.arrivalPending,false);assert.equal(m.bastion.phase,1);assert.equal(m.available('extraction'),false);
});

test('ordinary path and quay stay boss-free, doorway closes only beyond the entrance',()=>{
 const values=new Map(),key='pink-wars-m10-checkpoint-v1-ghju';
 values.set(key,JSON.stringify({version:1,stage:7,done:L.INTERACTIONS.slice(0,7).map(d=>d.id)}));
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'ghju');
 const doors=new Map(),mission=createM10Mission({game,storage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)},hooks:{setDoor:(id,open)=>doors.set(id,open)}});
 mission.start({resume:true});
 const move=(x,z,elevation=12)=>{Object.assign(game.player,{x,z,elevation,grounded:true});mission.update();};
 for(const [x,z] of [[11,-44],[33,-54],[54,-55],[56,-60],[68.5,-64],[73.5,-64],[75.9,-64]]){
  move(x,z);assert.equal(mission.arenaStarted,false);assert.equal(mission.bastion,null);
  assert.equal(doors.get(BASTION_ARENA.door.id),true);
 }
 move(78,-64,8);assert.equal(mission.arenaStarted,false);
 move(76.5,-64);assert.ok(mission.bastion);assert.equal(doors.get(BASTION_ARENA.door.id),false);
 assert.equal(JSON.parse(values.get(key)).arenaStarted,true);
 assert.equal(game.checkpointPosition.x,BASTION_ARENA.retry.x);
 for(let x=69;x<=94;x+=.25)assert.equal(game.surfaceHeight(x,-64),12);
 const door=game.obstacles.find(o=>o.doorId===BASTION_ARENA.door.id);
 assert.ok(door);assert.equal(door.x,72);
 mission.restoreCheckpoint();mission.update();assert.ok(mission.bastion);
 assert.equal(doors.get(BASTION_ARENA.door.id),false);
 assert.equal(game.player.x,BASTION_ARENA.retry.x);
 game.enemies.find(e=>e.bastionRx).hp=0;mission.update();
 assert.equal(doors.get(BASTION_ARENA.door.id),true);
 assert.equal(game.obstacles.some(o=>o.doorId===BASTION_ARENA.door.id),false);
 assert.equal(mission.hold,null);
});
test('annex uses batched physical covers, a joined floor and zero extra mobile lights',()=>{
 const scene=new T.Scene(),annexe=buildBastionArena(T,scene,{low:true});
 const calls=annexe.stats.batches;
 assert.ok(calls>4&&calls<12);assert.equal(annexe.stats.lights,0);
 assert.equal(L.areaAt(84,-64),'bastion-annexe');
 assert.equal(L.guideTarget(7,{x:65,z:-64}).x,77.5);
 assert.equal(L.guideTarget(7,{x:77,z:-64},{bossDefeated:true}).x,68.9);
 const cover=L.buildCollisions().filter(o=>o.kind==='bastion-annexe'&&o.height<3);
 assert.equal(cover.length,4);assert.ok(cover.every(o=>Math.abs(o.z+64)>4));
 annexe.dispose();assert.equal(scene.children.length,0);
});
test('the game capsule walks into the dedicated annex, is held by the locked airlock, then walks out on the same deck',()=>{
 const values=new Map(),key='pink-wars-m10-checkpoint-v1-lylu';
 values.set(key,JSON.stringify({version:1,stage:7,done:L.INTERACTIONS.slice(0,7).map(d=>d.id)}));
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),'lylu');
 const m=createM10Mission({game:g,characterId:'lylu',storage:{getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)}});
 m.start({resume:true});g.invulnerable=1e9;
 Object.assign(g.player,{x:68.9,z:-64,elevation:12,grounded:true});
 const walk=(sign,n)=>{let y=sign*-Math.PI*.5;for(let i=0;i<n;i++){g.step(1/60,{z:-1,yaw:y,moveYaw:y});m.update();assert.ok(Math.abs(g.player.elevation-12)<.02);}};
 walk(1,122);assert.ok(g.player.x>72&&g.player.x<76,JSON.stringify(g.player));assert.equal(m.arenaStarted,false);
 walk(1,122);assert.ok(g.player.x>76);assert.equal(m.arenaStarted,true);
 walk(-1,260);assert.ok(g.player.x>72.1&&g.player.x<73.25);
 g.enemies.find(e=>e.bastionRx).hp=0;m.update();
 walk(-1,100);assert.ok(g.player.x<72);
});


for(const [suffix,limit] of [['',110000],['_Lite',60000]])test('RX'+suffix+' | embedded rig, first gallery frame and combat poses',()=>{
 const bytes=readFileSync(new URL('../dist/assets/enemies/BASTION_RX'+suffix+'.glb',import.meta.url));
 assert.equal(bytes.toString('ascii',0,4),'glTF');
 assert.equal(bytes.readUInt32LE(8),bytes.length);
 const g=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert.equal(g.skins.length,1);
 assert.equal(g.skins[0].joints.length,21);
 assert.ok(g.images.length>=5&&g.images.every(i=>Number.isInteger(i.bufferView)));
 const parts=g.meshes.flatMap(m=>m.primitives);
 assert.ok(parts.length<=16);
 assert.ok(parts.reduce((sum,p)=>sum+g.accessors[p.indices].count/3,0)<=limit);
 const bones={};
 for(const i of g.skins[0].joints){
  const data=g.nodes[i],joint=bones[data.name]=new T.Bone();
  joint.position.fromArray(data.translation);
 }
 const drive=createBastionPose(T,bones);
 drive({rx:{phase:1}},0);
 for(const joint of Object.values(bones)){
  joint.updateMatrix();
  assert.ok(joint.matrix.elements.every(Number.isFinite));
 }
 assert.ok(bones.Reactor.scale.x<.001);
 drive({rx:{phase:2,reactorOpen:true}},1);
 assert.equal(bones.Reactor.scale.x,1);
 assert.ok(bones.ShutterL.position.x-bones.ShutterR.position.x>.95);
 drive({rx:{phase:3,changedAt:1,windup:{kind:'shock',began:2,until:3}}},2.65);
 assert.ok(bones.Shield.scale.x<.001);
 assert.ok(bones.UpperR.rotation.x<-.8);
});

test('the volley leaves three ports on the shoulder and keeps its damage',()=>{
 const {game:g,enemy:e}=fixture();
 Object.assign(e,{x:84.5,z:-64,yaw:0});
 g.blocked=()=>false;
 Object.assign(g.player,{x:e.x,z:-71,elevation:12,grounded:true});
 e.rx.nextAt=0;g.time=1;stepBastion(e,g,.05);
 assert.equal(e.rx.windup.kind,'burst');
 g.time=2.1;stepBastion(e,g,.05);
 assert.equal(g.bullets.length,3);
 for(const [i,b] of g.bullets.entries()){
  assert.ok(Math.abs(b.originX-e.x-[.72,.91,1.30][i])<.001);
  assert.ok(Math.abs(b.originY-e.elevation-2.85)<.001);
  assert.equal(b.damage,10);
 }
});
