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
const doorway=(d,along=0,across=0)=>({x:d.x+(d.axis==='x'?across:along),z:d.z+(d.axis==='x'?along:across),y:d.y??0,elevation:d.y??0});
function lanes(nav,d,{distance=.65}={}){
 const offsets=[0];for(let o=.025;o<=d.width/2-.55+.001;o+=.025)offsets.push(-o,o);
 const doors=createHideoutDoorState(world),p=doorway(d,0,-distance);openDoor(doors,d,p);
 const solids=[...world.colliders,...doors.colliders].filter(c=>Math.hypot(c.x-d.x,c.z-d.z)<=Math.hypot(c.hx,c.hz)+d.width/2+distance+2&&((c.y??0)+c.height)>=(d.y??0)&&((c.y??0)<(d.y??0)+2.5));
 const canWalk=createRefugeTraversal().canWalk;
 function crosses(off,sign){
  const from=doorway(d,off,sign*distance),to=doorway(d,off,-sign*distance);
  const e={...from,worldBounds:world.bounds,worldCanWalk:canWalk};
  for(let n=0;n<60;n++){
   const dx=to.x-e.x,dz=to.z-e.z,l=Math.hypot(dx,dz);if(l<.025)return true;
   moveInArena(e,dx*Math.min(1,.04/l),dz*Math.min(1,.04/l),.55,solids);
  }
  return false;
 }
 // The real game clips rounded corners, so the conservative NPC grid
 // may legitimately reject a narrow lane. Validate the actual player.
 const viable=offsets.filter(o=>crosses(o,-1)&&crosses(o,1));
 return viable.sort((a,b)=>Number(nav.clear(doorway(d,b,-distance),doorway(d,b,distance)))-Number(nav.clear(doorway(d,a,-distance),doorway(d,a,distance)))||Math.abs(a)-Math.abs(b));
}
const world=actualLayout(),nav=createHideoutNavigation(world),laneCache=new Map();
const allowedLanes=d=>{if(!laneCache.has(d.id))laneCache.set(d.id,lanes(nav,d));return laneCache.get(d.id);};
function openDoor(doors,d,p){
 doors.open(d.id);for(let n=0;n<40;n++)doors.update(1/60,p,{moving:true});
 const state=doors.states.find(q=>q.id===d.id);assert.ok(state.open>.95,`door not open: ${d.id}`);
}
function walk(game,doors,d,start,end){
 const p=game.player;Object.assign(p,start,{grounded:true,verticalSpeed:0});
 openDoor(doors,d,p);
 for(let f=0;f<360;f++){
  const dx=end.x-p.x,dz=end.z-p.z,dist=Math.hypot(dx,dz);if(dist<.12)return;
  const yaw=-Math.atan2(dx,-dz);doors.update(1/60,p,{moving:true});
  game.step(1/60,{x:0,z:-Math.min(1,dist/.34),yaw,moveYaw:yaw,jump:false,jumpPressed:false});
  assert.ok(Math.abs(start.elevation-p.elevation)<.06,`unwanted climb at ${d.id}: ${p.elevation}`);
 }
 assert.fail(`${d.id}: stuck at ${p.x}, ${p.z}, ${p.elevation}`);
}
test('all 31 real refuge door openings preserve at least a 1.1 m body clearance',()=>{
 assert.equal(world.doors.length,31);assert.ok(world.doors.some(d=>d.id==="aegis-resident-annex-link"));assert.ok(world.doors.some(d=>d.id==="aegis-resident-annex-front"));
 for(const d of world.doors)assert.ok(allowedLanes(d).length,`blocked threshold ${d.id}`);
});
for(const d of world.doors)test(`${d.name} / ${d.id} : opening, walking and return for both heroes`,()=>{
 const allowed=allowedLanes(d);assert.ok(allowed.length,`blocked threshold ${d.id}`);
 for(const hero of ['ghju','lylu']){
  let success=false,lastError;
  for(const off of allowed){
   const doors=createHideoutDoorState(world),game=new ArenaGame([...world.colliders,...doors.colliders],()=>.5,createRefugeTraversal(),hero);
   game.inHideout=true;game.nextWave=Infinity;game.toSpawn=0;game.invulnerable=Infinity;
   const a=doorway(d,off,-.65),b=doorway(d,off,.65);
   try{walk(game,doors,d,a,b);walk(game,doors,d,b,a);success=true;break;}catch(e){lastError=e;}
  }
  assert.ok(success,`${hero}: ${lastError?.message??d.id}`);
 }
});

test('local door controls retain the original interactive panel on both jamb faces',()=>{
 let count=0;
 for(const d of world.doors)for(const face of [-1,1]){
  const frame=doorPanelFrame(d,face);if(!frame)continue;count++;
  const p={x:frame.x+.85*frame.rx,z:frame.z+.85*frame.rz,elevation:frame.y};
  assert.equal(doorPanelTarget([d],p,frame.yaw)?.door,d.id);
 }
 assert.equal(count,14);
});
