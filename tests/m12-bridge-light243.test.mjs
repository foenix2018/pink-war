import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ROAD_DECKS,ROAD_RAILS} from '../dist/m12-layout.js';
import {planEvacRailLights} from '../dist/m12-evac-guidance.js';
import {planBridgeEmitters243,bridgeMapProfile243,loadBridgeSteel243,bindBridgeSteel243} from '../dist/m12-bridge-light-v243.js';
test('Every real light is attached to a preexisting lens and aimed inside the span',()=>{
 const fixtures=planEvacRailLights(ROAD_DECKS,ROAD_RAILS), plan=planBridgeEmitters243(fixtures);
 assert.ok(plan.length>=14);assert.deepEqual(new Set(plan.map(r=>r.fixture.index)),new Set([31,32,33]));
 assert.equal(new Set(plan.map(o=>o.position.join(','))).size,plan.length);
 for(const {fixture:f,position:[x,y,z],intensity,distance} of plan){
  const u=[x-f.x,z-f.z];assert.ok(Math.abs(Math.hypot(...u)-.165)<1e-8);
  assert.ok(Math.abs(y-f.y-.589)<1e-8);
  assert.ok(u[0]*f.into[0]+u[1]*f.into[2]>.164);
  assert.ok(intensity>0&&distance<=9);
 }
});
test('Phone maps buy three-quarters less texture area and reuse the same material texture slots',()=>{
 assert.equal(bridgeMapProfile243(true),256);assert.equal(bridgeMapProfile243(false),512);
 const sizes=n=>['usure','relief'].reduce((s,k)=>s+readFileSync(new URL('../dist/assets/m12/refit243/acier-'+k+'-'+n+'.jpg',import.meta.url)).length,0);
 assert.ok(sizes(256)<sizes(512)*.35);
 for(const deck of [true,false]){
  const m={color:{setHex(){}},emissive:{setHex(){}},normalScale:{set(){}},map:{id:'initial'}};
  const map={id:'worn'},normalMap={id:'etched'};
  bindBridgeSteel243(m,{map,normalMap},{deck});
  assert.equal(m.emissiveMap,m.map);assert.equal(m.normalMap,normalMap);
  bindBridgeSteel243(m,{map:null,normalMap:null},{deck});assert.equal(m.map,map);
 }
});
test('Failed network textures retain native textured materials, without leaking texture handles',async()=>{
 const json=await loadBridgeSteel243({},{
  loader:{load(_url,_ok,_progress,no){no(new Error('404'));}},
  compact:true,keep(){assert.fail('no texture should be retained');},disposed:()=>false
 });
 assert.deepEqual(json,{normalMap:null,map:null,size:256});
});
