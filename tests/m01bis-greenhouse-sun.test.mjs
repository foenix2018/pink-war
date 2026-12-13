import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {M01_MORNING_LIGHT,planGreenhouseSun,attachGreenhouseSun} from '../dist/m01bis-greenhouse-sun.js';
import {canOccupy} from '../dist/m01bis-world.js';

test('both rays start at intact modeled panes and reach a walkable strip on the real floor',async()=>{
 const buf=readFileSync(new URL('../dist/assets/m01bis/grande-serre.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),'');
 scene.updateMatrixWorld(true);
 const glass=scene.children.find(o=>o.name.startsWith('Serre10_Verrière'));
 assert.ok(glass);
 const sun=new T.Vector3(...M01_MORNING_LIGHT).normalize();
 for(const {source,footprint} of planGreenhouseSun()){
  const a=source.map(p=>new T.Vector3(...p)),b=footprint.map(p=>new T.Vector3(...p));
  const top=a.reduce((s,p)=>s.add(p),new T.Vector3()).multiplyScalar(.25);
  const target=b.reduce((s,p)=>s.add(p),new T.Vector3()).multiplyScalar(.25);
  const rec=new T.Raycaster(top.clone().addScaledVector(sun,.20),sun.clone().negate(),0,.5);
  assert.ok(rec.intersectObject(glass,true).length,'ray really enters through a glass pane');
  assert.ok(canOccupy(target.x,target.z,.04,...Array(9).fill(true),false),'projected light does not end inside a bed');
  const landing=new T.Raycaster(target.clone().add(new T.Vector3(0,.02,0)),new T.Vector3(0,-1,0),0,.13);
  assert.ok(landing.intersectObject(scene,true).length,'visible patch is above a real slab');
  assert.ok(top.sub(target).normalize().distanceTo(sun)<1e-10);
 }
});
test('mobile beam and receiver are just two depth-tested passes, without new lights, shadows or physics',()=>{
 const scene=new T.Scene();
 for(const low of [false,true]){
  const art=attachGreenhouseSun(T,scene,{low});
  assert.equal(art.group.children.length,2);
  for(const m of art.group.children){
   assert.ok(m.isMesh&&m.material.depthTest&&!m.material.depthWrite);
   assert.ok(!m.castShadow&&m.material.forceSinglePass);
   assert.ok(m.geometry.attributes.position.count<=10000);
  }
  const [floor,air]=art.group.children;
  assert.ok(floor.material.map.isDataTexture&&!air.material.map);
  assert.equal(floor.material.blendSrc,T.DstColorFactor);
  assert.equal(air.geometry.attributes.color.itemSize,4);
  const camera=new T.PerspectiveCamera(),geometries=new Set();
  for(const eye of [[118,8,-33],[130,4,-33],[116,4,-24]]){
   camera.position.set(...eye);art.update(camera);
   geometries.add(air.geometry);
   assert.ok(air.material.opacity>0&&air.material.opacity<.12);
  }
  assert.ok(geometries.size>=2,'sample stack follows the real point of view');
  art.dispose();assert.equal(scene.children.length,0);
 }
});
