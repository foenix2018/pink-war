import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {compactFixedVertices} from '../dist/fixed-vertex-packing.js';
import {batchStaticGeometry} from '../dist/static-geometry-batch.js';
import {createVesperRoomDetails} from '../dist/m00-vesper-rooms.js';
import {attachM01RoomFitting,roomFittingAt} from '../dist/m01-room-fittings.js';
import {m02RoomsFixtures,N02_FITTING_HOSTS} from '../dist/m02-room-fittings.js';
import {createM03RoomFittings} from '../dist/m03-room-fittings.js';
import {attachIndustrialRoomObjects,M04_ROOM_OBJECTS,M05_ROOM_OBJECTS} from '../dist/m04-m05-room-objects.js';
import {createFoundryRoomObjects,FOUNDRY_OBJECT_EDITS,SHOP_ROLES} from '../dist/m06-room-objects.js';
import {attachCascadeRoomObjects} from '../dist/m07-room-objects.js';
import {attachJanusRoomObjects} from '../dist/m08-room-objects.js';
import {attachGardenRoomObjects} from '../dist/m09-room-objects.js';
import {attachHelixRoomObjects} from '../dist/m10-room-objects.js';
import {createM11FitoutKit,attachM11RoomFitouts} from '../dist/m11-room-fitouts.js';
import {attachRefugeNightObjects} from '../dist/m12-room-objects.js';
import {attachM13EverydayObjects} from '../dist/m13-room-objects.js';
import {renderM14Furniture,renderFurnitureList} from '../dist/m14-room-props.js';
import {planLateRooms} from '../dist/m15-m20-room-program.js';
import {spacePlan} from '../dist/m15-spaces.js';
import {AEGIS_ROOM_FIXTURES,createAegisRoomFixtures} from '../dist/aegis-room-fixtures.js';

