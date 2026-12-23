import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {missionVRRequested,rememberMissionVR} from '../dist/mission-view-continuity.js';
import {resolveM01View,keepM01View,m01Shoulder} from '../dist/m01bis-view.js';
import {chapterOneNext} from '../dist/m01bis-integration.js';
const storage=()=>{const m=new Map();return {getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};};
test('VR intent is scoped to the current tab and survives intermediate chapter URLs',()=>{
 const tab=storage();
 assert.equal(missionVRRequested({search:'?official=1',storage:tab}),false);
 assert.equal(missionVRRequested({search:'?official=1&vr=1',storage:tab}),true);
 rememberMissionVR(true,{storage:tab});
 assert.equal(missionVRRequested({search:'?character=lylu&renderer=webgl',storage:tab}),true);
 assert.equal(missionVRRequested({search:'?vr=0',storage:tab}),false);
 assert.equal(missionVRRequested({search:'',storage:storage()}),false);
 rememberMissionVR(false,{storage:tab});
 assert.equal(missionVRRequested({search:'?autostart=1',storage:tab}),false);
});
test('Use the same third-person preference before and after the canonical chapter-one handoff',()=>{
 const prior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:storage()});
 try{
  assert.equal(resolveM01View(''),'fps');
  assert.equal(keepM01View('third'),'third');
  const next=chapterOneNext({hero:'lylu',official:true,search:new URLSearchParams('quality=low&renderer=webgl')});
  assert.match(next,/^\.\/creuset-des-cendres\.html\?character=lylu&source=campaign&autostart=1/);
  assert.equal(resolveM01View(next.split('?')[1]),'third');
  assert.equal(resolveM01View('?view=fps'),'fps');
  assert.equal(resolveM01View(''),'third');
  keepM01View('fps');
  assert.equal(resolveM01View(''),'fps');
 }finally{if(prior)Object.defineProperty(globalThis,'localStorage',prior);else delete globalThis.localStorage;}
});
test('Shoulder view can see the hero but cannot cross a closed room or shoot from the camera',()=>{
 const p={x:0,z:0,pitch:0,yaw:0};
 assert.deepEqual(m01Shoulder(p,3,()=>true),{x:.57,y:4.5,z:3.45,showHero:true});
 const clipped=m01Shoulder(p,3,(_x,z,r)=>z+r<.7);
 assert.ok(clipped.z<.7);
 assert.equal(clipped.showHero,false);
 const src=readFileSync(new URL('../dist/m01bis-play.js',import.meta.url),'utf8');
 assert.match(src,/tpsShotRay\(T,\{camera,model:rig\.model,hand:g\.nextDualHand/);
 assert.match(src,/obstacles:g\.obstacles,enemies:g\.enemies/);
});

test('Shoulder change mirrors the camera before sweeping the chosen side',()=>{
 const player={x:0,z:0,pitch:0,yaw:0};
 const clear=()=>true;
 const left=m01Shoulder(player,3,clear,null,-1);
 assert.deepEqual(left,{x:-.57,y:4.5,z:3.45,showHero:true});
 const centered=m01Shoulder(player,3,clear,null,0);
 assert.equal(centered.x,0);
 const leftWall=(x,_z,r)=>x-r>-.40;
 const clipped=m01Shoulder(player,3,leftWall,null,-1);
 assert.ok(clipped.x >= -.26 && clipped.z < left.z);
 assert.deepEqual(m01Shoulder(player,3,leftWall,null,1),m01Shoulder(player,3,clear));
});
