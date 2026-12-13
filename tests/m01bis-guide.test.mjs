import test from 'node:test';
import assert from 'node:assert/strict';
import {canOccupy,START} from '../dist/m01bis-world.js';
import {findM01GuidePath,guidanceGoal,makeM01Guide} from '../dist/m01bis-guide.js';
const f=Array(10).fill(true),can=(x,z)=>canOccupy(x,z,.29,...f);
test('les étapes renvoient vers des accès praticables, pas des points de l’autre côté d’un mur',()=>{
 const starts=[
  [0,START.x,START.z], [1,0,1.1],[2,-7.42,-9.41],[3,10.96,-11.13],[4,-9.16,-19.19],
  [5,-4.54,-21.40],[6,5.49,-36.30],[7,2.14,-39.90],[8,17.19,-41.82],
  [9,27.65,-47.98],[10,28.14,-53.72],[11,24.85,-54.60],[12,28.14,-67.35],
  [13,28.14,-77.38],[14,43.65,-87.26],[15,56.69,-87.32],
  [16,83.65,-92.35],[17,109.08,-92.35],[18,115.72,-97.21],[19,118.55,-66.30],
  [20,118.55,-64.7],[21,122.17,-60.79],[23,115.3,-45.77],[24,115.62,-46.01],
  [25,119.15,-40.03],[26,118.57,-19.67],[27,116.48,-16.88]
 ];
 for(const [stage,x,z] of starts){
  const goal=guidanceGoal(stage), route=findM01GuidePath({x,z},goal,can);
  assert.notEqual(route,null,stage);
  let p={x,z};
  for(const q of route){
   const n=Math.max(1,Math.ceil(Math.hypot(p.x-q.x,p.z-q.z)/.15));
   for(let i=1;i<=n;i++)assert.ok(can(p.x+(q.x-p.x)*i/n,p.z+(q.z-p.z)*i/n),[stage,p,q,i]);
   p=q;
  }
  assert.ok(Math.hypot(p.x-goal.x,p.z-goal.z)<=goal.r+.01,stage);
 }
});
test('le guide ne pointe pas au travers d’un barrage et indique une orientation relative',()=>{
 const guide=makeM01Guide((x,z,flags)=>canOccupy(x,z,.29,...flags));
 const a=guide.update(1000,{x:2.14,z:-36.51,yaw:0},guidanceGoal(6),[false,...f.slice(1)]);
 assert.equal(a.search,true);
 const b=guide.update(2000,{x:2.14,z:-36.51,yaw:0},guidanceGoal(6),f);
 assert.ok(Math.abs(b.angle)<10);
 assert.ok(b.metres>=2);
 const c=guide.update(3000,{x:0,z:1.55,yaw:0},guidanceGoal(0),f);
 assert.equal(c.near,true);
});
