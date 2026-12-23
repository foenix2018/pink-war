import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import * as P from '../dist/m01-creuset-plan.js';
import {creusetCollisions,creusetPortes} from '../dist/m01-creuset-monde.js';
import {creusetGuideGoal,createCreusetGuide} from '../dist/m01-creuset-guidance.js';
import {creusetCampaignURL} from '../dist/m01-creuset-route.js';
import {shotIntersection} from '../dist/world-collision.js';
import {NANO_STORAGE_PREFIX} from '../dist/nano-forge.js';

const solids=creusetCollisions(),gateBoxes=creusetPortes();
const w={bounds:P.CREUSET_BOUNDS,start:P.CREUSET_START,checkpoint:P.CREUSET_CHECKPOINT,exit:P.CREUSET_EXIT,stations:P.CREUSET_STATIONS,height:P.creusetHeight,canWalk:P.creusetCanWalk,stageContains:P.creusetStageContains,collisionSolids:solids,gateBoxes,gatePassable:()=>true};
const feet=p=>({...p,elevation:w.height(p.x,p.z)});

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
test('walls, consoles and guardrails participate in physics and stop a walking body',()=>{
 for(const zone of P.CREUSET_ZONE_IDS){
  const cases=solids.filter(b=>b.kind==='creuset-'+zone&&b.height>.95&&!b.collisionYaw&&!b.slope&&b.shape!=='disc');assert.ok(cases.length,zone);
  for(const b of cases.slice(0,12)){
   const y=b.y+Math.min(b.height/2,.83);assert.notEqual(shotIntersection({x:b.x-b.hx-1.1,y,z:b.z},{x:b.x,y,z:b.z},b),null,zone);
   const p={x:b.x-b.hx-1.6,z:b.z,elevation:b.y+.02,worldBounds:{minX:-90,maxX:90,minZ:-9,maxZ:390}};
   for(let i=0;i<35;i++)moveInArena(p,.16,0,.55,[b]);
   assert.ok(p.x<b.x-b.hx,zone);
  }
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
test('the arrow finds a real walking route between every pair of consecutive objectives',()=>{
 const guide=createCreusetGuide(w);guide.setCollision(solids,127);
 const parcours=[[w.start,'cage'],[w.checkpoint,'point de contrôle'],...w.stations.flatMap(s=>s.controls.map(c=>[c,c.id])),[w.exit,'cabine']];
 for(let i=1;i<parcours.length;i++){
  // D'une salle à l'autre, la flèche vise d'abord la porte.
  const a=parcours[i-1][0],b=parcours[i][0],sa=P.creusetStageAt(a.x,a.z),sb=P.creusetStageAt(b.x,b.z),etapes=[a];
  if(sa!==sb)for(const k of sa===4&&sb===5?[3,4]:[sb===4?3:sb===5?4:sb-1])etapes.push({...gateBoxes[k],radius:1.12});
  etapes.push({...b,radius:1.75});
  for(let k=1;k<etapes.length;k++)assert.ok(guide.update(i*10+k,feet(etapes[k-1]),{...etapes[k],label:'e'+i+k},0),parcours[i-1][1]+' → '+parcours[i][1]+' ('+k+')');
 }
});
