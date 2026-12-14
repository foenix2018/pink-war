import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CAVE,CHAMBER,POOL,waterY,groundHeight} from '../dist/foret.js';
import {buildM07CaveRockwork} from '../dist/m07-cave-rocks.js';
import {CAVE_ROCK_DATA} from '../dist/m07-cave-rock-data.js';

function setup(low){
 const floor=waterY(POOL.z)+.55,curve=new T.CatmullRomCurve3(CAVE.map(([x,z],i)=>new T.Vector3(x,floor+1.9-i*.15,z)));
 const mat=new T.MeshStandardMaterial({side:T.BackSide});
 const tube=new T.Mesh(new T.TubeGeometry(curve,48,2.3,12,false),mat);
 const vault=new T.Mesh(new T.SphereGeometry(6.7,28,18).scale(1,.62,1),mat);
 const p=vault.geometry.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,Math.max(-1.2,p.getY(i)));
 p.needsUpdate=true;
 vault.position.set(CHAMBER.x,floor+1.2,CHAMBER.z);
 return {floor,curve,rock:buildM07CaveRockwork(T,new T.Scene(),tube,curve,vault,CHAMBER,floor,{low})};
}

test('three distinct Blender rock meshes have indexed stratified volumes, not single faces',()=>{
 assert.equal(CAVE_ROCK_DATA.length,3);
 assert.equal(new Set(CAVE_ROCK_DATA.map(([pts])=>pts.length)).size,3);
 for(const [pts,tri] of CAVE_ROCK_DATA){
  assert.ok(pts.some(v=>v[2]<-.3)&&pts.some(v=>v[2]>=1));
  assert.ok(tri.length>80);
  assert.ok(tri.flat().every(i=>i>=0&&i<pts.length));
 }
});
test('all sampled formations fit one draw call with below 1800 triangles in both profiles',()=>{
 for(const low of [false,true]){
  const {rock}=setup(low);
  assert.equal(rock.stats.gallery,8);assert.equal(rock.stats.vault,7);
  assert.equal(rock.stats.batches,1);
  assert.ok(rock.stats.triangles<1800);
  assert.ok(rock.pieces.every(p=>p.depth>.4));
  for(const name of ['position','normal','color','uv'])assert.ok(rock.mesh.geometry.attributes[name].array.every(Number.isFinite));
 }
});
test('rockwork does not enter the central walk lane, above either grille, or cover the relay workbench',()=>{
 const {floor,curve,rock}=setup(true),points=curve.getSpacedPoints(250),g=rock.mesh.geometry.attributes.position;
 for(const pc of rock.pieces){
  for(let i=pc.firstVertex;i<pc.firstVertex+pc.vertices;i++){
   const x=g.getX(i),y=g.getY(i)-floor,z=g.getZ(i);
   if(y>=2.4)continue;
   if(pc.where==='galerie')assert.ok(Math.min(...points.map(p=>Math.hypot(p.x-x,p.z-z)))>1.8);
   else assert.ok(Math.hypot(x-CHAMBER.x,z-CHAMBER.z)>=4.3499);
  }
 }
 for(const t of [.18,.56]){const p=curve.getPointAt(t);assert.equal(groundHeight(p.x,p.z),floor);}
});
