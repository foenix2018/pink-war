import test from 'node:test';
import assert from 'node:assert/strict';
import {AREAS,CHAMBER,INTERACTIONS,buildCollisions,DOORS} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {segmentBox} from '../dist/world-collision.js';
import {moveInArena} from '../dist/game-logic.js';
import {COMMAND_ROOF,COMMAND_ANCHORS,COMMAND_LIGHTS,commandShelterAt,commandRoofCollider,renderCommandChamber} from '../dist/m08-command-chamber.js';

test('closed circular roof keeps the same chamber center and adds an actual weather and collision barrier',()=>{
 const r=COMMAND_ROOF;assert.equal(r.x,CHAMBER.x);assert.equal(r.z,CHAMBER.z);
 const c=commandRoofCollider();
 const collision=(x,z)=>segmentBox({x,z,y:0},{x,z,y:10},c);
 for(const [x,z] of [[55,-74],[44.5,-71.1],[62,-80],[55,-60.25]]){
  assert.equal(commandShelterAt(x,z),r.y+r.depth);assert(Math.abs(collision(x,z)*10-r.y)<.001);
 }
 assert.equal(commandShelterAt(55,-58),-Infinity);assert.equal(collision(55,-58),null);
 assert.equal(commandShelterAt(39.2,-74),-Infinity);
});
test('all eight structural hangers tie into proven roof bands and all six practicals are within the suspended ceiling',()=>{
 const area=AREAS.find(a=>a.id==='supervision'),r=COMMAND_ROOF;
 for(const [x,z] of COMMAND_ANCHORS){
  assert(janusRoofBands(area).some(p=>z-.17>p.from&&z+.17<p.to));
  assert(Math.hypot(x-r.x,z-r.z)<r.r-.4);
 }
 for(const l of COMMAND_LIGHTS){
  assert(l.y>6.9&&l.y<r.y);
  assert(l.aim[1]<l.y);
  assert(Math.hypot(l.x-r.x,l.z-r.z)<r.r-1);
 }
 const M=new Proxy({},{get:(_,p)=>p}),pieces=[],faces=[],floor=[];
 const r2=renderCommandChamber({M,piece:(...v)=>pieces.push(v),quad:(...v)=>faces.push(v),floorRect:(...v)=>floor.push(v),low:true});
 assert.deepEqual(r2,{panels:40,anchors:8,lamps:6});
 assert(faces.every(([,A,U,V])=>[...A,...U,...V].every(Number.isFinite)));
 assert(floor.every(([m,a,b,c,d,y])=>a<b&&c<d&&y<.021));
 assert(pieces.filter(([m,x,y])=>m==='coolOpal'&&y>7.1).length===6);
});
test('both notes and the walk into and out of the round room remain accessible',()=>{
 const C=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const offset of [-1.25,0,1.25]){
  const p={x:55+offset,z:-56,elevation:0,grounded:true};
  for(let i=0;i<122;i++)moveInArena(p,0,-.10,.53,C);
  assert(Math.abs(p.z+68.2)<.035,JSON.stringify(p));
  for(let i=0;i<122;i++)moveInArena(p,0,.10,.53,C);
  assert(Math.abs(p.z+56)<.035,JSON.stringify(p));
 }
 for(const it of INTERACTIONS.filter(x=>['doc-maj','doc-kessler'].includes(x.id))){
  const p={x:it.x,z:-68.2,elevation:0,grounded:true};
  for(let i=0;i<18;i++)moveInArena(p,0,-.10,.53,C);
  assert(Math.hypot(p.x-it.x,p.z-it.z)<.06);
 }
});
