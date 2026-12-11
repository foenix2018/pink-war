import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {DATA_Y,DATA_ROUTE,DATA_RACKS,DATA_CORE,DATA_CONTROL,DATA_END,dataNear,dataWalkSurface,createDataArchive} from '../dist/m19bis-data-plan.js';
function setup(){
 const g=new ArenaGame(COLLISIONS,()=>.5,createTraversal());g.mode='campaign';g.nextWave=Infinity;g.spawnTimer=Infinity;
 const place=(x,z)=>Object.assign(g.player,{x,z,elevation:DATA_Y,grounded:true});
 const walk=(x,z,check=true)=>{
  for(let i=0;i<870;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.32)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  if(check)assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.36,'cannot walk to '+[x,z]+', last position '+[g.player.x,g.player.z,g.player.elevation]);
 };
 return {g,walk,place};
}
test('walk from the upper lift landing to the cathedral and around the data core without dropping or jumping',()=>{
 const {g,walk,place}=setup();place(...DATA_ROUTE[0]);
 for(const p of DATA_ROUTE.slice(1,5)){walk(...p);assert.equal(g.player.elevation,DATA_Y);}
 assert.ok(dataNear(g.player,DATA_CONTROL));
 for(const p of DATA_ROUTE.slice(5)){walk(...p);assert.equal(g.player.elevation,DATA_Y);}
 assert.ok(dataNear(g.player,DATA_END));
 assert.ok(dataWalkSurface(DATA_END.x,DATA_END.z).height>height(DATA_END.x,DATA_END.z)+8);
});
test('plinth and racks have solid footprints and can be approached without replacing the cathedral deck',()=>{
 const {g,walk,place}=setup();place(DATA_CORE.x-10,DATA_CORE.z);
 walk(DATA_CORE.x,DATA_CORE.z,false);assert.ok(g.player.x<DATA_CORE.x-4.9);
 const r=DATA_RACKS[0];place(r.x,r.z+4.0);walk(r.x,r.z,false);assert.ok(g.player.z>r.z+r.d*.4);
});
test('archive takes a short perceptible read rather than instant unlock, and restores from prior completion',()=>{
 const c=createDataArchive();c.step(3);assert.equal(c.snapshot().readable,false);
 assert.equal(c.start(),true);c.step(.3);assert.ok(c.snapshot().position>0);
 assert.equal(c.snapshot().readable,false);c.step(2.2);assert.equal(c.snapshot().readable,true);
 assert.equal(c.start(),false);c.reset(true);assert.deepEqual(c.snapshot(),{active:true,position:1,readable:true});
 assert.ok(!dataNear({x:DATA_CONTROL.x,z:DATA_CONTROL.z,elevation:DATA_Y-3},DATA_CONTROL));
});
test('bridge finish is limited to the exposed deck and walking back from the nave keeps the same height',async()=>{
 const {DATA_CONNECTOR:a,DATA_BRIDGE,DATA_FLOOR,DATA_Z}=await import('../dist/m19bis-data-plan.js');
 const {LIFT_DECKS}=await import('../dist/m19bis-lift-plan.js');
 assert.ok(a.start>DATA_BRIDGE.x-DATA_BRIDGE.hx);
 assert.equal(a.start,LIFT_DECKS[2].x+LIFT_DECKS[2].hx);
 assert.equal(a.end,DATA_FLOOR.x-DATA_FLOOR.hx);
 assert.ok(a.end<DATA_BRIDGE.x+DATA_BRIDGE.hx);
 const {g,walk,place}=setup();place(77,DATA_Z);
 for(const x of [74.7,69.6,65.5,62.45]){
  walk(x,DATA_Z+.73);
  assert.equal(g.player.elevation,DATA_Y);
 }
});
test('the first six racks feed real rear trays with no cables crossing the public aisle',async()=>{
 const {SERVICE_RACK_COUNT,dataRackFamily,rackServicePath}=await import('../dist/m19bis-data-service.js');
 const rows=DATA_RACKS.filter((_,i)=>i%7<SERVICE_RACK_COUNT);
 assert.equal(rows.length,6);assert.deepEqual(new Set(rows.map((_,i)=>dataRackFamily(i))),new Set(['calcul','optique']));
 for(const row of rows)for(const lane of [0,1]){
  const points=rackServicePath(row,DATA_Y,lane);
  assert.ok(points.every(([,y,z])=>y>DATA_Y+8&&(z-row.z)*row.side>0));
  assert.equal(points.at(-1)[1],DATA_Y+12.52);
  assert.equal(points.at(-1)[2],row.z+row.side*2.15);
 }
});
test('the archive console reports the same real reading cycle and restored state as the scene',async()=>{
 const {archiveDisplayState}=await import('../dist/m19bis-data-console.js');
 const c=createDataArchive();
 assert.equal(archiveDisplayState(c.snapshot()).key,'ready');
 c.start();c.step(1.25);
 assert.equal(archiveDisplayState(c.snapshot()).key,'reading-50');
 c.step(1.21);
 assert.equal(archiveDisplayState(c.snapshot()).key,'readable');
 c.reset(true);assert.equal(archiveDisplayState(c.snapshot()).key,'readable');
});
test('the archive exit and assembly threshold share a guarded, level passage',async()=>{
 const {DATA_OUT,DATA_Z,dataCollisionParts}=await import('../dist/m19bis-data-plan.js');
 const {factoryWalk}=await import('../dist/m19bis-factory-plan.js');
 assert.ok(factoryWalk(DATA_OUT.naveEdge,DATA_Z));
 assert.ok(dataWalkSurface(DATA_OUT.naveEdge-.03,DATA_Z));
 assert.equal(dataCollisionParts().filter(c=>c.id.startsWith('garde-corps-atelier')).length,2);
 const {g,walk,place}=setup();place(130.9,DATA_Z);
 for(const x of [135.63,139.11,143.0,139.12,135.02,131.3]){
  walk(x,DATA_Z);assert.equal(g.player.elevation,DATA_Y);
 }
 place(137.12,DATA_Z);walk(137.12,DATA_Z+3.4,false);
 assert.ok(g.player.z<DATA_Z+DATA_OUT.railHalf);
});
