import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m13-layout.js';
import {cutJanusRect} from '../dist/m08-junctions.js';
import {partitionM13Floors} from '../dist/m13-floor-spec.js';
import {CENTRAL_VIADUCT_257} from '../dist/m13-travee-v257.js';

test('new deck rectangle only replaces existing metal and keeps exactly 210 square metres',()=>{
 const {cells}=partitionM13Floors(L.FLOORS,L.BRIDGES);
 const area=r=>(r.x2-r.x1)*(r.z2-r.z1);
 let removed=0;
 for(const f of cells){
  const n=area(f)-cutJanusRect(f,CENTRAL_VIADUCT_257).reduce((a,p)=>a+area(p),0);
  if(n>0)assert.equal(f.material,'serviceFloor');
  removed+=n;
 }
 assert.equal(removed,210);
});
test('three playable lanes cross the repaired central span and back without jumping',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 for(const z of [48.6,51,53.35]){
  Object.assign(game.player,{x:-44.85,z,elevation:8,grounded:true,verticalSpeed:0});
  for(const x of [-12.5,-44.85]){
   for(let f=0;f<900;f++){
    const dx=x-game.player.x;
    if(Math.abs(dx)<.16)break;
    const yaw=Math.atan2(-dx,0);
    game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dx)*2.7),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(game.player.x-x)<.25,[x,z,game.player.x]);
   assert.ok(Math.abs(game.player.elevation-8)<.035,[x,z,game.player.elevation]);
  }
 }
});
test('the approach panels meet the native floor within 4 mm',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit257/travee-centrale-v257'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<8500);const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);
  const model=JSON.parse(glb.toString('utf8',20,20+n)),bin=28+n;
  const i=model.materials.findIndex(m=>/Acier grenaille/.test(m.name));let count=0;
  for(const p of model.meshes.flatMap(m=>m.primitives).filter(p=>p.material===i)){
   const a=model.accessors[p.attributes.POSITION],v=model.bufferViews[a.bufferView];
   for(let j=0;j<a.count;j++){
    const o=bin+(v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||12);
    const x=glb.readFloatLE(o),y=glb.readFloatLE(o+4),z=glb.readFloatLE(o+8);
    assert.ok(x>=-43.5&&x<=-13.5&&z>=47.5&&z<=54.5);
    assert.ok(Math.abs(y-8.006)<.0041,[x,y,z]);count++;
   }
  }
  assert.ok(count>=40);
 }
});

test('main deck margins leave legible walking lanes; raised bodies only at railing edges',()=>{
 const buf=readFileSync(new URL('../dist/assets/m13/refit257/travee-centrale-v257.glb.gz',import.meta.url));
 const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);const model=JSON.parse(glb.toString('utf8',20,20+n));
 for(const p of model.meshes.flatMap(m=>m.primitives)){
   const a=model.accessors[p.attributes.POSITION],v=model.bufferViews[a.bufferView];
   for(let j=0;j<a.count;j++){
     const o=28+n+(v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||12);
     const y=glb.readFloatLE(o+4),z=glb.readFloatLE(o+8);
     if(y>8.021)assert.ok(Math.abs(z-51)>=3.27);
   }
 }
});
