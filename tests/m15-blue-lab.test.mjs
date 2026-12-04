import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {segmentBox} from '../dist/world-collision.js';
import {LAB,LAB_BLUE,BLUE_PODS,LAB_COLLISIONS,LAB_STAIRS,LAB_STEPS,blueLabSurfaces} from '../dist/m15-blue-lab-spec.js';
import {createBlueLab} from '../dist/m15-blue-lab.js';
import {PODS,INTERACTIONS,buildCollisions,groundSample,createTraversal} from '../dist/m15-layout.js';

test('Gabrielle and Carla retain two full 3D bodies and matching pale-blue capsules',()=>{
 const scene=new T.Scene(),stone=new T.MeshStandardMaterial(),steel=new T.MeshStandardMaterial();
 const visit=createBlueLab(T,{root:scene,concrete:stone,floor:steel,compact:true,light:(_x,_y,_z,color,intensity)=>({color,intensity})});
 const stats=visit.stats();
 assert.equal(stats.pods.length,2);
 assert.ok(stats.pods.every(p=>p.body&&!p.open&&p.blue===LAB_BLUE));
 assert.ok(stats.triangles<28000&&stats.batches<42,JSON.stringify(stats));
 for(const pod of visit.states.values()){
  assert.ok(pod.figure.children.some(x=>x.isMesh&&x.geometry.attributes.position.count>300));
  assert.equal(pod.doors.length,2);assert.equal(pod.podLight.color,LAB_BLUE);
  assert.equal(pod.physical,true);
 }
 visit.dispose();assert.equal(scene.children.length,0);stone.dispose();steel.dispose();
});

test('the hall has solid walls and catwalks and remains accessible through the axial doorway',()=>{
 const actual=buildCollisions();
 for(const c of LAB_COLLISIONS)assert.deepEqual(actual.find(v=>v.id===c.id),c);
 assert.deepEqual(PODS.slice(2),BLUE_PODS);assert.equal(PODS.length,4);
 assert.ok(LAB.ceiling>7&&LAB_COLLISIONS.filter(c=>c.id.includes('passerelle')).length===4);
 const start={x:LAB.x,y:LAB.y+1,z:LAB.z+5.25},end={x:LAB.x,y:LAB.y+1,z:LAB.z+1.6};
 assert.equal(groundSample(start.x,start.z),26);
 assert.ok(LAB_COLLISIONS.every(c=>segmentBox(start,end,c)===null));
 for(const key of ['pod-a','pod-b','pod-c','pod-d','truth'])assert.ok(INTERACTIONS.some(p=>p.id===key));
});

test('both service stairs join the real catwalk floor without missing treads',()=>{
 assert.equal(LAB_STEPS.length,44);
 for(const a of LAB_STAIRS){
  const path=LAB_STEPS.filter(p=>p.x===a.x);
  for(const p of path)assert.equal(blueLabSurfaces(p.x,p.z)[0].height,p.y+p.h);
  assert.ok(blueLabSurfaces(a.x,a.back-.10).some(p=>Math.abs(p.height-LAB.y-a.total)<.001));
 }
});

test('the real player can ascend and descend both new service stairs',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js');
 const {m15WorldCollisions}=await import('../dist/m15-environment.js');
 const g=new ArenaGame(m15WorldCollisions(),()=>.5,createTraversal());g.reset();
 g.toSpawn=0;g.nextWave=Infinity;g.invulnerable=1e9;
 for(const a of LAB_STAIRS){
  Object.assign(g.player,{x:a.x,z:a.front+.23,elevation:LAB.y,grounded:true,verticalSpeed:0});
  for(let i=0;i<580&&g.player.z>a.back-.67;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(g.player.z<=a.back-.65&&Math.abs(g.player.elevation-(LAB.y+a.total))<.035);
  for(let i=0;i<580&&g.player.z<a.front+.15;i++)g.step(1/60,{x:0,z:1,yaw:0,moveYaw:0});
  assert.ok(g.player.z>a.front&&Math.abs(g.player.elevation-LAB.y)<.035);
 }
});
