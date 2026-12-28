import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {rdResearchPlan,freezeRDNative,createRDResearch} from '../dist/aegis-rd-research.js';
test('exact campaign windows and stages, independent of worn and manufactured suit',()=>{
 for(const [chapter,stages,statuses] of [
 [1,[1,2,3],['VALIDÉE','ESSAIS','DÉVELOPPEMENT']],
 [2,[1,2,3],['VALIDÉE','VALIDÉE','ESSAIS']],
 [4,[1,2,3],['VALIDÉE','VALIDÉE','ESSAIS']],
 [5,[2,3,4],['VALIDÉE','VALIDÉE','ESSAIS']],
 [9,[3,4,5],['VALIDÉE','VALIDÉE','ESSAIS']],
 [12,[4,5,6],['VALIDÉE','ESSAIS','DÉVELOPPEMENT']],
 [15,[4,5,6],['VALIDÉE','VALIDÉE','ESSAIS']],
 [17,[4,5,6],['VALIDÉE','VALIDÉE','VALIDÉE']],
 [20,[4,5,6],['VALIDÉE','VALIDÉE','VALIDÉE']],
 ]){
  const p={completed:chapter===1?[]:[chapter-1],equippedSuit:1,suitStage:1},f=JSON.stringify(p),q=rdResearchPlan(p,chapter,'ghju');
  assert.equal(q.chapter,chapter);assert.deepEqual(q.slots.map(s=>s.stage),stages);assert.deepEqual(q.slots.map(s=>s.status),statuses);
  assert.deepEqual(q.slots.map(s=>s.hero),['ghju','lylu','ghju']);assert.equal(JSON.stringify(p),f);
  assert.deepEqual(rdResearchPlan({...p,equippedSuit:6,suitStage:6},chapter,'lylu').slots.map(s=>s.hero),['lylu','ghju','lylu']);
 }
 assert.equal(rdResearchPlan({completed:[16],lastChapter:2},2).chapter,17);
 assert.equal(rdResearchPlan({completed:[20]},null).chapter,20);
});
test('native indexed capture preserves exact positions/UV/indices, independent material and texture lifetime',()=>{
 const scene=new T.Scene(),group=new T.Group();scene.add(group);
 const map=new T.DataTexture(new Uint8Array([255,0,0,255]),1,1),mat=new T.MeshStandardMaterial({color:0xab33cc,map});
 const g=new T.BoxGeometry(1,2,1);group.add(new T.Mesh(g,mat));
 const cap=freezeRDNative(T,group);assert.equal(cap.triangles,g.index.count/3);assert.equal(cap.vertices,g.attributes.position.count);
 assert.notEqual(cap.root.children[0].material,mat);assert.notEqual(cap.root.children[0].material.map,map);assert.equal(cap.root.children[0].material.map.source,map.source);
 assert.equal(cap.root.children[0].material.color.getHex(),mat.color.getHex());assert.equal(cap.bounds.min.y,-1);
 mat.dispose();g.dispose();map.dispose();assert.equal(cap.root.children[0].geometry.index.count,36);cap.dispose();
});
test('only starts within visible lab; sequential loading, correct hero-stage, no surrogate on failure and releases after leave',async()=>{
 let time=0,active=0,maxActive=0,started=[],disposed=0;
 const r=createRDResearch(T,{low:true,clock:()=>time,loadCapture:async(T,s)=>{active++;maxActive=Math.max(maxActive,active);started.push([s.hero,s.stage]);await Promise.resolve();active--;const carrier=new T.Group();return{carrier,triangles:99,batches:3,vertices:50,source:'fake test capture',dispose(){disposed++;carrier.removeFromParent();}};}});
 r.update({x:1,z:1,elevation:0},{completed:[11]},12,'ghju');assert.equal(started.length,0);
 const p={x:60.7,z:25,elevation:-4.6};r.update(p,{completed:[11]},12,'ghju');await new Promise(resolve=>setTimeout(resolve,10));
 assert.deepEqual(started,[['ghju',4],['lylu',5],['ghju',6]]);assert.equal(maxActive,1);assert.ok(r.snapshot().slots.every(s=>s.loaded));assert.ok(r.export("rd-prototype-1"));
 time=13;r.update({x:1,z:1,elevation:0},{completed:[11]},12,'ghju');assert.equal(disposed,3);assert.ok(r.snapshot().slots.every(s=>!s.loaded));r.dispose();
});

test('official meshoptimizer static LOD reduces native geometry with bounded error and valid compact indices',async()=>{
 const {MeshoptSimplifier}=await import('../dist/vendor/meshopt_simplifier.js');await MeshoptSimplifier.ready;
 const group=new T.Group();const mat=new T.MeshStandardMaterial({color:0xab33cc});
 group.add(new T.Mesh(new T.SphereGeometry(1,150,100),mat));
 const c=freezeRDNative(T,group,{optimize:true,budget:4000});
 assert.equal(c.originalTriangles,29700);assert.ok(c.triangles<=4000);assert.ok(c.vertices<3000);assert.ok(c.maxError<=.00801);
 for(const m of c.root.children){assert.ok(m.geometry.index.array.every(i=>i<m.geometry.attributes.position.count));assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));}
 assert.ok(c.root.children[0].material.color.getHex()===0xab33cc);c.dispose();mat.dispose();
});
test('unsupported graphics optimization keeps progression labels and never retries a giant native fallback',async()=>{
 let time=0,calls=0;
 const r=createRDResearch(T,{low:true,clock:()=>time,loadCapture:async()=>{calls++;const e=new Error('Optimisation 3D indisponible sur ce navigateur');e.permanent=true;throw e;}});
 const p={x:60.7,z:25,elevation:-4.6},profile={completed:[11]};
 r.update(p,profile,12,'ghju');await new Promise(resolve=>setTimeout(resolve,10));
 assert.equal(calls,3);assert.ok(r.snapshot().slots.every(s=>!s.loaded&&s.error?.includes('indisponible')));
 time=60;r.update(p,profile,12,'ghju');await new Promise(resolve=>setTimeout(resolve,10));assert.equal(calls,3);r.dispose();
});
