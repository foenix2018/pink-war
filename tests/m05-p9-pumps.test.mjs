import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {P9_PUMP_FINISH,buildP9Pump,updateP9PumpDrive} from '../dist/m05-p9-pumps.js';
import {buildCollisions,roomAt} from '../dist/ligne9-layout.js';

test('Three P9 pumps keep the authored layout; their static details fit the original collision footprints',()=>{
 const pumps=buildCollisions().filter(o=>o.kind==='pump');
 assert.deepEqual(pumps.map(({x,z})=>[x,z]),[[-86,26],[-86,36],[-86,46]]);
 for(const pump of pumps)assert.equal(roomAt(pump.x,pump.z),'pompes');
 const M=Object.fromEntries(['steel','dark','plate','black','rust'].map(k=>[k,new T.MeshStandardMaterial()]));
 const tiers=[true,false].map(low=>buildP9Pump(T,M,{low}));
 assert.equal(P9_PUMP_FINISH.length,10);
 for(const {group,stats} of tiers){
  assert.equal(stats.staticDraws,5);
  assert.equal(group.children.length,stats.staticDraws);
  const a=new T.Box3().setFromObject(group);
  assert(a.min.x>=-2.4&&a.max.x<=2.4&&a.min.z>=-2.4&&a.max.z<=2.4);
  assert(a.min.y>=.375&&a.max.y<4.64);
  for(const {geometry:g} of group.children)assert(g.index.count>g.attributes.position.count);
 }
 assert(tiers[0].stats.triangles<tiers[1].stats.triangles);
});
test('P9 rotors ease into speed and stillness; stationary updates do not write to transforms or colour',()=>{
 const run=(target,state,steps,reduced=false)=>{
  for(let i=0;i<steps;i++)state=updateP9PumpDrive([p],state,target,1/60,reduced);
  return state;
 };
 let changes=0,poses=0;
 const tracked=(label)=>({set x(x){assert(Number.isFinite(x),label);poses++;}});
 const p={cap:{rotation:{y:0}},indicator:{material:{color:{setHex(){changes++;}}},position:tracked('position'),scale:tracked('scale')}};
 let s=run(0,0,600);
 assert.deepEqual([s,changes,poses,p.cap.rotation.y],[0,1,2,0]);
 s=run(.45,s,1600);assert.equal(s,.45);assert(changes===2);
 s=run(1,s,1600);assert.equal(s,1);assert(changes===3);
 const angle=p.cap.rotation.y;
 s=run(0,s,1800,true);assert.equal(s,0);assert(changes===5);assert.equal(p.cap.rotation.y,angle);
 const settled=[changes,poses];run(0,0,600);assert.deepEqual([changes,poses],settled);
});
