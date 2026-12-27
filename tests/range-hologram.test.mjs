import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {ShootingRangeGame,traceTrainingTarget} from '../dist/shooting-range.js';
import {STAND_SOLIDES} from '../dist/stand-solides.js';
import {availableHologramSlots,HOLO_GRID,HOLO_SLOTS,bakeProjection,createRangeHolograms,RANGE_HOLOGRAM_PROFILES,createHologramActorPresentation} from '../dist/range-hologram.js';
import {traceEnemyHit} from '../dist/game-logic.js';
import {robotTargetSpheres,enemyDurability} from '../dist/enemy-combat.js';
const profile={id:'br11',label:'BR-11',form:'brute',width:1.9,height:2.6,depth:1.2,hover:0,mask:Array(HOLO_GRID.w*HOLO_GRID.h).fill(1)};
const advance=(g,s)=>{for(let i=0;i<Math.ceil(s/.025);i++)g.step(.025,{});};
const seeded=()=>{let seed=166;return ()=>((seed=seed*16807%2147483647)/2147483647);};
const open=(g,mode)=>{assert.equal(g.collectWeapon({chooseDrill:true}),true);assert.equal(g.rangeDrillChoice,true);assert.equal(g.rangeArmoryOpen,true);assert.equal(g.selectDrill(mode),true);assert.equal(g.rangeArmoryOpen,false);};
test('physical control opens chooser; close safely, choose enemies then return to real plates',()=>{
 const g=new ShootingRangeGame(STAND_SOLIDES,seeded());assert.equal(g.getInteraction().kind,'range-control');assert.equal(g.collectWeapon({chooseDrill:true}),true);g.closeRangeArmory();assert.equal(g.trainingActive,false);
 open(g,'enemies');advance(g,1);assert.equal(g.targets.length,0);assert.equal(g.trainingElapsed,0,'no invisible targets or clock while loading');
 g.setHologramProfiles([profile]);advance(g,1);assert.equal(g.targets[0].hologram,true);assert.equal(g.enemies.length,1);assert.equal(g.enemies[0],g.targets[0].actor);assert.equal(g.enemies[0].hp,340);g.score=210;g.trainingHits=2;g.trainingShots=3;assert.equal(g.collectWeapon({chooseDrill:true}),true);assert.equal(g.trainingActive,false);assert.equal(g.targets.length,0);assert.equal(g.score,210);
 open(g,'targets');assert.equal(g.score,0);assert.equal(g.trainingHits,0);advance(g,1);assert.equal(g.targets[0].hologram,undefined);assert.equal(g.trainingDrill,'targets');
});
test('random legal slots at all stages never overlap real stand blockers or another hologram',()=>{
 const g=new ShootingRangeGame(STAND_SOLIDES,seeded());open(g,'enemies');g.setHologramProfiles([profile]);g.trainingElapsed=101;let seen=new Set();for(let i=0;i<80;i++){g.targets=[];for(let j=0;j<3;j++){const t=g.makeTarget();assert.ok(t);seen.add(t.x+','+t.z);assert.ok(HOLO_SLOTS.some(s=>s.x===t.x&&s.z===t.z));for(const prior of g.targets.slice(0,-1)){assert.ok(Math.abs(t.x-prior.x)>1.9||Math.abs(t.z-prior.z)>1.2);}assert.ok(availableHologramSlots(profile,STAND_SOLIDES,[],null).some(s=>s.x===t.x&&s.z===t.z));}}
 assert.ok(seen.size>=10);const first=g.targets.at(-1);g.targets=[];const next=g.makeTarget();assert.notDeepEqual([first.x,first.z],[next.x,next.z]);
});
test('real laser collision uses the identical enemy body, weak zones and durable HP; stop cleans up',()=>{
 const g=new ShootingRangeGame([],()=>.5);open(g,'enemies');g.setHologramProfiles([profile]);advance(g,1);const t=g.targets[0],actor=t.actor;
 Object.assign(actor,{x:0,z:8,yaw:Math.PI,stunnedUntil:g.time+30});Object.assign(t,{x:0,z:8});
 const origin={x:0,y:1.6,z:22},weak=robotTargetSpheres(actor).find(s=>s.zone==='weakpoint');
 const len=Math.hypot(weak.x-origin.x,weak.y-origin.y,weak.z-origin.z);
 const direction={x:(weak.x-origin.x)/len,y:(weak.y-origin.y)/len,z:(weak.z-origin.z)/len};
 const hit=traceTrainingTarget(origin,direction,t,g.time);assert.ok(hit);assert.equal(hit.zone,traceEnemyHit(origin,{x:origin.x+direction.x*150,y:origin.y+direction.y*150,z:origin.z+direction.z*150},actor).zone);
 assert.equal(g.shoot(origin,direction),true);assert.equal(g.trainingHits,0);
 advance(g,.9);assert.equal(g.trainingHits,1);assert.ok(actor.hp<340&&actor.hp>0,'combat HP, not one-shot plates');assert.equal(t.hp,actor.hp);
 assert.equal(g.trainingAccuracy,100);assert.ok(g.events.some(e=>e.type==='impact'&&e.targetId===actor.id));assert.equal(t.hit,false);
 g.damageEnemy(actor,10000,{...weak},'weakpoint',2.5,g.player);assert.equal(t.hit,true);assert.equal(g.hologramKills,1);assert.ok(!g.enemies.includes(actor));
 advance(g,1.3);assert.ok(!g.targets.some(v=>v.id===t.id),'projection fades and is replaced');
 assert.equal(g.collectWeapon({chooseDrill:true}),true);assert.equal(g.pendingHits.length,0);assert.equal(g.targets.length,0);assert.equal(g.enemies.length,0);
});
test('all projected units share campaign durability, actual locomotion and harmless training damage',()=>{
 for(const profile of RANGE_HOLOGRAM_PROFILES){
  const g=new ShootingRangeGame([],seeded());open(g,'enemies');g.setHologramProfiles([profile]);advance(g,.9);
  const t=g.targets[0],e=t.actor;assert.ok(g.enemies.includes(e));assert.equal(e.form,profile.form);
  assert.equal(e.maxHp,profile.form==='sentinel'?1200:enemyDurability(1,profile.form,false));
  const before={x:e.x,z:e.z,y:e.elevation};advance(g,1.5);
  assert.ok(Math.hypot(e.x-before.x,e.z-before.z,e.elevation-before.y)>.03,'native locomotion '+e.form);
  assert.ok(e.z<=17.2&&e.z>=-58&&Math.abs(e.x)<=12.5);
  const health=g.player.hp;g.damage(70,e);assert.equal(g.player.hp,health);
  if(e.form==='probe')assert.equal(e.rotorHp.length,4);
 }
});
test('blocking wall still intercepts a real hologram ray and training state clears on switching',()=>{
 const g=new ShootingRangeGame([{x:0,z:12,hx:2,hz:.1,y:0,height:3}],()=>.5);open(g,'enemies');g.setHologramProfiles([profile]);
 // Spawn a legal target and relocate deterministically behind the test wall.
 advance(g,1);const t=g.targets[0];assert.ok(t);Object.assign(t.actor,{x:0,z:8,yaw:Math.PI,stunnedUntil:g.time+30});Object.assign(t,{x:0,z:8});
 g.shoot({x:0,y:1.7,z:22},{x:0,y:0,z:-1});advance(g,1);assert.equal(g.trainingHits,0);assert.equal(t.actor.hp,340);
 g.collectWeapon({chooseDrill:true});assert.equal(g.enemies.length,0);assert.equal(g.holoShots.size,0);
});
test('hologram presentation preserves model geometry and shared originals, reacts and disposes clones',()=>{
 const root=new T.Group(),material=new T.MeshStandardMaterial({color:0x888888});
 const a=new T.Mesh(new T.BoxGeometry(1,2,1),material);root.add(a);
 const fx=createHologramActorPresentation(T,root);const t={id:1,born:0,hit:false};
 fx.update(t,.5);assert.notEqual(a.material,material);assert.equal(material.transparent,false);assert.equal(a.castShadow,false);assert.equal(a.material.depthWrite,false);
 const added=new T.Mesh(a.geometry,material);root.add(added);fx.update(t,.6);assert.equal(added.material,a.material);
 t.hit=true;t.hitAt=.6;fx.update(t,1.1);assert.equal(root.visible,false);fx.dispose();assert.equal(a.material,material);assert.equal(added.material,material);
});
test('baked mesh shape retains holes, no rebuilt physical geometry and instance disposal bounded',async()=>{
 const root=new T.Group();const a=new T.Mesh(new T.BoxGeometry(.4,2,.2));a.position.set(-.5,1,0);root.add(a);const b=a.clone();b.position.x=.5;root.add(b);
 const baked=bakeProjection(T,root,{id:'fixture',label:'fixture',height:2,hover:0});assert.equal(baked.profile.mask[24*36+18],0,'gap between legs not hittable');assert.ok(baked.profile.mask.some(Boolean));assert.ok(baked.geometry.attributes.position.count>0);
 const view=new T.Group(),fx=createRangeHolograms(T,view,{loader:async m=>({...baked,geometry:baked.geometry.clone(),profile:{...baked.profile,id:m.id,label:m.label}})});
 const sim={trainingDrill:'enemies',trainingActive:true,time:1,targets:[],setHologramProfiles(p){this.hologramProfiles=p;},failHolograms(e){throw Error(e)}};
 fx.update(sim);await new Promise(r=>setImmediate(r));fx.update(sim);assert.equal(sim.hologramProfiles.length,3);
 sim.targets=[{id:1,hologram:true,profile:sim.hologramProfiles[0],x:0,z:8,born:0}];fx.update(sim);assert.equal(fx.stats().instances,1);assert.equal(view.children[0].castShadow,false);
 sim.targets=[];fx.update(sim);assert.equal(view.children.length,0);fx.dispose();baked.geometry.dispose();
});

test('all three genuine actors travel in the authored stand, not just an empty training box',()=>{
 for(const profile of RANGE_HOLOGRAM_PROFILES){
  const g=new ShootingRangeGame(STAND_SOLIDES,()=>.15);open(g,'enemies');g.setHologramProfiles([profile]);g.targetDelay=1000;
  const t=g.makeTarget(),e=t.actor;const before={x:e.x,z:e.z,y:e.elevation};advance(g,3);
  assert.ok(Math.hypot(e.x-before.x,e.z-before.z,e.elevation-before.y)>.25,profile.label+' actual lane travel');
  assert.ok(e.z<=17.2&&e.z>=-58&&Math.abs(e.x)<=12.5);assert.equal(t.x,e.x);assert.equal(t.z,e.z);
 }
});
