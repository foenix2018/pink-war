import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal} from '../dist/m19bis-layout.js';
import {FACTORY_Y,FACTORY_Z,FACTORY_ROUTE,FACTORY_EXIT,FACTORY_CONSOLE,FACTORY_GATE,SLEEPERS,factoryNear,createFactoryEncounter} from '../dist/m19bis-factory-plan.js';
function setup(){
 const f=createFactoryEncounter();f.reset();
 const g=new ArenaGame([...COLLISIONS,f.door],()=>.5,createTraversal());g.mode='campaign';g.nextWave=Infinity;g.spawnTimer=Infinity;
 const place=(x,z)=>Object.assign(g.player,{x,z,elevation:FACTORY_Y,grounded:true,hp:100});
 const walk=(x,z,check=true)=>{
  for(let i=0;i<870;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.32)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  if(check)assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.36,'cannot walk to '+[x,z]+', last position '+[g.player.x,g.player.z,g.player.elevation]);
 };
 return {f,g,walk,place};
}
test('walk from the cathedral into the factory and pass the real herse only after isolation',()=>{
 const {f,g,walk,place}=setup();place(...FACTORY_ROUTE[0]);
 for(const p of FACTORY_ROUTE.slice(1,5))walk(...p);
 assert.ok(factoryNear(g.player,FACTORY_CONSOLE));assert.ok(!f.activateConsole(g));
 walk(187.5,FACTORY_Z);walk(195,FACTORY_Z,false);
 assert.ok(g.player.x<FACTORY_GATE.x);
 f.reset(true);walk(195,FACTORY_Z);walk(FACTORY_EXIT.x,FACTORY_EXIT.z);
 assert.ok(factoryNear(g.player,FACTORY_EXIT));assert.equal(g.player.elevation,FACTORY_Y);
});
test('sleeping optics charge first; three native enemies can be defeated and release the console',()=>{
 const {f,g,place}=setup();place(143.8,FACTORY_Z);
 f.step(2.45,g,true);assert.equal(g.enemies.length,0);assert.ok(f.snapshot(g).units[0].charge>0);
 f.step(1.3,g,true);assert.equal(g.enemies.length,0);
 f.step(3.0,g,true);assert.equal(g.enemies.length,3);assert.deepEqual(g.enemies.map(e=>e.form),SLEEPERS.map(e=>e.form));assert.ok(!f.activateConsole(g));
 for(const e of [...g.enemies]){
  for(let i=0;i<9&&g.enemies.includes(e);i++){
   const oz=e.z+(e.z<FACTORY_Z?2.45:-2.45),x=e.x-1.6;
   place(x,oz);g.cooldown=0;g.refillWeapon();
   const origin={x,y:FACTORY_Y+1.18,z:oz};
   assert.equal(g.shoot(origin,{x:e.x-x,y:e.elevation+e.aimHeight-origin.y,z:e.z-oz}),true);
   for(let j=0;j<6;j++)g.step(.025,{x:0,z:0});
  }
  assert.ok(!g.enemies.includes(e),e.factoryId);
 }
 assert.equal(f.remaining(g),0);assert.ok(f.activateConsole(g));assert.ok(f.snapshot(g).moving);
 f.step(3,g,true);assert.ok(f.snapshot(g).open);
});
test('completed arrival restores gate and never respawns the assembly wave',()=>{
 const {f,g}=setup();f.reset(true);f.step(30,g,true);
 assert.equal(g.enemies.length,0);assert.equal(f.remaining(g),0);assert.equal(f.snapshot(g).open,true);
});
test('the first conveyor drives are Blender meshes within the existing machine footprint',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const {INFEED_DRIVES,INFEED_POSTS,INFEED_END,CONVEYOR_DRIVE_BYTES}=await import('../dist/m19bis-factory-conveyor.js');
 const {factoryCollisionParts}=await import('../dist/m19bis-factory-plan.js');
 const compressed=readFileSync(new URL('../dist/assets/m19bis/conveyor-drive.glb.gz',import.meta.url));
 assert.ok(compressed.byteLength<9500);
 const b=gunzipSync(compressed);
 assert.equal(b.length,CONVEYOR_DRIVE_BYTES);assert.equal(b.toString('ascii',0,4),'glTF');
 const doc=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(doc.meshes.length,2);
 for(const c of factoryCollisionParts().filter(c=>c.id.startsWith('convoyeur-long'))){
  assert.ok([...INFEED_DRIVES,...INFEED_POSTS,INFEED_END].every(x=>Math.abs(x-c.x)<=c.hx));
 }
});
test('outfeed stations and roller line stay in the inherited side volumes',async()=>{
 const {OUTFEED_END,OUTFEED_STATIONS}=await import('../dist/m19bis-factory-outfeed.js');
 const {factoryCollisionParts}=await import('../dist/m19bis-factory-plan.js');
 const lines=factoryCollisionParts().filter(c=>c.id.startsWith('convoyeur-long'));
 assert.equal(lines.length,2);
 for(const line of lines){
  assert.ok(OUTFEED_STATIONS.every(x=>x-1.10>line.x-line.hx&&x+1.10<line.x+line.hx));
  assert.ok(OUTFEED_END<line.x+line.hx);
 }
});
test('the physical panel follows the real isolation cycle, and the deck joins the bridge at level',async()=>{
 const {factoryConsoleStatus}=await import('../dist/m19bis-factory-controls.js');
 const {THRESHOLD,thresholdWalk}=await import('../dist/m19bis-threshold-plan.js');
 const {f,g,walk,place}=setup();
 assert.equal(factoryConsoleStatus(f.snapshot(g)).key,'locked');
 f.step(7,g,true);g.enemies.length=0;
 assert.equal(factoryConsoleStatus(f.snapshot(g)).key,'ready');
 assert.ok(f.activateConsole(g));assert.equal(factoryConsoleStatus(f.snapshot(g)).key,'moving');
 f.step(2.46,g,true);assert.equal(factoryConsoleStatus(f.snapshot(g)).key,'open');
 assert.equal(f.door.y,FACTORY_Y+FACTORY_GATE.travel);
 place(196.5,FACTORY_Z);
 walk(THRESHOLD.start+.42,FACTORY_Z);walk(202.5,FACTORY_Z);walk(197.0,FACTORY_Z);
 assert.equal(g.player.elevation,FACTORY_Y);assert.equal(thresholdWalk(202.5,FACTORY_Z).height,FACTORY_Y);
});
