import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {RESIDENCES,residentialFloor,buildResidentialDistrict} from '../dist/m13-residential-profiles.js';
import {CIVIC_BLOCK,civicCue} from '../dist/m13-civic-block.js';
const [stairs,bow,slot]=RESIDENCES;
const material=()=>Object.fromEntries(['cement','cream','slate','dark','silk','walk','rail','ochre','leaf','warmWin','dimWin'].map(k=>[k,new T.MeshStandardMaterial()]));
test('three distinct eave profiles stay on the original civic podium',()=>{
 for(const r of RESIDENCES)for(let i=-1;i<r.f;i++){
  const f=residentialFloor(r,i);
  for(const [a,b] of f.wings)for(const u of [a,(a+b)*.5,b]){
   assert.ok(f.abscissa(u)>CIVIC_BLOCK.x1+.3);
   assert.ok(f.abscissa(u)<CIVIC_BLOCK.x2-.3);
   assert.ok(f.line(u,-1)>CIVIC_BLOCK.z1+13);
   assert.ok(f.line(u,1)<CIVIC_BLOCK.z2-.8);
  }
 }
 const first=residentialFloor(stairs,0),last=residentialFloor(stairs,stairs.f-1);
 assert.ok(last.w<first.w*.56&&last.front-first.front>4.5);
 const f=residentialFloor(bow,2);
 assert.ok(f.line(.8,-1)-f.line(0,-1)>1.5);
 assert.equal(residentialFloor(slot,0).wings.length,1);
 assert.equal(residentialFloor(slot,2).wings.length,2);
});
test('the middle apartment has a real cutout before its recessed glazing',()=>{
 const world=new T.Group(),M=material();
 const result=buildResidentialDistrict(T,world,M,()=>{},()=>{},CIVIC_BLOCK.y,{low:true});
 world.updateMatrixWorld(true);
 const f=residentialFloor(bow,0),x=f.abscissa(0),y=CIVIC_BLOCK.y+2.84+1.42,z=f.line(0,-1);
 const photos=(xx)=>new T.Raycaster(new T.Vector3(xx,y,z-4),new T.Vector3(0,0,1),.01,6).intersectObjects(world.children).at(0);
 const mid=photos(x);
 assert.match(mid.object.name,/warmWin|dimWin/);
 assert.ok(mid.point.z-z>.66&&mid.point.z-z<.84);
 const jambAt=-1+2*3/7,oblique=photos(f.abscissa(jambAt));
 assert.match(oblique.object.name,/silk/);
 assert.ok(oblique.point.z<f.line(jambAt,-1)+.06);
 assert.equal(result.stats.entries,3);
 for(const h of RESIDENCES){
  const front=residentialFloor(h,-1),u=.055,z=front.line(u,-1);
  const hits=new T.Raycaster(new T.Vector3(front.abscissa(u),CIVIC_BLOCK.y+1.6,z-3),new T.Vector3(0,0,1),.01,5).intersectObjects(world.children);
  assert.match(hits[0].object.name,/dimWin/);
  assert.ok(hits[0].point.z-z>.2&&hits[0].point.z-z<.42,'entrance recessed behind the masonry');
 }
 assert.equal(result.stats.bays,164);
 assert.equal(result.stats.sideBays,42);
 assert.ok(result.stats.batches<=9);
 assert.ok(result.stats.triangles<8000);
 assert.equal(result.stats.skybridges,1);
 assert.equal(result.stats.volumes.at(-1).splitFloors,3);
 result.dispose();assert.equal(world.children.length,0);
 for(const a of Object.values(M))a.dispose();
});
test('the facade overhaul does not change the checkpoint cue',()=>{
 assert.equal(civicCue([],6).state,'pending');
 assert.equal(civicCue(['security-data'],6).state,'exception');
});
