import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m19-layout.js';
import{m19ThresholdRavine,m19ThresholdColliders,addM19Threshold}from'../dist/m19-threshold-rebuild.js';

test('the ravine is cut only off the bridge and preserves final stations and alternative return',()=>{
 assert.equal(m19ThresholdRavine(59,-85,12),12);
 assert.equal(m19ThresholdRavine(59,-92,12),12);
 assert.ok(m19ThresholdRavine(59,-105,12)<-9);
 assert.equal(m19ThresholdRavine(60,-140,12),12);
 for(const p of L.objectiveStations())assert.equal(m19ThresholdRavine(p.x,p.z,p.y),p.y,p.id);
});
test('the locked blade matches the physics seal, and existing approach and station points stay reachable',()=>{
 const locked=m19ThresholdColliders(),opened=m19ThresholdColliders({unlocked:true}),blocks=(set,x,z,y)=>set.some(c=>Math.abs(x-c.x)<c.hx&&Math.abs(z-c.z)<c.hz&&c.y<=y&&y<c.y+c.height);
 assert.equal(locked.length-opened.length,1);
 for(const z of [-88,-85,-82]){
  assert.equal(blocks(locked,58,z,13),true);
  assert.equal(blocks(opened,58,z,13),false);
 }
 for(const p of L.objectiveStations())assert.equal(blocks(locked,p.face.x,p.face.z,p.y+1),false,p.id);
});
test('original drone models ride suspended rails, then the door raises and arc extinguishes on canonical flag',()=>{
 const scene=new T.Scene(),mats=Object.fromEntries(['red','steel','dark','warm','rubber','grate','copper','pink','yellowPaint','violet','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const seen=[];
 const env={T,root:scene,L,box:(...p)=>seen.push(p),beam:(...p)=>seen.push(p),inst(){},mats,light(){return {intensity:0};},compact:true};
 const art=addM19Threshold(env);
 const door=scene.getObjectByName('ORDRE / porte levante du dernier seuil'),first=scene.getObjectByName('ORDRE / chariot porte-châssis 0');
 assert.equal(art.stats().canonicalPatrolChassis,2);
 assert.ok(seen.length>100);
 assert.equal(door.position.y,12);
 const idle=first.position.z;art.markDone('s7-0',true);art.update(2,.05);
 assert.notEqual(first.position.z,idle);
 art.markDone('s7-2',true);
 art.update(2.1,.10);assert.ok(door.position.y>12&&door.position.y<18.8);
 for(let i=0;i<50;i++)art.update(2.2+i*.05,.05);
 assert.ok(Math.abs(door.position.y-18.8)<1e-7);
 assert.equal(scene.getObjectByName('ORDRE / voile énergétique du seuil').visible,false);
 assert.equal(scene.getObjectByName('ORDRE / arc de champ du seuil').visible,false);
 art.dispose();assert.equal(scene.children.length,0);
});

test('campaign layout uses the same gorge and physical lock, with safe ground under the crossing',()=>{
 const locked=L.buildCollisions(),open=L.buildCollisions({thresholdOpen:true});
 assert.ok(locked.some(c=>c.id==='m19-threshold-door'));
 assert.ok(!open.some(c=>c.id==='m19-threshold-door'));
 assert.ok(open.some(c=>c.id==='m19-threshold-jamb--1'));
 for(let x=39;x<=80;x+=1){
  assert.equal(L.groundSample(x,-85),12);
  for(const z of [-89,-81])assert.equal(L.createTraversal().height(x,z),12);
 }
 assert.ok(L.groundSample(59,-106)<-9);
 assert.ok(L.groundSample(59,-64)<-9);
});
