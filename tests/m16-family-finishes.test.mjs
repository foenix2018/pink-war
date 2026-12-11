import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m16-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {parsePWM} from '../dist/blender-models.js';
import {M16_FAMILY_MODELS,planFamilyFinishes,attachFamilyFinishes} from '../dist/m16-family-finishes.js';

test('nineteen authored rooms have role-specific finishes; all additions remain on walls or ceilings',()=>{
 const plan=L.chapterSpaces();const rooms=planFamilyFinishes(plan),boxes=[],lights=[];
 const result=attachFamilyFinishes(plan,{box:(...a)=>boxes.push(a),light:(...a)=>lights.push(a),beam:()=>{},compact:true});
 assert.equal(result.faces,57);assert.equal(new Set(rooms.map(r=>r.kind)).size,19);assert.equal(lights.length,19);assert.ok(boxes.length<1310);
 for(const room of rooms)for(const f of room.faces){
  assert.ok(/(?:-back|-side-a|-side-b)$/.test(f.id));assert.ok(f.n===-1||f.n===1);
  assert.ok(f.length>4&&f.length<8&&f.length<(f.axis==='x'?f.wall.w:f.wall.d));
 }
 for(const d of plan.doors.filter(d=>rooms.some(r=>d.id===r.id+'-door')))
  assert.ok(!boxes.some(([x,y,z,w,h,depth])=>Math.abs(x-d.x)<w/2+.24&&Math.abs(z-d.z)<depth/2+.24&&y-h/2<d.y+2.7),d.id);
});

test('Blender exports use existing solid footprints; no player doorway was narrowed',()=>{
 const s=L.chapterSpaces();const columns=L.buildCollisions({open:[L.GATE.id]});
 for(const [id,m] of Object.entries(M16_FAMILY_MODELS)){
  const item=s.furniture.find(p=>p.id===id),d=s.doors.find(d=>d.id===id.replace('-furn','-door')),packed=readFileSync(m.asset),raw=gunzipSync(packed);
  const model=parsePWM(T,raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
  assert.ok(packed.length<28000&&model.triangles<=2100,id);
  const swapped=Math.abs(Math.sin(m.yaw))>.5;
  for(const a of [0,2])assert.ok(Math.max(Math.abs(model.min[a]),Math.abs(model.max[a]))<=(swapped===(a===0)?item.d:item.w)/2,id);
  assert.ok(model.min[1]>=0&&model.max[1]<=item.h,id);
  for(const mesh of model.primitives)mesh.geometry.dispose();
  const dx=d.axis==='z'?d.side:0,dz=d.axis==='x'?d.side:0;
  const p={x:d.x+dx*1.12,z:d.z+dz*1.12,elevation:d.y,worldBounds:{min:-190,max:190}};
  for(let i=0;i<27;i++)moveInArena(p,-dx*.092,-dz*.092,.46,columns);
  assert.ok((p.x-d.x)*dx+(p.z-d.z)*dz<-1.05,id);
  for(let i=0;i<27;i++)moveInArena(p,dx*.092,dz*.092,.46,columns);
  assert.ok((p.x-d.x)*dx+(p.z-d.z)*dz>1.05,id);
 }
});

test('memory hall panels are fixed on the two north walls, behind both untouched testimony projections',async()=>{
 const {planMemoryLinings,attachMemoryLinings}=await import('../dist/m16-memory-linings.js');
 const {MEMORY_REELS}=await import('../dist/m16-memory-gallery.js');
 const a=planMemoryLinings(L.WALLS,{compact:true}),b=planMemoryLinings(L.WALLS);
 assert.equal(a.length,10);assert.equal(b.length,14);
 for(const p of b){
  assert.ok(p.x-p.w/2>=p.wall.x-p.wall.w/2+.24&&p.x+p.w/2<=p.wall.x+p.wall.w/2-.24);
  assert.ok(p.z<Math.min(...MEMORY_REELS.map(r=>r.z))-9);
  assert.ok(p.low>=3&&p.low+p.h<p.wall.h);
 }
 const boxes=[];
 attachMemoryLinings(L.WALLS,{box:(...params)=>boxes.push(params),compact:true});
 assert.equal(boxes.length,50);
 assert.ok(boxes.every(([x,y,z])=>z<-17.4&&(x<-50||x>-40)&&y>15));
 assert.deepEqual(MEMORY_REELS.map(r=>r.id),['gab','car']);
});
