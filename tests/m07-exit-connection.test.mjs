import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight} from '../dist/foret.js';
import {m07ExitLane,m07ExitLaneContains,makeM07ExitLane,buildM07ExitConnection} from '../dist/m07-exit-connection.js';
import {buildCollisions,createTraversal,EXIT} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {m07PlantOnHardscape} from '../dist/m07-masonry.js';
test('the marked route is actually walkable through the gate and the open span, in both directions',()=>{
 const boxes=buildCollisions(),g=createTraversal();
 for(const sign of [1,-1]){
  const start=sign===1?31.05:54.03,end=sign===1?54.03:31.05;
  const p={...m07ExitLane(start),grounded:true,elevation:0};
  for(let z=start;sign*z<=sign*end;z+=sign*.07){
   const a=m07ExitLane(z);
   p.elevation=g.height(p.x,p.z);moveInArena(p,a.x-p.x,z-p.z,.55,boxes);
   assert.ok(Math.hypot(p.x-a.x,p.z-z)<.085,JSON.stringify({p,a}));
  }
  if(sign===1)assert.ok(Math.hypot(p.x-EXIT.x,p.z-EXIT.z)<.20);
  else assert.ok(p.x>66&&p.x<76&&p.z<31.16);
 }
});
test('grass only clears the actual apron, the finished strip lies on the underlying grade',async()=>{
 for(const z of [31.3,32,34,40,47,51,54]){
  const q=m07ExitLane(z);assert.ok(m07ExitLaneContains(q.x,z)&&m07PlantOnHardscape(q.x,z));
  assert.equal(m07ExitLaneContains(q.x+q.half+.2,z),false);
 }
 const w=makeM07ExitLane(T,terrainHeight,{low:true}),pos=w.attributes.position;
 for(let i=0;i<pos.count;i++){
  const y=pos.getY(i)-terrainHeight(pos.getX(i),pos.getZ(i));assert.ok(y>-.070&&y<.050);
 }
 assert.equal(w.groups.length,2);
 const loader={load(u,ok){ok(new T.Texture());}};
 const r=buildM07ExitConnection(T,new T.Scene(),terrainHeight,{low:true,loader});await r.ready;
 assert.equal(r.stats.batches,5);assert.ok(r.stats.triangles<2500);
});
test('the forest lane feathers into the live terrain and leaves its core opaque',()=>{
 for(const low of [true,false]){
  const g=makeM07ExitLane(T,terrainHeight,{low}),colors=g.attributes.color,w=low?11:15;
  assert.equal(colors.itemSize,4);
  const mid=Math.floor(colors.count/w/2)*w;
  assert.ok(colors.getW(mid)<.04);
  assert.ok(colors.getW(mid+Math.floor(w/2))>.97);
  assert.ok(colors.getW(colors.count-1)<.001);
 }
});
