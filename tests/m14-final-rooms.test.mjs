import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {M14_FINAL_ROOMS,attachM14FinalRooms,m14FinalRoomCollisions} from '../dist/m14-final-rooms.js';
test('the five furnished annexes keep their real doorways usable in both directions',()=>{
 const cols=L.buildCollisions(),spaces=L.chapterSpaces();
 assert.equal(cols.filter(p=>p.id?.startsWith('m14-final-')).length,m14FinalRoomCollisions().length);
 for(const s of M14_FINAL_ROOMS){
  assert.ok(!cols.some(p=>p.id?.startsWith(s.old)));
  const d=spaces.doors.find(p=>p.id===s.old.replace('-furn','-door')),nx=d.axis==='z'?d.side:0,nz=d.axis==='x'?d.side:0;
  for(const id of ['ghju','lylu']){
   const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
   Object.assign(p,{x:d.x+nx*1.35,z:d.z+nz*1.35,elevation:s.y});
   for(let j=0;j<29;j++)moveInArena(p,-nx*.10,-nz*.10,.46,cols);
   assert.ok((d.x-p.x)*nx+(d.z-p.z)*nz>1.25,s.key+' '+id);
   assert.equal(g.surfaceHeight(p.x,p.z,0,s.y+.012),s.y);
   for(let j=0;j<29;j++)moveInArena(p,nx*.10,nz*.10,.46,cols);
   assert.ok((p.x-d.x)*nx+(p.z-d.z)*nz>1.25,s.key+' '+id);
  }
 }
});
test('all five Blender annex sets are bounded and untangle independent loading and fallback',async()=>{
 const root=new T.Group();
 const a=attachM14FinalRooms(T,root,{fetchImpl:async url=>{
  if(url.pathname.endsWith('final-aid.pwm.gz'))return {ok:false};
  const b=Uint8Array.from(await readFile(url));return {ok:true,arrayBuffer:async()=>b.buffer};
 }});
 assert.deepEqual(await a.ready,[true,true,true,false,true]);
 for(const [k,s] of Object.entries(a.stats())){
  if(k==='aid')assert.equal(s.mode,'native');else assert.ok(s.triangles<4200&&s.bytes<50000);
 }
 a.dispose();assert.equal(root.children.length,0);
});
