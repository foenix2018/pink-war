import {test} from 'node:test';
import assert from 'node:assert/strict';
import {M21_SERVICE_DECK as d,m21HubFloor,m21HubRoof,upperServiceDetected,serviceAmbushCanWalk,M21_HUB_DOORS} from '../dist/m21-hub.js';
import {createSablesPatrols,onSablesServiceApproach} from '../dist/m21-patrols.js';

test('continuous slope from the floor into the higher overlook',()=>{
 const x=(d.x1+d.x2)*.5;
 let prev=0;
 for(let z=d.z1;z<=d.viewZ;z+=.075){
  const y=m21HubFloor(x,z,0,prev);
  assert.ok(y>=prev-1e-8 && y-prev<.05);
  prev=y;
 }
 assert.equal(prev,d.level);
 assert.equal(m21HubFloor(-8,53,0,d.level),d.level);
 assert.equal(m21HubFloor(-8,53,0,0),0);
 assert.equal(m21HubRoof(-8,53,0),d.level-.23);
 assert.ok(m21HubRoof(-8,53,d.level)>d.level+2);
 assert.equal(m21HubFloor(-8,39,0,10),0);
});
for(const [low,initial,total,cap] of [[true,5,10,5],[false,6,12,8]]){
 test(`encounter budgets ${low?'mobile':'desktop'}: ${initial} patrols, ${total} total`,()=>{
  const q=createSablesPatrols(low); const units=[];
  const update=(step,inside,time,enemies=0)=>q.update({step,inside,time,enemies,spawn:g=>units.push(g)});
  update(1,false,0); update(3,false,2); assert.equal(units.length,0);
  update(3,true,3); assert.equal(units.length,initial);
  update(4,true,5,cap); assert.equal(units.length,initial);
  for(let i=0;i<9;i++)update(5,true,6+i*2);
  assert.equal(units.length,total);
  assert.equal(new Set(units.map(g=>String(g.path[0]))).size,total);
  assert.ok(units.every(g=>g.path.length>=3&&['stalker','synth'].includes(g.form)));
  assert.equal(q.stats().spawned,total);assert.equal(q.stats().pending,0);assert.equal(q.stats().limit,cap);
 });
}
test('completed relay does not spawn delayed reinforcements or replay old phases on resume',()=>{
 const spawn=()=>true,q=createSablesPatrols(true);
 q.update({step:3,inside:true,time:0,enemies:0,spawn});
 q.update({step:5,inside:true,time:1,enemies:5,spawn});
 q.update({step:7,inside:true,time:4,enemies:0,spawn});
 assert.equal(q.stats().spawned,5);assert.equal(q.stats().pending,0);
 const resume=createSablesPatrols(true,6);
 resume.update({step:6,inside:true,time:10,enemies:0,spawn});
 assert.equal(resume.stats().spawned,5);assert.equal(resume.stats().pending,0);
});

test('dedicated gallery door and sensor cannot trigger from ground or past a closed door',()=>{
 const door=M21_HUB_DOORS.service;
 assert.equal(door.x,(d.x1+d.x2)*.5);
 assert.ok(door.width>2&&door.width<d.x2-d.x1);
 assert.ok(door.height>2);
 for(const p of [{x:-11,z:52,elevation:0},{x:-11,z:50.9,elevation:3.60},{x:-8,z:52,elevation:3.65}])assert.equal(upperServiceDetected(p,true),false);
 const p={x:-11,z:51.25,elevation:3.65};
 assert.equal(upperServiceDetected(p,false),false);
 assert.equal(upperServiceDetected(p,true),true);
 assert.equal(serviceAmbushCanWalk(door.x,door.z),false);
 assert.equal(serviceAmbushCanWalk(-8.4,48),true);
});
for(const [low,count,cap] of [[true,7,7],[false,9,10]]){
 test(`one upper alarm admits up to ${count} extra ground and air units, cap ${cap}`,()=>{
  const q=createSablesPatrols(low);const spawned=[];
  const update=(time,enemies=0)=>q.update({step:4,inside:true,time,enemies,spawn:g=>spawned.push(g)});
  update(0);assert.equal(q.alarm(.5),true);assert.equal(q.alarm(.7),false);
  update(.6); assert.equal(q.stats().alarmSpawned,0);
  update(1,cap);assert.equal(q.stats().alarmSpawned,0);
  for(let i=0;i<14;i++)update(2+i,cap-1);
  assert.equal(q.stats().alarmSpawned,count);assert.equal(q.stats().alarmPending,0);
  assert.ok(spawned.filter(e=>e.ambush&&e.form!=='probe').every(g=>g.path.every(([x,z])=>serviceAmbushCanWalk(x,z))));
 });
}

