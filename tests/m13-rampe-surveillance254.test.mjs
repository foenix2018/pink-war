import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m13-layout.js';
import {isM13SecurityRail254} from '../dist/m13-rampe-surveillance-v254.js';

const ramp=L.RAMPS.find(r=>r.id==='r-security');
const traverse=L.createTraversal();
test('a player climbs and descends the west ramp on three lanes without jumping',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,traverse);
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 for(const z of [61,64,67]){
  Object.assign(game.player,{x:-114.5,z,elevation:8,grounded:true,verticalSpeed:0,velocityX:0,velocityZ:0});
  for(const [x,y] of [[-133.2,14],[-114.5,8]]){
   for(let f=0;f<720;f++){
    const dx=x-game.player.x;
    if(Math.abs(dx)<.16)break;
    const yaw=Math.atan2(-dx,0);
    game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dx)*2.7),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(game.player.x-x)<.25,[x,y,z,game.player.x,game.player.elevation]);
   assert.ok(Math.abs(game.player.elevation-y)<.035,[x,y,z,game.player.elevation]);
  }
 }
});
test('new mesh hugs the real slope, rail replacement excludes annex continuations',()=>{
 assert.equal(L.SLOPE_RAILS.filter(isM13SecurityRail254).length,2);
 assert.ok(L.UPPER_RAILS.every(r=>!isM13SecurityRail254(r)));
 assert.equal(traverse.height(ramp.from,64),8);
 assert.equal(traverse.height(ramp.to,64),14);
 for(const variant of ['', '-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit254/rampe-surveillance-v254'+variant+'.glb.gz',import.meta.url));
  assert.ok(buf.length<12000);const glb=gunzipSync(buf);const jsonBytes=glb.readUInt32LE(12);
  const model=JSON.parse(glb.toString('utf8',20,20+jsonBytes)),bin=28+jsonBytes;
  assert.equal(model.materials.length,5);
  const faces=model.meshes.flatMap(m=>m.primitives);
  const index=model.materials.findIndex(m=>/Toles/.test(m.name));let count=0;
  for(const f of faces.filter(f=>f.material===index)){
   const a=model.accessors[f.attributes.POSITION],v=model.bufferViews[a.bufferView];
   for(let i=0;i<a.count;i++){
    const j=bin+(v.byteOffset||0)+(a.byteOffset||0)+i*(v.byteStride||12);
    const x=glb.readFloatLE(j),y=glb.readFloatLE(j+4),z=glb.readFloatLE(j+8);
    assert.ok(x>=-132&&x<=-116&&z>=60&&z<=68,[x,y,z]);
    assert.ok(Math.abs(y-L.rampHeight(ramp,x,z))<.015,[x,y,z]);count++;
   }
  }
  assert.ok(count>=60);
 }
});
