import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {ShootingRangeGame,traceTrainingTarget} from '../dist/shooting-range.js';
import {STAND_SOLIDES} from '../dist/stand-solides.js';
import {availableHologramSlots,HOLO_GRID,HOLO_SLOTS,bakeProjection,createRangeHolograms} from '../dist/range-hologram.js';
const profile={id:'br11',label:'BR-11',width:1.9,height:2.6,depth:1.2,hover:0,mask:Array(HOLO_GRID.w*HOLO_GRID.h).fill(1)};
const advance=(g,s)=>{for(let i=0;i<Math.ceil(s/.025);i++)g.step(.025,{});};
const seeded=()=>{let seed=166;return ()=>((seed=seed*16807%2147483647)/2147483647);};
const open=(g,mode)=>{assert.equal(g.collectWeapon({chooseDrill:true}),true);assert.equal(g.rangeDrillChoice,true);assert.equal(g.rangeArmoryOpen,true);assert.equal(g.selectDrill(mode),true);assert.equal(g.rangeArmoryOpen,false);};
test('physical control opens chooser; close safely, choose enemies then return to real plates',()=>{
 const g=new ShootingRangeGame(STAND_SOLIDES,seeded());assert.equal(g.getInteraction().kind,'range-control');assert.equal(g.collectWeapon({chooseDrill:true}),true);g.closeRangeArmory();assert.equal(g.trainingActive,false);
 open(g,'enemies');advance(g,1);assert.equal(g.targets.length,0);assert.equal(g.trainingElapsed,0,'no invisible targets or clock while loading');
 g.setHologramProfiles([profile]);advance(g,1);assert.equal(g.targets[0].hologram,true);assert.equal(g.enemies.length,0);g.score=210;g.trainingHits=2;g.trainingShots=3;assert.equal(g.collectWeapon({chooseDrill:true}),true);assert.equal(g.trainingActive,false);assert.equal(g.targets.length,0);assert.equal(g.score,210);
 open(g,'targets');assert.equal(g.score,0);assert.equal(g.trainingHits,0);advance(g,1);assert.equal(g.targets[0].hologram,undefined);assert.equal(g.trainingDrill,'targets');
});
test('random legal slots at all stages never overlap real stand blockers or another hologram',()=>{
 const g=new ShootingRangeGame(STAND_SOLIDES,seeded());open(g,'enemies');g.setHologramProfiles([profile]);g.trainingElapsed=101;let seen=new Set();for(let i=0;i<80;i++){g.targets=[];for(let j=0;j<3;j++){const t=g.makeTarget();assert.ok(t);seen.add(t.x+','+t.z);assert.ok(HOLO_SLOTS.some(s=>s.x===t.x&&s.z===t.z));for(const prior of g.targets.slice(0,-1)){assert.ok(Math.abs(t.x-prior.x)>1.9||Math.abs(t.z-prior.z)>1.2);}assert.ok(availableHologramSlots(profile,STAND_SOLIDES,[],null).some(s=>s.x===t.x&&s.z===t.z));}}
 assert.ok(seen.size>=10);const first=g.targets.at(-1);g.targets=[];const next=g.makeTarget();assert.notDeepEqual([first.x,first.z],[next.x,next.z]);
});
test('actual laser arrival awards one score; a missed limb hole and wall cannot score; stop removes pending hits',()=>{
 const g=new ShootingRangeGame([],()=>.5);open(g,'enemies');g.setHologramProfiles([profile]);advance(g,1);let t=g.targets[0];Object.assign(t,{x:0,z:8});assert.ok(traceTrainingTarget({x:0,y:1.4,z:22},{x:0,y:0,z:-1},t,g.time));
 assert.equal(g.shoot({x:0,y:1.4,z:22},{x:0,y:0,z:-1}),true);assert.equal(g.trainingHits,0);advance(g,.9);assert.equal(g.trainingHits,1);assert.ok(g.score>0);assert.equal(g.trainingAccuracy,100);assert.ok(g.events.some(e=>e.type==='training-hit'&&e.hologram));
 const hole={...profile,mask:profile.mask.map(()=>0)};assert.equal(traceTrainingTarget({x:0,y:1.4,z:22},{x:0,y:0,z:-1},{...t,hit:false,profile:hole},g.time),null);
 const blocked=new ShootingRangeGame([{x:0,z:12,hx:2,hz:.1,y:0,height:3}],()=>.5);open(blocked,'enemies');blocked.setHologramProfiles([profile]);advance(blocked,1);Object.assign(blocked.targets[0],{x:0,z:8});blocked.shoot({x:0,y:1.4,z:22},{x:0,y:0,z:-1});advance(blocked,1);assert.equal(blocked.trainingHits,0);
 assert.equal(g.collectWeapon({chooseDrill:true}),true);assert.equal(g.pendingHits.length,0);assert.equal(g.targets.length,0);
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
