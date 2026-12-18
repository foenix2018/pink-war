import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {M11_RESCUE_BUILDINGS,civilLocalToWorld,civilBuildingParts} from '../dist/rigid-civil-buildings.js';
import {isM11RescueAccessPart212} from '../dist/m11-secours-v212-spec.js';
import {createTraversal,buildCollisions} from '../dist/m11-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
function pack(suffix=''){
 const f=new URL('../dist/assets/m11/refit212/acces-secours-v212'+suffix+'.glb.gz',import.meta.url),b=readFileSync(f),raw=gunzipSync(b);
 const j=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12))),p=j.meshes.flatMap(m=>m.primitives).map(p=>({surface:j.materials[p.material].name,points:j.accessors[p.attributes.POSITION],tri:j.accessors[p.indices].count/3}));
 return {size:b.length,p,count:p.reduce((s,v)=>s+v.tri,0)};
}
test('Six lots et capacité mobile bornée sans textures dupliquées',()=>{
 const low=pack('-compact'),full=pack();
 assert.ok(low.size<25_000&&low.count<=1520&&low.count<full.count*.82);
 assert.deepEqual(low.p.map(n=>n.surface),full.p.map(n=>n.surface));
 assert.equal(low.p.length,6);
 for(const {points:{min,max}} of low.p){
  assert.ok(min[1]>=7.99&&max[1]<11.05,[min,max]);
  assert.ok(min[0]>-82&&max[0]<-56&&min[2]>8&&max[2]<30,[min,max]);
 }
 for(const s of M11_RESCUE_BUILDINGS){
  const gl=civilBuildingParts(s).parts.filter(p=>isM11RescueAccessPart212(p.id));
  assert.ok(gl.length>=7&&gl.every(p=>!['glass','lamp','floor','linen'].includes(p.m)));
  assert.equal(gl.filter(p=>p.id==='open-door-leaf').length,1);
 }
});
test('Les trois centres sont praticables, avec une sortie arrière réellement traversable au poste C',()=>{
 for(const s of M11_RESCUE_BUILDINGS){
  const game=new ArenaGame(buildCollisions(),()=>.5,createTraversal());game.nextWave=Infinity;
  const front=s.d/2+.92,[x,y,z]=civilLocalToWorld(s,0,0,front);
  Object.assign(game.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});
  const targets=s.through?[.45,-s.d/2-.47,front]:[.38,front];
  for(const v of targets){
   const [tx,ty,tz]=civilLocalToWorld(s,0,0,v);let reached=false;
   for(let j=0;j<620;j++){
    const p=game.player,dx=tx-p.x,dz=tz-p.z,d=Math.hypot(dx,dz);
    if(d<.20){reached=true;break;}
    const yaw=Math.atan2(-dx,-dz);game.step(1/60,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw});
   }
   assert.ok(reached,JSON.stringify([s.id,v,game.player.x,game.player.z]));assert.equal(game.player.elevation,ty);
  }
 }
});
