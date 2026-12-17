import test from 'node:test';
import assert from 'node:assert/strict';
import {canOccupy,START,stepStation,moveStation} from '../dist/m01bis-world.js';
import {findM01GuidePath,guidanceGoal,makeM01Guide} from '../dist/m01bis-guide.js';
const f=Array(10).fill(true),can=(x,z)=>canOccupy(x,z,.29,...f);
test('les étapes renvoient vers des accès praticables, pas des points de l’autre côté d’un mur',()=>{
 const starts=[
  [0,START.x,START.z], [1,0,1.1],[2,-7.42,-9.41],[3,10.96,-11.13],[4,-9.16,-19.19],
  [5,-4.54,-21.40],[6,5.49,-36.30],[7,2.14,-39.90],[8,17.19,-41.82],
  [9,27.93,-48.52],[10,28.14,-53.72],[11,24.85,-54.60],[12,28.14,-67.35],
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

test('la flèche ne valide ni le seuil de la caserne ni celui de l’annexe avant de les franchir',()=>{
 for(const [stage,start] of [[0,{x:.02,z:2.125}],[9,{x:28.145,z:-53.155}]]){
  assert.equal(stepStation(stage,start),stage);
  const goal=guidanceGoal(stage);
  assert.ok(Math.hypot(start.x-goal.x,start.z-goal.z)<goal.r);
  const guide=makeM01Guide(can);
  const hint=guide.update(0,{...start,yaw:0},goal,f);
  assert.equal(hint.near,undefined);
  assert.equal(hint.metres,1);
  const route=findM01GuidePath(start,goal,can);
  assert.equal(stepStation(stage,route.at(-1)),stage+1);
 }
});

test('la flèche réagit aux portes sans recycler la direction du seuil précédent',()=>{
 const guide=makeM01Guide((x,z,flags)=>canOccupy(x,z,.29,...flags));
 const p={x:2.14,z:-36.51,yaw:0},goal=guidanceGoal(6),closed=[false,...f.slice(1)];
 assert.ok(guide.update(1,p,goal,f).metres>=2);
 assert.equal(guide.update(2,p,goal,closed).search,true);
 assert.ok(guide.update(3,p,goal,f).metres>=2);
});

test('du départ au monte-charge, suivre les points de la flèche reste possible avec les portes de chaque étape',()=>{
 const p={...START};
 const panels={10:{title:'Réarmer l’annexe',at:[33.40,-57.2]},12:{title:'Rétablir la liaison locale',at:[33.64,-70.2]},15:{title:'Isoler le relais d’ORDRE',at:[70.19,-85.15]}};
 for(let stage=0;stage<28;stage++){
  if(stage===22)continue; // La copie et les vagues sont couvertes par les tests des Archives.
  const flags=[stage>=6,true,stage>=9,stage>=11,stage>=14,stage>=16,stage>=18,stage>=20,stage>=24,stage>=26];
  const walk=goal=>{
   const route=findM01GuidePath(p,goal,(x,z)=>canOccupy(x,z,.29,...flags));
   assert.ok(route,'trajet manquant : '+goal.label);
   for(const q of route)moveStation(p,q.x-p.x,q.z-p.z,...flags);
  };
  if(panels[stage]){
   walk(guidanceGoal(stage,panels[stage]));
   assert.ok(Math.hypot(p.x-panels[stage].at[0],p.z-panels[stage].at[1])<1.38);
  }
  walk(guidanceGoal(stage));
  assert.equal(stepStation(stage,p,true),stage+1,`étape ${stage} : ${p.x}, ${p.z}`);
 }
});
