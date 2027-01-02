import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.core.min.js';
import {createRDNox,createRDRecall,createRDResidentState,planRDRecallRoute,installRDNoxStation,RD_NOX_RECALL_TARGET,RD_NOX_WAYPOINTS,RD_NOX_ASSET} from '../dist/aegis-rd-nox.js';
import {rdPoint,isRDPortalObstacle,installRDNanoLayout} from '../dist/aegis-rd-layout.js';
import {extendRefugeLayout,createRefugeTraversal} from '../dist/aegis-refuge-layout.js';
import {extendAegisLayout} from '../dist/hideout-aegis.js';
import {normalizeDistrictPlan} from '../dist/hideout-district-layout.js';
import {installGymFurniture} from '../dist/aegis-gym-art.js';
import {installOutfitLockers} from '../dist/aegis-outfit-lockers.js';
import {extendFitnessLayout} from '../dist/hideout-fitness.js';
import {installApartmentV3} from '../dist/aegis-apartment-v3.js';
import {createHideoutNavigation} from '../dist/hideout-navigation.js';
import {createRDAirlock} from '../dist/aegis-rd-airlock.js';
import {createHideoutDoorState} from '../dist/hideout-doors.js';
const original=JSON.parse(readFileSync(new URL('../dist/assets/hideout/layout.json',import.meta.url)));
const fixture=()=>{let l=structuredClone(original);extendAegisLayout(l);extendRefugeLayout(l);normalizeDistrictPlan(l);installGymFurniture(l);installOutfitLockers(l);extendFitnessLayout(l);l=installApartmentV3(l);installRDNoxStation(l,true);installRDNanoLayout(l);l.colliders=l.colliders.filter(c=>c.id!=='rd-access-infill'&&!isRDPortalObstacle(c));return l;};
const far={x:-100,z:-100,elevation:0};const rack=rdPoint(21.65,53),unload=rdPoint(21.65,54.9);
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);const yawGap=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
test('native room route and straight cart lane use actual free floor, wall target rejected',()=>{
 const l=fixture(),n=createHideoutNavigation(l),tr=createRefugeTraversal(l);const s=RD_NOX_WAYPOINTS[0];
 const enter=planRDRecallRoute(n,l,s,rack,tr,{logistics:true});assert.ok(enter?.length>300);assert.ok(gap(enter.at(-1),rack)<.2);
 const straight=planRDRecallRoute(n,l,rack,unload,tr,{logistics:true,direct:true});assert.ok(straight?.length>10);assert.ok(straight.every(p=>Math.abs(p.z-rack.z)<1e-7));assert.ok(gap(straight.at(-1),unload)<1e-7);
 const back=planRDRecallRoute(n,l,unload,rack,tr,{logistics:true,direct:true});assert.ok(back?.length>10);assert.equal(planRDRecallRoute(n,l,rack,rdPoint(21.65,57.62),tr,{logistics:true,direct:true}),null);
});
test('native logistics waits for room door and cart obstacle, pushes and pulls without teleport, aligns in place',()=>{
 const l=fixture(),n=createHideoutNavigation(l);let gate=0,orders=0;const door={...rdPoint(18.2,47),axis:'z',width:3.2,id:'nano-door'};
 const r=createRDRecall(n,l,{logisticsDoors:()=>[{...door,open:gate,request:()=>orders++}]}),s=createRDResidentState();
 assert.ok(r.request(s,true,rack,{logistics:true,yaw:-Math.PI/2}));let i=0;
 function advance(max){for(let j=0;j<max;j++){const p={...s};r.tick(s,.08,far);assert.ok(gap(p,s)<=.086,'native walking step');if(r.snapshot().phase==='arrivé')return true;}return false;}
 assert.equal(advance(1500),false);assert.ok(orders>0);assert.ok(s.z>=door.z-.05);gate=1;assert.ok(advance(1500));assert.ok(gap(s,rack)<.2);assert.ok(yawGap(s.yaw,-Math.PI/2)<.04);
 let clear=false,count=0;assert.ok(r.request(s,true,unload,{logistics:true,direct:true,transport:'push',yaw:-Math.PI/2,canStep:()=>{count++;return clear;}}));const held={...s};assert.equal(advance(35),false);assert.ok(count>0);assert.ok(gap(held,s)<1e-7);clear=true;assert.ok(advance(150));assert.ok(gap(s,unload)<.01);
 assert.ok(r.request(s,true,rack,{logistics:true,direct:true,transport:'pull',yaw:-Math.PI/2,canStep:()=>true}));assert.ok(advance(150));assert.ok(gap(s,rack)<.01);assert.ok(yawGap(s.yaw,-Math.PI/2)<.04);
 assert.ok(r.cancel());assert.equal(r.snapshot().purpose,'standby');assert.equal(r.snapshot().phase,'arrivé');
});
test('actual NOX instance reserves exclusively, rejects unrepaired/radio, and player recall revokes logistics from actual position',()=>{
 const l=fixture(),n=createHideoutNavigation(l),a=createRDAirlock(Object.fromEntries(['A_L','A_R','B_L','B_R'].map(x=>['RD_Door_'+x,{position:{x:0}}]))),d=createHideoutDoorState(l);const scene=new T.Scene(),diag=new T.Group();scene.add(diag);
 const robot=createRDNox(T,{scene,diagnostic:diag,navigation:n,layout:l,airlock:a,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open});const log=robot.logistics;
 assert.equal(log.available(),false);assert.equal(log.begin('job'),false);robot.setStatus({found:true,repaired:true,stage:4,shown:4,reserve:100},{shown:4});assert.ok(log.available());assert.ok(log.begin('job'));assert.equal(log.begin('other'),false);assert.equal(robot.radioDuty(),false);
 assert.ok(log.moveTo('job',rack,{yaw:-Math.PI/2}));let t=0;for(let i=0;i<2200&&!log.atTarget('job',rack);i++){const p=log.position();robot.update(.08,t+=.08,far);assert.ok(gap(p,log.position())<=.086);}
 assert.ok(log.atTarget('job',rack));assert.equal(log.status().jobId,'job');assert.ok(log.pose('job','pickup'));assert.ok(log.moveTo('job',unload,{push:true,direct:true,yaw:-Math.PI/2}));for(let i=0;i<12;i++)robot.update(.08,t+=.08,far);const position=log.position();assert.ok(robot.recall());assert.equal(log.status().jobId,null);assert.equal(log.available(),false);assert.equal(log.moveTo('job',rack),false);assert.equal(log.pose('job','drop'),false);assert.equal(robot.snapshot().recall.purpose,'atelier');assert.ok(gap(position,log.position())<1e-7);robot.dispose();
});
test('the actual NOX GLB has physical hand bones and existing civilian pickup, grab, hold and reverse gait clips',()=>{const b=readFileSync(new URL('../dist/'+RD_NOX_ASSET,import.meta.url));const j=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12))),clips=j.animations.map(a=>a.name);for(const n of ['Pickup','Grab','Hold','nox_walk','nox_walkBack','nox_idle'])assert.ok(clips.includes(n),n);for(const n of ['mixamorig:LeftHand','mixamorig:RightHand'])assert.ok(j.nodes.some(x=>x.name===n),n);});

