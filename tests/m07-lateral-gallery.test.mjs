import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {CHAMBER,groundHeight,zoneAt} from '../dist/foret.js';
import {buildCollisions} from '../dist/m07-layout.js';
import {buildM07CaveRack} from '../dist/m07-cave-rack.js';
import {buildM07LateralGallery} from '../dist/m07-lateral-gallery.js';
import {m07GalleryRacks,m07GalleryCollisions,m07GalleryWidth,m07GalleryVaultCut,GALLERY_LIMITS as g} from '../dist/m07-lateral-gallery-plan.js';

test('gallery may be explored from the main cave without a step or a daylight transition',()=>{
 const y=groundHeight(CHAMBER.x,CHAMBER.z);
 for(let dx=5;dx<g.end;dx+=.125){
  const x=CHAMBER.x+dx,z=CHAMBER.z+g.z;
  assert.equal(groundHeight(x,z),y);
  assert.equal(zoneAt(x,z),'La grotte');
 }
 assert.ok(m07GalleryVaultCut(CHAMBER,CHAMBER.x+6.2,1.3,CHAMBER.z+g.z));
 assert.ok(!m07GalleryVaultCut(CHAMBER,CHAMBER.x+6.2,3.8,CHAMBER.z+g.z));
 const all=buildCollisions();
 for(const a of m07GalleryCollisions(CHAMBER,y))assert.ok(all.some(b=>b.id===a.id));
});
test('both rows of racks leave more than a three metre central passage',()=>{
 const racks=m07GalleryRacks(CHAMBER);
 assert.equal(racks.length,4);assert.equal(racks.filter(a=>a.yaw===0).length,2);
 for(const a of racks){
  assert.ok(Math.abs(a.z-CHAMBER.z-g.z)-a.hz>1.5);
  assert.ok(Math.abs(a.z-CHAMBER.z-g.z)+a.hz<m07GalleryWidth(a.dx));
 }
});
test('four cabinets share original hardware and need only three instance batches',()=>{
 const scene=new T.Scene(),rock=new T.MeshStandardMaterial({vertexColors:true});
 const source=buildM07CaveRack(T,scene,CHAMBER,0);
 const result=buildM07LateralGallery(T,scene,CHAMBER,0,rock,source);
 const racks=result.root.children.filter(o=>o.isInstancedMesh);
 assert.equal(racks.length,3); assert.ok(racks.every((m,i)=>m.count===4&&m.geometry===source.children[i].geometry&&m.material===source.children[i].material));
 assert.ok(result.root.children.filter(o=>!o.name.startsWith("Poste VEILLE")&&!o.name.startsWith("Plaque passive")).length<=5);
});
