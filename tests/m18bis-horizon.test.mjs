import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {HORIZON_LIMITS,helixHorizonHeight,attachHelixHorizon} from '../dist/m18bis-horizon.js';
test('the approach sky is single-layer, and aims light toward the same target as JANUS',()=>{
 const art=readFileSync(new URL('../dist/m18bis-art.js',import.meta.url),'utf8');
 assert.equal(art.match(/attachCloudFallback\(T,scene,18/g)?.length,1);
 assert.doesNotMatch(art,/new T\.SphereGeometry\(122,24,16\)/);
 assert.match(art,/light:directionToSun\(sun\)/);
});
test('broad slopes start beyond the playable platform and stay level underneath the chapter',()=>{
 for(let z=-235;z<33;z+=2.71)for(let x=-48;x<=48;x+=2.1)assert.ok(helixHorizonHeight(x,z)<=-.39);
 for(const x of [-113,112]){
  const h=Array.from({length:95},(_,i)=>helixHorizonHeight(x,-220+i*2.7));
  assert.ok(Math.max(...h)>20&&Math.min(...h)<17);
  for(let i=1;i<h.length;i++)assert.ok(Math.abs(h[i]-h[i-1])<3);
 }
});
test('terrain extends beyond the atmospheric fade, costs one batch and never enters shadow passes',()=>{
 const scene=new T.Scene(),terrain=attachHelixHorizon(T,scene,{compact:true});
 assert.equal(scene.children.length,1);assert.equal(terrain.castShadow,false);assert.equal(terrain.userData.noWorldShadow,true);
 assert.ok(terrain.material.fog);assert.ok(terrain.geometry.index.count/3<5600);
 scene.updateMatrixWorld(true);
 const down=(x,z)=>new T.Raycaster(new T.Vector3(x,65,z),new T.Vector3(0,-1,0)).intersectObject(terrain);
 assert.equal(down(8,-151).length,0,'shaft is not covered');
 assert.ok(down(64,-151).length>0,'flank continues behind the laboratory');
 assert.ok(down(8,21).length>0,'there is terrain beyond the road');
 const b=new T.Box3().setFromObject(terrain);
 assert.equal(b.min.x,HORIZON_LIMITS.left);assert.equal(b.max.x,HORIZON_LIMITS.right);
 assert.equal(b.min.z,HORIZON_LIMITS.back);assert.equal(b.max.z,HORIZON_LIMITS.front);
});
