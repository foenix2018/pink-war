import test from 'node:test';
import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {terrainHeight,waterAt,forestFordHeight} from '../dist/foret.js';
import {buildM07Ford,createM07FordFinish,fordShorePath,N07_FORD_TREADS} from '../dist/m07-ford.js';
import {walkHeight,buildCollisions,INTERACTIONS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';

test('irregular stones are rooted and the actual playable height meets each 3D tread',()=>{
 const scene=new T.Scene(),built=buildM07Ford(T,scene,{terrain:terrainHeight,water:waterAt,material:new T.MeshStandardMaterial(),low:true});
 assert.equal(built.stats.stones,10);assert.ok(built.stats.shoulders>=10);
 assert.equal(built.stats.batches,1);assert.ok(built.stats.triangles<900);
 built.mesh.updateMatrixWorld(true);
 for(const q of built.tops){
  assert.ok(q.bottom<terrainHeight(q.x,q.z));
  const ray=new T.Raycaster(new T.Vector3(q.x,9,q.z),new T.Vector3(0,-1,0));
  const [cap]=ray.intersectObject(built.mesh,false);
  assert.ok(cap && Math.abs(cap.point.y-walkHeight(q.x,q.z))<.035);
  assert.ok(Math.abs(walkHeight(q.x,q.z)-forestFordHeight(q.x,q.z))<.001);
 }
});
test('both banks and stepping route remain open; the winch retains its original action and position',()=>{
 const base=[{x:-29.36,z:4.37},...N07_FORD_TREADS,{x:-15.61,z:6.11},{x:-14.33,z:6.04}];
 const colliders=buildCollisions();
 for(const nodes of [base,[...base].reverse()]){
  const p={...nodes[0],grounded:true,elevation:0};
  for(let i=1;i<nodes.length;i++){
   const a=nodes[i-1],b=nodes[i],n=24;
   for(let j=1;j<=n;j++){
    const x=a.x+(b.x-a.x)*j/n,z=a.z+(b.z-a.z)*j/n;
    p.elevation=walkHeight(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,colliders);
    assert.ok(Math.hypot(p.x-x,p.z-z)<.10,JSON.stringify({p,x,z}));
   }
  }
 }
 assert.ok(fordShorePath(-29,4.52)&&fordShorePath(-15.9,7.23));
 assert.equal(fordShorePath(-21.0,6.21),false);
 const treuil=INTERACTIONS.find(e=>e.id==='treuil');
 assert.equal(treuil.x,-14);assert.equal(treuil.z,9);
 assert.equal(forestFordHeight(17.5,-63.7),terrainHeight(17.5,-63.7));
});
test('the smooth mineral finish uses independent atlas variants, with a compact one-map profile',async()=>{
 const namelist=[];
 const loader={load(path,done){namelist.push(path);done(new T.Texture());}};
 const low=createM07FordFinish(T,{low:true,loader});await low.ready;
 assert.equal(namelist.length,1);assert.ok(low.material.map&&low.material.normalMap===null);
 const full=createM07FordFinish(T,{loader});await full.ready;
 assert.equal(namelist.length,4);assert.ok(full.material.normalMap&&full.material.roughnessMap);
 assert.equal(full.material.metalness,0);
 const total=namelist.slice(1).map(p=>statSync(new URL('../dist/'+p.replace(/^\.\//,''),import.meta.url)).size).reduce((a,b)=>a+b,0);
 assert.ok(total<76000);
 const built=buildM07Ford(T,new T.Scene(),{terrain:terrainHeight,water:waterAt,material:low.material,low:true});
 const uv=built.mesh.geometry.attributes.uv,quadrants=new Set();
 for(let i=0;i<uv.count;i++){
  const u=uv.getX(i),v=uv.getY(i);
  assert.ok(u>.025&&u<.975&&v>.025&&v<.975);
  quadrants.add((u>.5?1:0)+(v>.5?2:0));
 }
 assert.equal(quadrants.size,4);
});
