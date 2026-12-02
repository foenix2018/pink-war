import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,extraObstacles,STAGES,VAN_PATH,VAN,INTERACTIONS,ENCOUNTERS} from '../dist/m03-layout.js';
import {sectorObstacles,sectorTraversal} from '../dist/m03-sector.js';
import {STREET_EQUIPMENT} from '../dist/m03-streets-layout.js';
import {createM03Streets} from '../dist/m03-streets.js';
import {createM03Fracture} from '../dist/m03-fracture.js';
const meta=JSON.parse(readFileSync(new URL('../dist/assets/m03/vesper-sector.json',import.meta.url)));
const clearance=(a,b)=>Math.hypot(Math.max(0,Math.abs(a.x-b.x)-(a.hx||0)-(b.hx||0)),Math.max(0,Math.abs(a.z-b.z)-(a.hz||0)-(b.hz||0)));

test('all twelve M03 areas receive tangible equipment on their own floor, clear of interactive points and spawn sites',()=>{
 const traversal=sectorTraversal(meta);
 const obstacles=sectorObstacles(meta,extraObstacles().filter(o=>!o.id));
 assert.deepEqual(new Set(STREET_EQUIPMENT.map(o=>o.zone)),new Set(AREAS.map(o=>o.id)));
 assert.equal(extraObstacles().filter(o=>o.kind==='vesper-furniture').length,STREET_EQUIPMENT.length);
 for (const o of STREET_EQUIPMENT){
   const area=AREAS.find(a=>a.id===o.zone);
   assert.ok(o.x-o.hx>=area.x1&&o.x+o.hx<=area.x2&&o.z-o.hz>=area.z1&&o.z+o.hz<=area.z2,o.id);
   const floor=traversal.height(o.x,o.z,0,o.y+.05);
   assert.equal(o.y-floor,o.type==='transformer'?.12:0,o.id);
   const near=obstacles.filter(b=>!b.walkableSurface&&b.y<o.y+o.height&&b.y+b.height>o.y+.04).find(b=>clearance(o,b)<.16);
   assert.ok(!near,`${o.id} overlaps ${near?.kind}`);
   for (const b of [...STAGES.map(s=>s.checkpoint),...INTERACTIONS,...Object.values(ENCOUNTERS).flatMap(e=>e.units)]){
     assert.ok(clearance(o,b)>1.1,o.id);
   }
   if (o.y>1) continue;
   for (let i=1;i<VAN_PATH.length;i++) for (let j=0;j<=32;j++) {
     const a=VAN_PATH[i-1],b=VAN_PATH[i],x=a.x+(b.x-a.x)*j/32,z=a.z+(b.z-a.z)*j/32;
     assert.ok(clearance(o,{x,z})>VAN.halfWidth+.42,o.id);
   }
 }
});

test('each furnished sector builds measurable compact geometry with shared materials, with a tighter budget than desktop',()=>{
 const M=Object.fromEntries(['white','galva','concrete','dark','paint','yellow','red','rust','black','glass','rubber','neonCyan','neonAmber'].map(key=>[key,new T.MeshStandardMaterial()]));
 const compact=createM03Streets(T,new T.Group(),M,{low:true}), desktop=createM03Streets(T,new T.Group(),M);
 assert.equal(compact.equipment.length,27);
 assert.deepEqual(compact.equipment,desktop.equipment);
 for (const id of new Set(STREET_EQUIPMENT.map(o=>o.zone))){
   const c=compact.coverage[id],d=desktop.coverage[id];
   assert.ok(c.meshes<=13&&c.triangles<d.triangles,id);
 }
});

test('the fracture keeps an irregular branching silhouette and updates the particle stream in place',()=>{
 const fx=createM03Fracture(T,true);
 assert.ok(fx.root.children.filter(o=>o.geometry?.type==='TubeGeometry').length>=6);
 assert.ok(fx.root.children.every(o=>o.geometry?.type!=='TorusGeometry'));
 const points=fx.root.children.find(o=>o.isPoints).geometry.getAttribute('position');
 fx.update(1);const first=points.getX(0);
 fx.update(2);assert.notEqual(first,points.getX(0));assert.ok(points.array.every(Number.isFinite));
});
