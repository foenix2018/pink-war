import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LAB,BLUE_PODS} from '../dist/m15-blue-lab-spec.js';
import {blueLabVaultPlan,attachBlueLabVault} from '../dist/m15-blue-lab-vault.js';
test('each capsule retains its own canopy and full headroom over the upper gallery',()=>{
 const plan=blueLabVaultPlan();
 assert.deepEqual(plan.map(p=>p.x),BLUE_PODS.map(p=>p.x));
 for(const {profile,z1,z2} of plan){
  assert.ok(z1>LAB.z-LAB.depth/2&&z2<LAB.z+LAB.depth/2);
  assert.ok(profile.every(([x,y])=>Math.abs(x-LAB.x)<4.5&&y>=LAB.y+6.84&&y<LAB.y+LAB.ceiling));
 }
});
test('the geometry uses existing pale-blue fixtures and bounded batches',()=>{
 const parts=[],materials=Object.fromEntries(['concrete','alloy','ice','edge'].map(v=>[v,{}]));
 const result=attachBlueLabVault(T,{materials,parent:null,stash:(_,m,g)=>parts.push([m,g.attributes.position.count]),compact:true});
 assert.equal(result,2);assert.ok(parts.some(p=>p[0]===materials.ice));
 assert.ok(parts.reduce((n,[,v])=>n+v/3,0)<410);
});
