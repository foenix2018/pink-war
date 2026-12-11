import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {JANUS_BENCHES} from '../dist/m18-janus-benches.js';
import {planLateRooms} from '../dist/m15-m20-room-program.js';

test('both Blender models are compact and use different material finishes',()=>{
 for(const a of Object.values(JANUS_BENCHES)){
  const disk=readFileSync(new URL('../dist/assets/m18-janus/'+a.file+'.glb.gz',import.meta.url));
  assert.ok(disk.length<32000);
  const bytes=gunzipSync(disk);
  assert.equal(bytes.length,a.bytes);
  const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)));
  assert.ok(json.meshes.length<13);
  assert.ok(json.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+json.accessors[p.indices].count/3,0)<4200);
  assert.equal(json.materials.some(m=>m.alphaMode==='BLEND'),a.file.includes('vitree'));
 }
});

test('both JANUS benches retain the original table position and their rooms remain walkable',()=>{
 const cols=L.buildCollisions();
 const plans=planLateRooms(L.chapterSpaces(),18).filter(p=>Object.hasOwn(JANUS_BENCHES,p.id));
 assert.equal(plans.length,2);
 for(const p of plans){
  const volumes=cols.find(q=>q.id===p.id+'-part-0');
  assert.ok(volumes.shotBounds.height>1.7);
  assert.ok(volumes.shotParts.every(q=>q.halves[0]<=.49));
  assert.equal(volumes.shotParts.some(q=>q.surface==='glass'),p.type==='samples');
  const g=new ArenaGame(cols,()=>.5,L.createTraversal());
  g.mode='campaign';g.nextWave=Infinity;
  const dir=Math.sign(p.door[0]-p.x),start=p.door[0]+dir*1.35,finish=p.x+dir*1.42;
  Object.assign(g.player,{x:start,z:p.z,elevation:12,grounded:true});
  for(const x of [finish,start]){
   for(let f=0;f<450&&Math.abs(g.player.x-x)>.27;f++){
    const dx=x-g.player.x,dz=p.z-g.player.z,yaw=Math.atan2(-dx,-dz);
    g.step(1/60,{x:0,z:-Math.min(1,Math.hypot(dx,dz)*3),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(g.player.x-x)<.30);
  }
 }
});
