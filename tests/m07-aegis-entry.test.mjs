import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight} from '../dist/foret.js';
import {m07GateLane,m07GateLaneClear,buildM07AegisEntry,makeGateApron} from '../dist/m07-aegis-entry.js';
import {moveInArena} from '../dist/game-logic.js';
import {buildCollisions,createTraversal,START} from '../dist/m07-layout.js';

test('AEGIS entrance route remains open in both directions from the original start',()=>{
 const obs=buildCollisions(),walk=createTraversal();
 assert.equal(START.z,94);
 for(const sign of [-1,1]){
  const from=sign===1?73:94,to=sign===1?94:73;
  const p={x:m07GateLane(from).x,z:from,grounded:true,elevation:0};
  for(let z=from;sign*z<=sign*to;z+=.10*sign){
   const {x}=m07GateLane(z);p.elevation=walk.height(p.x,p.z);
   moveInArena(p,x-p.x,z-p.z,.55,obs);
   assert.ok(Math.hypot(p.x-x,p.z-z)<.11);
  }
 }
});
test('ground-level entry materials are bounded and drain grates sit outside the central walking lane',async()=>{
 const geometry=new T.PlaneGeometry(200,200,140,140).rotateX(-Math.PI/2),p=geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,terrainHeight(p.getX(i),p.getZ(i)));
 const terrain=new T.Mesh(geometry);
 const entry=buildM07AegisEntry(T,new T.Scene(),[[-100,84.7],[-70,90],[-40,97],[-10,104]],terrain,{low:true,loader:{load(_f,done){done(new T.Texture());}}});
 assert.ok((await entry.ready).every(Boolean));assert.equal(entry.stats.drains,8);
 assert.equal(entry.stats.thresholdPanels,5);assert.equal(entry.stats.batches,6);
 assert.ok(entry.stats.triangles<4700);
 for(const d of entry.openings){
  assert.ok(!m07GateLaneClear(d.x,d.z));
  assert.ok(Math.abs(d.top-terrainHeight(d.x,d.z))<.15);
 }
});
test('the open gateway has no rail or bar spanning the play lane',async()=>{
 const {m07PerimeterParts}=await import('../dist/mid-campaign-cover-shapes.js');
 const lane=m07GateLane(82);
 for(const p of m07PerimeterParts(terrainHeight)){
  if(Math.abs(p.z-82)>.20)continue;
  const half=p.w/2;
  assert.ok(p.x+half<lane.x-lane.half||p.x-half>lane.x+lane.half);
 }
});
test('the concrete threshold touches the terrain without vertical plate sides',()=>{
 const strip=makeGateApron(T,terrainHeight);
 assert.equal(strip.length,5);
 for(const g of strip){
  const p=g.attributes.position,n=g.attributes.normal;
  for(let i=0;i<p.count;i++){
   const h=p.getY(i)-terrainHeight(p.getX(i),p.getZ(i));
   assert.ok(h>=.0099&&h<=.0251,JSON.stringify({h}));
   assert.ok(n.getY(i)>.75);
  }
  g.dispose();
 }
});
