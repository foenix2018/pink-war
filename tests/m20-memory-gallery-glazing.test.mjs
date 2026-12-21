import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {memoryGalleryGlassCollisions,planMemoryGalleryGlazing} from '../dist/m20-memory-gallery-glazing.js';
const link={id:'link-3',w:80,d:14,x:-20,z:-45,height:12};
test('Continuous lateral glazing fills every old bay, without a pane across either entrance',()=>{
 const p=planMemoryGalleryGlazing(link);
 assert.equal(p.panes.length,20);
 for(const side of [-1,1]){
  const panes=p.panes.filter(q=>q.side===side);
  assert.equal(panes.length,10);
  assert.equal(new Set(panes.map(q=>q.z)).size,1);
  assert.ok(panes.every(q=>side*q.z>7&&Math.abs(q.x)+q.w*.5<17.5&&q.h>3));
  assert.ok(p.frames.some(q=>q.side===side&&q.m==='sill'&&q.w>35));
 }
});
test('Window collision follows only the two actual side profiles; stale layouts do not create an invisible wall',()=>{
 const p=planMemoryGalleryGlazing(link),c=memoryGalleryGlassCollisions([link]);
 assert.equal(c.length,2);
 for(const q of c){
  const localZ=q.z-link.z;
  assert.ok(Math.abs(localZ)-q.hz>7);
  assert.ok(q.height>3&&q.y>=link.height);
  assert.ok(p.panes.filter(v=>v.side===Math.sign(localZ)).every(v=>Math.abs(v.z-localZ)<1e-8 &&v.y+v.h/2+link.height<q.y+q.height));
 }
 assert.deepEqual(memoryGalleryGlassCollisions([{...link,d:12}]),[]);
 assert.deepEqual(memoryGalleryGlassCollisions([]),[]);
 assert.match(file(new URL('../dist/m20-layout.js',import.meta.url),'utf8'),/\.\.\.memoryGalleryGlassCollisions\(BRIDGES\)/);
});
