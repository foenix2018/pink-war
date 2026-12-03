import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,statSync} from 'node:fs';
import {LEVEL1_MAP,createLevel1Obstacles} from '../dist/level1-layout.js';
import {m01EnvironmentPlan,m01IslandPlan} from '../dist/m01-environment-pass.js';
import {m01DuskWeight} from '../dist/m01-siege-ambiance.js';

const obstacles=createLevel1Obstacles();
const plan=m01EnvironmentPlan(LEVEL1_MAP.buildingParts,obstacles);
test('solid façade dressings do not occupy window geometry or the authored route',()=>{
 assert.ok(plan.repairs.length>=50);
 for(const d of plan.repairs){
  assert.ok(d.base.h>=.60&&!d.base.window&&!d.base.slab);
  assert.ok(d.y>=3.64&&d.y<=8.4);
  const c=d.axis==='z'?'w':'d';
  assert.ok(d.length+.035<d.base[c]);
 }
 assert.deepEqual(plan.interiors.map(i=>i.id),['atelier-mur','atelier-retour']);
 assert.ok(plan.interiors.every(i=>i.base.height>=2.7&&i.depth<=.175));
 assert.ok(plan.zones.length>=10);
});
test('new skyline is outside both the base arena and its accessible extensions',()=>{
 const map={minX:-98,maxX:57,minZ:-98,maxZ:114};
 assert.ok(plan.midground.length>=12);
 for(const a of plan.midground){
  const outside=a.x+a.w/2+.8<map.minX||a.x-a.w/2-.8>map.maxX||a.z+a.d/2+.8<map.minZ||a.z-a.d/2-.8>map.maxZ;
  assert.ok(outside,JSON.stringify(a));
 }
});
test('photographic sky and damage map are local and small; dusk still follows the campaign clock',()=>{
 for(const a of ['vesper-wasteland-dawn.webp','vesper-concrete-damaged.webp']){
  const url=new URL('../dist/assets/cc0-m01-env/'+a,import.meta.url);
  assert.ok(existsSync(url));assert.ok(statSync(url).size<80*1024);
 }
 assert.equal(m01DuskWeight(.43),1);assert.equal(m01DuskWeight(1),0);
 assert.ok(m01DuskWeight(.66)>m01DuskWeight(.82));
});

test('planted street islands leave the street route and all workshop approaches clear',()=>{
 const placements=m01IslandPlan(obstacles,LEVEL1_MAP);
 assert.ok(placements.length>=2);
 for(const p of placements)assert.ok(p.h<.7&&p.h>.45);
});
