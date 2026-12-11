import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createM13DoorController,mountM13Doors} from '../dist/m13-motor-doors.js';

test('doors: all four cardinal openings of the three main buildings have leaves fitted to the floor',()=>{
 const d=createM13DoorController(L.ROOMS,L.Y);
 assert.equal(d.sites.length,12);assert.equal(d.colliders.length,24);
 for(const site of d.sites){
  for(const sign of [-1,1])assert.ok(L.baseInside(site.x+sign*site.nx,site.z+sign*site.nz));
  const pair=d.colliders.filter(c=>c.id.startsWith('porte-'+site.id+'-'));
  assert.equal(pair.length,2);
  assert.ok(pair.some(c=>Math.hypot(site.x-c.x,site.z-c.z)<2.02));
 }
});
test('doors: closed leaves stop movement; approaching from either side opens a real passage with no new nav barrier',()=>{
 for(const a of [-1,1]){
  const d=createM13DoorController(L.ROOMS,L.Y),s=d.sites.find(p=>p.id==='archives-est'),base=L.buildCollisions();
  const g=new ArenaGame([...base,...d.colliders],()=>.5,L.createTraversal(),'ghju'),nav=new ArenaGame(base,()=>.5,L.createTraversal(),'ghju');
  assert.deepEqual(g.navigation.solid,nav.navigation.solid);
  const c={x:s.x+a*1.1,z:s.z,elevation:s.y,bodyHeight:1.75};
  moveInArena(c,-a*2.2,0,.52,d.colliders);assert.ok((c.x-s.x)*a>0);
  const actor={x:s.x+a*5,z:s.z,elevation:s.y};
  for(let i=0;i<9;i++)d.update(.05,[actor]);
  assert.equal(s.open,1);
  moveInArena(c,-a*2.2,0,.52,d.colliders);assert.ok((c.x-s.x)*a<0);
  for(let i=0;i<30;i++)d.update(.10,[]);assert.equal(s.open,0);
 }
});
test('doors: low-cost Blender batches match physical travel and fallback remains renderable',async()=>{
 const root=new T.Group(),d=createM13DoorController(L.ROOMS,L.Y),mats={dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const buffer=Uint8Array.from(await readFile(new URL('../dist/assets/m13/motor-doors.pwm.gz',import.meta.url))).buffer;
 const a=mountM13Doors(T,root,d,mats,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,6);assert.ok(a.stats().bytes<15500);
 d.update(0,[{x:-18,z:12,elevation:8}]);a.sync();
 const o=root.getObjectByName('Vantaux / shell'),p=new T.Vector3(),mat=new T.Matrix4(),i=d.sites.findIndex(p=>p.id==='archives-est')*2;
 o.getMatrixAt(i,mat);p.setFromMatrixPosition(mat);assert.ok(Math.abs(p.x-d.colliders[i].x)<.001);assert.ok(Math.abs(p.z-d.colliders[i].z)<.001);
 a.dispose();assert.equal(root.children.length,0);
 const b=mountM13Doors(T,root,d,mats,{fetchImpl:async()=>({ok:false})});assert.equal(await b.ready,false);assert.equal(b.stats().mode,'native');assert.equal(b.stats().batches,2);b.dispose();
});
test('doors: the compact asset halves the geometry budget without changing the route',async()=>{
 const root=new T.Group(),d=createM13DoorController(L.ROOMS,L.Y),mats={dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const buffer=Uint8Array.from(await readFile(new URL('../dist/assets/m13/motor-doors-compact.pwm.gz',import.meta.url))).buffer;
 const a=mountM13Doors(T,root,d,mats,{compact:true,fetchImpl:async url=>({ok:url.pathname.endsWith('-compact.pwm.gz'),arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.equal(a.stats().doors,12);assert.ok(a.stats().triangles<16000);assert.ok(a.stats().bytes<7500);a.dispose();
});
test('doors: checkpoint refresh keeps the same collider references for both campaign characters',async()=>{
 const {createM13Mission}=await import('../dist/m13-mission.js');
 for(const characterId of ['ghju','lylu']){
  const d=createM13DoorController(L.ROOMS,L.Y),g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),characterId);
  let live;
  const mission=createM13Mission({game:g,characterId,storage:null,hooks:{extendObstacles:base=>[...base,...d.colliders],setObstacles:cols=>{live=cols;}}});
  mission.start();
  const leaf=d.colliders[0],x0=leaf.x;
  assert.ok(live.includes(leaf));assert.equal(g.obstacles,live);
  d.update(0,[{x:d.sites[0].x,z:d.sites[0].z,elevation:L.Y}]);assert.notEqual(leaf.x,x0);
  mission.restoreCheckpoint();assert.ok(live.includes(leaf));assert.equal(g.obstacles,live);assert.equal(mission.stage,0);
 }
});
