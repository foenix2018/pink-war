import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M07_MOUTH,mouthAxis,clipCaveMouthTerrain,buildM07CaveMouth} from '../dist/m07-cave-mouth.js';
import {POOL,waterY,groundHeight,terrainHeight} from '../dist/foret.js';
import {buildCollisions,createTraversal,INTERACTIONS} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {LOGS} from '../dist/m07-story.js';

const floor=waterY(POOL.z)+.55;
const walk=createTraversal();
test('the entrance centreline stays passable in both directions without an interaction',()=>{
 for(const sign of [1,-1]){
  const start=sign>0?-77.9:-64.6,end=sign>0?-64.6:-77.9;
  const p={x:mouthAxis(start),z:start,grounded:true,elevation:0};
  for(let z=start;sign*z<=sign*end;z+=sign*.055){
   const x=mouthAxis(z);p.elevation=walk.height(p.x,p.z);moveInArena(p,x-p.x,z-p.z,.55,buildCollisions());
   assert.ok(Math.hypot(p.x-x,p.z-z)<.08,JSON.stringify({p,z,x}));
  }
 }
 const doc=INTERACTIONS.find(e=>e.id==='doc-toise');
 assert.equal(doc.physical,false);assert.equal(doc.log,'toise');assert.equal(doc.x,M07_MOUTH.docX);assert.ok(LOGS[doc.log]);
});
test('both terrain grids have real clearance where the old triangles crossed the portal',()=>{
 for(const seg of [140,220]){
  const g=new T.PlaneGeometry(200,200,seg,seg).rotateX(-Math.PI/2),p=g.attributes.position;
  for(let i=0;i<p.count;i++)p.setY(i,terrainHeight(p.getX(i),p.getZ(i)));
  const ray=new T.Raycaster();
  const blocked=()=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide}));
   let hits=0;for(const dx of [-.60,0,.60])for(const y of [.7,1.45,2.1]){ray.set(new T.Vector3(25.5+dx,floor+y,-67.6),new T.Vector3(.435,0,-1).normalize());ray.far=9;hits+=ray.intersectObject(m,false).length;}
   return hits;
  };
  assert.ok(blocked()>0);
  const old=g.index.array,clipped=clipCaveMouthTerrain(p,old,floor);
  assert.ok(old.length-clipped.length>0&&old.length-clipped.length<=850);
  g.setIndex(new T.BufferAttribute(clipped,1));
  assert.equal(blocked(),0);
 }
});
test('the real new threshold has standing headroom, a continuous apron and four engraved marks',()=>{
 const scene=new T.Scene(),res=buildM07CaveMouth(T,scene,new T.MeshStandardMaterial(),floor,groundHeight,{low:true});
 assert.equal(res.marks,4);assert.ok(res.triangles<2150);
 const ray=new T.Raycaster();
 for(const z of [-67.8,-68.5,-69,-69.8,-70.5,-71.4,-72]){
  for(const x of [mouthAxis(z)-.62,mouthAxis(z),mouthAxis(z)+.62]){
   ray.set(new T.Vector3(x,floor+1.55,z),new T.Vector3(0,1,0));
   const [roof]=ray.intersectObject(res.threshold,false);
   assert.ok(roof&&roof.point.y>floor+2.55);
   ray.set(new T.Vector3(x,floor+1.55,z),new T.Vector3(0,-1,0));
   const [p]=ray.intersectObject(res.threshold,false);
   assert.ok(p&&Math.abs(p.point.y-floor)<.055);
  }
 }
});
