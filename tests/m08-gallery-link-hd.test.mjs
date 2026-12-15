import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,INTERACTIONS,buildCollisions} from '../dist/m08-layout.js';
import {partitionJanusDeck,overlapsJanus,JANUS_CANOPY} from '../dist/m08-junctions.js';
import {GALLERY_LANE} from '../dist/m08-gallery-pass.js';
import {SUP_ROOM} from '../dist/m08-supervision-room.js';
import {GALLERY_LINK_ZONES,GALLERY_LINK_LIGHTS,cutGalleryLink,planGalleryLink,galleryCablePaths} from '../dist/m08-gallery-link-hd.js';
import {moveInArena} from '../dist/game-logic.js';

test('the turned floor replaces the underlying route, with actual joints and no overlapping panels',()=>{
 const panels=planGalleryLink(),zones=GALLERY_LINK_ZONES;
 const base=partitionJanusDeck(AREAS,DOORS);
 assert.equal(panels.length,16);
 assert.equal(zones[0].x1,GALLERY_LANE.x2);assert.equal(zones[0].z1,zones[1].z2);
 for(const rows of [base.spine,base.rooms.supervision]){
  const clipped=cutGalleryLink(rows);
  for(const p of panels)assert(!clipped.some(q=>overlapsJanus(p,q)));
 }
 for(const [i,p] of panels.entries()){
  assert(!panels.slice(i+1).some(q=>overlapsJanus(p,q)));
  assert(!overlapsJanus(p,GALLERY_LANE));
  assert(p.x2>p.x1&&p.z2>p.z1);
 }
});
test('both ceiling attachments are sheltered and the cable stays above clearance',()=>{
 const c=JANUS_CANOPY.gallery,r=SUP_ROOM,[a,b]=GALLERY_LINK_LIGHTS;
 assert(Math.abs(a.x-c.x)<c.hx&&Math.abs(a.z-c.z)+1.3<c.hz&&a.y<c.y);
 assert(b.x>r.x1&&b.x<r.x2&&b.z-1.3>r.z1&&b.z+1.3<r.z2&&b.y<r.y);
 for(const q of galleryCablePaths()){
  assert(q.points.every((p,i)=>p[1]-q.r>5.85&&(!i||p[0]>q.points[i-1][0])));
  assert(q.points[0][0]>c.x-c.hx&&q.points.at(-1)[0]>r.x1);
 }
});
test('player can follow the existing turn into supervision and back; mission notes are retained',()=>{
 const obstacles=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const [x,z] of [[54.5,-47.34],[55,-48.25],[55.6,-49.13]]){
  const p={x:31,z,elevation:0,grounded:true};
  const move=(dx,dz,steps)=>{for(let i=0;i<steps;i++)moveInArena(p,dx,dz,.48,obstacles);};
  move(.05,0,Math.round((x-31)/.05));assert(Math.abs(p.x-x)<.051);
  move(0,-.05,Math.round((z+61.85)/.05));assert(p.z< -61.77,JSON.stringify(p));
  move(0,.05,Math.round((z+61.85)/.05));assert(Math.abs(p.z-z)<.051);
  move(-.05,0,Math.round((x-31)/.05));assert(Math.abs(p.x-31)<.051);
 }
 for(const k of ['doc-maj','doc-kessler'])assert(INTERACTIONS.some(o=>o.id===k));
});
