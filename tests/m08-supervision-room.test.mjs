import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,DOORS,INTERACTIONS,buildCollisions} from '../dist/m08-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {segmentBox} from '../dist/world-collision.js';
import {SUP_ROOM,SUP_GRID,SUP_DESKS,SUP_BANKS,SUP_ROOM_LIGHTS,supervisionRoomColliders,supervisionRoomShelter,supervisionCeilingPanels,renderSupervisionAntechamber} from '../dist/m08-supervision-room.js';
test('the 45 metal ceiling plates line an actual rain and collision cover',()=>{
 const r=SUP_ROOM,tiles=supervisionCeilingPanels();
 assert.equal(tiles.length,45);
 for(const [i,t] of tiles.entries()){
  assert(t.x1>r.x1&&t.x2<r.x2&&t.z1>r.z1&&t.z2<r.z2);
  assert(!tiles.slice(i+1).some(q=>t.x1<q.x2&&t.x2>q.x1&&t.z1<q.z2&&t.z2>q.z1));
  assert.equal(supervisionRoomShelter((t.x1+t.x2)/2,(t.z1+t.z2)/2),r.y+r.depth);
 }
 assert.equal(supervisionRoomShelter(55,-64),-Infinity);
 const top=supervisionRoomColliders()[0], hit=(x,z)=>segmentBox({x,z,y:0},{x,z,y:12},top);
 assert.equal(hit(55,-64),null);
 assert(Math.abs(hit(55,-48)*12-r.y)<.001);
 const sup=AREAS.find(a=>a.id==='supervision');
 for(const z of SUP_GRID)assert(janusRoofBands(sup).some(b=>z-.17>b.from&&z+.17<b.to));
 for(const l of SUP_ROOM_LIGHTS)assert(l.x>r.x1+1.3&&l.x<r.x2-1.3&&l.z>r.z1+.5&&l.z<r.z2-.5&&l.y<r.y);
});
test('new furniture has non-overlapping footprints next to the wall; native room still renders all assemblies',()=>{
 const existing=buildCollisions({open:DOORS.map(d=>d.id)}).filter(c=>!c.kind.startsWith('sup-room-')&&c.y<2&&c.height>.2);
 const overlap=(a,b)=>Math.abs(a.x-b.x)<a.hx+b.hx-.014&&Math.abs(a.z-b.z)<a.hz+b.hz-.014;
 const items=supervisionRoomColliders().slice(1);
 assert.equal(items.length,SUP_DESKS.length+SUP_BANKS.length);
 for(const [i,a] of items.entries()){
  assert(!existing.some(b=>overlap(a,b)));assert(!items.slice(i+1).some(b=>overlap(a,b)));
  assert(a.z-a.hz>-43);
 }
 const M=new Proxy({},{get:(_,p)=>p}),sides=[];
 assert.deepEqual(renderSupervisionAntechamber({M,piece:(...v)=>sides.push(v),box(){},quad(){},floorRect(){},screens:['left','right'],low:true}),{panels:45,desks:3,banks:5,lamps:6});
 assert(sides.filter(([m])=>['left','right'].includes(m)).length===6);
});
test('clear walking line from the gallery to the round supervision room, with the original documents unchanged',()=>{
 const C=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const offset of [-1.25,0,1.25]){
  const p={x:33,z:-48+offset,grounded:true,elevation:0};
  for(let i=0;i<220;i++)moveInArena(p,.1,0,.53,C);
  assert(Math.abs(p.x-55)<.036,JSON.stringify(p));
  const n=Math.round((p.z+68)*10);
  for(let i=0;i<n;i++)moveInArena(p,0,-.1,.53,C);
  assert(Math.abs(p.z+68)<.055,JSON.stringify(p));
  for(let i=0;i<n;i++)moveInArena(p,0,.1,.53,C);
  for(let i=0;i<220;i++)moveInArena(p,-.1,0,.53,C);
  assert(Math.abs(p.x-33)<.035,JSON.stringify(p));
 }
 assert.deepEqual(INTERACTIONS.filter(x=>['doc-maj','doc-kessler'].includes(x.id)).map(x=>[x.x,x.z]),[[49,-70],[61,-70]]);
});
