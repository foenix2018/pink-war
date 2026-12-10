import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M12_WRECKS,m12WreckColliders} from '../dist/m12-breach-wrecks-plan.js';
import {createM12BreachWrecks,M12_WRECK_MODEL} from '../dist/m12-breach-wrecks.js';
import {buildCollisions,nearRoute,walkSurfaces} from '../dist/m12-layout.js';

test('the fire sources and their collisions occupy real deck, outside the main travel lane',()=>{
 const solids=buildCollisions();
 for(const [i,s] of M12_WRECKS.entries()){
  const body=m12WreckColliders()[i],c=Math.cos(s.yaw),v=Math.sin(s.yaw);
  assert.ok(solids.some(o=>o.kind===body.kind&&o.x===body.x&&o.z===body.z));
  for(const a of [-s.span,s.span])for(const b of [-s.depth,s.depth]){
   const x=s.x+a*c+b*v,z=s.z-a*v+b*c;
   assert.ok(walkSurfaces(x,z).some(f=>f.height===s.y));
   assert.ok(!nearRoute(x,z,s.y,2.50));
  }
 }
 for(const [x,z] of [[63,-21],[-130,-25]])assert.equal(walkSurfaces(x,z).length,0);
});

for(const compact of [false,true])test('wrecks, hearths and smoke return to the same grounded scene, compact='+compact,async()=>{
 const root=new T.Group(), lights=[], f=createM12BreachWrecks(T,root,{
  compact,makeFlameMap:()=>new T.Texture(),smokeMap:new T.Texture(),
  fetchImpl:async()=>new Response(await readFile(M12_WRECK_MODEL)),
  light:(x,y,z,color,intensity)=>{const a={x,y,z,color,intensity};lights.push(a);return a;}
 });
 await f.ready;
 const info=f.stats();
 assert.equal(info.mode,'blender');assert.equal(info.batches,4);assert.ok(info.triangles<4000&&info.bytes<55000);
 assert.equal(info.particles,compact?12:21);
 const first=M12_WRECKS[0];f.update(2,{x:first.x,z:first.z});
 const flames=f.group.children.filter(o=>o.isSprite&&o.material.alphaTest>0);
 const nearest=flames.filter(o=>Math.abs(o.position.x-first.x)<.7&&Math.abs(o.position.z-first.z)<.7);
 assert.equal(nearest.length,compact?2:3);
 assert.ok(nearest.every(o=>o.visible&&Math.abs(o.position.y-first.y-.144)<.001));
 assert.ok(f.group.children.filter(o=>o.isSprite&&o.material.alphaTest===0&&o.visible).every(o=>o.position.y>=first.y+.45));
 assert.ok(lights[0].intensity>0);
 f.update(3,{x:200,z:200});assert.ok(lights.every(o=>o.intensity===0));
 assert.ok(f.group.children.filter(o=>o.isSprite).every(o=>!o.visible));
 f.dispose();assert.equal(root.children.length,0);
});
