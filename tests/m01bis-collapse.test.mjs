import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {COLLAPSE_EDGES,COLLAPSE_FOOTPRINTS,COLLAPSE_GUIDES} from '../dist/m01bis-collapse-plan.js';
import {attachCollapsedIsland} from '../dist/m01bis-collapse.js';
import {canOccupy,FIELD_SECTORS,moveStation} from '../dist/m01bis-world.js';

test('décombres ancrés, emprise cohérente et budget de géométrie borné',()=>{
 for(const low of [false,true]){
  const world=new T.Group(),model=attachCollapsedIsland(T,world,{low});
  world.updateMatrixWorld(true);
  for(const f of COLLAPSE_EDGES){
   const b=new T.Box3().setFromObject(model.getObjectByName(f.id));
   assert.ok(b.min.y>-.041&&b.min.y<.03&&b.max.y>.55,f.id);
   assert.ok(Math.max(f.x-b.min.x,b.max.x-f.x)<f.hx,f.id);
   assert.ok(Math.max(f.z-b.min.z,b.max.z-f.z)<f.hz,f.id);
  }
  let meshes=0,tris=0;
  model.traverse(o=>{if(o.isMesh){meshes++;tris+=o.geometry.attributes.position.count/3;}});
  assert.ok(meshes<=14,meshes);
  assert.ok(tris<(low?4500:7600),tris);
  assert.equal(model.children.filter(x=>x.name==='Projecteur du sas').length,COLLAPSE_GUIDES.length);
 }
});
test('les blocs arrêtent joueurs et combattants sans bloquer la traversée boutique–viaduc',()=>{
 for(const f of COLLAPSE_FOOTPRINTS){
  assert.ok(FIELD_SECTORS[12].props.includes(f));
  assert.equal(canOccupy(f[0],f[1],.29,true,true,true,true,true),false);
 }
 const p={x:28.14,z:-75.5};
 for(const [x,z] of [[28.14,-77.7],[36.80,-80.2],[38.50,-85.35],[41.80,-87.42],[50.92,-87.32],[55.80,-87.32]]){
  moveStation(p,x-p.x,z-p.z,true,true,true,true,true);
  assert.ok(Math.hypot(p.x-x,p.z-z)<.15,JSON.stringify(p));
 }
});
test('les platines se vissent dans les vrais jambages du GLB',async()=>{
 const {readFileSync}=await import('node:fs');
 const {GLTFLoader}=await import('../dist/vendor/addons/loaders/GLTFLoader.js');
 const {MeshoptDecoder}=await import('../dist/vendor/addons/libs/meshopt_decoder.module.js');
 const b=readFileSync(new URL('../dist/assets/m01bis/boutique-ouest.glb',import.meta.url));
 const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
 scene.updateMatrixWorld(true);
 for(const [x,z] of COLLAPSE_GUIDES){
  const hits=new T.Raycaster(new T.Vector3(x-.15,2.77,z),new T.Vector3(1,0,0),0,.22).intersectObject(scene,true);
  assert.ok(hits.some(i=>Math.abs(i.point.x-x)<.044),JSON.stringify({x,z,hit:hits[0]?.point}));
 }
});
