import test from 'node:test';
import assert from 'node:assert/strict';
import {FLOOR_ALERTS,createFloorAlert,FLOOR_ALERT_DELAY} from '../dist/campaign-floor-alert.js';

test('late floor alarms are explicitly restricted to two campaign levels',()=>{
 assert.deepEqual(Object.keys(FLOOR_ALERTS),['3','11']);
 assert.equal(FLOOR_ALERTS[3].stage,'depot');
 assert.equal(FLOOR_ALERTS[11].stage,'surveillance');
});
for(const [chapter,plan] of Object.entries(FLOOR_ALERTS))test('one alert for the entire local network, level '+chapter,()=>{
 let spawned=0,signals=[];
 const alert=createFloorAlert(plan,id=>signals.push(id)),u=plan.points[0];
 const p={x:u.x,z:u.z,elevation:u.y,grounded:true},launch=()=>spawned++;
 assert.equal(alert.update('wrong',p,0,launch),false);
 assert.equal(alert.update(plan.stage,{...p,grounded:false},0,launch),false);
 assert.equal(alert.update(plan.stage,{...p,elevation:p.elevation+3},0,launch),false);
 assert.equal(alert.id,null);
 alert.update(plan.stage,p,0,launch);assert.equal(alert.id,u.id);assert.equal(alert.pending,true);
 alert.update(plan.stage,p,FLOOR_ALERT_DELAY-.01,launch);assert.equal(spawned,0);
 alert.update(plan.stage,p,FLOOR_ALERT_DELAY+.01,launch);assert.equal(spawned,1);
 for(const q of plan.points)alert.update(plan.stage,{...p,x:q.x,z:q.z},8,launch);
 assert.equal(spawned,1);assert.deepEqual(signals,[u.id]);
 alert.reset();assert.equal(alert.id,null);assert.equal(alert.pending,false);
});

test('delayed reinforcement investigates the sensor, not the player’s new coordinates',()=>{
 const plan=FLOOR_ALERTS[3], hit=plan.points[0], a=createFloorAlert(plan);
 const p={x:hit.x,z:hit.z,elevation:hit.y,grounded:true};
 let location;
 a.update(plan.stage,p,0,o=>location=o);
 p.x+=13;p.z-=2;
 a.update(plan.stage,p,1.2,o=>location=o);
 assert.equal(location,hit);
 assert.notEqual(location.x,p.x);
});
