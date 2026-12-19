import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {sandUV,sandGrain} from '../dist/m21-sand-variation.js';
import {mountDesertRocks} from '../dist/m21-desert-rocks.js';
import {createFootDust} from '../dist/m21-foot-dust.js';
import {moveInArena} from '../dist/game-logic.js';

test('sand is continuous across the wrap but does not trace a fixed repeating world grid',()=>{
 for(let i=0;i<30;i++){
  const u=i*.051-.63,v=i*.081+.032;
  assert.ok(Math.abs(sandGrain(u,v)-sandGrain(u+1,v+1))<1e-10);
 }
 const differences=[-222,-170,-68,12,72,194].map(x=>{
  const u=sandUV(x,19),v=sandUV(x+21.5,19);
  return [v[0]-u[0],v[1]-u[1]].map(n=>n.toFixed(4)).join();
 });
 assert.equal(new Set(differences).size,differences.length);
});

test('rocks retain five authored variants, improve triangle budget, and expose aligned solid shapes',()=>{
 let seed=4843;
 const scene=new T.Scene(),map=mountDesertRocks(T,scene,{material:new T.MeshStandardMaterial(),rnd:()=>{seed=(1664525*seed+1013904223)|0;return (seed>>>0)/4294967296;},ground:()=>2,shaft:{x:22,z:-31}});
 assert.equal(map.rocks.length,190);assert.equal(map.batches,5);
 assert.ok(map.triangles<190*80);assert.ok(map.colliders.length>=90);
 for(const ob of map.colliders){
  assert.ok(ob.y<2&&ob.y+ob.height>2);
  const a={x:ob.x,z:ob.z+Math.max(ob.hx,ob.hz)+.5,elevation:2,worldBounds:{minX:-248,maxX:248,minZ:-248,maxZ:248}};
  moveInArena(a,0,-15,.26,[ob]);assert.ok(a.z>ob.z);
 }
});

test('dust is grounded, expires promptly, only uses its small cap and avoids hard floor',()=>{
 const d=createFootDust(T,{low:true}),p={x:0,z:0,elevation:0,grounded:true};
 d.step(p,0,1,'metal');d.update(.02);assert.equal(d.stats().emitted,0);
 d.step({...p,grounded:false},0,1,'sand');assert.equal(d.stats().emitted,0);
 for(let i=0;i<30;i++)d.step(p,0,i+1,i%2?'sand':'dirt',true);
 d.update(.12);assert.equal(d.stats().active,30);assert.equal(d.stats().emitted,120);
 d.update(.75);assert.equal(d.stats().active,0);assert.equal(d.mesh.visible,false);
});

test('all four sides signal only inside the last ten meters and block traversal at any height',async()=>{
 const {boundarySignal,SAND_BOUNDS}=await import('../dist/m21-red-boundary.js');
 assert.deepEqual(boundarySignal(0,0),[0,0,0,0]);
 assert.deepEqual(boundarySignal(238,0),[0,0,0,0]);
 assert.ok(boundarySignal(238.01,0)[1]>0);
 assert.ok(boundarySignal(-247.5,-247.5)[0]>.95&&boundarySignal(-247.5,-247.5)[2]>.95);
 for(const elevation of [2,35,100]){
  const p={x:246.8,z:0,elevation,worldBounds:SAND_BOUNDS};
  moveInArena(p,5,0,.55,[]);assert.ok(Math.abs(p.x-247.45)<1e-10);
  moveInArena(p,0,-500,.55,[]);assert.ok(Math.abs(p.z+247.45)<1e-10);
 }
});
