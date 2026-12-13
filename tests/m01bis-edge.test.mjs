import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M01_EDGE_WALLS,M01_EDGE_GROUND} from '../dist/m01bis-edge-plan.js';
import {attachM01Edges} from '../dist/m01bis-edge.js';
import {canOccupy,moveStation} from '../dist/m01bis-world.js';
const flags=Array(10).fill(true);
const ray=(p,d,far)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d),0,far);
test('each new boundary visibly closes the void and has a coincident movement boundary',()=>{
 for(const [key,lines] of Object.entries(M01_EDGE_WALLS)){
  const model=new T.Group();const group=attachM01Edges(T,model,key);model.updateMatrixWorld(true);
  assert.ok(group.children.length<=3);
  for(const {a,b,y,kind} of lines){
   const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2;
   assert.equal(canOccupy(x,z,.29,...flags),false,[key,a,b].join(' '));
   const alongX=a[1]===b[1],py=y+(kind==='rail'?1.08:1.04);
   const p=[x-(alongX?0:1),py,z-(alongX?1:0)];
   assert.ok(ray(p,alongX?[0,0,1]:[1,0,0],1.2).intersectObject(model,true).length,[key,a,b].join(' '));
  }
 }
});
test('road aprons and raised connections extend the real surface without covering older paving',()=>{
 const keys=Object.keys(M01_EDGE_GROUND);
 for(const key of keys){
  const model=new T.Group();attachM01Edges(T,model,key);model.updateMatrixWorld(true);
  for(const s of M01_EDGE_GROUND[key]){
   const [x0,x1]=s.x,[z0,z1]=s.z;
   for(const t of [.09,.5,.91]){
    const x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
    const support=ray([x,s.y+.08,z],[0,-1,0],.09).intersectObject(model,true).find(h=>h.object.name==='Assise continue');
    assert.ok(support,[key,x,z].join(' '));assert.ok(Math.abs(support.point.y-s.y)<.002);
   }
  }
 }
});
test('connections remain playable in both directions, and closed gates cannot be bypassed along the edging',()=>{
 for(const [a,b] of [
  [[11.7,-41.8],[17.1,-41.8]], [[27.91,-47.6],[27.91,-53.6]],
  [[28.13,-62.91],[28.13,-67.25]], [[28,-74.55],[28,-78.35]],
  [[51.15,-87.29],[56.91,-87.29]], [[83.65,-92.35],[108,-92.35]],
  [[118.55,-87.48],[118.55,-66.35]], [[119.15,-42.9],[119.15,-39.99]]
 ]){
  for(const [start,end] of [[a,b],[b,a]]){
   const p={x:start[0],z:start[1]};moveStation(p,end[0]-p.x,end[1]-p.z,...flags);
   assert.ok(Math.hypot(p.x-end[0],p.z-end[1])<.15,JSON.stringify({start,end,p}));
  }
 }
 const p={x:51.15,z:-87.29};const gate=[...flags];gate[4]=false;
 moveStation(p,4,0,...gate);assert.ok(p.x<52.49);
});
test('the side lanes of the fire station no longer run over air behind the edges of the hall slab',()=>{
 const model=new T.Group();attachM01Edges(T,model,'station');model.updateMatrixWorld(true);
 for(const x of [-16.1,16.1])for(const z of [-11.9,-8,-4,0,2.2]){
  assert.equal(canOccupy(x,z,.29,...flags),true,[x,z]);
  assert.ok(ray([x,.17,z],[0,-1,0],.22).intersectObject(model,true).some(h=>h.object.name==='Assise continue'),[x,z]);
 }
 for(const x of [-16.1,16.1]){
  const p={x,z:-11.9};moveStation(p,0,-3,...flags);
  assert.ok(p.z>-13);
 }
});