test('optional cart handle contact solves existing upper-arm joints and exposes actual world hand location',async()=>{
 const l=fixture(),n=createHideoutNavigation(l),scene=new T.Scene(),diag=new T.Group();scene.add(diag);let upper,hand;
 const loadAsset=async()=>{const model=new T.Group();const mesh=new T.Mesh(new T.BoxGeometry(.4,1.3,.24),new T.MeshStandardMaterial());mesh.position.y=.65;model.add(mesh);
  upper=new T.Bone();upper.name='mixamorigRightArm';upper.position.set(.13,.96,0);const fore=new T.Bone();fore.name='mixamorigRightForeArm';fore.position.y=-.20;hand=new T.Bone();hand.name='mixamorigRightHand';hand.position.y=-.20;fore.add(hand);upper.add(fore);model.add(upper);
  return {scene:model,animations:[new T.AnimationClip('nox_idle',1,[]),new T.AnimationClip('nox_walk',1,[])]};};
 const r=createRDNox(T,{scene,diagnostic:diag,navigation:n,layout:l,loadAsset,onVariant:()=>{}});r.setStatus({found:true,repaired:true,stage:4,shown:4,reserve:100},{shown:4});const near=rdPoint(-2.2,28);r.update(.08,1,near);await r.load();r.update(.08,1.1,near);
 const q=new T.Vector3();upper.getWorldPosition(q);const goal={x:q.x+.23,y:q.y-.16,z:q.z+.04};const before=r.logistics.hand('right');assert.ok(before);assert.ok(r.logistics.begin('grip'));assert.ok(r.logistics.pose('grip','push'));assert.ok(r.logistics.grip('grip',{right:goal}));
 for(let i=0;i<30;i++)r.update(.08,2+i*.08,near);
 const after=r.logistics.hand('right');const gap3=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);assert.ok(gap3(after,goal)<.06,JSON.stringify({after,goal}));assert.ok(gap3(after,goal)<gap3(before,goal));r.dispose();
});

test('workshop recall remains held until manual service resume; no release during route or radio duty',()=>{
 const l=fixture(),n=createHideoutNavigation(l),a=createRDAirlock(Object.fromEntries(['A_L','A_R','B_L','B_R'].map(x=>['RD_Door_'+x,{position:{x:0}}]))),d=createHideoutDoorState(l);const scene=new T.Scene(),diag=new T.Group();scene.add(diag);
 const robot=createRDNox(T,{scene,diagnostic:diag,navigation:n,layout:l,airlock:a,doorStates:d.snapshot,doorBodies:()=>d.colliders,openDoor:d.open});robot.setStatus({found:true,repaired:true,stage:4,shown:4,reserve:100},{shown:4});const log=robot.logistics;
 assert.equal(robot.resumeService(),false);assert.ok(log.begin('active'));assert.equal(robot.resumeService(),false);assert.ok(log.moveTo('active',rack));assert.ok(robot.recall());assert.equal(robot.resumeService(),false);assert.equal(log.available(),false);
 let t=0;for(let i=0;i<6000&&robot.snapshot().recall.phase!=='arrivé';i++){robot.update(.08,t+=.08,far);a.tick(.08,far,[robot.occupant()]);d.update(.08,far);}
 assert.equal(robot.snapshot().recall.phase,'arrivé');assert.equal(robot.snapshot().recall.purpose,'atelier');assert.ok(gap(log.position(),RD_NOX_RECALL_TARGET)<.02);
 const held=log.position();for(let i=0;i<100;i++)robot.update(.08,t+=.08,far);assert.equal(log.available(),false);assert.equal(log.begin('blocked'),false);assert.ok(gap(held,log.position())<1e-8);
 assert.ok(robot.resumeService());assert.equal(robot.snapshot().recall.purpose,'standby');assert.ok(gap(held,log.position())<1e-8);assert.ok(log.available());assert.equal(robot.resumeService(),false);assert.ok(log.begin('new-job'));assert.equal(robot.resumeService(),false);assert.ok(log.release('new-job'));assert.ok(robot.radioDuty());assert.equal(robot.resumeService(),false);robot.dispose();
});
