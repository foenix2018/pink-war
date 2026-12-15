import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,buildCollisions} from '../dist/m08-layout.js';
import {ARCHIVE_HD_LAMPS,attachArchiveBeams,rackStatusLights,renderArchiveHD} from '../dist/m08-archive-hd.js';
import {JANUS_REFERENCE_EMITTERS} from '../dist/m08-reference-finish.js';

const racks=buildCollisions().filter(o=>o.kind==='rack'&&o.look==='archive');
test('every reflected white archive lamp matches its real position and stays inside the ceiling',()=>{
 const area=AREAS.find(a=>a.id==='archives');
 assert.equal(ARCHIVE_HD_LAMPS.length,12);
 for(const l of ARCHIVE_HD_LAMPS){
  assert.ok(l.x-1.6>area.x1&&l.x+1.6<area.x2&&l.z-1.6>area.z1&&l.z+1.6<area.z2);
  assert.ok(l.y<area.roof&&l.y>6);
  assert.ok(JANUS_REFERENCE_EMITTERS.some(e=>e.zone==='archives'&&e.x===l.x&&e.z===l.z&&e.y===l.y));
 }
});
test('archive trays and rack details stay above the passage or flush to existing shelves',()=>{
 const calls=[],alloy={archiveGirder:1,archiveRail:2,archiveSignal:3,archiveGrille:4};
 const stats=renderArchiveHD(T,alloy,racks,(...args)=>calls.push(args));
 assert.equal(stats.rackSignals,racks.length);assert.equal(stats.trays,4);
 assert.ok(calls.every(([,x,y,z,sx,sy,sz])=>[x,y,z,sx,sy,sz].every(Number.isFinite)&&y+sy<9.01));
 for(const [i,o] of racks.entries()){
  const p=rackStatusLights(o,i);
  assert.ok(Math.abs(p.x-o.x)<o.hx&&p.z>=o.z+o.hz&&p.z<o.z+o.hz+.008);
  assert.ok(JANUS_REFERENCE_EMITTERS.some(e=>e.zone==='archives'&&Math.abs(e.x-p.x)<1e-8&&e.y===p.y&&Math.abs(e.z-p.z)<1e-8));
 }
});
test('soft beams use one draw, are visible only in Archives, and add at most 48 triangles',()=>{
 for(const low of [false,true]){
  const root=new T.Group(),beams=attachArchiveBeams(T,root,low),mesh=root.children[0];
  assert.ok(beams.count>0&&beams.triangles<=48);
  assert.equal(root.children.length,1);assert.equal(mesh.visible,false);
  assert.equal(mesh.material.depthWrite,false);assert.equal(mesh.userData.noWorldShadow,true);
  beams.update('archives');assert.equal(mesh.visible,true);
  beams.update('galerie');assert.equal(mesh.visible,false);beams.dispose();assert.equal(root.children.length,0);
 }
});
