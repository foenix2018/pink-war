import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {REFUGE_GENERATOR_SITES,createRefugeGeneratorArt,generatorWitnessProfile} from '../dist/m12-generator-art.js';
import {buildCollisions,createTraversal,OBJECTIVE_STATIONS} from '../dist/m12-layout.js';

test('each shaped generator is on its original slab, with a fitted control on the casing',()=>{
 const terrain=createTraversal(),collisions=buildCollisions();
 assert.deepEqual(REFUGE_GENERATOR_SITES.map(s=>s.id),['gen-a','gen-b','gen-c']);
 for(const {id,x,z,y} of REFUGE_GENERATOR_SITES){
  const c=collisions.find(c=>c.kind==='generator'&&c.x===x&&c.z===z);
  assert.ok(c&&c.y===y&&c.hx===1.75&&c.hz===1.75);
  assert.equal(terrain.height(x,z),y);
  const control=OBJECTIVE_STATIONS.find(o=>o.id===id);
  assert.equal(control.mount,'machine');assert.equal(control.yaw,0);
  assert.ok(Math.abs((control.z-z)-1.91)<1e-8&&Math.abs((control.x-x)-.63)<1e-8);
  assert.equal(terrain.height(control.face.x,control.face.z),y);
 }
});

test('both profiles use batched mesh and witnesses; power changes only the chosen generator',()=>{
 for(const compact of [true,false]){
  const root=new T.Group();
  const mats=Object.fromEntries(['steel','dark','rubber','rust'].map(n=>[n,new T.MeshStandardMaterial()]));
  const kit=createRefugeGeneratorArt(T,root,mats,{compact}),group=root.children[0];
  const parts=group.children.filter(o=>o.isInstancedMesh);
  assert.equal(parts.length,2);
  assert.equal(group.children.length,6);
  assert.ok(kit.stats().triangles<=(compact?7000:10500));
  const read=(part,index)=>{const c=new T.Color();part.getColorAt(index,c);return c.getHex();};
  assert.equal(read(parts[0],0),generatorWitnessProfile(false).core);
  kit.setPowered('gen-b',true);
  assert.deepEqual(kit.stats().active,['gen-b']);
  assert.equal(read(parts[0],0),generatorWitnessProfile(false).core);
  assert.equal(read(parts[0],1),generatorWitnessProfile(true).core);
  assert.equal(read(parts[1],2),generatorWitnessProfile(true).bar);
  kit.setPowered('gen-a',true);kit.setPowered('gen-b',false);
  assert.deepEqual(kit.stats().active,['gen-a']);
  kit.setPowered('resonance',true);assert.deepEqual(kit.stats().active,['gen-a']);
  kit.dispose();
  assert.equal(root.children.length,0);
  for(const mat of Object.values(mats))mat.dispose();
 }
});

test('all generator return shoes terminate on the service deck clear of the route and guardrails',async()=>{
 const {generatorReturn}=await import('../dist/m12-generator-art.js');
 const {nearRoute}=await import('../dist/m12-layout.js');
 const {footprintContains,bodyOverlapsHeight}=await import('../dist/world-collision.js');
 const deck=createTraversal(),collisions=buildCollisions();
 for(const site of REFUGE_GENERATOR_SITES){
  const {line,shoe,brackets}=generatorReturn(site),[x,y,z]=shoe;
  assert.equal(deck.height(x,z),site.y);
  assert.equal(nearRoute(x,z,site.y,2.4),false);
  assert.ok(Math.abs(y-.095-site.y)<1e-8);
  assert.ok(Math.abs(line.at(-1)[1]-y)<.02);
  assert.equal(brackets.length,3);
  assert.ok(!collisions.some(c=>!c.walkableSurface&&footprintContains(c,x,z,.26)&&bodyOverlapsHeight({x,z,elevation:site.y,bodyHeight:.22},c)));
 }
});
