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

test('the forge and basin have one visual seam and continuous collision rails at the landing',async()=>{
 const {BASIN_LANDING:p,trimBasinEntry,basinLandingCollision}=await import('../dist/m19bis-basin-landing.js');
 const {FORGE_DECK,forgeWalkSurface}=await import('../dist/m19bis-forge-plan.js');
 const {BASIN_DECKS,BASIN_DECK_Y,basinWalkSurface}=await import('../dist/m19bis-basin-plan.js');
 const entry=trimBasinEntry(BASIN_DECKS[0]);
 assert.ok(Math.abs(entry.z+entry.hz-(FORGE_DECK.z-FORGE_DECK.hz))<1e-8);
 assert.equal(forgeWalkSurface(12.5,p.join+.01).height,FORGE_DECK.y);
 assert.equal(basinWalkSurface(12.5,p.join-.01).height,BASIN_DECK_Y);
 for(const b of basinLandingCollision())assert.ok(Math.abs(b.x-12.5)-b.hx>3.5);
 assert.equal(basinLandingCollision().length,10);
});

test('localized water variation joins the real spill points without moving the base plane',async()=>{
 const {SPILLS}=await import('../dist/m19bis-basin-plan.js');
 const {surfaceWake,basinWaterGeometry}=await import('../dist/m19bis-basin-water.js');
 const T=await import('../dist/vendor/three.webgpu.min.js');
 for(const s of SPILLS)assert.ok(surfaceWake(s.tx,s.tz,SPILLS)>.82);
 assert.ok(surfaceWake(30,-261,SPILLS)<.02);
 const g=basinWaterGeometry(T,SPILLS,true);
 assert.ok(g.attributes.position.count<450);
 assert.ok(g.attributes.color.array.every(Number.isFinite));
 for(let i=0;i<g.attributes.position.count;i++)assert.equal(g.attributes.position.getZ(i),0);
});

test('the basin display follows the existing hydraulic cycle through checkpoint restore',async()=>{
 const {basinValveState}=await import('../dist/m19bis-basin-valve-art.js');
 const {makeBasinHydraulics}=await import('../dist/m19bis-basin-plan.js');
 const cycle=makeBasinHydraulics();
 assert.equal(basinValveState(cycle.snapshot()),'waiting');
 cycle.start();cycle.step(1.9);assert.equal(basinValveState(cycle.snapshot()),'balancing');
 cycle.step(2.4);assert.equal(basinValveState(cycle.snapshot()),'equalized');
 cycle.reset(true);assert.equal(basinValveState(cycle.snapshot()),'equalized');
 cycle.reset();assert.equal(basinValveState(cycle.snapshot()),'waiting');
});

test('both scaled Blender rotors share a bounded asset and their footings remain off the path',async()=>{
 const {readFileSync}=await import('node:fs');
 const {gunzipSync}=await import('node:zlib');
 const {TURBINES,BASIN_DECKS}=await import('../dist/m19bis-basin-plan.js');
 const {BASIN_ROTOR_BYTES,basinTurbineMount}=await import('../dist/m19bis-basin-turbines.js');
 const packed=readFileSync(new URL('../dist/assets/m19bis/basin-rotor.glb.gz',import.meta.url));
 const bytes=gunzipSync(packed);assert.ok(packed.length<27000);
 assert.equal(bytes.length,BASIN_ROTOR_BYTES);assert.equal(bytes.toString('ascii',0,4),'glTF');
 const glb=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert.equal(glb.images?.length??0,0);assert.ok(glb.nodes.find(n=>n.name==='BasinRotor')?.children.length>=3);
 for(const [i,p] of TURBINES.entries()){
  const m=basinTurbineMount(p,i);
  for(const x of m.saddles)
   assert.ok(BASIN_DECKS.every(d=>Math.abs(p.z-d.z)>d.hz+1||Math.abs(x-d.x)>d.hx+1));
  assert.equal(m.rotor[2],p.z+.94);
 }
});

test('the raised leaf fits below its receiving head and the tunnel sill aligns with the next deck',async()=>{
 const {basinGateRig,TUNNEL_LINK_Z,trimBasinTunnelTail}=await import('../dist/m19bis-basin-gate-art.js');
 const {BASIN_GATE,BASIN_DECKS,makeBasinHydraulics}=await import('../dist/m19bis-basin-plan.js');
 const {TUNNEL_DECKS}=await import('../dist/m19bis-tunnel-plan.js');
 const rig=basinGateRig(BASIN_GATE),state=makeBasinHydraulics();
 state.reset(true);
 const top=state.barrier.y-BASIN_GATE.y+BASIN_GATE.height;
 assert.ok(rig.receivingY-top>.4);
 assert.equal(TUNNEL_LINK_Z,TUNNEL_DECKS[0].z+TUNNEL_DECKS[0].hz);
 const b=trimBasinTunnelTail(BASIN_DECKS[2]);
 assert.ok(Math.abs(b.z-b.hz-TUNNEL_LINK_Z)<1e-10);
});
