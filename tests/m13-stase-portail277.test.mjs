import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {m13DoorPlan,createM13DoorController} from '../dist/m13-motor-doors.js';
import {createStasePortal277,STASE_TRANSOM_277 as spec} from '../dist/m13-stase-portail-v277.js';
const room=L.ROOMS.find(r=>r.id==='stase'),materials=()=>({steel:new T.MeshStandardMaterial(),dark:new T.MeshStandardMaterial()});
const fetchImpl=async u=>({ok:true,arrayBuffer:async()=>Uint8Array.from(readFileSync(u)).buffer});
test('Stase south opening is still aligned with the renovated bridge and both motorized leaves',()=>{
 const d=m13DoorPlan(L.ROOMS,L.Y).find(a=>a.id==='stase-sud');
 assert.equal(d.x,spec.x);assert.ok(Math.abs(d.z+18.49)<1e-8);
 assert.equal(d.nx,0);assert.equal(d.nz,1);assert.equal(d.y,8);
});
test('Both new profiles share four render batches, a two-source budget and transparent glazing',async()=>{
 for(const compact of [false,true]){
  const root=new T.Group(),m=materials(),ls=[],env=new T.Texture();env.mapping=T.EquirectangularReflectionMapping;
  const r=createStasePortal277(T,root,m,room,L.Y,{compact,fetchImpl,light:(...args)=>{const a={intensity:args[4]};ls.push(a);return a;},env:()=>env});
  assert.equal(await r.ready,true);
  const a=r.stats();assert.equal(a.batches,4);assert.equal(a.emitters,2);assert.ok(a.bytes<6500);
  assert.ok(a.triangles<=(compact?340:370));
  const g=root.getObjectByName('Stase / verre');assert.ok(g.material.transparent);assert.equal(g.material.depthWrite,false);assert.equal(g.material.envMap,env);
  assert.ok(g.material.opacity>0&&g.material.opacity<.35);
  for(const name of ['acier','opal','joint','verre']){const o=root.getObjectByName('Stase / '+name);for(const v of o.geometry.attributes.position.array)assert.ok(Number.isFinite(v));}
  r.dispose();assert.equal(ls.every(a=>a.intensity===0),true);assert.equal(root.children.length,0);
 }
});
test('Light profile fixes the exterior alignment of every part around the opening',async()=>{
 const root=new T.Group(),r=createStasePortal277(T,root,materials(),room,L.Y,{compact:true,fetchImpl});
 await r.ready;root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.getAttribute('position');
 for(let i=0;i<p.count;i++) {
  const x=p.getX(i), y=p.getY(i), z=p.getZ(i);
  if(y<4.19)assert.ok(Math.abs(x)>=3.999);
  assert.ok(z>.26&&z<.70);
 }
 });r.dispose();
});
test('Missing file preserves transparent physical equivalent and both pooled lights',async()=>{
 const root=new T.Group(),r=createStasePortal277(T,root,materials(),room,L.Y,{fetchImpl:async()=>({ok:false}),light:()=>({intensity:1})});
 assert.equal(await r.ready,false); assert.equal(r.stats().mode,'native');assert.equal(r.stats().emitters,2);
 assert.ok(root.getObjectByName('Stase / verre').material.transparent);r.dispose();
});
test('Transom collider covers just the upper glazing; lower passage stays clear with doors open',()=>{
 const c=L.buildCollisions().find(x=>x.kind===spec.kind);
 assert.ok(c&&c.y>=12.20&&c.y+c.height>17.15);assert.equal(c.hx,4);
 const d=createM13DoorController(L.ROOMS,L.Y),game=new ArenaGame([...L.buildCollisions(),...d.colliders],()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 for(const x of [-81.2,-79,-76.8]){
  Object.assign(game.player,{x,z:-11.0,elevation:8,grounded:true,verticalSpeed:0});
  for(const z of [-21.5,-11]){
   for(let f=0;f<450;f++){
    const dz=z-game.player.z;if(Math.abs(dz)<.14)break;
    const yaw=dz<0?0:Math.PI;
    d.update(1/60,[game.player]);game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*2.7),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(game.player.z-z)<.25,JSON.stringify([x,z,game.player.z]));assert.ok(Math.abs(game.player.elevation-8)<.035);
  }
 }
});
