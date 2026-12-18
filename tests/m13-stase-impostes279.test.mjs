import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM13DoorController,m13DoorPlan} from '../dist/m13-motor-doors.js';
import {STASE_BAYS_279 as B,attachStaseBays279,staseBayBodies279} from '../dist/m13-stase-impostes-v279.js';

const r=L.ROOMS.find(r=>r.id==='stase'), mats=()=>({steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()});
const fetchImpl=async u=>({ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(u)).buffer});
test('Only the north, east and west transoms are added, exactly above original door axes',()=>{
 const trans=staseBayBodies279(r,L.Y),doors=m13DoorPlan(L.ROOMS,L.Y);
 assert.equal(trans.length,3); assert.ok(!B.some(b=>b.side==='sud'));
 for(const [i,s] of trans.entries()){
  const b=B[i], d=doors.find(d=>d.id==='stase-'+b.side);
  assert.ok(d);assert.ok(Math.abs((s.x-d.x)*d.tx+(s.z-d.z)*d.tz)<1e-8);
  assert.ok(Math.abs(Math.hypot(s.x-d.x,s.z-d.z)-.49)<1e-8);
  assert.ok(s.y>=L.Y+3.66&&Math.abs(s.y+s.height-L.Y-r.h)<1e-8);
  assert.equal(L.buildCollisions().filter(c=>c.kind===s.kind).length,1);
 }
});
test('Three upper openings use only four batches, a one-pass reflective glass material and three pooled descriptors',async()=>{
 for(const compact of [true,false]){
  const root=new T.Group(),ls=[],env=new T.Texture();env.mapping=T.EquirectangularReflectionMapping;
  const a=attachStaseBays279(T,root,mats(),r,L.Y,{compact,fetchImpl,env:()=>env,light:(...args)=>{const l={intensity:args[4]};ls.push(l);return l;}});
  assert.equal(await a.ready,true);const k=a.stats();assert.equal(k.bays,3);assert.equal(k.batches,4);assert.equal(k.emitters,3);assert.ok(k.triangles<=(compact?430:470));assert.ok(k.bytes<12000);
  const g=root.getObjectByName('Stase imposte / verre');assert.ok(g.material.transparent);assert.equal(g.material.depthWrite,false);assert.equal(g.material.forceSinglePass,true);assert.equal(g.material.envMap,env);
  a.dispose();assert.equal(root.children.length,0);assert.ok(ls.every(l=>l.intensity===0));
 }
});
test('Every cap, prism, pane and fitting sits above doors and no artwork extends to the south portal',async()=>{
 const root=new T.Group(),a=attachStaseBays279(T,root,mats(),r,L.Y,{compact:true,fetchImpl});
 await a.ready; const seen=new Set();
 root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const [x,y,z]=[p.getX(i),p.getY(i),p.getZ(i)];
  assert.ok(y>=3.662&&y<=10.002);const b=B.find(b=>Math.abs((x-b.dx)*b.nx+(z-b.dz)*b.nz)<.502&&Math.abs((x-b.dx)*b.nz-(z-b.dz)*b.nx)<4.402);
  assert.ok(b,JSON.stringify([x,y,z]));seen.add(b.side);
 }});
 assert.equal(seen.size,3);a.dispose();
});
test('Download fallback still visually closes all three upper gaps and preserves the room entrance',async()=>{
 const root=new T.Group(),a=attachStaseBays279(T,root,mats(),r,L.Y,{fetchImpl:async()=>({ok:false})});
 assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');assert.equal(a.stats().batches,9);a.dispose();
});
test('A player can walk across each motorized opening in both directions',()=>{
 for(const b of B){
  const u=createM13DoorController(L.ROOMS,L.Y),game=new ArenaGame([...L.buildCollisions(),...u.colliders],()=>.5,L.createTraversal());
  game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
  const xc=r.x+b.dx,zc=r.z+b.dz;
  Object.assign(game.player,{x:xc-b.nx*1.6,z:zc-b.nz*1.6,elevation:8,grounded:true,verticalSpeed:0});
  for(const s of [1.50,-1.60]){
   const [x,z]=[xc+b.nx*s,zc+b.nz*s];
   for(let f=0;f<250;f++){
    const dx=x-game.player.x,dz=z-game.player.z,v=Math.hypot(dx,dz);if(v<.13)break;
    const yaw=Math.atan2(-dx,-dz);
    u.update(1/60,[game.player]);game.step(1/60,{x:0,z:-Math.min(1,v*2.7),yaw,moveYaw:yaw});
   }
   assert.ok(Math.hypot(x-game.player.x,z-game.player.z)<.34,JSON.stringify([b.side,s,game.player.x,game.player.z]));assert.ok(Math.abs(game.player.elevation-8)<.04);
  }
 }
});
