import test from 'node:test';
import assert from 'node:assert/strict';
import {uprisingAt,ASSEMBLY,CIVIC_ASSEMBLY,assemblyPose,civicPose,uprisingColliders,RALLY_RELAY,CIVIC_RELAY} from '../dist/m17-uprising.js';
import * as L from '../dist/m17-layout.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
const stage=(id,time)=>({name:id,total:L.HOLDS[id],remaining:L.HOLDS[id]-time});
test('the public assembly responds to the real 34- and 22-second objectives without altering them',()=>{
 assert.equal(L.HOLDS['s2-2'],34);assert.equal(L.HOLDS['s4-1'],22);
 const packet=uprisingAt({hold:stage('s2-2',5)});
 assert.ok(packet.packet>0&&packet.packet<.8);
 const answer=uprisingAt({hold:stage('s2-2',24)});
 assert.equal(answer.mode,'réponse');assert.equal(answer.beat.who,'VOSS');
 const done=uprisingAt({relayed:true,appeal:true});
 assert.equal(done.mode,'liaison');assert.equal(done.response,1);
 assert.equal(assemblyPose(0,answer,true).walk,0);
});
test('the assembly keeps its feet on the actual deck and the two public posts do not block usable stations',()=>{
 const t=L.createTraversal(),walls=L.buildCollisions().filter(o=>!o.walkableSurface),posts=uprisingColliders();
 for(const p of [RALLY_RELAY,CIVIC_RELAY])assert.equal(t.height(p.x,p.z,0,12.25),12);
 for(const p of L.objectiveStations().filter(p=>p.id.startsWith('s2')||p.id.startsWith('s4')))assert.ok(posts.every(o=>!footprintContains(o,p.face.x,p.face.z,.48)),p.id);
 for(let i=0;i<CIVIC_ASSEMBLY.length;i++)for(let j=0;j<=22;j++){
  const p=civicPose(i,uprisingAt({relayed:true,hold:stage('s4-1',j)}));
  assert.equal(t.height(p.x,p.z,0,12.25),12);
  assert.deepEqual(walls.filter(o=>bodyOverlapsHeight({...p,elevation:p.y},o)&&footprintContains(o,p.x,p.z,.23)).map(o=>o.kind),[],JSON.stringify(p));
 }
 for(let i=0;i<ASSEMBLY.length;i++)for(let j=0;j<=32;j++){
  const p=assemblyPose(i,uprisingAt({hold:stage('s2-2',j)}));
  assert.equal(t.height(p.x,p.z,0,12.25),12);
  assert.deepEqual(walls.filter(o=>bodyOverlapsHeight({...p,elevation:p.y},o)&&footprintContains(o,p.x,p.z,.23)).map(o=>o.kind),[],JSON.stringify(p));
 }
});
