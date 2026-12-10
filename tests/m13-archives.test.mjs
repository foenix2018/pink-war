import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS} from '../dist/m13-layout.js';
import {archiveFixturePlan,createM13Archives} from '../dist/m13-archives.js';

const room=ROOMS.find(r=>r.id==='archives'),Y=8;
const asset=await readFile(new URL('../dist/assets/m13/archives.pwm.gz',import.meta.url));
const make=(ok=true)=>{
 const root=new T.Group(),mats={dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()},lights=[];
 const feature=createM13Archives(T,root,room,Y,mats,{fetchImpl:async()=>({ok,arrayBuffer:async()=>Uint8Array.from(asset).buffer}),
  light:(x,y,z,color,intensity,distance)=>{const a={x,y,z,color,intensity,distance};lights.push(a);return a;}});
 return {root,feature,lights};
};
test('archives: door stays clear and new fixtures are fitted to actual wall panels and ceiling joists',()=>{
 const {wall,lamp}=archiveFixturePlan(room,Y);
 assert.equal(wall.length,2);
 for(const p of wall){
  const w=WALLS.find(w=>w.id.startsWith('archives-ew-1-')&&Math.abs(w.z-p.z)<w.d/2);
  assert.ok(w);
  assert.ok(p.x-.105<w.x+w.w/2);
  assert.ok(Math.abs(p.z-room.z)-2.38>5.61);
  assert.ok(Math.abs(p.z-w.z)+2.38<w.d/2);
 }
 for(const p of lamp){
  assert.equal((p.x-(room.x-room.w/2+1))%4,0);
  assert.ok(p.y+1.302>=Y+room.h-.35&&p.y+1.302<Y+room.h);
  assert.ok(p.y-.14>Y+5);
 }
});
test('archives: seven batched materials, real asset below budget, connected progression and cleanup',async()=>{
 const {root,feature,lights}=make();
 assert.equal(await feature.ready,true);
 const s=feature.stats();assert.equal(s.mode,'blender');assert.equal(s.batches,7);assert.ok(s.bytes<14000);assert.ok(s.triangles<6500);
 assert.equal(lights.length,8);
 feature.update(['archives']);assert.equal(feature.stats().state,'consultation');
 feature.update(['archives','archive-exit']);assert.equal(feature.stats().state,'libre');
 feature.update([]);assert.equal(feature.stats().state,'restreint');
 feature.dispose();assert.equal(root.children.length,0);assert.ok(lights.every(l=>l.intensity===0));
});
test('archives: missing art never removes illumination or prevents loading',async()=>{
 const {feature,lights}=make(false);
 assert.equal(await feature.ready,false);
 assert.equal(feature.stats().mode,'native');assert.equal(feature.stats().batches,2);
 assert.ok(lights.every(l=>l.intensity>0));feature.dispose();
});