const mats=()=>new Proxy({},{get:(o,k)=>o[k]??=new T.MeshStandardMaterial()});
const level=n=>import('../dist/m'+String(n).padStart(2,'0')+'-layout.js');
function metrics(root){const r={before:0,after:0,triangles:0,packed:0,draws:0};
 root.traverse(o=>{if(!o.isMesh)return;r.draws++;const p=o.geometry.userData.fixedVertexPacking;if(!p)return;
 r.packed++;r.before+=p.before;r.after+=p.after;r.triangles+=p.triangles;});return r;
}
function stream(g){return Object.fromEntries(Object.entries(g.attributes).map(([name,a])=>{
 const index=g.index?.array??Array.from({length:a.count},(_,i)=>i);
 const decoded=new Float32Array(index.length*a.itemSize);
 for(let i=0;i<index.length;i++)decoded.set(a.array.subarray(index[i]*a.itemSize,(index[i]+1)*a.itemSize),i*a.itemSize);
 return [name,Buffer.from(decoded.buffer).toString('hex')];
}));}
test('lossless complete tuples: triangle order, sharp normals, UVs and vertex colours are byte-identical',()=>{
 const g=new T.BoxGeometry(1,2,3,3,3,3).toNonIndexed(),p=g.attributes.position;
 const colors=new Float32Array(p.count*3).fill(.25);colors[0]=-.0;
 g.setAttribute('color',new T.BufferAttribute(colors,3));const before=stream(g);
 const report=compactFixedVertices(T,g);
 assert.ok(report&&report.after<report.before);assert.ok(g.index.array instanceof Uint16Array);
 assert.deepEqual(stream(g),before);
 assert.equal(g.index.count,p.count);
});
test('static batching keeps visible transforms and excludes animation and different sectors',()=>{
 const root=new T.Group(),material=new T.MeshStandardMaterial(),g=new T.BoxGeometry(1,2,1);
 for(const x of [1,2,80]){const m=new T.Mesh(g,material);m.position.x=x;root.add(m);}
 const moving=new T.Group();moving.userData.keepDynamic=true;const part=new T.Mesh(g,material);moving.add(part);root.add(moving);
 const before=new T.Box3().setFromObject(root);
 const r=batchStaticGeometry(T,root,{sector:16,minParts:2});assert.equal(r.savedDraws,1);
 assert.equal(part.parent,moving);assert.deepEqual(new T.Box3().setFromObject(root),before);
 assert.ok(root.children.at(-1).geometry.index.array instanceof Uint16Array);
});
const chosen=process.env.PINK_PACK_MEASURE==='1';
function print(n,root,extra={}){
 const m=metrics(root);if(chosen)console.log('FIXED_METRIC '+n+' '+JSON.stringify({...m,...extra}));
 assert.ok(m.packed>0,n+' has compacted visual buffers');assert.ok(m.before>m.after);
}
for(let n=0;n<=20;n++)test('fixed render buffers improve in authored '+String(n).padStart(2,'0'),async()=>{
 const root=new T.Group(),M=mats();
 if(n===0){const city=new T.Group(),ward=new T.Group(),ruins=new T.Group();root.add(city,ward,ruins);createVesperRoomDetails(T,{city,archive:city,ward,ruins},{compact:true});}
 if(n===1){const {extensionObstacles}=await import('../dist/m01-extension-layout.js');for(const o of extensionObstacles()){const k=roomFittingAt(o);if(k)attachM01RoomFitting(T,root,o,M,k,{low:true});}}
 if(n===2){const f=m02RoomsFixtures(T,root,M,{low:true});Object.keys(N02_FITTING_HOSTS).forEach(f.onHost);f.wallFittings();f.dormitories();}
 if(n===3)createM03RoomFittings(T,root,M,{low:true});
 if(n===4||n===5)attachIndustrialRoomObjects(T,root,n===4?M04_ROOM_OBJECTS:M05_ROOM_OBJECTS,{}, {low:true});
 if(n===6){const L=await level(n),f=createFoundryRoomObjects(T,root,M,{low:true});for(const o of L.buildCollisions().filter(o=>FOUNDRY_OBJECT_EDITS.includes(o.kind)))f.build(o,o.kind);for(const o of L.midChapterSpaces().furniture)f.build(o,SHOP_ROLES[o.room]);f.finish();}
 if(n===7){const L=await level(n),F=await import('../dist/foret.js'),relay=L.INTERACTIONS.find(i=>i.id==='doc-relais');attachCascadeRoomObjects(T,root,{floor:L.CENTRE.y,court:L.COURT.y,relay:{x:relay.x,z:relay.z-1.2,y:F.groundHeight(relay.x,relay.z-1.2)+.8},furniture:L.midChapterSpaces().furniture,ground:F.groundHeight});}
 if(n===8){const L=await level(n);attachJanusRoomObjects(T,root,L.midChapterSpaces(),M);}
 if(n===9){const L=await level(n);attachGardenRoomObjects(T,root,L.midChapterSpaces(),L.buildCollisions());}
 if(n===10){const L=await level(n);attachHelixRoomObjects(T,root,L.midChapterSpaces());}
 if(n===11){const L=await level(n),kit=createM11FitoutKit(T,root,M,{low:true});attachM11RoomFitouts(T,kit,L.midChapterSpaces(),{low:true});kit.finish();}
 if(n===12){const L=await level(n);attachRefugeNightObjects(T,root,L.midChapterSpaces());}
 if(n===13){const L=await level(n);attachM13EverydayObjects(T,root,L.chapterSpaces(),L.DRESS_PROPS,{compact:true});}
 if(n>=14){
  const L=await level(n),plan=n===15?spacePlan():L.chapterSpaces();
  const kit={mats:M,geo:{box:new T.BoxGeometry(1,1,1),cyl:new T.CylinderGeometry(1,1,1,10)},mesh(g,m,x,y,z){const o=new T.Mesh(g,m);o.position.set(x,y,z);root.add(o);return o;}};
  const r=n===14?renderM14Furniture(T,plan,kit):renderFurnitureList(T,planLateRooms(plan,n),kit);
  assert.ok(r.inputBatches>=r.batches);if(n<=16)assert.ok(r.savedDraws>0);
  print(n,root,{oldDraws:r.inputBatches,newDraws:r.batches,renderedTriangles:r.triangles});return;
 }
 print(n,root);
});
test('planque compacts only fixed furnishings and keeps the existing lazy proximity build',()=>{
 const art=createAegisRoomFixtures(T,{low:true});assert.equal(art.snapshot().built,0);
 for(const d of AEGIS_ROOM_FIXTURES){for(let i=0;i<4;i++)art.update({x:d.x,z:d.z,elevation:d.y});}
 print('planque',art.root);art.dispose();
});
