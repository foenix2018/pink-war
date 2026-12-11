import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {AEGIS_RADIO,OLD_RADIO_FURNITURE,aegisRadioCollisions} from '../dist/m14-transfer-room.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
test('the refurnished radio room keeps the door and central approach clear in both directions',()=>{
 const room=L.chapterSpaces().rooms.find(r=>r.id==='s14-transfer-0'),cols=L.buildCollisions();
 assert.equal(cols.filter(c=>c.id?.startsWith(OLD_RADIO_FURNITURE)).length,0);
 assert.equal(cols.filter(c=>c.id?.startsWith('m14-radio-')).length,aegisRadioCollisions().length);
 for(const id of ['ghju','lylu']){
  const g=new ArenaGame(cols,()=>.5,L.createTraversal(),id),p=g.player;
  Object.assign(p,{x:room.door.x+1.55,z:room.door.z,elevation:44});
  for(let n=0;n<68;n++)moveInArena(p,-.1,0,.46,cols);
  assert.ok(p.x<90.55,id);
  assert.equal(g.surfaceHeight(p.x,p.z,0,44.01),44);
  for(let n=0;n<68;n++)moveInArena(p,.1,0,.46,cols);
  assert.ok(p.x>room.door.x+1.35,id);
 }
 assert.equal(L.HOLDS.upload,30);
});
test('radio devices show real mission states and fall back when the optional mesh is unavailable',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['steel','dark','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const bytes=Uint8Array.from(await readFile(ADMIN_DEVICES.radio.asset)).buffer;
 const a=createAdminDevice(T,root,mats,'radio',AEGIS_RADIO,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>bytes})});
 assert.equal(await a.ready,true);assert.equal(fallback.visible,false);
 const s=a.stats();assert.equal(s.batches,7);assert.ok(s.triangles<5500&&s.bytes<64000);
 for(const [sent,ready,hold,state] of [[false,false,false,'waiting'],[false,true,false,'ready'],[false,true,true,'transmitting'],[true,true,false,'complete']]){
  a.setState(sent,ready,hold);assert.equal(a.stats().state,state);
 }
 a.dispose();assert.equal(root.children.length,0);fallback.visible=true;
 const b=createAdminDevice(T,root,mats,'radio',AEGIS_RADIO,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(fallback.visible,true);b.dispose();
});
