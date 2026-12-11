import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ARCHIVE_ASSETS,planM14ArchiveRacks,createM14ArchiveRacks} from '../dist/m14-archive-racks.js';

const plan=planM14ArchiveRacks(L.PROPS);
test('all four baies preserve their original independent footprints, and each joins one ceiling route',()=>{
 assert.equal(plan.racks.length,4);assert.equal(plan.routes.length,2);
 assert.equal(new Set(plan.racks.map(p=>p.label)).size,4);
 assert.equal(new Set(plan.routes.flatMap(p=>[p.a,p.b])).size,4);
 const cols=L.buildCollisions(),room=L.ROOMS.find(p=>p.id==='data');
 for(const p of plan.racks){
  assert.ok(p.x>room.x-room.w/2+p.w/2&&p.x<room.x+room.w/2-p.w/2);
  assert.ok(cols.some(q=>q.kind==='rack'&&q.x===p.x&&q.z===p.z&&q.y===p.y&&q.hx===2&&q.hz===1.5));
  assert.equal(p.yaw,p.z<room.z?0:Math.PI);
 }
 for(const p of plan.routes){
  const [a,b]=[p.a,p.b].map(id=>plan.racks.find(q=>q.id===id));
  assert.equal(a.x,p.x);assert.equal(b.x,p.x);
  assert.ok(Math.abs(a.z-p.z+10.26)<.00001&&Math.abs(b.z-p.z-10.26)<.00001);
 }
});
test('rack assemblies remain within footprint and cable trays touch the ceiling without blocking a lower walkway',async()=>{
 const root=new T.Group(),old=new T.Group(),west=new T.Group(),other=new T.Group();
 west.name='convergence-donnees / hardware';other.name='convergence-transfert / signal';old.add(west,other);
 const a=createM14ArchiveRacks(T,root,plan,old,{canvasFactory:()=>null,
  fetchImpl:async url=>({ok:true,arrayBuffer:async()=>Uint8Array.from(await readFile(url)).buffer}),
 });
 assert.equal(await a.ready,true);assert.equal(west.visible,false);assert.equal(other.visible,true);
 const s=a.stats();assert.equal(s.mode,'blender');assert.equal(s.batches,9);
 assert.ok(s.triangles<24000&&s.bytes<84000);
 for(const m of root.children[0].children.filter(o=>o.name.startsWith('Baies / '))){
  m.geometry.computeBoundingBox();const {min,max}=m.geometry.boundingBox;
  assert.ok(min.y>=-.00001&&max.y<3.36&&Math.max(-min.x,max.x)<2&&Math.max(-min.z,max.z)<1.50);
 }
 for(const m of root.children[0].children.filter(o=>o.name.startsWith('Chemins de câbles / '))){
  m.geometry.computeBoundingBox();const {min,max}=m.geometry.boundingBox;
  assert.ok(min.y>3.18&&max.y<8.05&&Math.max(-min.x,max.x)<.531&&Math.max(-min.z,max.z)<10.4);
 }
 a.dispose();assert.equal(root.children.length,0);
 west.visible=true;
 const native=createM14ArchiveRacks(T,root,plan,old,{fetchImpl:async url=>({ok:url===ARCHIVE_ASSETS[0],
  arrayBuffer:async()=>Uint8Array.from(await readFile(url)).buffer})});
 assert.equal(await native.ready,false);assert.ok(west.visible);
 assert.equal(native.stats().mode,'native');native.dispose();
});
