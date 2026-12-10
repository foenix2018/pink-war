import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createM12Mission} from '../dist/m12-mission.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';
import {planEvacRailLights} from '../dist/m12-evac-guidance.js';
import {ROAD_DECKS,ROAD_RAILS,ROUTE,INTERACTIONS,createTraversal,buildCollisions,nearRoute,walkSurfaces} from '../dist/m12-layout.js';

test('evacuation repeaters fit the real rail posts on both sides of the deck',()=>{
 const lights=planEvacRailLights(ROAD_DECKS,ROAD_RAILS);
 assert.equal(lights.length,16);
 for(const l of lights){
  assert.ok(!nearRoute(l.x,l.z,l.y,2.85));
  assert.ok(walkSurfaces(l.x,l.z).some(s=>s.id==='route-'+l.index&&Math.abs(s.height-l.y)<1e-6));
 }
});

for(const hero of ['ghju','lylu'])test(hero+' can walk continuously from the occupied relay through evacuation after resuming',()=>{
 const tr=createTraversal(),g=new ArenaGame(buildCollisions(),()=>.5,tr,hero);
 const values=new Map(),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)};
 let finished=0;
 const options={game:g,characterId:hero,storage,hooks:{finish:()=>finished++}};
 let m=createM12Mission(options);m.start();
 const station=id=>INTERACTIONS.find(e=>e.id===id);
 const place=e=>Object.assign(g.player,{x:e.x,z:e.z,elevation:e.y,grounded:true});
 const clear=()=>{g.enemies=[];g.nextWave=-1;g.toSpawn=0;};
 const runStage=stage=>{
  clear();m.update();clear();
  if(automaticStage(12,stage.id))m.update();
  else assert.ok(m.interact(),stage.id);
  for(let n=0;n<6&&m.stageId===stage.id;n++){g.time+=60;clear();m.update();}
  assert.notEqual(m.stageId,stage.id);
 };
 const endIndex=INTERACTIONS.findIndex(s=>s.id==='relais');
 // Set up the pre-relay objectives quickly. From the relay itself onward
 // the test does not reset or teleport the player.
 for(const s of INTERACTIONS.slice(0,endIndex)){place(s);runStage(s);}
 m=createM12Mission(options);m.start({resume:true});
 assert.equal(m.stageId,'relais');
 assert.ok(m.done.includes('assaut'));
 place(station('relais'));runStage(station('relais'));assert.equal(m.stageId,'extraction');
 const start=ROUTE.findIndex(([x,y,z])=>x===89&&y===12&&z===-27);
 for(let i=start+1;i<ROUTE.length;i++){
  const [x,y,z]=ROUTE[i];let arrived=false;
  for(let n=0;n<650;n++){
   const p=g.player,dx=x-p.x,dz=z-p.z;
   if(Math.hypot(dx,dz)<.14&&Math.abs(p.elevation-y)<.20){arrived=true;break;}
   assert.ok(p.elevation>=3.75,'leave deck at '+i);
   g.step(1/30,{yaw:Math.atan2(-dx,-dz),z:-Math.min(1,Math.hypot(dx,dz)*3)});
  }
  assert.ok(arrived,'walking segment '+i);
  if(i===35){runStage(station('extraction'));assert.equal(m.stageId,'evacuation');}
 }
 runStage(station('evacuation'));
 assert.ok(m.completed);assert.equal(finished,1);
});
