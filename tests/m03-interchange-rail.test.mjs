import test from 'node:test';
import assert from 'node:assert/strict';
import {moveInArena} from '../dist/game-logic.js';
import {VAN,VAN_PATH} from '../dist/m03-layout.js';
import {rampGuardHulls,serviceRampHeight} from '../dist/m03-coherence.js';

test('a player on the high road cannot walk through its edge rail',()=>{
 const x=67,z=-54,person={x,z,elevation:serviceRampHeight(x,z),grounded:true,nanoStats:{}};
 const guards=rampGuardHulls();assert.ok(guards.length>60&&guards.length<200);
 for(let i=0;i<60;i++)moveInArena(person,0,.052,.55,guards);
 assert.ok(person.z>z+.3&&person.z<-52.53,JSON.stringify(person));
 const below={x,z,elevation:0,grounded:true};
 for(let i=0;i<60;i++)moveInArena(below,0,.052,.55,guards);
 assert.ok(below.z>-51,JSON.stringify(below));
});

test('the ambulance lane remains clear of the ramp rails along every waypoint segment',()=>{
 const guards=rampGuardHulls();
 for(let i=1;i<VAN_PATH.length;i++){
  const a=VAN_PATH[i-1],b=VAN_PATH[i],n=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.15);
  for(let j=0;j<=n;j++){
   const f=j/n,x=a.x+(b.x-a.x)*f,z=a.z+(b.z-a.z)*f;
   assert.ok(!guards.some(g=>g.y<VAN.height&&Math.abs(g.x-x)<g.hx+VAN.halfWidth+.2&&Math.abs(g.z-z)<g.hz+VAN.halfWidth+.2),'lane at '+x+','+z);
  }
 }
});
