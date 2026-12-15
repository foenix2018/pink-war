import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {planM07ForestFloor,attachM07ForestFloor} from '../dist/m07-forest-floor.js';
const terrain=(x,z)=>Math.sin(x*.15)*.65+Math.cos(z*.17)*.2;
const settings={bounds:35,terrain,path:x=>Math.abs(x),river:(x,z)=>({d:Math.abs(z+9)}),
 water:()=>-.3,allowed:(x,z,r)=>x<11-r||x>14+r,cover:(x,z)=>(Math.sin(x*.16)*Math.cos(z*.1)+1)*.5};
test('real ground cover has bare gaps and respects footpaths, obstacles and waterline',()=>{
 const low=planM07ForestFloor({...settings,low:true}), high=planM07ForestFloor(settings);
 assert.deepEqual(low,planM07ForestFloor({...settings,low:true}));
 const plants=low.flatMap(c=>c.plants);
 assert.ok(plants.length>30&&high.flatMap(c=>c.plants).length>plants.length);
 assert.deepEqual([...new Set(plants.map(p=>p.kind))].sort(),['carex','couvre-sol','feuilles']);
 for(const {x,y,z,kind,scale} of plants){
  assert.ok(settings.path(x,z)>=2.22&&settings.allowed(x,z,scale/2.15));
  assert.ok(Math.abs(terrain(x,z)-y-.022)<1e-10);
  if(kind==='carex')assert.ok(settings.river(x,z).d<8.4&&y>settings.water(x,z)+.09);
 }
});
test('tiled instancing uses lightweight geometry and culls distant floor dressing',()=>{
 const scene=new T.Scene(), plan=planM07ForestFloor({...settings,low:true});
 const f=attachM07ForestFloor(T,scene,plan,{low:true});
 assert.ok(f.stats().triangles<=f.stats().plants*32);
 assert.ok(f.group.children.every(b=>b.isInstancedMesh&&b.receiveShadow&&!b.castShadow));
 f.update({position:new T.Vector3(100,0,100)});assert.equal(f.stats().visibleBatches,0);
 f.update({position:new T.Vector3(0,0,0)});assert.ok(f.stats().visibleBatches>0);
});
