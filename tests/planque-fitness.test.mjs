import * as T from '../dist/vendor/three.webgpu.min.js';
import {createAthleticShape} from '../dist/hero-athletic-shape.js';
import {ArenaGame} from '../dist/game-logic.js';
import test from 'node:test';import assert from 'node:assert/strict';import {createFitnessSession,advanceFitness,claimFitness,FITNESS_PROGRAMS,fitnessBonuses,fitnessProgress} from '../dist/hideout-fitness.js';import {freshHideoutProfile,readHideoutProfile,saveHideoutProfile} from '../dist/hideout-state.js';
test('complete cycles only, exactly one stat point per full set, no duplicate claims',()=>{for(const id of Object.keys(FITNESS_PROGRAMS)){const s=createFitnessSession(id),p=freshHideoutProfile(),program=FITNESS_PROGRAMS[id];advanceFitness(s,.08);assert.equal(claimFitness(s,p),0);for(let i=0;i<Math.ceil(program.reps*program.duration/.05)+2;i++)advanceFitness(s,.05);assert.equal(s.reps,program.reps);assert.ok(s.complete);assert.equal(claimFitness(s,p),1);assert.equal(p.fitness[program.stat],1);assert.equal(claimFitness(s,p),0);}});
test('fitness persists per hero and caps at 100',()=>{const data=new Map(),storage={getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)};const p=freshHideoutProfile();p.fitness.strength=100;const s=createFitnessSession('squat');s.complete=true;assert.equal(claimFitness(s,p),0);saveHideoutProfile('lylu',p,storage);assert.equal(readHideoutProfile('lylu',storage).fitness.strength,100);assert.equal(readHideoutProfile('ghju',storage).fitness.strength,0);});

test('all abilities reach their ceiling at 100 finished sessions and training time can keep accumulating',()=>{
 const p=freshHideoutProfile();
 for(let i=0;i<100;i++){
  const session=createFitnessSession('treadmill');
  advanceFitness(session,.08);
  assert.equal(claimFitness(session,p),0);
  assert.equal(p.fitness.sessions,i);
  for(let f=0;f<750;f++)advanceFitness(session,.08);
  assert.ok(session.complete);
  claimFitness(session,p);
  claimFitness(session,p);
 }
 assert.equal(p.fitness.sessions,100);
 assert.equal(p.fitness.seconds,6000);
 assert.equal(fitnessProgress(p.fitness),1);
 const max={melee:1.25,movement:1.10,resistance:.85};
 assert.deepEqual(fitnessBonuses(p.fitness),max);
 const later=createFitnessSession('mat');later.complete=true;
 claimFitness(later,p);
 assert.equal(p.fitness.sessions,101);
 assert.equal(p.fitness.seconds,6043.2);
 assert.deepEqual(fitnessBonuses(p.fitness),max);
});

test('older workout saves contribute their session count without inventing time',()=>{
 const map=new Map([['pink-wars-hideout-v1-ghju',JSON.stringify({version:1,fitness:{strength:12,dexterity:22,endurance:6}})]]);
 const storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
 const p=readHideoutProfile('ghju',storage);
 assert.equal(p.fitness.sessions,40);
 assert.equal(p.fitness.seconds,0);
 assert.equal(fitnessProgress(p.fitness),.4);
 claimFitness({...createFitnessSession('treadmill'),complete:true},p);
 assert.ok(saveHideoutProfile('ghju',p,storage));
 assert.equal(readHideoutProfile('ghju',storage).fitness.sessions,41);
 assert.equal(readHideoutProfile('ghju',storage).fitness.seconds,60);
 assert.equal(readHideoutProfile('lylu',storage).fitness.sessions,0);
});

test('the fitness bonuses reach real movement and combat in a loaded campaign',()=>{
 const saved=globalThis.localStorage;
 const profile=freshHideoutProfile();profile.fitness.sessions=100;
 const store={getItem:k=>k==='pink-wars-hideout-v1-ghju'?JSON.stringify(profile):null};
 globalThis.localStorage=store;
 try{
  const fresh=new ArenaGame([],()=>.5,null,'lylu');
  fresh.configureWeaponAccess({mode:'campaign',level:3});
  const fit=new ArenaGame([],()=>.5,null,'ghju');
  fit.configureWeaponAccess({mode:'campaign',level:3});
  for(const game of [fresh,fit]){
   game.nextWave=Infinity;game.toSpawn=0;
   for(let f=0;f<60;f++)game.step(1/60,{x:0,z:-1,yaw:0,sprint:true});
   game.shieldCapacity=0;game.damage(40,null,{pierceInvulnerability:true});
  }
  assert.ok(fit.player.z<fresh.player.z-.25);
  assert.ok(fit.player.hp>fresh.player.hp);
  const hits=[fresh,fit].map(game=>{
   let hit=0;
   game.enemies=[{id:15,x:game.player.x,z:game.player.z-.9,yaw:0,hp:100}];
   game.meleeDelay=0;game.damageEnemy=(_,damage)=>{hit=damage;};
   game.melee({x:0,z:-1});return hit;
  });
  assert.ok(hits[0]>0);assert.equal(hits[1],hits[0]*1.25);
  fit.configureWeaponAccess({mode:'arena'});
  assert.equal(fit.fitnessStats,null);
 }finally{if(saved===undefined)delete globalThis.localStorage;else globalThis.localStorage=saved;}
});

for(const hero of ['ghju','lylu'])test(hero+' grows muscle around the limb while keeping bones, hands and feet fixed',()=>{
 const root=new T.Group();
 const joints=[['UpperArm_L',0,1.4],['ForeArm_L',0,1.12],['Hand_L',0,.88],['Foot_L',0,.08]].map(([name,x,y])=>{
  const joint=new T.Bone();joint.name=name;joint.position.set(x,y,0);root.add(joint);return joint;
 });
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute([.08,1.31,0, .04,.88,0, .05,.04,.05],3));
 geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute([0,0,0,0, 2,0,0,0, 3,0,0,0],4));
 geometry.setAttribute('skinWeight',new T.Float32BufferAttribute([1,0,0,0, 1,0,0,0, 1,0,0,0],4));
 const body=new T.SkinnedMesh(geometry,new T.MeshStandardMaterial());
 root.add(body);root.updateMatrixWorld(true);body.bind(new T.Skeleton(joints));
 const original=joints.map(joint=>joint.position.toArray());
 const shape=createAthleticShape(T,root,{hero});
 shape.set(0);const lean=geometry.attributes.position.getX(0),extremities=Array.from(geometry.attributes.position.array.slice(3));
 if(hero==='lylu')assert.equal(lean,Math.fround(.08),'LYLU starts with the authored MakeHuman mesh');
 shape.set(1);
 assert.ok(geometry.attributes.position.getX(0)>lean+.035);
 assert.deepEqual(Array.from(geometry.attributes.position.array.slice(3)),extremities);
 assert.deepEqual(joints.map(joint=>joint.position.toArray()),original);
 shape.set(0);assert.equal(geometry.attributes.position.getX(0),lean);
});
