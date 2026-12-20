import assert from 'node:assert/strict';
import test from 'node:test';
import {configureUnit} from '../dist/ligne9-mission.js';
import {makeStreetPatrolVisuals} from '../dist/m02bis-patrol-visuals.js';

const forms=['stalker','scuttler','seer','scuttler','stalker'];
const patrol=forms.map(form=>configureUnit({},{form},2));

test('market approach builds at most one matching model per frame; five street arrivals need zero builds',()=>{
 const builds=[];
 const bank=makeStreetPatrolVisuals(forms,(elite,ranged,form)=>{
  const model={elite,ranged,form};builds.push(model);return model;
 });
 assert.equal(builds.length,0);
 for(let i=1;i<=5;i++){assert.equal(bank.warmOne(),true);assert.equal(builds.length,i);}
 assert.equal(bank.warmOne(),false);
 const models=patrol.map(e=>bank.take(e));
 assert.equal(builds.length,5);
 assert.equal(new Set(models).size,5);
 assert.deepEqual(models,patrol.map(({elite,ranged,form})=>({elite,ranged,form})));
});
test('direct checkpoint and partially warmed patrol never wait or lose a model',()=>{
 for(const warm of [0,2]){
  let count=0; const factory=(elite,ranged,form)=>({elite,ranged,form,id:++count});
  const bank=makeStreetPatrolVisuals(forms,factory);
  for(let i=0;i<warm;i++)bank.warmOne();
  const models=patrol.map(e=>bank.take(e));
  assert.equal(count,5);
  assert.equal(new Set(models.map(o=>o.id)).size,5);
  assert.deepEqual(models.map(({elite,ranged,form})=>({elite,ranged,form})),patrol.map(({elite,ranged,form})=>({elite,ranged,form})));
 }
});

test('actual Market encounter shows the same five robot rigs after the gate, including on a direct resume',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {createMarketEncounter}=await import('../dist/m02bis-market-play.js');
 function patrolAtGate(warm){
  const scene=new T.Scene();
  let stage=9;
  const encounter=createMarketEncounter({T,hero:'ghju',scene,stage:()=>stage,renderLegacyBolts:false});
  const player={x:0,z:85,y:0,yaw:0};
  const aim=()=>{throw Error('idle aim must not run');};
  for(let i=0;i<warm;i++)encounter.update(player,0,false,aim);
  assert.equal(scene.children.length,0);
  assert.equal(encounter.game.enemies.length,0);
  stage=10;player.z=79.3;encounter.streetStart(stage,player);
  encounter.update(player,0,false,aim);
  assert.equal(scene.children.length,5);
  return {rigs:scene.children.map(o=>[o.name,o.children.length,o.scale.x,o.position.x,o.position.z]),
   roster:encounter.game.enemies.map(({form,x,z,ranged,elite,hp})=>({form,x,z,ranged,elite,hp}))};
 }
 const direct=patrolAtGate(0);
 assert.deepEqual(direct.roster.map(e=>e.form),forms);
 assert.deepEqual(patrolAtGate(5),direct);
});

test('three authored market scouts use prepared models with the same positions and HELIX palette',async()=>{
 const T=await import('../dist/vendor/three.webgpu.min.js');
 const {createMarketEncounter,makeM02MarketVisuals}=await import('../dist/m02bis-market-play.js');
 const all=warm=>{
  const scene=new T.Scene(),visuals=makeM02MarketVisuals(T);
  if(warm){for(let i=0;i<3;i++){assert(visuals.warmOne());assert.equal(scene.children.length,0);}assert(!visuals.warmOne());}
  const e=createMarketEncounter({T,hero:'ghju',scene,stage:()=>7,renderLegacyBolts:false,visuals});
  e.update({x:-6,z:86,y:0,yaw:0},0,false,()=>assert.fail('idle aim must not run'));
  const specs=scene.children.map(root=>{
   const material=[];root.traverse(m=>{if(m.isMesh&&m.material?.color)material.push(m.material.color.getHex());});
   return [root.name,root.position.toArray(),material];
  });
  assert.equal(visuals.stats().reused,warm?3:0);
  assert.equal(specs.length,3);
  assert.deepEqual(e.game.enemies.map(x=>[x.form,x.helix]),[['synth',true],['synth',true],['probe',false]]);
  return specs;
 };
 assert.deepEqual(all(true),all(false));
});
