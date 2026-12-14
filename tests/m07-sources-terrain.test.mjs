import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {sourceCliffRelief,shapeSourceStone,sourceWaterRibbon} from '../dist/m07-source-terrain.js';
import {createNeriticSurface,surfaceProfile} from '../dist/neritic-surface.js';
import {STAGES,walkHeight} from '../dist/m07-layout.js';

test('measured depth switches signs from the bed to the dry banks; water level is untouched',()=>{
 const points=[{x:0,z:0,s:0},{x:0,z:2,s:2},{x:1,z:4,s:4}];
 const w=sourceWaterRibbon(T,points,{halfWidth:()=>5,heightAt:z=>2-z*.01,groundAt:x=>1+Math.abs(x)*.3,lanes:9});
 const p=w.attributes.position,b=w.attributes.waterBedDepth;
 assert.equal(p.count,27);assert.equal(w.index.count,2*8*6);
 for(let i=0;i<27;i++)assert.ok(Math.abs(p.getY(i)-(2-points[Math.floor(i/9)].z*.01))<1e-6);
 assert.ok(b.getX(4)>.9);assert.ok(b.getX(0)<0&&b.getX(8)<0);assert.ok(w.attributes.normal.getY(2)>.98);
});

test('the strata only modify secluded cliff faces and are bounded',()=>{
 const profile={x:22,z:-69,y:12,dummy:1,cliff:-66,slope:1,river:12,path:9,cave:12,built:false,grain:.8};
 const a=sourceCliffRelief(profile);
 assert.ok(a.mix>0&&Math.abs(a.dy)<.55);
 for(const patch of [{path:2},{river:6},{cave:4},{built:true},{z:-46},{slope:.30}])
  assert.deepEqual(sourceCliffRelief({...profile,...patch}),{dy:0,mix:0});
 for(const stage of STAGES)assert.ok(Number.isFinite(walkHeight(stage.checkpoint.x,stage.checkpoint.z)));
});

test('close and distant boulders are spatial, bounded and do not become oversized cover',()=>{
 for(const detail of [1,2]){
  const g=shapeSourceStone(T,new T.IcosahedronGeometry(1,detail),{seed:3,noise:(x,z)=>.5+.23*Math.cos(x+z)});
  const p=g.attributes.position;
  assert.ok(g.attributes.color.array.every(Number.isFinite));
  for(let i=0;i<p.count;i++){
   assert.ok(Math.hypot(p.getX(i),p.getZ(i))<1.10);
   assert.ok(p.getY(i)>=-.481&&p.getY(i)<=.451);
  }
  assert.ok(g.boundingSphere.radius>.63);
 }
});

test('both render paths bind woodland bed data, without changing ordinary stream programs',()=>{
 const a=createNeriticSurface(T,{profile:'woodland',webgpu:false,refraction:false});
 const b=createNeriticSurface(T,{profile:'stream',webgpu:false});
 const gpu=createNeriticSurface(T,{profile:'woodland',webgpu:true,refraction:false});
 assert.ok(a.material.defines.NERITIC_BED);
 assert.match(a.material.fragmentShader,/bedDepth<-.085/);
 assert.equal(b.material.defines.NERITIC_BED,undefined);
 assert.ok(gpu.material.maskNode&&gpu.material.opacityNode&&gpu.material.isNodeMaterial);
 assert.ok(surfaceProfile('woodland').amplitude<surfaceProfile('stream').amplitude);
 for(const f of [a,b,gpu])f.dispose();
});

test('grass cannot cross the hard slabs, but the adjacent verge stays vegetated',async()=>{
 const {m07PlantOnHardscape}=await import('../dist/m07-masonry.js');
 for(const [x,z] of [[39,10],[55,17],[48,-14],[50,-30],[69,-38]])assert.ok(m07PlantOnHardscape(x,z));
 for(const [x,z] of [[29,10],[81,22],[15,-52],[27,-9]])assert.equal(m07PlantOnHardscape(x,z),false);
});
