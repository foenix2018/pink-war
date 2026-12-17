import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {GLTFLoader} from '../dist/vendor/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../dist/vendor/addons/libs/meshopt_decoder.module.js';
import {applyExteriorMetal,exteriorMetalFace,exteriorMetalTexel,isExteriorMetal,splitExteriorMetalGeometry} from '../dist/m01bis-exterior-metal.js';

test('matière patinée et rayures raccordent, sans effet miroir',()=>{
 let max=0,roughMin=1;
 for(let y=0;y<192;y+=4)for(let x=0;x<192;x+=4){
  const p=exteriorMetalTexel(x,y);
  assert.deepEqual(p,exteriorMetalTexel(x-192,y+192));
  max=Math.max(max,p.rust);roughMin=Math.min(roughMin,p.rough);
 }
 assert.ok(max>.4&&roughMin>.44);
});
test('les matériaux transparents et lumineux ne sont pas assimilés au métal',()=>{
 const make=cfg=>new T.MeshStandardMaterial({name:'Acier thermo',metalness:.6,...cfg});
 assert.ok(isExteriorMetal(make({})));
 for(const m of [make({transparent:true}),make({emissive:0xffffff}),make({name:'Verre'})])assert.equal(isExteriorMetal(m),false);
 const f=(x,y,z)=>[[x,y,z],[x+.02,y,z],[x,y+.01,z]];
 assert.equal(exteriorMetalFace('shop','Boutique06_',f(24,1.3,-72.4)),false);
 assert.equal(exteriorMetalFace('shop','Vitrine06_',f(24,1.3,-76.13)),true);
 assert.equal(exteriorMetalFace('a3','Terrasse08_',f(115.7,6,-97.8)),false);
 assert.equal(exteriorMetalFace('greenhouse','Lift10G_',f(115.7,6,-14)),false);
 assert.equal(exteriorMetalFace('archives','Archives09_',f(115.3,1.6,-44.3)),false);
});
test('les sept secteurs extérieurs ont une patine, sans ajout de triangles ou de nœuds',async()=>{
 const entries={'aegis07-initial':'station','quartier-secours':'street','boutique-ouest':'shop','carrefour-viaduc':'viaduct','terrasse-a3':'a3','archives-vegetales':'archives','grande-serre':'greenhouse'};
 const stats=[];
 for(const [file,kind] of Object.entries(entries)){
  const b=readFileSync(new URL('../dist/assets/m01bis/'+file+'.glb',import.meta.url));
  const {scene}=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
   .parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
  const metrics=()=>{let m=0,t=0;scene.traverse(o=>{if(o.isMesh){m++;t+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3}});return [m,t];};
  const before=metrics(), s=applyExteriorMetal(T,scene,kind,{low:true});
  assert.ok(s.triangles>10&&s.split<=13,JSON.stringify({kind,s}));
  assert.deepEqual(metrics(),before);
  assert.equal(applyExteriorMetal(T,scene,kind,{low:true}).triangles,0);
  stats.push([kind,s.meshes,s.triangles,s.split,s.copyBytesAvoided]);
 }
 console.log('extérieurs [zone, maillages, triangles traités, groupes ajoutés, octets non dupliqués]',stats);
});

test('les séparations de matière réutilisent les mêmes attributs sans changer leurs valeurs',()=>{
 const orig=new T.BoxGeometry(1,1,1),ordered=Array.from(orig.index.array);
 orig.computeBoundingBox();orig.computeBoundingSphere();
 const next=splitExteriorMetalGeometry(T,orig,ordered.slice(0,12),ordered.slice(12));
 assert.deepEqual(Array.from(next.index.array),ordered);
 for(const a of Object.keys(orig.attributes))assert.strictEqual(orig.attributes[a],next.attributes[a]);
 assert.deepEqual(next.groups,[{start:0,count:12,materialIndex:0},{start:12,count:24,materialIndex:1}]);
 assert.deepEqual(orig.boundingBox,next.boundingBox);
 assert.deepEqual(orig.boundingSphere,next.boundingSphere);
});
