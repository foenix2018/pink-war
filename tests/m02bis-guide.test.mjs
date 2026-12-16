import test from 'node:test';
import assert from 'node:assert/strict';
import {findM02GuidePath,m02GuideGoal,createM02RouteGuide} from '../dist/m02bis-guide.js';
import {canOccupy,canRead,step,move,near,CRANK,BATTERY,RADIO,STREET_CLINIC,STREET_TERMINAL} from '../dist/m02bis-world.js';
import {TRANSIT_CONSOLE} from '../dist/m02bis-transit.js';
import {TOWER_BADGE,VAULT_READER,VAULT_MODULE} from '../dist/m02bis-tower.js';
import {DOCK_CONTROL} from '../dist/m02bis-dock.js';
const flags=Array(11).fill(true),status={flags,patrolCleared:true,yaw:0};
function follow(n,p,state=status){
 const goal=m02GuideGoal(n,p,state);assert.ok(goal,n);
 const route=findM02GuidePath(p,goal,state.flags);
 assert.ok(route,n+': '+JSON.stringify({p,goal}));
 for(const point of route)move(p,point.x-p.x,point.z-p.z,...state.flags);
 assert.ok(Math.hypot(p.x-goal.x,p.z-goal.z)<goal.r+.04,n+': '+JSON.stringify({p,goal,route}));
 return goal;
}
test('from arrival to extraction the route leads to actual trigger regions and usable controls',()=>{
 const samples=[
  [0,43,92,p=>step(0,p)===1],[1,38.39,92,p=>step(1,p)===2],
  [2,20,89,p=>canRead(p)],[3,22,84.43,p=>step(3,p)===4],
  [4,34,88.9,p=>near(p,BATTERY)],[5,31.43,87.43,p=>near(p,RADIO)],
  [6,32,82.88,p=>step(6,p)===7],[8,-10.07,89.68,p=>near(p,CRANK)],
  [9,4.62,82.31,p=>step(9,p)===10],[10,0,77.86,p=>near(p,STREET_CLINIC)],
  [11,0,53,p=>near(p,STREET_TERMINAL)],[13,-7.42,-46.83,p=>near(p,TRANSIT_CONSOLE)],
  [14,-5,-56.92,p=>p.z<-75.3],[16,-3.45,-87.5,p=>Math.hypot(p.x-TOWER_BADGE.x,p.z-TOWER_BADGE.z)<1.50],
  [17,0,-89.4,p=>Math.hypot(p.x-VAULT_READER.x,p.z-VAULT_READER.z)<1.50],
  [18,-12.4,-86.6,p=>p.x<-14.7],
  [18,-15.49,-87.99,p=>Math.hypot(p.x-VAULT_MODULE.x,p.z-VAULT_MODULE.z)<1.48],
  [19,-18.5,-86.8,p=>p.x>=14.54],
  [19,15.18,-88,p=>Math.hypot(p.x-DOCK_CONTROL.x,p.z-DOCK_CONTROL.z)<1.70],
 ];
 for(const [stage,x,z,check] of samples) {
  const p={x,z,y:0,yaw:0};follow(stage,p);
  assert.ok(check(p),stage+': '+JSON.stringify(p));
 }
});

test('the guidance uses the right stair going up and the left on the way down',()=>{
 const p={x:-7.42,z:14.19,y:0,yaw:0};
 assert.equal(follow(12,p).label,'Pied de l’escalier droit');
 assert.ok(Math.abs(p.x-7.45)<.33&&p.z>=8.79);
 assert.equal(follow(12,p).label,'Terminal de la passerelle');
 assert.ok(p.y>11.6&&Math.hypot(p.x,p.z+18)<1.5,p);
 assert.equal(follow(13,p).label,'Descente par l’escalier gauche');
 assert.ok(p.y<.09&&Math.abs(p.x+7.45)<.33,p);
 assert.equal(follow(13,p).label,'Pupitre à gauche du sas');
});

test('closed thresholds stay cues, never 0 m or a line through a door',()=>{
 const guide=createM02RouteGuide(),p={x:22,z:84.43,y:0,yaw:0},doors=[...flags];doors[1]=false;
 assert.match(guide.update(0,p,m02GuideGoal(3,p,{flags:doors}),doors).title,/Sas/);
 const waiting={x:34,z:91.5,y:0,yaw:0};
 assert.equal(guide.update(1,waiting,m02GuideGoal(3,waiting,{flags:doors}),doors),null);
 assert.match(guide.update(2,waiting,m02GuideGoal(3,waiting,status),flags).title,/Entrée/);
 const notYet={x:20,z:89.37,y:0,yaw:0};
 assert.notEqual(guide.update(3,notYet,m02GuideGoal(1,notYet,status),flags).route,'0 m');
 assert.equal(m02GuideGoal(9,p,{flags:[true,true,true,true,false]}),null);
 assert.equal(m02GuideGoal(8,p,{flags,hold:'grille'}),null);
 assert.equal(m02GuideGoal(19,{x:20,z:-88},{flags,hold:'quai'}),null);
 assert.equal(m02GuideGoal(11,p,{flags,patrolCleared:false}),null);
 assert.equal(guide.update(4,p,m02GuideGoal(2,p,status),flags).route,'0 m');
});
