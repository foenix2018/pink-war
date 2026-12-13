import test from 'node:test';
import assert from 'node:assert/strict';
import {createEnemyDestructionFX,enemyDamageStage,robotDeathDuration} from '../dist/enemy-destruction-fx.js';
import {readFileSync} from 'node:fs';
const read=path=>readFileSync(new URL('../dist/'+path,import.meta.url),'utf8');
import * as T from '../dist/vendor/three.webgpu.min.js';
test('robot health damage spawns bounded smoke/spark meshes and delayed explosions',()=>{
 const scene=new T.Scene();
 const camera=new T.PerspectiveCamera();camera.position.set(0,1,0);
 const fx=createEnemyDestructionFX(T,scene,{camera,low:true,maxDeaths:4});
 const model=new T.Group();model.position.set(3,0,4);scene.add(model);
 let peakArcs=0;
 for(let i=0;i<24;i++){fx.mark({id:7,form:'stalker',hp:10,maxHp:100,x:3,z:4,elevation:0},model,.05);fx.update(.05);peakArcs=Math.max(peakArcs,fx.stats().electricArcs);}
 assert.ok(fx.stats().damagedParticles>0);
 assert.ok(peakArcs>0,'damaged robots emit visible electrical arcs');
 assert.ok(fx.stats().damagedParticles<=75,'low power budget');
 fx.kill(model,{id:7,form:'stalker',x:3,z:4,groundY:0});
 assert.equal(fx.stats().falling,1);
 for(let i=0;i<9;i++)fx.update(.05);
 assert.equal(fx.stats().falling,1,'falls before blowing up');
 for(let i=0;i<30;i++)fx.update(.05);
 assert.equal(fx.stats().falling,0);
 assert.ok(fx.stats().explosions>0,'fire/smoke/debris blast spawned');
 assert.equal(scene.children.includes(model),false,'robot rig removed after blast only');
 fx.reset();
 assert.equal(fx.stats().explosions,0,'reset clears active blasts');
 assert.equal(fx.stats().damagedParticles,0,'reset clears particles');
 fx.dispose();
});
test('one blast and bounded impacts only after final fragments touch the ground',()=>{
 for(const [form,height] of [['brute',0],['probe',2],['stalker',0]]){
  const scene=new T.Scene(),model=new T.Group(),events=[];
  model.position.set(4,height,-3);scene.add(model);
  const fx=createEnemyDestructionFX(T,scene,{low:true,onSound:(kind,source)=>events.push({kind,...source})});
  fx.kill(model,{id:5,form,groundY:0});
  assert.equal(events.length,0);
  for(let i=0;i<100;i++)fx.update(.035);
  assert.equal(events[0].kind,'blast');
  assert.ok(events.length>=2&&events.length<=4);
  assert.ok(events.slice(1).every(e=>e.kind==='debris'&&e.y<.2));
  assert.equal(scene.children.includes(model),false);
  fx.dispose();
 }
});
test('shared scenes and missions consume the same destruction FX and preserve gameplay damage rules',()=>{
 const main=read('scene.js');assert.match(main,/enemyFailureFX\.kill\(/);assert.match(main,/enemyFailureFX\.mark\(/);
 assert.match(main,/enemyFailureFX\.dispose\(/);
 for(const file of ['../tests/fixtures/retired-m02/level2-test.js.txt','niveau3.js','niveau4.js','ligne9.js']){
  const s=read(file);assert.match(s,/enemyDestructionFX\?\.mark\(e,model,dt\)/);
  assert.match(s,/enemyDestructionFX\.kill\(o,/);
  assert.match(s,/enemyDestructionFX\?\.reset\(\)/);
 }
 const gameplay=read('game-logic.js');
 assert.doesNotMatch(gameplay,/createEnemyDestructionFX/);
 assert.ok(robotDeathDuration('probe')<robotDeathDuration('brute'));
 assert.ok(enemyDamageStage(15,100).sparks>enemyDamageStage(75,100).sparks);
});
test('live chassis scale changes the fire and smoke rendered on a mobile particle budget',()=>{
 const measure=(form,scale)=>{
  const scene=new T.Scene(),carrier=new T.Group(),model=new T.Group(),fx=createEnemyDestructionFX(T,scene,{low:true});
  carrier.scale.setScalar(scale);carrier.add(model);scene.add(carrier);
  fx.kill(model,{form,groundY:0});
  for(let i=0;i<80&&fx.stats().explosions===0;i++)fx.update(.025);
  const fire=scene.getObjectByName('IX-09 · boule de feu'),smoke=scene.getObjectByName('IX-09 · fumée volumétrique');
  assert.ok(fire&&smoke,'runtime spawns secondary fire and smoke');
  fx.update(.025);
  const m=new T.Matrix4(),v=new T.Vector3();fire.getMatrixAt(0,m);v.setFromMatrixScale(m);
  const result={width:v.x,fire:fire.count,smoke:smoke.count};
  assert.ok(result.fire<=14&&result.smoke<=42);
  fx.dispose();
  return result;
 };
 const scout=measure('probe',1),regular=measure('stalker',1),elite=measure('stalker',1.3),sentinel=measure('sentinel',1);
 assert.ok(scout.width<regular.width&&regular.width<elite.width&&elite.width<sentinel.width);
 assert.ok(scout.fire<regular.fire&&regular.fire<elite.fire&&elite.fire<sentinel.fire);
 assert.ok(scout.smoke<regular.smoke&&regular.smoke<elite.smoke&&elite.smoke<sentinel.smoke);
});
