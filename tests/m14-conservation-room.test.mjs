import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {OLD_CONSERVATION_FURNITURE,CONSERVATION_ASSETS,attachM14Conservation,conservationCollisions} from '../dist/m14-conservation-room.js';
test('conservation replaces the old cabinet with two runs and leaves an unobstructed central path',()=>{
 const room=L.chapterSpaces().rooms.find(r=>r.id==='s14-data-0'),cols=L.buildCollisions();
 assert.equal(cols.filter(c=>c.id?.startsWith(OLD_CONSERVATION_FURNITURE)).length,0);
 assert.equal(cols.filter(c=>c.id?.startsWith('m14-conservation-')).length,conservationCollisions().length);
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x-1.6,z:room.door.z,elevation:32});
  for(let i=0;i<70;i++)moveInArena(p,.1,0,.46,cols);
  assert.ok(p.x>room.x+1.5,id);assert.equal(g.surfaceHeight(p.x,p.z,0,32.01),32);
  for(let i=0;i<70;i++)moveInArena(p,-.1,0,.46,cols);
  assert.ok(p.x<room.door.x-1.4,id);
 }
 assert.equal(L.HOLDS['data-copy'],25);
});
test('both conservation profiles load one model and fall back safely',async()=>{
 const root=new T.Group(),stats=[];
 for(const compact of [false,true]){
  const url=CONSERVATION_ASSETS[+compact],bytes=Uint8Array.from(await readFile(url)).buffer;
  const r=attachM14Conservation(T,root,{compact,fetchImpl:async request=>{assert.equal(request,url);return {ok:true,arrayBuffer:async()=>bytes};}});
  assert.equal(await r.ready,true);
  const s=r.stats();assert.equal(s.draws,5);stats.push(s);
  for(const name of ['tan','paper','slate'])assert.ok(root.children[0].children.some(o=>o.name==='Conservation / '+name));
  r.dispose();assert.equal(root.children.length,0);
 }
 assert.ok(stats[1].bytes/stats[0].bytes<.7&&stats[1].triangles/stats[0].triangles<.7);
 const b=attachM14Conservation(T,root,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(b.stats().mode,'native');b.dispose();
});
