import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {m07ModelAnchors,M07_MODELS,replaceM07Model} from '../dist/m07-blender-models.js';
import {MILL,CENTRE,COURT,terrainHeight} from '../dist/foret.js?v=m07-blender-1';
const loader=new GLTFLoader();
const load=async file=>{
 const b=readFileSync(new URL('../dist/assets/m07-blender/'+file+'.glb',import.meta.url));
 assert.ok(b.length<330000);
 return loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
};
test('authored models have bounded geometry and few material draws',async()=>{
 for(const [which,file] of Object.entries(M07_MODELS)){
  const asset=await load(file);const box=new T.Box3().setFromObject(asset.scene),s=box.getSize(new T.Vector3());let draws=0,triangles=0;
  asset.scene.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  assert.ok(draws<=8&&triangles<=8000,which+' '+draws+'/'+triangles);
  if(which==='wheel')assert.ok(s.y>=5&&s.y<=5.2&&s.x<2);
  if(which==='tank')assert.ok(box.min.y>=-.025&&box.max.y<4.2);
  if(which==='floodlight')assert.ok(box.min.y>=-.025&&box.max.y<7.2);
  if(which==='relay')assert.ok(s.x<.91&&s.z<.51&&s.y<=1.60,JSON.stringify(s));
 }
});
test('equipment stands on the authored roof, court and mill wheel anchors',()=>{
 const a=m07ModelAnchors(MILL,CENTRE,COURT,terrainHeight);
 assert.deepEqual(a.tank.map(p=>p.slice(0,3)),[[40,CENTRE.y+8.29,-36],[45,CENTRE.y+8.29,-36]]);
 assert.deepEqual(a.floodlight.map(p=>[p[1],p[3]]),[[COURT.y,Math.PI],[COURT.y,Math.PI],[COURT.y,0]]);
 assert.equal(a.wheel[0][1],terrainHeight(MILL.x-7,MILL.z)+2);
});
test('failed or delayed models keep fallback visible; success swaps both together',async()=>{
 const parent=new T.Group(),a=new T.Group();
 const fallback=replaceM07Model(T,parent,a,M07_MODELS.wheel,[[1,2,3,0]],{loader:{loadAsync:()=>new Promise(()=>{})},timeout:10});
 assert.equal(await fallback.ready,false);assert.equal(a.visible,true);
 const b=new T.Group(),ok=replaceM07Model(T,parent,b,M07_MODELS.tank,[[4,5,6,0],[7,8,9,0]],{loader:{loadAsync:()=>load(M07_MODELS.tank)}});
 assert.equal(await ok.ready,true);assert.equal(b.visible,false);
 const loaded=ok.root.getObjectByName('Blender');assert.equal(loaded.visible,true);assert.equal(loaded.children.length,2);
 assert.deepEqual(loaded.children[0].position.toArray(),[4,5,6]);
});
