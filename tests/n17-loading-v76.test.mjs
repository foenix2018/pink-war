import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {performance} from 'node:perf_hooks';
import * as L from '../dist/m17-layout.js?v=shared-navigation-v76';
import {ArenaGame} from '../dist/game-logic.js';
import {createReliefProgress,ROAD} from '../dist/m17-relief-local.js';
import {posteBox} from '../dist/m17-veille.js';

test('N17 retains identical navigation raster during relief barrier and medical crate progression',()=>{
 const t=L.createTraversal(),legacy={...t.navigation};delete legacy.rasterizeSolid;
 const local=createReliefProgress(true),base=L.buildCollisions();
 const make=()=>[...base,posteBox(),local.barrierBox(),local.kitBox()].filter(Boolean);
 let a=performance.now(),slow=new ArenaGame(make(),()=>.5,{...t,navigation:legacy},'ghju'),slowMs=performance.now()-a;
 a=performance.now();const fast=new ArenaGame(make(),()=>.5,t,'ghju'),fastMs=performance.now()-a;
 assert.deepEqual(fast.navigation.solid,slow.navigation.solid);
 console.log('N17 navigation startup',JSON.stringify({slowMs,fastMs,cells:fast.navigation.solid.length,colliders:make().length}));
 for(const dones of [['s0-1'],['s0-1','s1-1'],['s0-1','s1-1','s3-1']]){
  local.reset(new Set(dones));const c=make();
  a=performance.now();slow.replaceObstacles(c);const before=performance.now()-a;
  a=performance.now();fast.replaceObstacles(c);const after=performance.now()-a;
  assert.deepEqual(fast.navigation.solid,slow.navigation.solid);
  assert.equal(fast.obstacles.find(o=>o.id==='pweis-relief-barrier').x,ROAD.parkX);
  assert.equal(!!fast.obstacles.find(o=>o.id==='pweis-relief-kit'),!dones.includes('s1-1'));
  console.log('N17 navigation transition',JSON.stringify({dones,before,after}));
 }
});
test('N17 shares a single layout module and a persistent height cache',()=>{
 const dist=new URL('../dist/',import.meta.url),imports=[];
 for(const file of readdirSync(dist).filter(f=>f.endsWith('.js'))){
  const src=readFileSync(new URL(file,dist),'utf8');
  for(const match of src.matchAll(/from ['"]\.\/m17-layout\.js([^'"]*)['"]/g))imports.push({file,suffix:match[1]});
 }
 assert.equal(imports.length,6);assert.deepEqual([...new Set(imports.map(r=>r.suffix))],['?v=shared-navigation-v76']);
 assert.equal(L.createTraversal().navigation.rasterizeSolid,L.createTraversal().navigation.rasterizeSolid);
 for(const html of ['niveau17.html','niveau17-drone.html'])assert.match(readFileSync(new URL(html,dist),'utf8'),/loading-v76/);
});
