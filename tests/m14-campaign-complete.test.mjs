import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m14-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM14Mission} from '../dist/m14-mission.js';

for(const characterId of ['ghju','lylu']){
 test('N14 campaign: all 22 goals, lift and checkpoint for '+characterId,()=>{
  const col=L.buildCollisions(),g=new ArenaGame(col,()=>.5,L.createTraversal(),characterId);
  let snapshot,completed=0;
  const storage={getItem:()=>snapshot,setItem:(_,v)=>{snapshot=v;},removeItem:()=>{snapshot=null;}};
  let m=createM14Mission({game:g,characterId,storage,campaign:true,hooks:{finish:()=>completed++}});
  m.start();
  // This route test simulates surviving encounters; combat balance is tested separately.
  g.damage=()=>{};
  const clear=()=>{for(const e of g.enemies)e.hp=0;};
  for(const [stage,goal] of L.INTERACTIONS.entries()){
   assert.equal(m.stageId,goal.id);
   // The separate traversal regression walks every waypoint through the real physics.
   // Here place the test actor at each reached goal to isolate progression and saves.
   Object.assign(g.player,{x:goal.x,z:goal.z,elevation:goal.y,grounded:true,verticalSpeed:0});
   m.update();
   clear();m.update();
   if(m.stage===stage&&!m.hold)m.interact();
   for(let check=0;check<5&&m.stage===stage;check++){
    if(m.hold)assert.equal(m.hold.name,goal.id);
    // Combat-only rounds also use an internal hold of zero seconds.
    g.time+=(m.hold?.remaining??0)+.1;m.update();clear();m.update();
   }
   assert.ok(m.done.includes(goal.id),JSON.stringify({id:goal.id,current:m.stageId,hold:m.hold,time:g.time,groups:m.groups()[goal.id],state:g.state}));
   if(goal.id==='lift'){
    assert.equal(g.player.elevation,68);
    assert.equal(m.stageId,'arrival');assert.equal(JSON.parse(snapshot).stage,m.stage);
    const whenResumed=new ArenaGame(col,()=>.5,L.createTraversal(),characterId);
    const resumed=createM14Mission({game:whenResumed,characterId,storage,campaign:true});
    resumed.start({resume:true});
    assert.equal(resumed.stageId,'arrival');assert.deepEqual(resumed.done,m.done);
   }
  }
  assert.equal(m.completed,true);assert.equal(completed,1);assert.equal(snapshot,null);
 });
}
