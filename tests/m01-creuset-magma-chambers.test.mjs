import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {fitMagmaChambers} from '../dist/m01-creuset-magma-chambers.js';
import {FOUNDRY_CHANNELS} from '../dist/m01-creuset-foundry-trench.js';
const S=350/1505;
test('black basalt chambers are connected sheets; broad canopy stays above the foundry and the lava',()=>{
 for(const low of [true,false]){
  const room=new T.Group();const {mesh,triangles,draw}=fitMagmaChambers(T,{low,room,stone:new T.MeshStandardMaterial()});
  assert.equal(draw,1);
  assert.ok(triangles<(low?2500:5700));
  const g=mesh.geometry,p=g.getAttribute('position'),tri=g.getIndex().array,groups=mesh.userData.sections;
  assert.equal(groups.length,3);
  assert.ok(g.getAttribute('uv').array.every(Number.isFinite));
  for(const [a,n] of groups){
   const links=Array.from({length:n},()=>[]);
   for(let j=0;j<tri.length;j+=3){
    if(tri[j]<a||tri[j]>=a+n)continue;
    const P=tri[j]-a,Q=tri[j+1]-a,R=tri[j+2]-a;
    assert.ok([P,Q,R].every(i=>i>=0&&i<n));
    links[P].push(Q,R);links[Q].push(P,R);links[R].push(P,Q);
   }
   const seen=new Set([0]),queue=[0];
   for(let j=0;j<queue.length;j++)for(const n of links[queue[j]])if(!seen.has(n)){seen.add(n);queue.push(n)}
   assert.equal(seen.size,n);
  }
  const [a,n]=groups[2], heights=Array.from({length:n},(_,i)=>p.getY(a+i));
  assert.ok(Math.min(...heights)>10.55);
  assert.ok(Math.max(...heights)-Math.min(...heights)>6);
  room.updateWorldMatrix(true,true);
  const ray=new T.Raycaster(),up=new T.Vector3(0,1,0);
  for(const ch of FOUNDRY_CHANNELS)for(const [u,v] of ch){
   ray.set(new T.Vector3((420-v)*S,-.67,(u-15)*S),up);
   assert.ok(ray.intersectObject(mesh).every(h=>h.point.y>=10.55));
  }
 }
});
