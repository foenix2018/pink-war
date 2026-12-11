import {FAREWELL_DURATION,QUIET_RELAYS} from '../dist/m20-farewell-rules.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m20-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM20Mission} from '../dist/m20-mission.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';

const cols=L.buildCollisions(),traversal=L.createTraversal();
const game=(hero)=>{const g=new ArenaGame(cols,()=>.5,traversal,hero);g.nextWave=-1;g.mode='campaign';return g;};
function walk(g,x,z,limit=4500){
 const y=L.groundSample(x,z);
 for(let f=0;f<limit;f++){
  const dx=x-g.player.x,dz=z-g.player.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(g.player.elevation-y)<.27)return true;
  const yaw=Math.atan2(-dx,-dz);g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
 }
 return false;
}
for(const hero of ['ghju','lylu']){
 test('N20 campaign route, checkpoint, and all 22 stage completions on foot: '+hero,()=>{
  const g=game(hero),checkpoints=new Map(),beats=[];
  const storage={
   getItem:key=>checkpoints.get(key),
   setItem:(key,value)=>checkpoints.set(key,value),
   removeItem:key=>checkpoints.delete(key),
  };
  const mk=()=>createM20Mission({game:g,characterId:hero,campaign:true,storage,hooks:{
   farewellStart:()=>beats.push('farewell'),quietStart:()=>beats.push('quiet'),finish:()=>beats.push('finish'),
  }});
  let mission=mk();
  mission.start();
  for(const [i,s] of L.objectiveStations().entries()){
   const id=L.INTERACTIONS[i].id;
   assert.equal(mission.stageId,id);
   // Test defeat is simulated deliberately; collision, step, trigger,
   // interaction, timers and checkpoints use the actual mission and controller.
   g.enemies=[];
   if(id==='s8-0'){
    assert.equal(mission.inSilence,true);
    assert.equal(mission.available(id),false);
    for(const p of QUIET_RELAYS){
     assert.ok(walk(g,p.face.x,p.face.z),p.id);
     assert.equal(mission.interact()?.id,p.id);
     g.time+=p.delay+.09;mission.update();
    }
   }else if(id!=='extract'){
    for(const {x,z} of L.GUIDES[i].slice(1))assert.ok(walk(g,x,z),id+' @ '+x+' '+z);
   }
   assert.ok(walk(g,s.face.x,s.face.z),id+' station');
   mission.update();
   if(L.ENCOUNTERS[id]?.length)assert.ok(mission.groups()[id]?.deployed>0,id+' encounter deployed');
   g.enemies=[];
   if(!automaticStage(20,id)){
    assert.equal(mission.interact()?.id,id,id+' deliberate interaction');
   }else if(mission.stageId===id&&!mission.hold)mission.update();
   if(mission.hold){
    g.time+=mission.hold.total+.2;mission.update();
    g.enemies=[];mission.update();
   }
   if(mission.stageId===id&&L.HOLDS[id]&&!mission.farewell.active){
    mission.update();g.enemies=[];if(mission.stageId===id&&!mission.farewell.active)mission.update();
   }
   if(id==='s7-2'){
    assert.equal(mission.farewell.active,true);
    assert.equal(mission.inSilence,false);
    g.time+=FAREWELL_DURATION+.05;mission.update();
    assert.equal(mission.inSilence,true);
    const key='pink-wars-m20-checkpoint-v1-'+hero;
    assert.equal(JSON.parse(checkpoints.get(key)).done.at(-1),id);
    mission=mk();mission.start({resume:true});
    assert.equal(mission.stageId,'s8-0');
   }
   assert.ok(mission.done.includes(id),id+' completed');
  }
  assert.equal(mission.done.length,22);
  assert.equal(mission.completed,true);
  assert.deepEqual(beats,['farewell','quiet','quiet','finish']);
  assert.equal(checkpoints.size,0);
 });
}
test('the formerly invisible pillars in the escape hall no longer block actual walking',()=>{
 const g=game('ghju');
 const anchors=[[130.256,-82.190],[157.673,-78.749],[142.876,-75.568],[137.614,-80.288]];
 for(const [x,z] of anchors){
  const pos={x:x-.85,z,elevation:12,grounded:true,verticalSpeed:0};
  g.replaceObstacles([...cols,{kind:'tree',x,y:12,z,hx:.23,hz:.23,height:3,navPad:.12}]);
  Object.assign(g.player,pos);g.planarVelocity={x:0,z:0};
  assert.equal(walk(g,x+.85,z,210),false,'legacy collision blocks the same path');
  g.replaceObstacles(cols);Object.assign(g.player,pos);g.planarVelocity={x:0,z:0};
  assert.ok(walk(g,x+.85,z,210),'the renderer-clear floor is walkable');
 }
});
