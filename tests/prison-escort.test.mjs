import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createPrisonEscort,escortStepClear,PRISON_ESCORT_COVER} from '../dist/prison-escort.js';
import {prisonColliders,normalizePrisonState,newPrisonState,COAST_DONE} from '../dist/prison-state.js';
const manifest=JSON.parse(fs.readFileSync(new URL('../dist/assets/prison-b/collisions.json',import.meta.url)));
const state=stage=>normalizePrisonState({...newPrisonState(),stage,coast:COAST_DONE,approach:2});
const pos=()=>({x:6.42,y:0,z:-37.5});
function drive(escort,p,time,opts={}){
 const stage=opts.stage??8,collision=prisonColliders(manifest,state(stage).opened),logs=[];
 for(let t=0;t<time;t+=.05){
  const before={...p};
  const b=escort.step({stage,dt:.05,pos:p,player:{x:1.75,z:-37,elevation:0},doorOpen:true,groupReady:true,...opts,free:(a,b)=>escortStepClear(a,b,collision)});
  assert.equal(escortStepClear(before,p,collision),true,JSON.stringify({before,p,mode:b.mode}));
  logs.push(b);
 }
 return logs;
}
test('GHJU stays in cell until physical door opens; waits, delivers prop once, crouches, escort exits',()=>{
 const e=createPrisonEscort(),p=pos();e.beginRelease();
 for(let i=0;i<30;i++)e.step({stage:8,dt:.1,pos:p,doorOpen:false,player:{x:2.1,z:-37}});
 assert.deepEqual(p,pos());assert.equal(e.snapshot().armed,false);
 drive(e,p,4,{player:{x:0,z:-50}});
 assert.equal(e.snapshot().mode,'rendezvous');assert.equal(e.snapshot().armed,false);
 drive(e,p,.3);assert.ok(e.snapshot().progress>0);
 drive(e,p,.15,{player:{x:0,z:-50}});assert.equal(e.snapshot().progress,0);
 const route=drive(e,p,16);
 assert.equal(route.filter(b=>b.handed).length,1);assert.equal(e.snapshot().handovers,1);
 assert.ok(route.some(b=>b.crouched&&b.defending));assert.equal(e.snapshot().ready,true);
 assert.ok(p.z<-48.5);
});
test('resume in liberation stage restores single sidearm, not a second handoff',()=>{
 const e=createPrisonEscort(),p=pos();e.reset(8);
 const route=drive(e,p,18,{player:{x:0,z:-68}});
 assert.equal(route.some(b=>b.handed),false);assert.equal(e.snapshot().handovers,0);
 assert.equal(e.snapshot().armed,true);assert.ok(p.z<-48.5);
 const after=drive(e,p,8,{stage:9});
 assert.equal(after.some(b=>b.defending),false);assert.ok(p.z<-60);
 const exit=drive(e,p,11,{stage:10});assert.equal(exit.some(b=>b.defending),false);assert.ok(p.z<-78.5);
});
test('cover is adjacent to authored console, not inside wall or closed door',()=>{
 const obstacles=prisonColliders(manifest,state(8).opened);
 assert.equal(escortStepClear({x:.95,y:0,z:-41.05},{...PRISON_ESCORT_COVER,y:0},obstacles),true);
 assert.equal(escortStepClear({x:.95,y:0,z:-43.8},{x:.95,y:0,z:-49},prisonColliders(manifest,state(9).opened)),false);
});
test('handoff pose distinct from permanent equipment and convoy gated',()=>{
 const js=fs.readFileSync(new URL('../dist/prison-play.js',import.meta.url),'utf8');
 assert.match(js,/createPrisonEscort\(/);
 assert.match(js,/escort\.beginRelease\(\)/);
 assert.match(js,/createStowed\|\|weapon\.userData\.createStowed/);
 assert.match(js,/convoyReady=.*escort\.snapshot\(\)\.armed/);
 assert.match(js,/receive:beat\.mode==='handoff'/);
});
test('all three accessible prisoners have physical lane and separate safe destinations',()=>{
 const points=[[-5.3,-16,-1.10,0],[5.3,-23,1.10,.58],[-5.3,-37,-.18,1.16]];
 for(const [x,z,lane,offset] of points){
  const before=prisonColliders(manifest,state(7).opened),open=prisonColliders(manifest,state(8).opened);
  // L01 is under the native stair rail at y=1.02; use civilian crouch.
  const body=x<0&&z===-16?.98:1.5;
  assert.ok(escortStepClear({x,y:0,z},{x:lane,z},before,.20,body));
  assert.ok(escortStepClear({x:lane,y:0,z},{x:lane,z:-42+offset},before,.20));
  assert.ok(escortStepClear({x:lane,y:0,z:-42+offset},{x:lane,z:-50.1+offset},open,.20));
  assert.ok(-50.1+offset<-48.5);
 }
});
test('new stage-8 save resumes pending or completed handoff without spoofing a retrieval',()=>{
 const pending=createPrisonEscort(),p=pos();pending.reset(8,false);
 drive(pending,p,4,{player:{x:0,z:-50}});
 assert.equal(pending.snapshot().armed,false);assert.equal(pending.snapshot().mode,'rendezvous');
 const done=createPrisonEscort();done.reset(8,true);assert.equal(done.snapshot().armed,true);assert.equal(done.snapshot().handovers,0);
 const js=fs.readFileSync(new URL('../dist/prison-play.js',import.meta.url),'utf8');
 assert.match(js,/state\.ghjuHandoff=false;escort\.beginRelease/);
 assert.match(js,/state\.ghjuHandoff=true;save\(\)/);
 assert.match(js,/escort\.reset\(state\.stage,state\.stage>=8&&state\.ghjuHandoff!==false\)/);
});
