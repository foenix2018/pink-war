import test from 'node:test';
import assert from 'node:assert/strict';
import {ROOMS,WATER,roomAt,createTraversal,midChapterSpaces,buildCollisions,P9_ACCESS_CLEARANCE} from '../dist/ligne9-layout.js';
import {FLOOR_FOLEY,M05_INLAYS,finishM05Floors,m05GroundSurface} from '../dist/m05-floor-finish.js';
import {ArenaGame} from '../dist/game-logic.js';
import {walkingSurface} from '../dist/surface-steps.js';

test('M05 distinct foot surfaces cover the 20 authored rooms',()=>{
 assert.deepEqual(Object.keys(FLOOR_FOLEY).sort(),ROOMS.map(r=>r.id).sort());
 for(const p of M05_INLAYS){
  const r=ROOMS.find(r=>r.id===p.id);
  assert.ok(p.x1<p.x2&&p.z1<p.z2&&p.x1>=r.x1&&p.x2<=r.x2&&p.z1>=r.z1&&p.z2<=r.z2,p.id);
  assert.equal(roomAt((p.x1+p.x2)/2,(p.z1+p.z2)/2),p.id);
  assert.ok(p.id==='rue'?p.y>4.2&&p.y<4.22:p.y<.03,p.id);
 }
});
test('M05 authentic street height keeps tarmac foley and low rail and shelter sound different',()=>{
 const t=createTraversal(),g={player:{x:4,z:-93,elevation:4.2},surfacesAt:(...a)=>t.surfaces(...a)};
 assert.equal(walkingSurface(g,{ground:m05GroundSurface}),'tarmac');
 g.player.x=5.8;assert.equal(walkingSurface(g,{ground:m05GroundSurface}),'concrete');
 for(const [x,z,type] of [[88,13,'wood'],[-55,74,'gravel'],[62,35.6,'metal'],[-82.8,29,'metal'],[8,-35,'concrete'],[-75.2,70.3,'metal']]){
   assert.equal(m05GroundSurface({x,z}),type,x+','+z);
 }
 assert.equal(WATER.filter(w=>!w.drainable).length,2);
});

test('M05 visual finish never bridges either permanent water pit',()=>{
 const M=new Proxy({},{get:(_,key)=>key});
 for(const low of [false,true]){
  const panels=[];
  const stats=finishM05Floors({M,low,floorRect:(m,x1,x2,z1,z2,y)=>panels.push({m,x1,x2,z1,z2,y})});
  assert.equal(stats.areas,20);assert.ok(stats.clipped>=1&&stats.panels>stats.inlays);
  for(const p of panels){
   assert.ok(p.x2>p.x1&&p.z2>p.z1);
   for(const w of WATER.filter(w=>!w.drainable)){
    assert.ok(p.x2<=w.x1||p.x1>=w.x2||p.z2<=w.z1||p.z1>=w.z2,'visual floor over '+w.id);
   }
  }
 }
});

test('M05 accessible platform control room respects the full P9 approach',()=>{
 const a=P9_ACCESS_CLEARANCE;
 const plan=midChapterSpaces(),room=plan.shelters.find(s=>s.room==='quai');
 assert.ok(room&&room.z<44,'the room is on the usable platform, not the opposite bank');
 assert.ok(room.door.z<44);
 const ob=buildCollisions().filter(o=>o.id?.startsWith('s5-quai-'));
 assert.ok(ob.length>8,'preserve the authored room, door and furniture');
 for(const o of ob)assert.ok(Math.abs(o.x-a.x)>=o.hx+a.hx||Math.abs(o.z-a.z)>=o.hz+a.hz,'pinched approach: '+o.id);
 const g=new ArenaGame(buildCollisions(),()=>.5,createTraversal());
 g.reset('ghju');g.nextWave=Infinity;g.invulnerable=1e9;
 Object.assign(g.player,{x:44,z:36,elevation:0,grounded:true});
 // Walk straight off the reserved lane, then through the room door.
 for(const [x,z] of [[43.8,room.door.z],[room.door.x+1,room.door.z]]){
  for(let i=0;i<1200;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.3)break;
   g.step(1/60,{x:dx/d,z:dz/d,yaw:0,moveYaw:0});
  }
  assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.32,'control room is walkable at '+x+','+z);
 }
});
