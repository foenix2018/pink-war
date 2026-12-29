import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {createRefugeTraversal,extendRefugeLayout} from '../dist/aegis-refuge-layout.js';
import {replaceHideoutBathroom} from '../dist/hideout-bathroom-renovation.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {planqueSolides,planqueVide} from '../dist/planque-solides.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {doorPanelTarget,doorPanelFrame} from '../dist/aegis-door-controls.js';
const pieces=['centre','ouest','est','command','clinique','biblio','dortoir','refectoire','repos','rue','coursives','terrasse','cour','grotte','couloir','armes','quai','services'];
function actualLayout(){
 const world=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
 replaceHideoutBathroom([],world);extendAegisLayout(world);extendRefugeLayout(world);normalizeDistrictPlan(world);installGymFurniture(world);installOutfitLockers(world);extendFitnessLayout(world);installApartmentV3(world,{hero:"ghju"});
 world.colliders=world.colliders.filter(c=>!planqueVide(pieces,c)).concat(planqueSolides(pieces));
 return world;
}
import {installRefugeSpatialBudget} from '../dist/refuge-spatial-budget.js';
import {refugeCameraClearance} from '../dist/hub-performance.js';
import {refugeLampBlocked} from '../dist/planque-lens.js';
import {segmentBox} from '../dist/world-collision.js';
import {RD_COLLIDERS} from '../dist/aegis-rd-layout.js';
import {createRDAirlock} from '../dist/aegis-rd-airlock.js';
import {createRDHangar} from '../dist/aegis-rd-hangar.js';
test('exact refuge foot contacts, camera and flare occlusion across rooms and moving doors',()=>{
 const world=actualLayout();world.colliders.push(...RD_COLLIDERS.map(b=>({...b})));
 const doors=createHideoutDoorState(world),rd=createRDAirlock(Object.fromEntries(['A_L','A_R','B_L','B_R'].map(x=>['RD_Door_'+x,{position:{x:0,y:0,z:0}}]))),hangar=createRDHangar({position:{y:.23}});
 const all=[...world.colliders,...doors.colliders,...rd.colliders,...hangar.colliders];
 const old=new ArenaGame(all,()=>.5,createRefugeTraversal(),'lylu'),fast=new ArenaGame(all,()=>.5,createRefugeTraversal(),'lylu');
 const budget=installRefugeSpatialBudget(fast,()=>world.colliders);
 let n=0,cameras=0,light=0;
 const spots=[...world.stations.filter(s=>Number.isFinite(s.x+s.z)),...world.doors].slice(0,200);
 for(const [i,p] of spots.entries()){
  const y=p.y??p.elevation??0;
  Object.assign(old.player,{x:p.x,z:p.z,elevation:y});Object.assign(fast.player,old.player);
  doors.update(.12,fast.player,{moving:true});rd.tick(.12,fast.player);hangar.tick(.12,fast.player);
  budget.sync();
  // Identical sole samples, duplicates, stair/low ceiling transitions.
  for(const dx of [-.22,-.11,0,.13,.24])for(const dz of [-.20,.04,.19]){
   const x=p.x+dx,z=p.z+dz,a=old.footGroundHeight(x,z,y);
   assert.equal(fast.footGroundHeight(x,z,y),a);assert.equal(fast.footGroundHeight(x,z,y),a);n+=2;
  }
  for(const angle of [0,.9,2.1,3.8]){
   const a={x:p.x,y:y+1.4,z:p.z},b={x:p.x+2.55*Math.cos(angle),y:y+1.6,z:p.z+2.55*Math.sin(angle)};
   const dyn=[...doors.colliders,...rd.colliders,...hangar.colliders],skip=i%2?'Gym rameur':null;
   assert.equal(refugeCameraClearance(a,b,budget.walls(a,b,.10),dyn,skip,segmentBox),refugeCameraClearance(a,b,world.colliders,dyn,skip,segmentBox));cameras++;
   const target={x:p.x+13*Math.cos(angle),y:y+2.5,z:p.z+13*Math.sin(angle)};
   assert.equal(refugeLampBlocked(a,target,world.colliders,segmentBox,budget.walls),refugeLampBlocked(a,target,world.colliders,segmentBox));light++;
  }
 }
 const s=budget.stats();console.log('Real refuge spatial',JSON.stringify({n,cameras,light,colliders:all.length,...s}));
 assert.ok(n>1000&&cameras>100&&light>100);
 assert.ok(s.ground.candidates/s.ground.linear<.08);
 assert.ok(s.walls.candidates/s.walls.linear<.15);
 assert.ok(s.footHits>=n/2);
 budget.dispose();
 assert.equal(fast.localObstacleCandidates,undefined);
});
