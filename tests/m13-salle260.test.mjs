import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as L from '../dist/m13-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {BIO_LIGHTS_260,bioStatusColor260} from '../dist/m13-salle-v260.js';

test('Blender gallery occupies only the roof zone, except for flush floor inlays',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit260/salle-biolab-v260'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<30000);
  const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);const model=JSON.parse(glb.toString('utf8',20,20+n));
  let floor=0,roof=0;
  for(const p of model.meshes.flatMap(m=>m.primitives)){
   const a=model.accessors[p.attributes.POSITION],v=model.bufferViews[a.bufferView];
   for(let j=0;j<a.count;j++){
    const at=28+n+(v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||12);
    const x=glb.readFloatLE(at),y=glb.readFloatLE(at+4),z=glb.readFloatLE(at+8);
    assert.ok(x>20&&x<60&&z>26&&z<43&&y<=17.023,[x,y,z]);
    assert.ok(y<8.020||y>13.55,[x,y,z]);
    if(y<8.02)floor++;if(y>17)roof++;
   }
  }
  assert.ok(floor>20&&roof>20);
 }
});
test('all optics are supported over the floor and the declared scan status colors are distinct',()=>{
 assert.equal(BIO_LIGHTS_260.length,6);
 for(const [x,y,z,,power,R] of BIO_LIGHTS_260)assert.ok(x>31&&x<49&&z>27&&z<39&&y>13.6&&y<13.85&&power>0&&R<=17);
 assert.notEqual(bioStatusColor260(false),bioStatusColor260(true));
});
test('the clear axis remains traversable from the entrance through the two mission positions',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 for(const x of [38.5,40,40.5]){
  Object.assign(game.player,{x,z:45,elevation:8,grounded:true,verticalSpeed:0});
  for(const z of [39,28,44]){
   for(let f=0;f<900;f++){
    const dz=z-game.player.z;if(Math.abs(dz)<.16)break;
    const yaw=dz>0?Math.PI:0;
    game.step(1/60,{x:0,z:-Math.min(1,Math.abs(dz)*2.7),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(game.player.z-z)<.25,[x,z,game.player.z]);
   assert.ok(Math.abs(game.player.elevation-8)<.035,[x,z,game.player.elevation]);
  }
 }
});
