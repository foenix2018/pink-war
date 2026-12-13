import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {attachWestRoad,WEST_ROAD_BOUNDS,WEST_ROAD_MATERIAL} from '../dist/m01bis-road-wear.js';
import {attachCollapsedIsland} from '../dist/m01bis-collapse.js';

test('le nouveau revêtement mat suit la surface exacte du GLB et reste sous les marquages et l’eau',async()=>{
 const b=readFileSync(new URL('../dist/assets/m01bis/boutique-ouest.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 const finish=attachWestRoad(T,scene);
 assert.equal(finish.original.material.name,WEST_ROAD_MATERIAL);
 scene.updateMatrixWorld(true);
 const road=finish.root.children[0];
 assert.equal(road.material.metalness,0);assert.ok(road.material.roughness>.9);assert.ok(road.material.envMapIntensity<.2);
 for(const [x,z] of [[17.1,-87],[26.1,-87.29],[37,-90.1],[28,-80],[34,-89],[52,-87.32]]){
  const ray=new T.Raycaster(new T.Vector3(x,1.3,z),new T.Vector3(0,-1,0),0,3);
  assert.ok(Math.abs(ray.intersectObject(finish.original)[0].point.y-ray.intersectObject(road)[0].point.y)<.005);
 }
 assert.ok(WEST_ROAD_BOUNDS.y+.003<.012);assert.ok(WEST_ROAD_BOUNDS.y+.003<.039);
 const c=road.geometry.attributes.color.array;assert.ok(Math.max(...c)-Math.min(...c)>.19);
});
test('les petits débris restent au bord de l’effondrement et sous les chevilles',()=>{
 for(const low of [false,true]){
  const m=attachCollapsedIsland(T,new T.Group(),{low});m.updateMatrixWorld(true);
  const debris=m.getObjectByName('Traînée de gravats'),b=new T.Box3().setFromObject(debris);
  assert.ok(b.max.y<.18,b.max.y);
  assert.ok(b.min.x>17.35&&b.max.x<41);
  assert.ok(b.max.z<-89.6);
  assert.equal(debris.children.length,1);
 }
});
