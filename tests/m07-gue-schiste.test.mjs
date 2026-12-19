import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {N07_FORD_TREADS,fordStoneAt,fordShorePath,buildM07Ford} from '../dist/m07-ford.js';
import {fordTreadProfiles,fordShoulderProfiles} from '../dist/m07-ford-shoulder-meshes.js';
const terrain=(x,z)=>-.8+Math.cos(x*.47)*.12+(z-7)*.035,water=()=>.2;
for(const low of [true,false])test('10 appuis conservés, deux rives, un seul lot '+low,()=>{
 const scene=new T.Scene(), r=buildM07Ford(T,scene,{terrain,water,material:new T.MeshStandardMaterial(),low});
 assert.equal(r.stats.stones,10); assert.equal(r.stats.shoulders,11);assert.equal(r.stats.batches,1);
 assert.equal(r.stats.trimStones,11); assert.equal(r.stats.gravel,low?42:66);
 assert.ok(r.stats.triangles<(low?2000:2350));
 assert.ok(r.mesh.geometry.attributes.position.array.every(Number.isFinite));
 r.tops.forEach(({x,z,top,bottom},i)=>{
  assert.deepEqual([x,z],[N07_FORD_TREADS[i].x,N07_FORD_TREADS[i].z]);
  assert.ok(Math.abs(top-fordStoneAt(x,z,terrain(x,z),terrain,water))<1e-10);assert.ok(bottom<terrain(x,z));
  const caster=new T.Raycaster(new T.Vector3(x,top+2,z),new T.Vector3(0,-1,0));
  assert.ok(Math.abs(caster.intersectObject(r.mesh)[0].point.y-top)<.002);
  const hits=caster.intersectObject(r.mesh);
  assert.ok(hits.length>0);
 });
});
test('les cinq profils en schiste gardent une couronne praticable et des pieds non cylindriques',()=>{
 assert.equal(fordTreadProfiles.length,5);assert.equal(fordShoulderProfiles.length,5);
 for(const [vertices,faces] of fordTreadProfiles){
  assert.ok(faces.every(f=>f.length===3&&f.every(i=>i<vertices.length)));
  assert.ok(vertices.slice(16,24).every(([x,y,z])=>Math.hypot(x,z)>.67&&y>.95));
  assert.ok(vertices.slice(0,8).some(([x,y,z])=>Math.hypot(x,z)<.54&&y===0));
 }
});
test('le couloir de rive reste celui de l’original',()=>{
 assert.ok(fordShorePath(-29,4.4));assert.ok(fordShorePath(-15,7.44));
 assert.ok(!fordShorePath(-21,6));assert.ok(!fordShorePath(-29,8));
});

test('le filtrage spatial ne change aucun appui du gué',()=>{
 const old=(x,z,base)=>{
   if(x<-29.6||x>-14.45||z<3.65||z>8.38)return base;
   let y=base;
   for(const p of N07_FORD_TREADS){
     const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=x-p.x,dz=z-p.z;
     const d=Math.hypot((dx*c+dz*s)/p.a,(-dx*s+dz*c)/p.b);
     if(d>.88)continue;
     const top=Math.max(terrain(p.x,p.z)+.058,water(p.x,p.z)+p.lift);
     const t=Math.max(0,Math.min(1,(d-.53)/(.87-.53))),blend=1-t*t*(3-2*t);
     y=Math.max(y,base+(top-base)*blend);
   }
   return y;
 };
 for(let i=0;i<330;i++)for(let j=0;j<90;j++){
  const x=-30+i*.05,z=3.45+j*.06,b=terrain(x,z);
  assert.equal(fordStoneAt(x,z,b,terrain,water),old(x,z,b));
 }
});
