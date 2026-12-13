import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,GROZA_GRENADE} from '../dist/game-logic.js';
import {ShootingRangeGame,targetPosition} from '../dist/shooting-range.js';
import {createCompanionSkills} from '../dist/companion-skills.js';
import {activitySource,createActivityExplosions} from '../dist/activity-explosions.js';
import {createRebuiltCombatFeedback,removeRebuiltRobot} from '../dist/rebuilt-combat-feedback.js';

const origin={x:0,y:1.55,z:0},direction={x:0,y:0,z:-1};
const sources=game=>game.drainEvents().map(e=>activitySource(e)).filter(Boolean);

test('one detonation per launcher shot despite the simultaneous impact event',()=>{
 const game=new ArenaGame([{x:0,y:0,z:-2,hx:10,hz:.1,height:4}],()=>.5);
 game.configureWeaponAccess({mode:'arena',level:3});
 game.selectWeapon(10);game.cooldown=0;game.ammo[10]=30;Object.assign(game.player,{x:0,z:0,elevation:0});game.nextWave=999;
 assert.ok(game.throwCharge(origin,direction));
 for(let i=0;i<6;i++)game.step(.021,{});
 assert.deepEqual(sources(game).map(s=>s.radius),[GROZA_GRENADE.radius]);
});

test('moving plate carries the real projectile radius through delayed scoring',()=>{
 const game=new ShootingRangeGame([],()=>.5);
 assert.ok(game.selectWeapon(4));assert.ok(game.collectWeapon());
 for(let i=0;i<15;i++)game.step(.05,{});
 const pos=targetPosition(game.targets[0],game.time);
 assert.ok(game.shoot({...origin,z:22},{x:pos.x,y:pos.y-origin.y,z:pos.z-22},.8));
 const radius=game.bullets[0].splash;
 assert.ok(radius>0);
 for(let i=0;i<15;i++)game.step(.05,{});
 assert.equal(game.trainingHits,1);
 assert.deepEqual(sources(game).map(s=>s.radius),[radius]);
});

test('Gaby and Cara emit one correctly scaled phase detonation even with audio off',()=>{
 for(const [characterId,radius] of [['ghju',3.2],['lylu',3.8]]){
  const game=new ArenaGame([],()=>.5),skills=createCompanionSkills({characterId,mission:7});
  game.enemies=[];
  assert.ok(skills.use('phase',{game,origin,direction}));
  const blasts=[],feedback={handle(e){blasts.push(activitySource(e).radius);}};
  for(let i=0;i<40;i++){game.time+=.05;skills.update(.05,{game});skills.flushEffects(feedback);}
  assert.deepEqual(blasts,[radius]);assert.deepEqual(skills.drainEvents(),[]);
 }
});

test('only instant removals bypass the chassis fall, accounting for actual model scale',()=>{
 const kill={...origin,type:'kill',form:'probe'};
 assert.equal(activitySource(kill),null);
 assert.equal(activitySource({...kill,scale:{x:.5,y:.5,z:.5}},true).radius,.875);
 assert.ok(activitySource({...kill,form:'bastion',scale:1.4},true).radius>8);
 assert.equal(activitySource({...origin,type:'turret-destroyed'}).radius,3);
 assert.equal(activitySource({...origin,type:'charge-blast',kind:'prime',radius:1}).radius,1);
});

test('only real blasts allocate batches, emit one sound and respect the mobile cap',()=>{
 const scene=new T.Scene(),heard=[];
 const audio={sync(){},play(kind,at){heard.push({kind,...at});}};
 const fx=createActivityExplosions(T,scene,{low:true,audio,groundAt:()=>1});
 for(const e of [{...origin,type:'impact',splash:0},{...origin,type:'training-hit',splash:3,launcher:true},
   {...origin,type:'impact',splash:3,z:Infinity},{...origin,type:'hit'}])assert.equal(fx.handle(e),false);
 assert.equal(scene.children.length,0);
 for(const splash of [1.7,2.8,5])fx.handle({...origin,type:'impact',splash});
 fx.update(.05);
 assert.equal(fx.stats().active,2);assert.equal(fx.stats().draws,6);
 assert.deepEqual(heard.map(e=>e.radius),[1.7,2.8,5]);
 assert.ok(heard.every(e=>e.kind==='blast'&&e.groundY===1));
 fx.reset();assert.equal(fx.stats().active,0);
 fx.dispose();assert.equal(scene.children.length,0);
});

test('Cerbère detonation releases the encounter rig without a second blast on checkpoint cleanup',()=>{
 const scene=new T.Scene(),root=new T.Group(),fx=createRebuiltCombatFeedback(T,scene,new T.PerspectiveCamera(),'ghju',{low:true});
 scene.add(root);
 const game={events:[{type:'kill',id:0,...origin}]};
 assert.ok(removeRebuiltRobot(scene,root,game,0,fx,'cerbere'));
 assert.equal(root.parent,null);assert.equal(fx.stats().robots.explosions,1);
 game.events=[];scene.add(root);
 assert.equal(removeRebuiltRobot(scene,root,game,0,fx,'cerbere'),false);
 assert.equal(fx.stats().robots.explosions,1);fx.dispose();
});
