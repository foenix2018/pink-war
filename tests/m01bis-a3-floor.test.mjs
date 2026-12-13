import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {attachA3Floor,A3_FINISHES} from '../dist/m01bis-a3-floor.js';
import {terraceHeight} from '../dist/m01bis-world.js';
async function loadA3(){
 const b=readFileSync(new URL('../dist/assets/m01bis/terrasse-a3.glb',import.meta.url));
 return (await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'')).scene;
}
test('la rampe, la terrasse et la cabine sont distinguées sur la géométrie d’origine',async()=>{
 const root=await loadA3();
 const f=attachA3Floor(T,root,{low:true});assert.equal(f.changes.length,1);
 const {mesh,prevGeo,geo}=f.changes[0],groups=geo.groups;
 assert.equal(geo.index.count,prevGeo.index.count);
 assert.deepEqual(groups.map(g=>g.materialIndex),[0,1,2]);
 assert.equal(groups.reduce((sum,g)=>sum+g.count,0),geo.index.count);
 root.updateMatrixWorld(true);
 for(const [x,z,id] of [[88.91,-92.31,0],[95.53,-92.25,0],[106.15,-92.30,0],[114.5,-92.7,1],[124.62,-89.65,1],[116.03,-97.14,2]]){
  const y=terraceHeight(x),cast=new T.Raycaster(new T.Vector3(x,y+.25,z),new T.Vector3(0,-1,0),0,.42);
  f.setEnabled(true);
  const hits=cast.intersectObject(mesh);
  assert.ok(hits.some(h=>Math.abs(h.point.y-y)<.018&&h.face.materialIndex===id),[x,z,id,hits.map(h=>h.face.materialIndex)]);
  f.setEnabled(false);
  assert.ok(cast.intersectObject(mesh).some(h=>Math.abs(h.point.y-y)<.018),[x,z]);
 }
});
test('les trois finitions sont mates, à petites textures et sans répétition grossière de dalles',async()=>{
 const {materials}=attachA3Floor(T,await loadA3(),{low:true});
 for(const [index,m] of materials.entries()){
  assert.equal(m.name,A3_FINISHES[index].id);assert.equal(m.metalness,0);assert.ok(m.roughness>=.82);
  assert.equal(m.map.image.width,128);assert.equal(m.normalMap.colorSpace,T.NoColorSpace);
  assert.equal(m.map.wrapS,T.RepeatWrapping);assert.equal(m.envMapIntensity,.12);
 }
 const [a,b]=materials.map(m=>m.normalMap.image.data);
 assert.notDeepEqual(a,b);assert.ok(materials[0].normalScale.x>materials[1].normalScale.x);
});
