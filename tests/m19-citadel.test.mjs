import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {CITADEL,createOrdreCitadel,citadelCollisions} from '../dist/m19-citadel.js';
import {buildCollisions,groundSample,INTERACTIONS,GUIDES} from '../dist/m19-layout.js';
import {segmentBox} from '../dist/world-collision.js';

test('the geometry creates an exterior citadel with three segmented crowns within the mobile budget',()=>{
 const scene=new T.Scene(),citadel=createOrdreCitadel(T,scene,{compact:true,groundAt:groundSample});
 const stats=citadel.stats(),extent=new T.Box3().setFromObject(citadel.root.getObjectByName('Citadelle / obsidian'));
 assert.ok(extent.max.y>120&&extent.min.y<12);
 assert.ok(extent.max.x-extent.min.x>130);
 assert.equal(stats.crowns,3);assert.ok(stats.batches<=9);assert.ok(stats.triangles<42000);
 assert.ok(citadel.root.getObjectByName('Lune rouge / citadelle'));
 citadel.dispose();assert.equal(scene.children.length,0);
});
test('the new foundations do not block the central nave, objectives or campaign route',()=>{
 const checks=citadelCollisions(),{x,z,ground,passage}=CITADEL;
 const real=buildCollisions().filter(o=>o.kind==='citadelle-soubassement');
 assert.deepEqual(real,checks);
 for(const offset of [-passage/2,0,passage/2])
  assert.ok(real.every(o=>segmentBox({x:x+offset,y:ground+1.6,z:z+28},{x:x+offset,y:ground+1.6,z:z-16},o)===null));
 for(const guide of GUIDES)for(let i=1;i<guide.length;i++){
  const a=guide[i-1],b=guide[i];assert.ok(real.every(o=>segmentBox({...a,y:a.y+1},{...b,y:b.y+1},o)===null));
 }
 for(const p of INTERACTIONS)assert.ok(real.every(o=>Math.abs(p.x-o.x)>o.hx||Math.abs(p.z-o.z)>o.hz));
});
