import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {planM14WallDisplays} from '../dist/m14-wall-displays.js';
import {LAB_STRUCTURE_ASSET,planM14LabStructure,createM14LabStructure} from '../dist/m14-wall-structure.js';

const lab=L.ROOMS.find(r=>r.id==='lab'),positions=planM14LabStructure(lab,L.WALLS);
const mats=()=>({dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()});
test('four runs sit at exact mid-wall height on solid spans and clear doors and screens',()=>{
 const anchored=positions.map(q=>q.wall);
 assert.equal(new Set(anchored).size,4);assert.equal(anchored.length,24);
 const screens=planM14WallDisplays(L.chapterSpaces(),L.WALLS);
 for(const p of positions){
  const wall=L.WALLS.find(w=>w.id===p.wall);
  assert.equal(p.y,lab.height+lab.h/2);
  assert.ok(Math.abs(p.x-wall.x)+p.width/2<=wall.w/2-.71);
  assert.equal(p.z,wall.z+p.inside[1]*wall.d/2);
  assert.ok(Math.abs(p.x-lab.x)-p.width/2>5.6);
  assert.ok(screens.filter(s=>s.wall===p.wall).every(s=>s.y+.755*s.scale<p.y-.275-.25));
 }
});
test('the exported profile stays on the wall and above head height with four shared batches',async()=>{
 const root=new T.Group();
 const model=Uint8Array.from(await readFile(LAB_STRUCTURE_ASSET)).buffer;
 const a=createM14LabStructure(T,root,mats(),positions,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>model})});
 assert.equal(await a.ready,true);
 const s=a.stats();assert.equal(s.modules,24);assert.equal(s.batches,4);assert.ok(s.bytes<13000&&s.triangles<960);
 for(const mesh of root.children[0].children){
  mesh.geometry.computeBoundingBox();const {min,max}=mesh.geometry.boundingBox;
  assert.ok(min.z>=0&&max.z<.455&&min.y>=-.278&&max.y<.278);
  assert.ok(Math.max(-min.x,max.x)<1.201);
  assert.ok(!mesh.isLight);
 }
 a.dispose();assert.equal(root.children.length,0);
 const b=createM14LabStructure(T,root,mats(),positions,{fetchImpl:async()=>({ok:false})});
 assert.equal(await b.ready,false);assert.equal(b.stats().mode,'native');b.dispose();
});
test('both Research rooms retain rails, raised only over the preparation enclosure',()=>{
 const rooms=L.chapterSpaces();
 const set=planM14LabStructure(lab,L.WALLS,rooms);
 assert.deepEqual(set.slice(0,positions.length),positions);
 const annex=set.slice(positions.length);
 assert.equal(annex.length,16);
 for(const room of rooms.rooms.filter(r=>r.room==='lab')){
  const row=annex.filter(q=>q.room===room.id);
  assert.equal(row.length,8);
  assert.equal(new Set(row.map(q=>q.wall)).size,3);
  assert.ok(row.every(q=>q.y===(q.wall==='s14-lab-1-side-a'?35.68:34.2)));
  for(const q of row){
   const w=rooms.walls.find(w=>w.id===q.wall);
   assert.ok(!/-front-|lintel|ceiling/.test(w.id));
   assert.ok(q.y+.278<room.y+4.4);
   if(w.id.endsWith('-back')){
    assert.equal(q.x,w.x+w.w/2);
    assert.ok(Math.abs(q.z-room.z)-q.width/2>=1.54);
   }else{
    assert.equal(q.z,w.z+q.inside[1]*w.d/2);
    assert.ok(room.d/2-w.d/2-.455>2.65);
    assert.ok(room.door.x-q.x-q.width/2>=.76);
   }
  }
 }
});
