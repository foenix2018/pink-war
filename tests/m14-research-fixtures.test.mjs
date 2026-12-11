import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {planM14Furniture} from '../dist/m14-room-props.js';
import {DESK_CHAIR_ASSET,createM14Chairs,planM14Chairs} from '../dist/m14-desk-chairs.js';
import {ADMIN_DEVICES,createAdminDevice} from '../dist/m14-admin-dispatch.js';

const mats=()=>Object.fromEntries(['dark','steel','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
const fetcher=async url=>{
 const data=Uint8Array.from(await readFile(url)).buffer;
 return async()=>({ok:true,arrayBuffer:async()=>data});
};
test('only seated workstations get a chair; doors and paths retain their clearance',async()=>{
 const chairs=planM14Chairs(planM14Furniture(L.chapterSpaces())),cols=L.buildCollisions();
 assert.equal(chairs.length,2);
 for(const p of chairs){
  const c=cols.find(q=>q.id===p.id);assert.ok(c&&c.height===.90);
  assert.ok(L.chapterSpaces().doors.every(d=>Math.hypot(d.x-p.x,d.z-p.z)>3));
  assert.ok(L.GUIDES.flat().every(d=>Math.hypot(d.x-p.x,d.z-p.z,2*(d.y-p.y))>1.3));
 }
 const root=new T.Group(),art=createM14Chairs(T,root,mats(),chairs,{fetchImpl:await fetcher(DESK_CHAIR_ASSET)});
 assert.equal(await art.ready,true);assert.equal(art.stats().batches,3);
 assert.ok(art.stats().triangles<800&&art.stats().bytes<14000);
 art.dispose();assert.equal(root.children.length,0);
});
test('both relocated consoles are backed by a real wall, with a separate clear place to interact',async()=>{
 for(const id of ['lab-scan','admin-exit']){
  const s=L.OBJECTIVE_STATIONS.find(q=>q.id===id),i=L.INTERACTIONS.find(q=>q.id===id);
  const c=L.buildCollisions().find(c=>c.id==='m14-console-'+id);
  assert.ok(s.mount&&i.z-s.z>1&&i.z-s.z<1.4);
  assert.ok(L.WALLS.some(w=>w.y===s.y&&Math.abs(w.x-s.x)<w.w/2-.45&&Math.abs(w.z+w.d/2-(s.z-.348))<.025));
  const root=new T.Group(),f=new T.Group(),key=id==='lab-scan'?'research':'passage';
  const unit=createAdminDevice(T,root,mats(),key,s,f,{fetchImpl:await fetcher(ADMIN_DEVICES[key].asset)});
  assert.equal(await unit.ready,true);
  root.updateMatrixWorld(true);
  const b=new T.Box3();
  for(const mesh of root.children[0].children.filter(m=>!m.isInstancedMesh))b.union(new T.Box3().setFromObject(mesh));
  assert.ok(b.min.x>c.x-c.hx-.021&&b.max.x<c.x+c.hx+.021);
  assert.ok(b.min.z>c.z-c.hz-.021&&b.max.z<c.z+c.hz+.021);
  unit.setState(false,true);assert.equal(unit.stats().state,'ready');
  if(key==='research'){unit.setState(false,false,true);assert.equal(unit.stats().state,'scanning');}
  unit.setState(true,false);assert.equal(unit.stats().state,'complete');unit.dispose();
 }
});
