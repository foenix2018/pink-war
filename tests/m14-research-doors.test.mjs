import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createM14Mission} from '../dist/m14-mission.js';
import {RESEARCH_DOOR_ASSET,createM14ResearchDoors,researchDoorPositions} from '../dist/m14-admin-doors.js';

const lab=L.ROOMS.find(r=>r.id==='lab');
const mats=()=>Object.fromEntries(['steel','dark','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
test('Research has four usable doors matching the continuous slab, including both sides of each opening',()=>{
 const doors=researchDoorPositions(lab),cols=L.buildCollisions();
 assert.equal(doors.length,4);
 assert.equal(cols.filter(p=>p.id?.startsWith('m14-lab-')).length,16);
 for(const d of doors){
  for(const direction of [-1,1]){
   const g=new ArenaGame(cols,()=>.4,L.createTraversal(),'ghju'),p=g.player;
   p.x=d.x+d.nx*direction*1.6;p.z=d.z+d.nz*direction*1.6;p.elevation=d.y;
   for(let i=0;i<36;i++)moveInArena(p,-d.nx*direction*.10,-d.nz*direction*.10,.46,cols);
   assert.ok((d.x-p.x)*d.nx*direction+(d.z-p.z)*d.nz*direction>1.3,d.face);
  }
 }
});

test('both saved characters can ascend the ramp and reach the original neural scan',()=>{
 const cols=L.buildCollisions(),stage=L.INTERACTIONS.findIndex(s=>s.id==='lab');
 for(const characterId of ['ghju','lylu']){
  let value=JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(s=>s.id)});
  const storage={getItem:()=>value,setItem:(_,v)=>{value=v;},removeItem(){}};
  const g=new ArenaGame(cols,()=>.4,L.createTraversal(),characterId);
  const make=()=>createM14Mission({game:g,characterId,storage,campaign:true});
  const m=make();m.start({resume:true});
  for(let i=0;i<100&&g.player.x>-99.95;i++)moveInArena(g.player,-.106,0,.46,cols);
  for(let i=0;i<1500&&g.player.z>=-50;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(g.player.z<-49.9&&g.player.elevation>31.5);
  m.update();assert.ok(m.alive('lab')>0);
  for(const e of g.enemies.filter(e=>e.m14Group==='lab'))e.hp=0;
  m.update();assert.equal(m.stageId,'lab-scan');
  for(let i=0;i<450&&g.player.z>=-63.45;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  for(let i=0;i<450&&g.player.x<-91.45;i++)moveInArena(g.player,.106,0,.46,cols);
  for(let i=0;i<45;i++)moveInArena(g.player,0,-.106,.46,cols);
  m.update();
  for(const e of g.enemies.filter(e=>e.m14Group==='lab-scan'))e.hp=0;
  assert.equal(m.interact()?.id,'lab-scan');
  g.time+=m.hold.total+.1;m.update();assert.equal(m.stageId,'data');
  const next=make();next.start({resume:true});assert.ok(next.done.includes('lab-scan'));
  assert.equal(g.player.x,L.STAGES.find(s=>s.id==='data').checkpoint.x);
  for(let i=0;i<22;i++)moveInArena(g.player,0,.106,.46,cols);
  assert.ok(g.player.z>-66);
 }
});

test('the Research shell uses five instanced material batches with an exact budget and native fallback',async()=>{
 const root=new T.Group();
 const model=Uint8Array.from(await readFile(RESEARCH_DOOR_ASSET)).buffer;
 const art=createM14ResearchDoors(T,root,mats(),lab,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>model})});
 assert.equal(await art.ready,true);assert.equal(art.stats().batches,5);
 assert.equal(art.stats().doors,4);assert.ok(art.stats().triangles<2700&&art.stats().bytes<26000);
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.y>=lab.height-.001&&b.max.y<=lab.height+lab.h+.001);
 assert.ok(b.max.z-lab.z<lab.d/2+.68&&lab.z-b.min.z<lab.d/2+.68);
 art.dispose();assert.equal(root.children.length,0);
 const fallback=createM14ResearchDoors(T,root,mats(),lab,{fetchImpl:async()=>({ok:false})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().mode,'native');fallback.dispose();
});
