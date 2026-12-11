import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {spacePlan} from '../dist/m15-spaces.js';
import {OBSERVATION_WALL,observationWindow} from '../dist/m15-observation-window.js';
import {roomWallPlan,renderM15RoomWalls} from '../dist/m15-room-walls.js';
const p=spacePlan(),walls=[...L.WALLS,...p.walls],faces=roomWallPlan(p.rooms,L.WALLS,p.walls);
test('each of the 18 annexes gets its own compatible wall finish, including exterior-backed faces',()=>{
 assert.equal(p.rooms.length,18);
 assert.deepEqual(new Set(faces.map(f=>f.room)),new Set(p.rooms.map(r=>r.id)));
 assert.equal(new Set(faces.map(f=>f.profile.finish)).size,5);
 for(const room of p.rooms){
  const rs=faces.filter(f=>f.room===room.id);
  assert.ok(rs.some(f=>L.WALLS.some(w=>w.id===f.wall)),room.id);
  assert.ok(rs.some(f=>p.walls.some(w=>w.id===f.wall)),room.id);
 }
});
test('linings stay on actual walls: all door and observation apertures retain their clearance',()=>{
 const source=walls.find(w=>w.id===OBSERVATION_WALL),g=observationWindow(source);
 for(const f of faces){
  const w=walls.find(w=>w.id===f.wall),a=f.alongX?'x':'z',b=f.alongX?'z':'x';
  assert.ok(f.lo>=w[a]-(f.alongX?w.w:w.d)/2-.001);
  assert.ok(f.hi<=w[a]+(f.alongX?w.w:w.d)/2+.001);
  assert.ok(Math.abs(Math.abs(f.v-w[b])-(f.alongX?w.d:w.w)/2-.012)<.001);
  assert.ok(f.y0>=w.y&&f.y1<=w.y+w.h);
  if(w.id===OBSERVATION_WALL)assert.ok(f.y1<=g.bottom||f.y0>=g.top||f.hi<g.x-g.w/2||f.lo>g.x+g.w/2);
  for(const d of p.doors.filter(d=>d.room===w.room&&d.axis===(f.alongX?'x':'z'))){
   if(Math.abs(w[b]-d[b])>.25||f.y0>=d.y+d.h)continue;
   assert.ok(f.hi<=d[a]-d.gap/2||f.lo>=d[a]+d.gap/2,d.id+' '+f.wall);
  }
 }
 let low=0,high=0;
 renderM15RoomWalls(faces,{box(){low++},compact:true});
 renderM15RoomWalls(faces,{box(){high++}});
 assert.ok(low<high&&high<1000);
});
