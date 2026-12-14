import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MEDICAL_CASES} from '../dist/m07-medical-bay-spec.js';
import {buildCollisions,createTraversal} from '../dist/m07-layout.js';
import {moveInArena} from '../dist/game-logic.js';
import {replaceM07Model} from '../dist/m07-blender-models.js';
const parse=async name=>{
 const f=readFileSync(new URL('../dist/assets/m07-blender/'+name+'.glb',import.meta.url));
 const result=await new GLTFLoader().parseAsync(f.buffer.slice(f.byteOffset,f.byteOffset+f.byteLength),'');
 return {...result,bytes:f.length};
};
test('real Blender meshes fit each medical machine footprint and stay inexpensive to render',async()=>{
 let triangles=0,bytes=0;
 for(const [i,name] of ['veille-tdm07','veille-archives07'].entries()){
  const m=await parse(name),b=new T.Box3().setFromObject(m.scene,true),fp=MEDICAL_CASES[i];
  assert.ok(b.min.x>=-fp.hx-.001&&b.max.x<=fp.hx+.001);
  assert.ok(b.min.z>=-fp.hz-.001&&b.max.z<=fp.hz+.001);
  assert.ok(b.min.y>=-.002&&b.min.y<.015);
  assert.ok(b.max.y<(i===0?fp.h-.038:1.55));
  let draws=0;m.scene.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
  assert.ok(draws>=6&&draws<=10);
  bytes+=m.bytes;
 }
 assert.ok(triangles>=6000&&triangles<8500);
 assert.ok(bytes<490_000);
});
test('new assets replace their fallback, not overlay it; the aisle stays clear',async()=>{
 const root=new T.Group(),fallback=new T.Group(),loader={loadAsync:()=>parse('veille-tdm07')};
 const m=replaceM07Model(T,root,fallback,'veille-tdm07',[[73.51,.039,-10.99,0]],{loader});
 assert.equal(fallback.visible,true);assert.equal(await m.ready,true);assert.equal(fallback.visible,false);
 assert.equal(m.root.getObjectByName('Blender').children.length,1);
 const boxes=buildCollisions(),t=createTraversal();
 const o={x:75.8,z:-8.5,grounded:true,elevation:t.height(75.8,-8.5)};
 moveInArena(o,0,-4,.55,boxes);
 assert.ok(o.z<-11.95);
});
