import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {COLLISIONS,createTraversal,height} from '../dist/m19bis-layout.js';
import {LIFT_LOW,LIFT_HIGH,LIFT_CAR,LIFT_TRAVEL,LIFT_END,liftNear,makeAscentLift} from '../dist/m19bis-lift-plan.js';

function setup(){
 const lift=makeAscentLift(),g=new ArenaGame([...COLLISIONS,...lift.parts],()=>.5,createTraversal());
 lift.reset();g.mode='campaign';g.nextWave=Infinity;g.spawnTimer=Infinity;
 const place=(x,z,y=LIFT_LOW)=>Object.assign(g.player,{x,z,elevation:y,grounded:true});
 const walk=(x,z,check=true)=>{
  for(let i=0;i<870;i++){
   const dx=x-g.player.x,dz=z-g.player.z,d=Math.hypot(dx,dz);if(d<.32)break;
   const yaw=Math.atan2(-dx,-dz);
   g.step(.025,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw,sprint:false});
  }
  if(check)assert.ok(Math.hypot(x-g.player.x,z-g.player.z)<.36,'cannot walk to '+[x,z]+', last position '+[g.player.x,g.player.z,g.player.elevation]);
 };
 return {g,lift,place,walk};
}
test('walk aboard from the tunnel, ride all 50 m with swept collision and step off at the high landing',()=>{
 const {g,lift,place,walk}=setup();place(31.5,-344.82);
 walk(38.25,-344.82);walk(43.16,-344.27);
 assert.equal(g.player.elevation,LIFT_LOW);
 assert.ok(height(43,-344.8)<LIFT_LOW-5);
 assert.equal(lift.start(g.player),true);
 let previous=g.player.elevation;
 for(let i=0;i<620;i++){
  lift.step(.025,g.player);g.step(.025,{x:0,z:0});
  assert.ok(g.player.elevation>=previous-1e-8);
  assert.ok(g.player.elevation-previous<.17);
  assert.ok(Math.abs(g.player.elevation-lift.snapshot().y)<.036);
  previous=g.player.elevation;
 }
 assert.equal(lift.snapshot().delta,LIFT_TRAVEL);assert.equal(g.player.elevation,LIFT_HIGH);
 walk(47,-344.55);walk(57.5,-344.55);walk(LIFT_END.x,LIFT_END.z);
 assert.ok(liftNear(g.player,LIFT_END,LIFT_HIGH));
});
test('lower east shutter blocks the unsafe exit and ascent does not carry a player on the landing',()=>{
 const {g,lift,place,walk}=setup();place(43,-344.7);
 walk(49,-344.7,false);assert.ok(g.player.x<LIFT_CAR.x+LIFT_CAR.hx);
 assert.equal(lift.start(g.player),false);
 place(43.16,-344.27);assert.ok(lift.start(g.player));
 place(37.8,-344.7);lift.step(.25,g.player);assert.equal(g.player.elevation,LIFT_LOW);
});
test('completed run restores lift and upper exit and cannot be restarted from the pit',()=>{
 const {lift,g,place}=setup();
 place(43.0,-344.7,-9);assert.ok(!lift.start(g.player));
 lift.reset(true);assert.ok(lift.snapshot().complete);assert.equal(lift.snapshot().y,LIFT_HIGH);
 assert.ok(!lift.start(g.player));assert.equal(lift.parts.find(x=>x.id==='cabine-portillon-est').y,LIFT_HIGH+3);
});
test('Blender guide rollers are authored in two instanced batches outside the platform',async()=>{
 const {readFileSync}=await import('node:fs'),{gunzipSync}=await import('node:zlib');
 const {liftGuideSites,LIFT_GUIDE_BYTES}=await import('../dist/m19bis-lift-guides.js');
 const compressed=readFileSync(new URL('../dist/assets/m19bis/lift-guide.glb.gz',import.meta.url));
 assert.ok(compressed.length<8000);
 const bin=gunzipSync(compressed);
 assert.equal(bin.toString('ascii',0,4),'glTF');assert.equal(bin.length,LIFT_GUIDE_BYTES);
 const json=JSON.parse(bin.toString('utf8',20,20+bin.readUInt32LE(12)));
 assert.equal(json.meshes.length,2);
 assert.ok(json.nodes.filter(n=>n.mesh!==undefined).every(n=>n.name.startsWith('LiftGuidePart')));
 const sites=liftGuideSites(LIFT_CAR);
 assert.equal(sites.length,4);assert.ok(sites.every(p=>Math.abs(p.z)>LIFT_CAR.hz+.5));
});
