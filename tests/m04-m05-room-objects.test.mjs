import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import * as A from '../dist/m04-layout.js';
import * as B from '../dist/ligne9-layout.js';
import {M04_ROOM_OBJECTS,M05_ROOM_OBJECTS,attachIndustrialRoomObjects} from '../dist/m04-m05-room-objects.js';
import {CERBERE_ARENA} from '../dist/m05-cerbere-arena.js';
import {attachM04HangarBenchKit} from '../dist/m04-hangar-bench-kit.js';

for(const [chapter,plans,layout,expected] of [
 [4,M04_ROOM_OBJECTS,A,A.AREAS.flatMap(o=>o.id==='atelier'?['atelier-sud','atelier-couloir','atelier-nord']:[o.id])],
 [5,M05_ROOM_OBJECTS,B,B.ROOMS.map(o=>o.id).filter(id=>id!==CERBERE_ARENA.room&&id!==CERBERE_ARENA.corridor)]]){
 test('N'+chapter+' each surveyed fitting docks into actual masonry or railing',()=>{
  const colliders=layout.buildCollisions({open:layout.DOORS.map(x=>x.id)});
  assert.deepEqual(plans.map(o=>o.id).sort(),expected.sort());
  for(const p of plans){
   const x=p.x-.085*Math.sin(p.yaw),z=p.z-.085*Math.cos(p.yaw);
   const fit=colliders.find(o=>['wall','rail'].includes(o.kind)&&Math.abs(x-o.x)<=o.hx&&Math.abs(z-o.z)<=o.hz&&o.y-.07<=p.y&&p.y<=o.y+o.height+.07);
   assert.ok(fit,p.id);
  }
 });
 test('N'+chapter+' room geometry is sector/material grouped and kept above access lanes',()=>{
  const root=new T.Group(),m=attachIndustrialRoomObjects(T,root,plans,{}, {low:true});
  assert.equal(m.stats.rooms,plans.length);assert.ok(m.stats.props>=3*plans.length);
  assert.ok(m.stats.triangles<plans.length*400);
  const map=new Map(plans.map(p=>[p.id,p]));
  for(const o of root.children){
   const p=map.get(o.name.split(' / ')[1]),pos=o.geometry.attributes.position;
   assert.ok(o.isMesh&&o.userData.noWorldShadow);
   for(let i=0;i<pos.count;i++){
    const dx=pos.getX(i)-p.x,dz=pos.getZ(i)-p.z,v=dx*Math.sin(p.yaw)+dz*Math.cos(p.yaw);
    assert.ok(v<.315&&v>-.025,p.id);
   }
  }
  m.dispose();assert.equal(root.children.length,0);
 });
}
test('N04 real hangar bench receives the diagnostic and insulator props',()=>{
 const prop=A.buildCollisions().find(o=>o.kind==='workbench');
 const m=Object.fromEntries(['steel','dark','plate','white','trim','blue','yellow','rust','black','panel','glass'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),v=attachM04HangarBenchKit(T,root,prop,m,{low:true});
 assert.ok(v&&root.children.length>0);
});

import {attachRoomWorkAreas,M04_WORK_AREAS,M05_WORK_AREAS} from '../dist/m04-m05-room-work-areas.js';
for(const [chapter,plans,layout] of [[4,M04_WORK_AREAS,A],[5,M05_WORK_AREAS,B]])test('N'+chapter+' room-scale accessories are bounded, supported, and compact',()=>{
 const colliders=layout.buildCollisions({open:layout.DOORS.map(x=>x.id)});
 const root=new T.Group(),s=attachRoomWorkAreas(T,root,plans,{low:true});
 assert.equal(s.areas,4);assert.ok(s.batches<=24);assert.ok(s.triangles<8400);
 for(const [i,[id,kind,x,y,z,yaw,hx,hz,support]] of plans.entries()){
  const dx=support==='wall'?-.06*Math.sin(yaw):0,dz=support==='wall'?-.06*Math.cos(yaw):0;
  const obj=colliders.find(o=>o.kind===support&&Math.abs(x+dx-o.x)<=o.hx&&Math.abs(z+dz-o.z)<=o.hz);assert.ok(obj,id);
  const c=Math.cos(yaw),n=Math.sin(yaw);
  root.children[i].traverse(o=>{if(!o.isMesh)return;
   const p=o.geometry.getAttribute('position');
   for(let j=0;j<p.count;j++){
    const u=p.getX(j)-x,v=p.getZ(j)-z,s=u*c-v*n,t=u*n+v*c;
    assert.ok(Math.abs(s)<=hx+.071&&Math.abs(t)<=hz+.03,id);
    if(support!=='wall')assert.ok(Math.abs(p.getX(j)-obj.x)<=obj.hx+.01&&Math.abs(p.getZ(j)-obj.z)<=obj.hz+.01,id);
   }
  });
 }
});
