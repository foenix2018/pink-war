import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {WALL_DISPLAY_ASSET,createM14WallDisplays,planM14WallDisplays,paintResearchScreen} from '../dist/m14-wall-displays.js';

const plan=L.chapterSpaces(),walls=[...L.WALLS,...plan.walls],positions=planM14WallDisplays(plan,L.WALLS);
const mats=()=>({dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()});
test('all three screen brackets are on solid wall spans, not openings or walkways',()=>{
 assert.deepEqual(positions.map(q=>q.id),['optics','samples','overview']);
 for(const p of positions){
  const w=walls.find(w=>w.id===p.wall),axis=Math.abs(Math.sin(p.yaw))>.5?'x':'z';
  if(axis==='x'){
   assert.equal(p.x,w.x+w.w/2);assert.ok(Math.abs(p.z-w.z)+1.52*p.scale<w.d/2);
  }else{
   assert.equal(p.z,w.z+w.d/2);assert.ok(Math.abs(p.x-w.x)+1.52*p.scale<w.w/2);
  }
  assert.ok(p.y-.755*p.scale>w.y+1.35);
  assert.ok(p.y+.755*p.scale<w.y+w.h);
  assert.ok(p.y-1.6*p.scale>w.y);
  assert.ok(.262*p.scale<.30);
  assert.ok(L.GUIDES.flat().every(g=>Math.hypot(g.x-p.x,g.z-p.z,2*(g.y-w.y))>2.2));
 }
});
test('render reuse, restrained state updates and native asset fallback',async()=>{
 const root=new T.Group(),raw=Uint8Array.from(await readFile(WALL_DISPLAY_ASSET)).buffer;
 const art=createM14WallDisplays(T,root,mats(),positions,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>raw})});
 assert.equal(await art.ready,true);assert.equal(art.stats().batches,7);
 assert.ok(art.stats().bytes<14000&&art.stats().triangles<1350);
 assert.equal(art.stats().state,'standby');
 art.setState(false,true);assert.equal(art.stats().state,'scan');
 art.setState(true,false);assert.equal(art.stats().state,'complete');
 assert.ok(root.children[0].children.every(o=>!o.isLight));
 art.dispose();assert.equal(root.children.length,0);
 const fallback=createM14WallDisplays(T,root,mats(),positions,{fetchImpl:async()=>({ok:false})});
 assert.equal(await fallback.ready,false);assert.equal(fallback.stats().batches,4);fallback.dispose();
});
test('all three panels label their function without spoiling later human identities',()=>{
 for(const p of positions){
  const log=[],ctx=new Proxy({}, {get:(_,p)=>p==='fillText'?(v=>log.push(v)):(()=>{}),set:()=>true});
  paintResearchScreen(ctx,p.id,'scan');
  assert.ok(log.includes('SCAN EN COURS'));
  assert.ok(log.every(s=>!/Gabrielle|Carla|Car-14|Gab-1/i.test(s)));
 }
});
