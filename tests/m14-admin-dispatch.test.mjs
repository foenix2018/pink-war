import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {planM14Furniture} from '../dist/m14-room-props.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';
import {setShadowsEnabled} from '../dist/shadow-options.js';

test('administration equipment stays in the existing plan and is bounded in both scene positions',async()=>{
 const desk=planM14Furniture(L.chapterSpaces()).find(p=>p.room==='admin'&&p.type==='dispatch');
 const exit=L.OBJECTIVE_STATIONS.find(s=>s.id==='admin-exit');
 const cols=L.buildCollisions();
 for(const [id,p] of [['dispatch',desk],['passage',exit]]){
  const root=new T.Group(),fallback=new T.Group();
  const mats=Object.fromEntries(['dark','steel','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
  const raw=Uint8Array.from(await readFile(ADMIN_DEVICES[id].asset)).buffer;
  const device=createAdminDevice(T,root,mats,id,p,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>raw})});
  assert.equal(device.stats().state,'waiting');
  assert.equal(await device.ready,true);assert.equal(fallback.visible,false);
  const a=device.stats();assert.equal(a.batches,6);assert.ok(a.bytes<21000&&a.triangles<2400);
  assert.ok(a.shadows===1);setShadowsEnabled(false);assert.equal(device.stats().shadows,0);setShadowsEnabled(true);
  root.children[0].getObjectByName(ADMIN_DEVICES[id].label+' / ombre de contact').visible=false;
  const parent=root.children[0],box=new T.Box3();
  parent.updateMatrixWorld(true);
  for(const geo of parent.children.filter(o=>!o.isInstancedMesh))box.union(new T.Box3().setFromObject(geo));
  assert.ok(box.min.y>=p.y-.001&&box.max.y<=p.y+1.79,id+JSON.stringify(box));
  assert.ok(cols.some(c=>Math.abs(c.x-p.x)<.001&&Math.abs(c.z-p.z)<.001));
  assert.ok(Math.max(p.x-box.min.x,box.max.x-p.x)<(id==='dispatch'?.876:.360),id+JSON.stringify(box));
  assert.ok(Math.max(p.z-box.min.z,box.max.z-p.z)<(id==='dispatch'?.502:.360),id+JSON.stringify(box));
  device.setState(false,false,true);assert.equal(device.stats().state,'linked');
  device.setState(false,true,true);assert.equal(device.stats().state,'ready');
  device.setState(true,false,true);assert.equal(device.stats().state,'complete');
  device.dispose();assert.equal(root.children.length,0);
  fallback.visible=true;
  const native=createAdminDevice(T,root,mats,id,p,fallback,{fetchImpl:async()=>({ok:false})});
  assert.equal(await native.ready,false);assert.equal(fallback.visible,true);native.dispose();
 }
});
