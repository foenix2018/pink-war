import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS} from '../dist/m20-layout.js';
import {lastWatchRoof,attachLastWatchRoofs} from '../dist/m20-veille-envelopes.js';
import {dawnBuildingPlan,morningTowerGeometry} from '../dist/m20-dawn-buildings.js';
test('four roofs stay over their existing slabs; the quiet vault and chamber keep their shape',()=>{
 assert.deepEqual(ROOMS.map(lastWatchRoof).filter(Boolean).map(r=>r.id),[1,2,4,5]);
 const mats=Object.fromEntries(['steel','dark','ivory','warm','aegis'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),r=attachLastWatchRoofs(T,root,ROOMS,mats,{compact:true});
 assert.equal(r.stats.sectors.length,4);assert.ok(r.stats.batches<=5);
 r.dispose();assert.equal(root.children.length,0);
});
test('morning towers stay grounded, vary in profile and use low cost geometry',()=>{
 const plan=dawnBuildingPlan(4,4,-21,12,10,3);assert.equal(plan.at(-10).w,12);assert.ok(plan.at(3).w<9);
 assert.notEqual(plan.at(3).x,dawnBuildingPlan(5,4,-21,12,10,3).at(3).x);
 const g=morningTowerGeometry(T,plan);assert.equal(g.attributes.position.count,54);assert.ok(g.attributes.normal.array.every(Number.isFinite));
});
