import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {buildCreusetWorld} from '../dist/m01-creuset-director-world.js';
import {creusetGuideGoal,createCreusetGuide} from '../dist/m01-creuset-guidance.js';
import {creusetCampaignURL} from '../dist/m01-creuset-route.js';
import {footprintContains,bodyOverlapsHeight,shotIntersection} from '../dist/world-collision.js';
import {NANO_STORAGE_PREFIX} from '../dist/nano-forge.js';

const w=buildCreusetWorld(T,new T.Scene(),{low:true});
const scale=350/1505, at=(u,v)=>({x:(420-v)*scale,z:(u-15)*scale});
const feet=p=>({...p,elevation:w.height(p.x,p.z)});
const free=(p,solids=w.collisionSolids)=>w.canWalk(p.x,p.z,.55)&&!solids.some(b=>bodyOverlapsHeight(feet(p),b)&&footprintContains(b,p.x,p.z,.55));

test('campaign handoff and reload use the same equipped (not merely owned) suit per hero',()=>{
 const original=globalThis.localStorage;
 const known=['tenue-2','tenue-3','tenue-4','tenue-5','tenue-6'];
 const profiles=new Map([['ghju',2],['lylu',5]].map(([h,equippedSuit])=>[NANO_STORAGE_PREFIX+h,JSON.stringify({version:1,suitVersion:1,suitStage:6,equippedSuit,discovered:known})]));
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>profiles.get(k)??null}});
 try{
  for(const [h,level] of [['ghju',2],['lylu',5]]){
   assert.match(creusetCampaignURL(h,'view=third'),new RegExp('character='+h+'.*view=third'));
   const sources=[new ArenaGame([],()=>.4,null,h),new ArenaGame([],()=>.4,{bounds:w.bounds,routes:[],lifts:[],height:w.height,canWalk:w.canWalk},h)];
   for(const game of sources){game.configureWeaponAccess({mode:'campaign',level:1});assert.equal(game.suitStats.level,level);}
  }
 }finally{Object.defineProperty(globalThis,'localStorage',{configurable:true,value:original});}
});
test('fitted walls, guardrails and conveyor blocks participate in physics and camera clipping',()=>{
 for(const kind of ['creuset-shell','garde-corps','creuset-conveyor','creuset-barrier','creuset-booth','creuset-winch']){
  const cases=w.collisionSolids.filter(b=>b.kind===kind);
  assert.ok(cases.length>=1,kind);
  for(const b of cases){
   const yaw=b.collisionYaw??0,y=b.y+Math.min(b.height/2,.83);
   const from={x:b.x+Math.cos(yaw)*(b.hx+1.1),y,z:b.z-Math.sin(yaw)*(b.hx+1.1)};
   assert.notEqual(shotIntersection(from,{x:b.x,y,z:b.z},b),null,kind);
  }
  const b=cases.find(v=>Math.abs(v.collisionYaw??0)<.1)??cases[0];
  const p={x:b.x-b.hx-1.6,z:b.z,elevation:b.y+.10,worldBounds:w.bounds};
  for(let i=0;i<35;i++)moveInArena(p,.16,0,.55,[b]);
  assert.ok(p.x<b.x-b.hx,kind);
 }
});
test('entry arrow selects the checkpoint, then its actual console and next gate',()=>{
 const guide=createCreusetGuide(w);guide.setCollision([...w.collisionSolids,...w.gateBoxes],0);
 const state={stage:0,checkpoint:false,active:0};
 const goal=creusetGuideGoal(w,state,w.start,null);
 assert.equal(goal.label,'Point de contrôle');
 const route=guide.update(0,feet(w.start),goal,w.start.yaw);
 assert.ok(route?.route.endsWith(' m'));
 assert.notEqual(route.route,'0 m');
 assert.equal(creusetGuideGoal(w,{...state,checkpoint:true},w.checkpoint,w.stations[0]).z,w.stations[0].z);
 assert.equal(creusetGuideGoal(w,{stage:1},w.checkpoint,w.stations[1]).z,w.gateBoxes[0].z);
 assert.equal(creusetGuideGoal(w,{stage:5},w.stations[4],w.stations[5]).label,'Revenir par la Fonderie');
});
test('all seven gates have a traversable crossing, and the major floors remain connected',()=>{
 const steps=.55, points=[[w.start],...w.stations.map(s=>s.controls),[w.exit],w.bridgeTracks];
 for(const p of points.flat())assert.ok(free(p)||Array.from({length:16},(_,i)=>({x:p.x+1.42*Math.cos(i*Math.PI/8),z:p.z+1.42*Math.sin(i*Math.PI/8)})).some(q=>free(q)),JSON.stringify(p));
 for(const [i,g] of w.gateBoxes.entries()){
  const dx=g.hx<g.hz?1:0,dz=1-dx,shift=[0,.6,-.6,1.2,-1.2,1.8,-1.8,2.4,-2.4];
  assert.ok(shift.some(v=>Array.from({length:13},(_,j)=>{
   const n=(j-6)*.27;return{x:g.x+dx*n+dz*v,z:g.z+dz*n+dx*v};
  }).every(p=>free(p))),`gate ${i} must have an unobstructed crossing`);
 }
 const start={x:Math.round(w.start.x/steps),z:Math.round(w.start.z/steps)};
 const queue=[start],seen=new Set([start.x+':'+start.z]);
 for(let i=0;i<queue.length;i++){
  const p=queue[i],y=w.height(p.x*steps,p.z*steps);
  for(const [dx,dz] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const x=p.x+dx,z=p.z+dz,k=x+':'+z,q={x:x*steps,z:z*steps};
   if(seen.has(k)||Math.abs(y-w.height(q.x,q.z))>.85||!free(q))continue;
   seen.add(k);queue.push({x,z});
  }
 }
 for(const p of [...w.stations.flatMap(s=>s.controls),w.exit,...w.bridgeTracks])
  assert.ok(queue.some(q=>Math.hypot(q.x*steps-p.x,q.z*steps-p.z)<1.9),`isolated: ${JSON.stringify(p)}`);
});
