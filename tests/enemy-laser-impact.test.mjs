import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createCampaignCombatEffects} from '../dist/campaign-combat-effects.js';
import {createLaserFX} from '../dist/laser-fx.js';

const camera=new T.PerspectiveCamera();
function fire({shield=false,wall=false}={}){
  const game=new ArenaGame(wall?[{x:0,z:-3,hx:3,hz:.2,y:0,height:3}]:[],()=>.5);
  game.nextWave=Infinity;
  Object.assign(game.player,{x:0,z:0,elevation:0});
  game.enableProjectedShields();
  const target={id:20,x:2,z:-8,elevation:0,form:shield?'brute':'synth',hp:400,maxHp:400,
    aimHeight:1.42,radius:.8,speed:0,stunnedUntil:1e9,attackTimer:100,phase:0,grounded:true};
  game.enemies.push(target);
  assert.ok(game.shoot({x:0,y:1.2,z:0},{x:2,y:0,z:-8}));
  for(let i=0;i<30&&game.bullets.length;i++)game.step(1/60,{});
  const events=game.drainEvents(),hit=events.find(e=>e.type==='impact');
  assert.ok(hit);
  return {game,target,events,hit};
}

test('one oblique arena shot creates a single campaign burst at the first contact',()=>{
  const {game,target,events,hit}=fire();
  const shot=events.find(e=>e.type==='shot');
  assert.equal(hit.bulletId,shot.bulletId);
  assert.equal(hit.enemy,true);
  assert.equal(hit.targetForm,target.form);
  assert.equal(hit.zone,'torso');
  assert.ok(hit.z>target.z&&hit.z<target.z+target.radius);
  const normal=new T.Vector3().copy(hit.normal);
  assert.ok(normal.distanceTo(new T.Vector3().copy(shot.direction).negate())<1e-6);
  assert.ok(target.hp<target.maxHp&&target.hp>0);
  const hp=target.hp,fx=createCampaignCombatEffects(T,new T.Scene());
  for(const event of events)fx.event(event);
  fx.update(game,1/60,camera);
  assert.equal(fx.stats().laser.enemyBursts,1);
  for(let i=0;i<11;i++)fx.update(game,.05,camera);
  assert.equal(fx.stats().laser.enemyBursts,0);
  assert.equal(target.hp,hp);
  assert.equal(game.drainEvents().length,0);
  fx.dispose();
});

test('cover, projected shields and incoming projectiles do not trigger chassis bursts',()=>{
  const fx=createCampaignCombatEffects(T,new T.Scene());
  for(const opts of [{wall:true},{shield:true}]){
    const {game,target,events,hit}=fire(opts);
    if(opts.wall)assert.equal(hit.enemy,false);
    else assert.equal(hit.zone,'shield');
    assert.equal(target.hp,target.maxHp);
    for(const event of events)fx.event(event);
    fx.update(game,1/60,camera);
    assert.equal(fx.stats().laser.enemyBursts,0);
  }
  const game=new ArenaGame([],()=>.5);
  game.nextWave=Infinity;
  Object.assign(game.player,{x:0,z:0,elevation:0});
  game.bullets.push({id:9,x:0,y:1.24,z:-3,vx:0,vy:0,vz:100,life:1,damage:12,power:1,weapon:'r9',hostile:true});
  game.step(.04,{});
  const events=game.drainEvents();
  assert.ok(events.some(e=>e.type==='impact'&&e.hostile));
  for(const event of events)fx.event(event);
  fx.update(game,1/60,camera);
  assert.equal(fx.stats().laser.enemyBursts,0);
  fx.dispose();
});

test('the arena laser renderer leaves blades, arc and explosive ammunition to their own effects',()=>{
  const {hit}=fire(),laser=createLaserFX(T,new T.Scene());
  for(const override of [{weapon:'arc'},{weapon:'eclipse'},{launcher:true},{splash:3},{type:'blade-hit',weapon:'aurora'}]){
    laser.impact({...hit,...override});
    laser.update([],1/60);
    assert.equal(laser.stats().enemyBursts,0,JSON.stringify(override));
  }
  laser.impact(hit);
  laser.update([],1/60);
  assert.equal(laser.stats().enemyBursts,1);
  laser.dispose();
});

for(const low of [false,true])test(`discharges reuse bounded GPU resources and clear between sectors (low=${low})`,()=>{
  const {game,hit}=fire(),scene=new T.Scene(),fx=createCampaignCombatEffects(T,scene,'lylu',{low});
  const volley=()=>{
    for(let i=0;i<60;i++)fx.event({...hit,x:i%15,z:-3-Math.floor(i/15),bulletId:100+i});
    fx.update(game,1/60,camera);
    const {enemyBursts,lightCount}=fx.stats().laser;
    assert.ok(enemyBursts>0&&enemyBursts<=(low?6:12));
    assert.equal(lightCount,low?1:3);
  };
  volley();
  const nodes=new Set();
  scene.traverse(node=>nodes.add(node));
  fx.reset();
  assert.equal(fx.stats().laser.enemyBursts,0);
  volley();
  scene.traverse(node=>{
    assert.ok(nodes.has(node),'repeated hits reuse the same scene nodes');
    if(!node.isInstancedMesh)return;
    assert.ok(node.count<=node.instanceMatrix.count);
    assert.ok(node.instanceMatrix.array.subarray(0,node.count*16).every(Number.isFinite));
  });
  fx.dispose();
  assert.equal(scene.children.length,0);
});

