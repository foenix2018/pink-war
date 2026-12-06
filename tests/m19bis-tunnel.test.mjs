import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {basinWalkSurface} from '../dist/m19bis-basin-plan.js';
import {TUNNEL_Y,TUNNEL_ROUTE,TUNNEL_GATE,TUNNEL_PANEL,TUNNEL_END,tunnelNear,tunnelWalk,makeTunnelVentilation} from '../dist/m19bis-tunnel-plan.js';
function setup(){
 const vent=makeTunnelVentilation(),g=new ArenaGame([...COLLISIONS,vent.leaf],()=>.5,createTraversal());
 g.mode='campaign';g.nextWave=Infinity;g.spawnTimer=Infinity;
 const place=(x,z)=>Object.assign(g.player,{x,z,elevation:basinWalkSurface(x,z)?.height??tunnelWalk(x,z)?.height??height(x,z),grounded:true});
 const walk=(x,z,check=true)=>{
  for(let i=0;i<870;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.32)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  if(check)assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.36,'cannot walk to '+[x,z]+', last position '+[g.player.x,g.player.z,g.player.elevation]);
 };
 return {g,vent,walk,place};
}
test('walk from the basin onto zone 06, purge at the console and cross the physically opened door',()=>{
 const {g,vent,walk,place}=setup();place(...TUNNEL_ROUTE[0]);
 for(const p of TUNNEL_ROUTE.slice(1,6))walk(...p);
 assert.ok(tunnelNear(g.player,TUNNEL_PANEL));assert.equal(vent.start(),true);
 walk(27.5,-330);walk(27.5,-335,false);assert.ok(g.player.z>TUNNEL_GATE.z);
 const line=()=>g.blocked({x:27.5,y:TUNNEL_Y+1.30,z:-330},{x:27.5,y:TUNNEL_Y+1.30,z:-334});
 assert.ok(line());vent.step(.8);assert.ok(!vent.snapshot().open);vent.step(3);
 assert.ok(vent.snapshot().open);assert.ok(!line());
 walk(27.5,-336);walk(28.1,-341);walk(...TUNNEL_ROUTE.at(-1));assert.ok(tunnelNear(g.player,TUNNEL_END));
 assert.ok(Math.abs(g.player.elevation-TUNNEL_Y)<.25);
});
test('both cells allow entry and return to the main tube',()=>{
 const {g,walk,place}=setup();
 place(27.6,-322.9);walk(18.9,-322.9);walk(27.6,-322.9);
 walk(27.6,-315.3);walk(36.7,-315.3);walk(27.5,-315.3);
 assert.equal(g.player.elevation,TUNNEL_Y);
});
test('save restore and detector height are tied to the moving gate and real deck',()=>{
 const vent=makeTunnelVentilation();
 vent.reset(true);assert.ok(vent.snapshot().open);assert.equal(vent.leaf.y,TUNNEL_Y+5.45);
 vent.reset();assert.equal(vent.leaf.y,TUNNEL_Y);
 assert.ok(!tunnelNear({x:TUNNEL_PANEL.x,z:TUNNEL_PANEL.z,elevation:-7.65},TUNNEL_PANEL));
});
