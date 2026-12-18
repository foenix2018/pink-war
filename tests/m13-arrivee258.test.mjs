import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m13-layout.js';
import {cutJanusRect} from '../dist/m08-junctions.js';
import {partitionM13Floors} from '../dist/m13-floor-spec.js';
import {ARRIVEE_VIADUC_258,EMPRISE_CAISSE_258} from '../dist/m13-arrivee-v258.js';

test('the 206.5 m² refit replaces only the final metal span and the three metre concrete apron return',()=>{
 const area=r=>(r.x2-r.x1)*(r.z2-r.z1), got={};
 for(const f of partitionM13Floors(L.FLOORS,L.BRIDGES).cells){
  const n=area(f)-cutJanusRect(f,ARRIVEE_VIADUC_258).reduce((a,p)=>a+area(p),0);
  if(n>0)got[f.material]=(got[f.material]||0)+n;
 }
 assert.deepEqual(got,{serviceFloor:187,labTile:19.5});
});
test('existing crate collision remains exactly at its authored footprint',()=>{
 const c=L.COVER.find(c=>c.id==='crate-2');
 for(const [k,v] of Object.entries(EMPRISE_CAISSE_258))assert.equal(c[k],v);
});
test('the three east-bound lanes approach the apron and return without jumping',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());
 game.nextWave=-1;game.configureWeaponAccess({mode:'campaign',level:13});
 for(const z of [48.65,51,53.35]){
  Object.assign(game.player,{x:-14.8,z,elevation:8,grounded:true,verticalSpeed:0});
  for(const x of [17.25,-14.8]){
   for(let f=0;f<1200;f++){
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
test('the crate styling stays wholly inside the original hitbox on both graphic profiles',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m13/refit258/arrivee-biolab-v258'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<9000);
  const glb=gunzipSync(buf);const n=glb.readUInt32LE(12);const model=JSON.parse(glb.toString('utf8',20,20+n));
  let count=0;
  for(const p of model.meshes.flatMap(m=>m.primitives)){
   const a=model.accessors[p.attributes.POSITION],v=model.bufferViews[a.bufferView];
   for(let j=0;j<a.count;j++){
    const at=28+n+(v.byteOffset||0)+(a.byteOffset||0)+j*(v.byteStride||12);
    const x=glb.readFloatLE(at),y=glb.readFloatLE(at+4),z=glb.readFloatLE(at+8);
    if(x>16.01){
     assert.ok(x>=20.49&&x<=23.51&&y>=8&&y<=9.501&&z>=46.999&&z<=49.001,[x,y,z]);count++;
    }
   }
  }
  assert.ok(count>=70);
 }
});
