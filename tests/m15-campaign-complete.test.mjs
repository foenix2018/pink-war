import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../dist/m15-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM15Mission} from '../dist/m15-mission.js';
import {NYX_APPROACH,NYX_ENTRY,NYX_LAB} from '../dist/m15-nyx-lab-spec.js';
import {NYX_GENERATORS} from '../dist/m15-nyx.js';
import {spacePlan} from '../dist/m15-spaces.js';
import {POST_INTERIORS} from '../dist/m15-alpine-posts.js';
import {ARCHIVE_READING} from '../dist/m15-archive-reading.js';

test('Each of the four final shelters has its own wall treatment, lighting and optimized Blender asset',()=>{
 const plan=spacePlan(),uses=new Set(),wallTypes=new Set(),assets=new Set();
 for(const [id,p] of Object.entries(POST_INTERIORS)){
  uses.add(p.use);wallTypes.add(p.cladding);assets.add(ARCHIVE_READING[id+'-console'].asset.href);
  assert.ok(plan.doors.some(d=>d.id===id+'-door'&&d.gap===2.8));
  assert.ok(plan.walls.some(d=>d.id===id+'-south'));
 }
 assert.equal(uses.size,4);assert.equal(wallTypes.size,4);assert.equal(assets.size,4);
});
for(const characterId of ['ghju','lylu']){
 test('N15 all 23 campaign goals through NYX and evacuation: '+characterId,()=>{
  const makeGame=()=>{const g=new ArenaGame([],()=>.3,L.createTraversal(),characterId);
   // Collision traversal is verified in m15-revue; retain real colliders but skip unrelated nav rebuild.
   g.replaceObstacles=colliders=>{g.obstacles=colliders;};g.damage=()=>{};return g;};
  let checkpoint,completed=0;
  const storage={getItem:()=>checkpoint,setItem:(_,v)=>{checkpoint=v;},removeItem:()=>{checkpoint=null;}};
  let g=makeGame(),m=createM15Mission({game:g,characterId,storage,campaign:true,hooks:{finish:()=>completed++}});
  const to=({x,z,y})=>Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
  const clear=()=>{g.enemies=g.enemies.filter(e=>e.m15Nyx);};
  m.start();g.damage=()=>{};
  for(const [stage,goal] of L.INTERACTIONS.entries()){
   assert.equal(m.stageId,goal.id);to(goal);
   for(let tries=0;tries<8&&m.stage===stage&&!m.nyxGate.ready;tries++){
    m.update();clear();if(m.stage!==stage||m.nyxGate.ready)break;
    if(!m.hold)m.interact();
    g.time+=(m.hold?.remaining??0)+.1;
   }
   if(goal.id==='wave-b'){
    assert.equal(m.nyxGate.open,true);
    to(NYX_ENTRY);m.update();
    const e=g.enemies.find(e=>e.m15Nyx);assert.ok(e);
    const damage=zone=>g.damageEnemy(e,1e6,{x:e.x,y:e.elevation+1.6,z:e.z},zone,1);
    damage('torso');m.update();assert.equal(m.nyx.phase,2);
    for(const point of NYX_GENERATORS){
     to({x:point.x,z:point.z+1.82,y:14});assert.equal(m.interact()?.id,point.id);
    }
    damage('torso');m.update();assert.equal(m.nyx.phase,3);
    to({x:NYX_LAB.x,z:NYX_LAB.z-3,y:14});
    for(let i=0;i<152;i++){g.time+=.033;m.update(.033);}
    assert.equal(m.nyx.coreOpen,true);
    damage('nyx-core');m.update();assert.equal(m.nyxGate.open,true);
    assert.equal(JSON.parse(checkpoint).nyxCleared,true);
    to(NYX_APPROACH);m.update();
   }
   assert.ok(m.done.includes(goal.id),JSON.stringify({goal:goal.id,current:m.stageId,hold:m.hold,groups:m.groups()}));
   if(goal.id==='archive-decode'){
    const saved=m.done;
    g=makeGame();m=createM15Mission({game:g,characterId,storage,campaign:true,hooks:{finish:()=>completed++}});
    m.start({resume:true});assert.deepEqual(m.done,saved);
   }
  }
  assert.equal(m.completed,true);assert.equal(m.done.length,23);assert.equal(completed,1);assert.equal(checkpoint,null);
 });
}
