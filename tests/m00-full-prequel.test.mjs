import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';import {createVesperWorld} from '../dist/m00-vesper-world.js';import {createPrologueArchive} from '../dist/m00-archive-interiors.js';
import {createWalkCollision,CITY_BOUNDS,CASERNE_BOUNDS,REFUGE_BOUNDS,routeTo,movePlayer,lineFree} from '../dist/m00-walk-collision.js';
import {makeRoomCollision} from '../dist/m00-room-loader.js';import {createState,STAGES,KEY,advance,stageTarget,readyToAct,saveCheckpoint,readCheckpoint} from '../dist/m00-playable-state.js';
const grad={addColorStop(){}};const ctx=new Proxy({},{get(t,k){if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>grad;if(k==='measureText')return()=>({width:100});if(k==='getImageData')return()=>({data:new Uint8ClampedArray(128*128*4)});return()=>{};},set(){return true;}});
const fake=()=>({width:128,height:128,style:{},addEventListener(){},removeEventListener(){},getContext(){return ctx;}});globalThis.document={createElement:fake,createElementNS:fake};
const roomManifest=JSON.parse(readFileSync(new URL('../dist/assets/m00/m00-rooms.json',import.meta.url)));
test('story chronological and isolates all 30 checkpoints; no usable consciousness backup or later reveal',()=>{
 assert.equal(STAGES.length,30);assert.equal(STAGES.filter(s=>s.id.startsWith('sample-')).length,4);let prev=0;for(const id of ['canal','anomalies','coupure','repli','evac','veille4','siblings','last-message','last-call','departure','adult-arrival','adult-brief']){const i=STAGES.findIndex(s=>s.id===id);assert.ok(i>prev,id);prev=i;}
 const db=new Map([['campaign-checkpoint-1','intact']]);const storage={getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)};const ghju=createState('ghju',17);saveCheckpoint(storage,ghju);assert.equal(readCheckpoint(storage,'ghju'),17);assert.equal(readCheckpoint(storage,'lylu'),0);assert.equal(db.get('campaign-checkpoint-1'),'intact');assert.ok(db.has(KEY('ghju')));
});
test('both protagonists can reach every interaction using actual meshes and Blender room colliders; lift closed/open validated',()=>{
 const city=createVesperWorld(T,{compact:true,playable:true}),caserne=createPrologueArchive(T,'caserne',{compact:true,playable:true}),refuge=createPrologueArchive(T,'refuge',{compact:true,playable:true});
 const view={x:.6,z:14,yaw:0,pitch:0,eye:1.35};const before=city.update(1,0,16/9,{view}),c=createWalkCollision(T,before.scene,CITY_BOUNDS);const night=city.update(3,0,16/9,{view,night:true}),evac=createWalkCollision(T,night.scene,CITY_BOUNDS);
 const archive=createWalkCollision(T,caserne.scene,CASERNE_BOUNDS),r=createWalkCollision(T,refuge.scene,REFUGE_BOUNDS);
 const a=makeRoomCollision(roomManifest.zones.apartment),lab=makeRoomCollision(roomManifest.zones.lab),closed=makeRoomCollision(roomManifest.zones.lobby,()=>0),open=makeRoomCollision(roomManifest.zones.lobby,()=>1);
 assert.equal(closed.free(0,-5.99,.27),false);assert.equal(open.free(0,-5.99,.27),true);
 try{for(const hero of ['ghju','lylu']){const state=createState(hero);for(const [i,s] of STAGES.entries()){
  const world=s.space==='city'?(s.blackout?evac:c):s.space==='caserne'?archive:s.space==='refuge'?r:s.space==='lobby'?(s.lift==='open'?open:closed):s.space==='apartment'?a:lab;const p=state.player,t=stageTarget(i,hero);
  assert.ok(world.free(p.x,p.z,.27,false),'checkpoint obstructed '+hero+' '+s.id+' '+p.x+','+p.z);const route=routeTo(world,p,t);assert.ok(route?.length,'no route '+hero+' '+s.id+' '+JSON.stringify(t));
  for(const node of route){const dx=node.x-p.x,dz=node.z-p.z;assert.ok(lineFree(world,p,node),'guide through solid '+s.id);for(let n=0,N=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.06));n<N;n++){movePlayer(world,p,dx/N,dz/N);assert.ok(world.free(p.x,p.z,.27,false),'walk crossed collision '+s.id);}assert.ok(Math.hypot(p.x-node.x,p.z-node.z)<.06);}
  assert.ok(readyToAct(i,hero,p),'objective not reachable '+s.id);assert.ok(advance(state));
 }assert.equal(state.finished,true);}}finally{city.dispose();caserne.dispose();refuge.dispose();}
});
