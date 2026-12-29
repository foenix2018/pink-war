import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m16-layout.js?v=shared-navigation-v76';
import {ArenaGame} from '../dist/game-logic.js';
import {createM16Mission} from '../dist/m16-mission.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {attachOutdoorRefuges,planOutdoorRefuges} from '../dist/m16-outdoor-refuges.js';

test('both outdoor roofs are over actual shelter slabs, not over the VTOL or doorways',()=>{
 const roofs=planOutdoorRefuges(L.chapterSpaces());
 assert.deepEqual(roofs.map(p=>p.id),['s16-arena-0','s16-evac-0']);
 for(const p of roofs){
  assert.ok(p.slab.w>=p.w&&p.slab.d>=p.d&&p.slab.y>=p.door.y+p.door.h+.4,p.id);
  assert.ok(p.door.axis==='x'||p.door.axis==='z');
  assert.equal(p.door.gap,2.8);
 }
 const boxes=[];
 const art=attachOutdoorRefuges(T,L.chapterSpaces(),{mats:{},box:(...a)=>boxes.push(a),beam:()=>{},mesh:()=>({rotation:{x:0}}),light:()=>{},compact:true});
 for(const p of roofs){
  const d=p.door,axis=d.axis==='x';
  const fittings=boxes.filter(([x,y,z])=>Math.abs(x-(d.x+(axis?0:d.side*.20)))<.001&&Math.abs(z-(d.z+(axis?d.side*.20:0)))<.001);
  assert.equal(fittings.length,3);
  assert.ok(fittings.every(([,y,,,h])=>y-h/2>=d.y+d.h&&y+h/2<d.y+d.h+.15),p.id);
 }
 art.dispose();
});
for(const characterId of ['ghju','lylu']){
 test('N16 22 campaign goals, testimony, rescue and saved extraction: '+characterId,()=>{
  const col={closed:L.buildCollisions({gateOpen:false}),open:L.buildCollisions({gateOpen:true})};
  const game=new ArenaGame([],()=>.3,L.createTraversal(),characterId);
  // Traversal and proximity are verified separately with the actual controller. Here isolate
  // mission progression and keep authoritative colliders while skipping a nav graph rebuild.
  let rebuilds=0;game.replaceObstacles=colliders=>{rebuilds++;game.obstacles=colliders.some(p=>p.id===L.GATE.id)?col.closed:col.open;};
  let saved=null,completed=0,line=true;const spoken=[];
  const storage={getItem:()=>saved,setItem:(_,v)=>{saved=v;},removeItem:()=>{saved=null;}};
  const setup=()=>createM16Mission({game,characterId,storage,campaign:true,hooks:{finish:()=>completed++,say:id=>spoken.push(id),setLine:v=>{line=v;}}});
  let mission=setup();mission.start();
  for(const [stage,it] of L.INTERACTIONS.entries()){
   assert.equal(mission.stageId,it.id);
   const spot=L.objectiveStations().find(p=>p.id===it.id);
   const move=spot.automatic?it:spot.face;
   Object.assign(game.player,{x:move.x,z:move.z,elevation:it.y,grounded:true});
   for(let tries=0;tries<8&&mission.stage===stage;tries++){
    mission.update();game.enemies=[];
    if(mission.stage!==stage)break;
    if(!mission.hold)mission.interact();
    game.time+=(mission.hold?.remaining??0)+.1;
   }
   assert.ok(mission.done.includes(it.id),JSON.stringify({expected:it.id,actual:mission.stageId,groups:mission.groups()}));
   if(it.id==='seal')assert.equal(line,false);
   if(it.id==='relay'){
    const done=mission.done;
    mission=setup();mission.start({resume:true});
    assert.deepEqual(mission.done,done);
    assert.equal(line,false);
    assert.deepEqual(mission.opened,[L.GATE.id]);
   }
  }
  assert.equal(rebuilds,3, "new mission, checkpoint restore and gate transition only");
  assert.equal(mission.completed,true);assert.equal(completed,1);assert.equal(mission.done.length,22);
  assert.ok(spoken.indexOf('gab')>=0&&spoken.indexOf('gab')<spoken.indexOf('car'));
  assert.ok(spoken.includes('fin'));assert.equal(saved,null);
 });
}
