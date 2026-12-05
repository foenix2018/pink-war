import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {EXTENSION_WORKSTATIONS,attachExtensionWorkstations} from '../dist/m01-extension-workstations.js';
import {M01_FITTINGS,attachM01RoomFitting,roomFittingAt} from '../dist/m01-room-fittings.js';
import {extensionObstacles,roomAt,DOORS,ROOMS,INTERACTIONS} from '../dist/m01-extension-layout.js';
const rgb='steel dark yellow paintedMetal paper woodDark red frame foliage soil fabric cardboard wood plate white glass'.split(' ');
const M=Object.fromEntries(rgb.map((k,i)=>[k,new T.MeshStandardMaterial({color:i*0x0d0e0f})]));
const build=low=>attachExtensionWorkstations(T,new T.Group(),M,{low});
const obstacles=extensionObstacles().filter(o=>o.extension);
const intersectsDoor=(min,max,d)=>{
 if(d.axis==='x')return min.z<d.fixed+.25&&max.z>d.fixed-.25&&min.x<d.centre+d.width/2+.18&&max.x>d.centre-d.width/2-.18;
 return min.x<d.fixed+.25&&max.x>d.fixed-.25&&min.z<d.centre+d.width/2+.18&&max.z>d.centre-d.width/2-.18;
};
test('all authored rooms and the hangar gate transition have a contextual fitting',()=>{
 assert.deepEqual(new Set([...Object.keys(M01_FITTINGS),...Object.keys(EXTENSION_WORKSTATIONS)]),new Set([...ROOMS.map(r=>r.id),'sortie']));
 for(const [id,p] of Object.entries(M01_FITTINGS)){
  const prop=obstacles.find(o=>roomFittingAt(o)===id);
  assert.ok(prop&&roomAt(prop.x,prop.z)===id);
  assert.deepEqual([p.x,p.z],[prop.x,prop.z]);
  const root=new T.Group();assert.ok(attachM01RoomFitting(T,root,prop,M,id,{low:true})>0);
 }
});
test('new fixtures are backed by existing obstacles and door clearance remains clear',()=>{
 const w=build(true);
 for(const child of w.group.children){
  const id=child.name.split(' ').pop(),{anchor,p}=EXTENSION_WORKSTATIONS[id],b=new T.Box3().setFromObject(child);
  const fitting=obstacles.find(o=>o.kind===anchor&&Math.abs(o.x-p[0])<o.hx+.28&&Math.abs(o.z-p[2])<o.hz+.28);
  assert.ok(fitting,'existing mount '+id);
  assert.ok(b.max.y<(ROOMS.find(r=>r.id===roomAt(p[0],p[2]))?.ceiling||12),'under ceiling '+id);
  assert.ok(!DOORS.some(d=>intersectsDoor(b.min,b.max,d)),'door clearance '+id);
  assert.ok(b.min.y>=.12);
  for(const i of INTERACTIONS.filter(i=>!i.core)){
   const distance=Math.hypot(Math.max(b.min.x-i.x,0,i.x-b.max.x),Math.max(b.min.z-i.z,0,i.z-b.max.z));
   assert.ok(distance>.31,'unchanged interaction stand position '+id+' / '+i.id);
  }
  assert.ok(child.children.every(m=>!m.castShadow&&m.receiveShadow));
 }
});
test('small parts batch by material per room; compact mode trims polygons and distant rooms',()=>{
 const a=build(true),b=build(false),tri=m=>Object.values(m.stats()).reduce((s,r)=>s+r.triangles,0);
 assert.ok(tri(a)<11000&&tri(a)<tri(b));
 assert.ok(Object.values(a.stats()).every(o=>o.draws<=7&&o.draws>=3&&o.triangles>0));
 a.update({x:-82,z:55});assert.ok(a.group.children.find(c=>c.name.endsWith('couloir')).visible);
 assert.ok(!a.group.children.find(c=>c.name.endsWith('serre')).visible);
 a.update({x:20,z:-75});assert.ok(a.group.children.find(c=>c.name.endsWith('serre')).visible);
 assert.ok(!a.group.children.find(c=>c.name.endsWith('cour')).visible);
});