test('mission contacts distinguish guards, armour, shields, and ordinary props',()=>{
  const game=new ArenaGame([],()=>.5), scene=new T.Scene(),fx=createCampaignCombatEffects(T,scene);
  game.nextWave=Infinity;
  Object.assign(game.player,{x:0,z:0,elevation:0});
  for(const [prop,bursts] of [
    [{guardId:'garde',zone:'torse'},1], [{id:'rec04-est'},1],
    [{id:'prime-core',prime:true},1], [{id:'prime-shield',prime:true},0],
    [{cordon:1},0], [{surface:'rock'},0]
  ]){
    let calls=0;
    game.campaignPropTarget=()=>({t:.4,...prop});
    game.onCampaignPropImpact=()=>{calls++};
    for(let i=0;i<6;i++)game.step(.05,{});
    assert.ok(game.shoot({x:0,y:1.2,z:0},{x:0,y:0,z:-1}));
    game.step(1/60,{});
    const events=game.drainEvents();
    for(const e of events)fx.event(e);
    fx.update(game,1/60,camera);
    assert.equal(calls,1);
    assert.equal(fx.stats().laser.enemyBursts,bursts,JSON.stringify(prop));
    fx.reset();
  }
  fx.dispose();
});

test('the XR room uses the struck enemy instead of the wall behind it',async()=>{
  const {RoomGame}=await import('../dist/room-game.js');
  const g=new RoomGame({hasFloor:()=>true,floorAt:()=>0,trace:(a,b)=>a.z> -3&&b.z<=-3?
    {t:(-3-a.z)/(b.z-a.z),normal:{x:1,y:0,z:0}}:null},()=>.5);
  g.start({x:0,y:1.5,z:0});
  g.enemies=[{id:2,x:0,z:-2,elevation:0,form:'synth',hp:100,maxHp:100,aimHeight:1.2}];
  assert.ok(g.shoot({x:0,y:1.2,z:0},{x:0,y:0,z:-1}));
  g.moveBullets(.04);
  const event=g.drainEvents().find(e=>e.type==='impact');
  assert.equal(event.normal.z,1);
  assert.equal(event.targetForm,'synth');
  const fx=createLaserFX(T,new T.Scene());
  fx.impact(event);fx.update([],1/60,g);
  assert.equal(fx.stats().enemyBursts,1);
  fx.dispose();
});

test('one depth-tested batch uses the beam tint, scales with the shot and frees its resources',()=>{
  const scene=new T.Scene(),laser=createLaserFX(T,scene);
  const mesh=scene.getObjectByName('Laser / plasma sur blindage');
  const {geometry,material}=mesh;
  assert.equal(material.depthTest,true);
  assert.equal(material.depthWrite,false);
  let disposed=0;
  for(const item of [geometry,material,material.map])item.addEventListener('dispose',()=>disposed++);
  function sample(weapon,targetForm,color,normal){
    laser.reset();
    laser.impact({type:'impact',enemy:true,weapon,targetForm,color,x:0,y:1,z:0,normal});
    laser.update([],.05);
    assert.ok(mesh.visible&&geometry.drawRange.count>0);
    for(const attr of Object.values(geometry.attributes))assert.ok(attr.array.every(Number.isFinite));
    const {position:p,color:c}=geometry.attributes;
    assert.ok(color===0xff5588?c.getX(0)>c.getZ(0):c.getX(0)<c.getZ(0));
    return new T.Vector3().fromBufferAttribute(p,0).distanceTo(new T.Vector3().fromBufferAttribute(p,1));
  }
  const small=sample('r9','probe',0xff5588,{x:0,y:1,z:0});
  const large=sample('lance','brute',0x66baff,{x:0,y:0,z:1});
  assert.ok(large>small);
  laser.dispose();laser.dispose();assert.equal(disposed,3);
});

test('both station simulations recognise a hostile device but preserve their own prop callback',async()=>{
  for(const name of ['m01bis-range','m01bis-relay-range']){
    const {createStationRange}=await import('../dist/'+name+'.js');
    const g=new ArenaGame([],()=>.5);
    Object.assign(g.player,{x:0,z:0,elevation:0});
    const device={t:.05,id:'corridor',entry:{spec:{id:'corridor'}}};
    let handled=0;
    const range=createStationRange(T,()=>[],null,{findHit:()=>device,impact:value=>{
      assert.equal(value,device);handled++;
    }});
    assert.ok(g.shoot({x:0,y:1.55,z:0},{x:0,y:0,z:-1}));
    const [e]=range.step(g,.1);
    assert.equal(handled,1);
    assert.equal(e.targetForm,'turret');
    assert.equal(e.normal.z,1);
    assert.equal(e.surface,'metal');
  }
});
