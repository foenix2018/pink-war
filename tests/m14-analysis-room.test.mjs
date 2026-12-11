import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {LAB_ANALYSIS,analysisRoomCollisions} from '../dist/m14-analysis-room.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
test('the analysis bench and case furniture leave the real doors and both characters’ access clear',()=>{
 const room=L.chapterSpaces().rooms.find(r=>r.id==='s14-lab-0'),cols=L.buildCollisions();
 assert.equal(cols.filter(c=>c.id?.startsWith('m14-analysis-')).length,analysisRoomCollisions().length);
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x+1.6,z:room.door.z,elevation:32});
  for(let i=0;i<55;i++)moveInArena(p,-.1,0,.46,cols);
  assert.ok(p.x<room.door.x-3.6,id);
  for(let i=0;i<10;i++)moveInArena(p,0,-.1,.46,cols);
  assert.ok(p.z<room.door.z-.8,id);
  assert.equal(g.surfaceHeight(p.x,p.z,0,32.01),32);
  for(let i=0;i<10;i++)moveInArena(p,0,.1,.46,cols);
  for(let i=0;i<55;i++)moveInArena(p,.1,0,.46,cols);
  assert.ok(p.x>room.door.x+1.4,id);
 }
 assert.equal(L.HOLDS['lab-scan'],22);
});
test('analysis instruments load within budget and follow rather than duplicate the existing scan',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['steel','dark','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.analysis.asset)).buffer;
 const a=createAdminDevice(T,root,mats,'analysis',LAB_ANALYSIS,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 const s=a.stats();assert.equal(s.batches,6);assert.ok(s.triangles<4900&&s.bytes<57000);
 for(const [done,ready,hold,state] of [[false,false,false,'waiting'],[false,true,false,'ready'],[false,true,true,'scanning'],[true,true,false,'complete']]){
  a.setState(done,ready,hold);assert.equal(a.stats().state,state);
 }
 a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 const b=createAdminDevice(T,root,mats,'analysis',LAB_ANALYSIS,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(fallback.visible,true);b.dispose();
});