test('three survivors wait; two survivors call one random reserve wave; relay cut cancels',()=>{
 const setup=(seed)=>{
  let state=seed;const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const q=createSablesPatrols(false,6,random);const crews=[],arrivals=[];
  const update=(time,alive,airborne=0,total=alive)=>q.update({step:6,inside:true,time,enemies:total,alarmAlive:alive,airborne,
   spawn:g=>{if(g.ambush)crews.push(g);return true;},onWave:(id,count,left)=>arrivals.push({id,count,left})});
  update(0,0);q.alarm(.3);
  for(let i=0;i<20;i++)update(1+i,5);
  assert.equal(q.stats().alarmSpawned,9);assert.equal(q.stats().alarmPending,0);
  assert.deepEqual(new Set(crews.map(g=>g.form)),new Set(['probe','synth','spectre','stalker','trooper']));
  update(30,3);assert.equal(arrivals.length,0);
  update(31,2,0,10);update(31.1,2,0,10);
  assert.equal(arrivals.length,1);assert.equal(arrivals[0].left,2);
  assert.equal(crews.length,9);assert.ok(arrivals[0].count>=5&&arrivals[0].count<=8);
  for(let i=0;i<15;i++)update(33+i,3);
  const wave=crews.filter(g=>g.wave===2);
  assert.deepEqual(new Set(wave.map(g=>g.form)),new Set(['probe','synth','spectre']));
  update(52,1);assert.equal(arrivals.length,2);
  q.closeRelay();
  for(let i=0;i<15;i++)update(61+i,0);
  assert.equal(arrivals.length,2);assert.equal(q.stats().alarmPending,0);assert.equal(q.stats().radioClosed,true);
  return wave.map(g=>[g.form,g.path[0]]);
 };
 assert.notDeepEqual(setup(2019),setup(10135));
});
test('light profile holds a queued drone when one is already flying but sends the ground roles',()=>{
 const q=createSablesPatrols(true,4,()=>.41),crews=[];
 const tick=(time,airborne)=>q.update({step:4,inside:true,time,enemies:3,alarmAlive:3,airborne,spawn:g=>{if(g.ambush)crews.push(g);return true;}});
 tick(0,1);q.alarm(.2);
 for(let i=0;i<12;i++)tick(1+i,1);
 assert.equal(crews.length,6);assert.ok(crews.every(g=>g.form!=='probe'));
 assert.equal(q.stats().alarmPending,1);
 tick(15,0);assert.equal(crews.at(-1).form,'probe');
});

test('whole lookout and spiral admit contact; ground and a closed service door do not',()=>{
 const p={x:-8,z:53.67,elevation:3.65};
 assert.equal(onSablesServiceApproach(p,{doorOpen:true}),true);
 assert.equal(onSablesServiceApproach({...p,elevation:0},{doorOpen:true}),false);
 assert.equal(onSablesServiceApproach(p,{doorOpen:false}),false);
 assert.equal(onSablesServiceApproach({x:-11,z:48.9,elevation:3.14},{doorOpen:true}),true);
 assert.equal(onSablesServiceApproach({x:12,z:54,elevation:6},{spiral:true}),true);
});
test('post-cut lookout releases one local floor detachment and no radio waves',()=>{
 const q=createSablesPatrols(false,7,()=>.5),spawns=[],announcements=[];
 const tick=t=>q.update({step:7,inside:true,time:t,enemies:0,alarmAlive:0,airborne:0,spawn:g=>spawns.push(g),onWave:id=>announcements.push(id)});
 tick(0);assert.equal(q.service(1),'local');assert.equal(q.service(1.02),null);
 for(let i=0;i<20;i++)tick(1.3+i);
 const local=spawns.filter(e=>e.ambush);
 assert.deepEqual(local.map(e=>e.form),['spectre','probe','trooper']);
 assert.ok(local.every(e=>e.source==='local'&&e.wave===0));
 assert.equal(q.stats().alarmSpawned,0);assert.equal(q.stats().localSpawned,3);
 assert.deepEqual(announcements,[]);assert.equal(q.alarm(300),false);
});
test('radio shutdown cancels queued traffic but cannot duplicate a detachment already spawned',()=>{
 const q=createSablesPatrols(true,4,()=>.5);
 const tick=(t,step)=>q.update({step,inside:true,time:t,enemies:0,alarmAlive:0,spawn:()=>true});
 tick(0,4);assert.equal(q.service(1),'radio');tick(2,4);
 assert.equal(q.stats().alarmSpawned,1);
 q.closeRelay();assert.equal(q.service(2.1),null);
 tick(4,7);assert.equal(q.stats().alarmPending,0);assert.equal(q.stats().localPending,0);
});
