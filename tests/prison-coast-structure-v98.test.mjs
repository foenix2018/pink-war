import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {createPrisonTraversal,prisonColliders,prisonCameraFraction,coastFall,coastCheckpoint} from '../dist/prison-state.js';
import {segmentBox} from '../dist/world-collision.js';
import {createPrisonCoastGround,prisonSurfMix} from '../dist/prison-coast-audio.js';
const manifest=JSON.parse(fs.readFileSync(new URL('../dist/assets/prison/prison-v93-collisions.json',import.meta.url)));
test('Native camera volume sweeps at all 18 authored coastal support, grapple, ledge and flight points',()=>{
 const boxes=prisonColliders(manifest,[]),coast=boxes.filter(b=>/^CoastRock|^CoastErosion/.test(b.name));
 const points=[...manifest.coastCheckpoints,...manifest.ledges.flatMap(l=>[l.from,l.land]),...manifest.grapples.filter(a=>a.name.startsWith('Grapple_Coast')).flatMap(a=>[a.from,a.land]),...manifest.jetpackGaps.flatMap(a=>[a.from,a.land])];
 assert.equal(points.length,18);let clipped=0,rays=0;
 for(const [x,y,z] of points){
  const start={x,y:y+1.55,z};assert.ok(!coast.some(b=>segmentBox(start,start,b)!==null));
  for(let i=0;i<16;i++){
   const a=i*Math.PI/8,end={x:x+Math.cos(a)*5,y:y+1.9,z:z+Math.sin(a)*5},f=prisonCameraFraction(start,end,boxes);
   rays++;if(f<1)clipped++;
   const p={x:start.x+(end.x-start.x)*f,y:start.y+(end.y-start.y)*f,z:start.z+(end.z-start.z)*f};
   assert.ok(!coast.some(b=>segmentBox(p,p,b)!==null),JSON.stringify({start,end,f,p}));
  }
 }
 assert.equal(rays,288);assert.ok(clipped>0);console.log('V98 camera rays',rays,'clipped',clipped,'no penetration');
});
test('Actual shore fall traverses the visible playable sand then water, checkpoint kept and V97 audio surface unchanged',()=>{
 const actor=new ArenaGame(prisonColliders(manifest,[]),()=>.5,createPrisonTraversal(manifest),'lylu');actor.mode='campaign';actor.hideoutPreparationChecked=true;actor.nextWave=Infinity;actor.spawnTimer=Infinity;actor.toSpawn=0;
 const ground=createPrisonCoastGround(manifest);const [x,y,z]=manifest.points.spawn;Object.assign(actor.player,{x,z,elevation:y,grounded:true,verticalSpeed:0,crouched:false});
 assert.equal(ground(actor.player).surface,'sand');assert.ok(prisonSurfMix(actor.player).gain>.6);let steps=0;
 for(;steps<400&&!coastFall(actor.player);steps++)actor.step(1/60,{x:0,z:1,yaw:0});
 assert.ok(actor.player.z>228&&!actor.player.grounded&&coastFall(actor.player));assert.notEqual(ground(actor.player).surface,'sand');
 assert.deepEqual(coastCheckpoint({coast:0}),{x:-8,y:-28,z:224});assert.deepEqual(coastCheckpoint({coast:2}),{x:7,y:-19,z:198});
 console.log('V98 real shore fall',steps,actor.player.z,actor.player.elevation);
});
