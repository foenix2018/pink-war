import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {OLD_FIBRE_FURNITURE,FIBRE_ASSETS,attachM14Fibre,fibreRoomCollisions} from '../dist/m14-fibre-room.js';
test('the three bays and service shelf preserve bidirectional entrance and service access',()=>{
 const room=L.chapterSpaces().rooms.find(r=>r.id==='s14-locks-0'),cols=L.buildCollisions();
 assert.equal(cols.filter(c=>c.id?.startsWith(OLD_FIBRE_FURNITURE)).length,0);
 assert.equal(cols.filter(c=>c.id?.startsWith('m14-fibre-')).length,fibreRoomCollisions().length);
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x,z:room.door.z-1.6,elevation:44});
  for(let i=0;i<60;i++)moveInArena(p,0,.1,.46,cols);
  assert.ok(p.z>room.door.z+4.0,id);
  assert.equal(g.surfaceHeight(p.x,p.z,0,44.01),44);
  for(let i=0;i<60;i++)moveInArena(p,0,-.1,.46,cols);
  assert.ok(p.z<room.door.z-1.4,id);
 }
});
test('both Blender profiles stay within budget and statuses are isolated per channel',async()=>{
 const root=new T.Group(),reports=[];
 for(const compact of [false,true]){
  const bytes=Uint8Array.from(await readFile(FIBRE_ASSETS[+compact])).buffer;
  const r=attachM14Fibre(T,root,{compact,fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
  assert.equal(await r.ready,true);
  r.setChannel('B',true);
  const s=r.stats();reports.push(s);
  assert.deepEqual(s.channels,{A:'relié',B:'isolé',C:'relié'});assert.equal(s.draws,6);
  r.setChannel('B',false);assert.equal(r.stats().channels.B,'relié');
  r.dispose();assert.equal(root.children.length,0);
 }
 assert.ok(reports[1].triangles<reports[0].triangles);assert.ok(reports[1].bytes<reports[0].bytes);
 const b=attachM14Fibre(T,root,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(b.stats().mode,'native');b.dispose();
});
