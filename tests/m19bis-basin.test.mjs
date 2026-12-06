import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,GRID,createTraversal,height} from '../dist/m19bis-layout.js';
import {forgeWalkSurface} from '../dist/m19bis-forge-plan.js';
import {BASIN_ROUTE,BASIN_VALVE,BASIN_OUT,BASIN_GATE,BASIN_DECK_Y,basinNear,basinWalkSurface,makeBasinHydraulics} from '../dist/m19bis-basin-plan.js';

function setup(){
 const h=makeBasinHydraulics(),g=new ArenaGame([...COLLISIONS,h.barrier],()=>.5,createTraversal());
 g.mode='campaign';g.nextWave=Infinity;g.spawnTimer=Infinity;
 const place=(x,z)=>Object.assign(g.player,{x,z,elevation:forgeWalkSurface(x,z)?.height??basinWalkSurface(x,z)?.height??height(x,z),grounded:true});
 const walk=(x,z,check=true)=>{
  for(let i=0;i<870;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.32)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  if(check)assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.36,'cannot walk to '+[x,z]+', last position '+[g.player.x,g.player.z,g.player.elevation]);
 };
 return {g,h,walk,place};
}
test('walk continuously from the forge over the water, operate the valve and cross the opened lock',()=>{
 const {g,h,walk,place}=setup();place(...BASIN_ROUTE[0]);
 for(const p of BASIN_ROUTE.slice(1,4))walk(...p);
 assert.ok(basinNear(g.player,BASIN_VALVE));assert.equal(h.start(),true);
 for(const p of BASIN_ROUTE.slice(4,9)){walk(...p);assert.ok(Math.abs(g.player.elevation-BASIN_DECK_Y)<.25);}
 walk(27.5,-295,false);assert.ok(g.player.z>BASIN_GATE.z);
 const tr=()=>g.blocked({x:27.5,y:BASIN_DECK_Y+1.30,z:-287},{x:27.5,y:BASIN_DECK_Y+1.30,z:-291});
 assert.ok(tr());h.step(1.0);assert.ok(!h.snapshot().open);h.step(3.35);
 assert.ok(h.snapshot().open);assert.ok(!tr());
 walk(27.5,-295);walk(BASIN_OUT.x,BASIN_OUT.z);assert.ok(basinNear(g.player,BASIN_OUT));
 assert.ok(height(BASIN_OUT.x,BASIN_OUT.z)<BASIN_DECK_Y-10);
});
test('side platform is accessible and its rail is solid',()=>{
 const {g,walk,place}=setup();place(12.4,-254.1);walk(3.9,-254.1);
 walk(-4,-254.1,false);assert.ok(g.player.x>-1.2);
 walk(12.4,-254.1);
});
test('extension keeps terrain/collision sampling finite and hydraulics restore the same gate position',()=>{
 const h=makeBasinHydraulics();assert.ok(BASIN_OUT.z>GRID.min);assert.equal(Number.isFinite(height(27.5,-300)),true);
 assert.equal(h.snapshot().open,false);h.reset(true);assert.ok(h.snapshot().open);assert.equal(h.barrier.y,BASIN_GATE.y+4.32);
 assert.ok(!basinNear({x:BASIN_VALVE.x,z:BASIN_VALVE.z,elevation:-7.65},BASIN_VALVE));
});
