import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {RELAY_CABLE_TAG,RELAY_CABLES,attachRelayCables,normalizeRelayCuts} from '../dist/m01bis-relay-cables.js';
import {createStationRange} from '../dist/m01bis-relay-range.js';
const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const b=read(new URL('../dist/assets/m01bis/carrefour-viaduc.glb',import.meta.url));
const root=()=>loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'').then(r=>r.scene);
const add=(a,b,t)=>new T.Vector3(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t);
const aim=(j,y=.43)=>{
 const pts=RELAY_CABLES[j],at=add(pts[1],pts[2],y),from=at.clone().sub(new T.Vector3(74.4,at.y,-86.12)).normalize().multiplyScalar(5).add(at);
 return {from,at,dir:at.clone().sub(from).normalize()};
};
function bullet(id,from,dir){
 return {id,x:from.x,y:from.y,z:from.z,originX:from.x,originY:from.y,originZ:from.z,
 vx:dir.x*20,vy:dir.y*20,vz:dir.z*20,life:2,weapon:'vortex',power:1};
}
test('trois cordons distincts, coupure complète seulement au troisième et étincelles indépendantes',async()=>{
 for(const low of [false,true]){
  const world=await root(),poll=attachRelayCables(T,world,{low});
  assert.equal(poll.stats().originalTrim,true);
  const old=world.getObjectByName('Viaduc07_Source_lumineuse_·_magenta_sous_verre').children[0];
  assert.equal(old.geometry.index.count,3024);
  const ring=world.getObjectByName('Relais d’ORDRE / anneau et antenne');assert.equal(ring.geometry.index.count,1716);
  assert.equal(poll.root.children.filter(o=>o.isMesh&&o.visible).length,2);
  assert.equal(poll.stats().cables,3);
  const range=createStationRange(T,()=>[world]),sequence=[2,0,1];
  for(const [k,j] of sequence.entries()){
   const {from,dir}=aim(j);
   const g={bullets:[bullet(j,from,dir)]};
   assert.equal(range.step(g,.001).length,0,'pas de coupure avant l’arrivée du projectile');
   const [e]=range.step(g,.7);
   assert.equal(e.stationTag,RELAY_CABLE_TAG,JSON.stringify(e));
   assert.equal(e.stationChannel,j);
   assert.equal(poll.sever(e),true);assert.equal(poll.sever(e),false);
   assert.equal(poll.stats().cutCount,k+1);
   assert.equal(poll.stats().powered,k<2);
   assert.equal(range.sightOnTag(from,dir,RELAY_CABLE_TAG),null);
   assert.equal(poll.stats().sparks,true);
   const actual=poll.stats().sparksAt.find(([id])=>id===j).slice(1);
   assert.ok(new T.Vector3(...actual).distanceTo(new T.Vector3(e.x,e.y,e.z))<.28);
  }
  assert.equal(ring.material.emissiveIntensity,0);
  assert.notEqual(poll.stats().sparksAt[0][1],poll.stats().sparksAt[1][1]);
  poll.update(.95);assert.equal(poll.stats().sparks,false);
 }
});
test('un tir arrêté par un mur ne coupe pas le relais et le point de visée ne traverse pas le mur',async()=>{
 const world=await root(),poll=attachRelayCables(T,world);
 const {from,at,dir}=aim(2),barrier=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());
 barrier.position.copy(from.clone().lerp(at,.5));world.add(barrier);
 const range=createStationRange(T,()=>[world]);
 assert.equal(range.sightOnTag(from,dir,RELAY_CABLE_TAG),null);
 const [e]=range.step({bullets:[bullet(4,from,dir)]},.7);
 assert.equal(e.stationTag,undefined);assert.equal(poll.sever(e),false);assert.equal(poll.stats().powered,true);
});
test('une coupure partielle restaurée reste silencieuse sans GLB supplémentaire',()=>{
 const world=new T.Group(),poll=attachRelayCables(T,world);
 const {at}=aim(0);
 assert.equal(poll.stats().originalTrim,false);
 assert.equal(poll.sever({...at,stationTag:RELAY_CABLE_TAG,stationChannel:0},{spark:false}),true);
 assert.equal(poll.stats().sparks,false);assert.equal(poll.stats().powered,true);
 assert.equal(poll.stats().cutCount,1);
});
test('les anciennes valeurs ou doublons ne peuvent pas compter trois ruptures',()=>{
 const cut=id=>({stationTag:RELAY_CABLE_TAG,stationChannel:id,x:72,y:4,z:-86});
 assert.deepEqual(normalizeRelayCuts([cut(1),cut(1),{...cut(0),x:400},cut(-1),cut(2),cut(0),cut(7)]).map(hit=>hit.stationChannel),[1,2,0]);
});
