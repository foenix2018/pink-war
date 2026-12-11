import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {AEGIS_BRIEFING,OLD_BRIEFING_FURNITURE,aegisBriefingCollisions} from '../dist/m14-coordination.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
test('briefing room table and chairs leave a full path from the door around the table',()=>{
 const room=L.chapterSpaces().rooms.find(r=>r.id==='s14-transfer-1'),cols=L.buildCollisions();
 assert.equal(cols.filter(c=>c.id?.startsWith(OLD_BRIEFING_FURNITURE)).length,0);
 assert.equal(cols.filter(c=>c.id?.startsWith('m14-briefing-')).length,aegisBriefingCollisions().length);
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x-1.6,z:room.door.z,elevation:44});
  const steps=(x,z)=>{for(let n=0;n<115;n++){
    const dx=x-p.x,dz=z-p.z;
    if(Math.hypot(dx,dz)<.17)return;
    moveInArena(p,Math.sign(dx)*Math.min(.07,Math.abs(dx)),Math.sign(dz)*Math.min(.07,Math.abs(dz)),.46,cols);
  }assert.fail(id+' '+[x,z,p.x,p.z]);};
  steps(116.3,29.68);steps(116.3,27.50);steps(120.9,27.50);steps(120.9,29.68);
  assert.equal(g.surfaceHeight(p.x,p.z,0,44.01),44);
  steps(120.9,27.50);steps(116.3,27.50);steps(116.3,29.68);steps(room.door.x-1.6,29.68);
 }
});
test('wall status instrument stays within budget, and follows the completed mission gates',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['steel','dark','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.briefing.asset)).buffer;
 const a=createAdminDevice(T,root,mats,'briefing',AEGIS_BRIEFING,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 const s=a.stats();assert.equal(s.batches,6);assert.ok(s.triangles<3200&&s.bytes<33500);
 for(const [done,sent,reached,state] of [[false,false,false,'waiting'],[false,false,true,'linked'],[false,true,true,'evacuation'],[true,true,true,'complete']]){
  a.setState(done,sent,reached);assert.equal(a.stats().state,state);
 }
 a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 const b=createAdminDevice(T,root,mats,'briefing',AEGIS_BRIEFING,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(fallback.visible,true);b.dispose();
});
