import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,traceEnemyHit,segmentBox} from '../dist/game-logic.js';
import {bodyScreened} from '../dist/body-cover.js';
import {robotTargetSpheres} from '../dist/enemy-combat.js';
import {chooseTacticalCover,robotFullyCovered,coverStillBlocks} from '../dist/tactical-enemies.js';
import {janusGuardPosts} from '../dist/m08-augmented-guards.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {findJanusShelter,janusDefensePlan,guardShelterValid} from '../dist/m08-defender-posts.js';
import {guardShot,guardCoverVolumes} from '../dist/m08-guard-neutralization.js';
import {buildCollisions} from '../dist/m08-layout.js';
import {makeDefender} from '../dist/campaign-defenders.js';

const view={x:0,y:1.55,z:0};
const bot={id:6,form:'stalker',x:0,z:13,yaw:Math.PI,elevation:0,coverCrouch:0,radius:.65};
const wall={x:0,y:0,z:10,hx:2,hz:.20,height:2.55};
test('helmet, shoulders and boots use live projectile hit volumes and the same real wall',()=>{
 assert.ok(bodyScreened(view,robotTargetSpheres(bot),{floor:0,obstacle:wall}));
 assert.equal(bodyScreened(view,robotTargetSpheres(bot),{floor:0,obstacle:{...wall,hx:.20}}),false,'narrow wall leaves shoulders visible');
 assert.equal(bodyScreened(view,robotTargetSpheres(bot),{floor:0,obstacle:{...wall,y:.83}}),false,'high support alone leaves boots visible');
 assert.equal(bodyScreened(view,robotTargetSpheres(bot),{floor:0,obstacle:{...wall,height:1.34}}),false,'low wall leaves a standing helmet visible');
 assert.equal(bodyScreened(view,robotTargetSpheres(bot),{floor:0,obstacle:{...wall,ballistic:false}}),false);
 const g=new ArenaGame([wall],()=>.5);
 for(const target of robotTargetSpheres(bot)){
  assert.ok(traceEnemyHit(view,target,bot));
  assert.equal(g.blockedByShot(view,target),true);
 }
 assert.equal(g.blockedByShot({x:4,y:1.55,z:12},robotTargetSpheres(bot)[0]),false,'flanking still works');
});
test('a passage wall cannot be mistaken for a solid cover, and a flank invalidates it',()=>{
 const candidate=chooseTacticalCover(bot,view,[wall],[],segmentBox);
 assert.ok(candidate&&robotFullyCovered(bot,candidate.hidden,candidate,view));
 assert.equal(coverStillBlocks(bot,candidate,view,1),true);
 assert.equal(coverStillBlocks(bot,candidate,{x:6,y:1.55,z:12.3},1.01),false);
 const holed={...wall,shotParts:[]};
 assert.equal(chooseTacticalCover(bot,view,[holed],[],segmentBox),null);
});
test('JANUS humans use actual solid cabin partitions, not the hatch or sight through glass',()=>{
 const colliders=buildCollisions();
 for(const [i,p] of janusGuardPosts(QUAY_WATCH_ACCESS).entries()){
  if(!i)continue;
  p.index=i;
  const l=QUAY_WATCH_ACCESS[i-1].ladder,player={x:l.x,z:l.step,elevation:p.y};
  const tgt={x:player.x,y:p.y+1.26,z:player.z};
  const c=findJanusShelter(p,janusDefensePlan(p),QUAY_WATCH_ACCESS,{player,obstacles:colliders},tgt);
  assert.equal(c?.wall.kind,'quay-watch-cover',p.id);
  assert.equal(guardShelterValid(p,c,tgt),true);
  const a={...p,x:c.x,z:c.z,crouchBlend:1};
  const model=guardCoverVolumes(a,a,1);
  assert.ok(bodyScreened(tgt,model,{obstacle:c.wall,floor:p.y}));
  assert.equal(bodyScreened(tgt,guardCoverVolumes(a,a,0),{obstacle:c.wall,floor:p.y}),false,'standing silhouette not falsely hidden');
  assert.equal(guardShot(a,{x:c.x-2,y:p.y+1.55,z:c.z},{x:c.x+1,y:p.y+1.55,z:c.z}),null);
  assert.ok(guardShot({...a,crouchBlend:0},{x:c.x-2,y:p.y+1.55,z:c.z},{x:c.x+1,y:p.y+1.55,z:c.z}));
 }
});
test('human AI actually reaches a complete shelter, holds fire there and returns via the same in-room path',()=>{
 const plan={post:{id:'test',x:0,y:0,z:0,yaw:0},initialDelay:99,route:[]};
 const g=makeDefender(plan),env={active:true,visible:true,player:{x:0,z:5},walkable:()=>true,clearToPulse:true};
 for(let i=0;i<24;i++)g.step(.05,env);
 const enter={...env,takingCover:true,findShelter:()=>({x:1.2,z:0,route:[{x:0,z:1},{x:1.2,z:1},{x:1.2,z:0}]}),shelterValid:()=>true};
 const trace=[];
 for(let i=0;i<230;i++)trace.push(g.step(.05,i<12?enter:{...env,visible:false}));
 assert.ok(trace.some(p=>p.phase==='repli'&&p.moving));
 assert.ok(trace.some(p=>p.phase==='couvert'&&Math.hypot(p.x-1.2,p.z)<.11));
 assert.ok(trace.some(p=>p.phase==='sortie de couvert'&&p.moving&&p.z>.85));
 assert.ok(!trace.some(p=>p.pulse));
 assert.ok(Math.hypot(g.snapshot().x,g.snapshot().z)<.12);
});
