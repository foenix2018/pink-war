import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {gardenLeafGeometry,gardenLeafMaps,gardenTwigGeometry} from '../dist/m09-leaf-surface.js';
import {createHangingGardens} from '../dist/m09-garden-depth.js';

test('leaf species have distinct 3D silhouettes, curled tips and nondegenerate faces',()=>{
 const shapes=['heart','lance','petal'].map(species=>gardenLeafGeometry(T,[0,0,0],[.4,0,0],.15,{species}));
 for(const g of shapes){
  const pos=g.attributes.position;
  assert.ok(new Set([...pos.array].map(x=>x.toFixed(5))).size>25);
  g.computeBoundingBox();assert.ok(g.boundingBox.max.y>.025);
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ii=g.index.array;
  for(let i=0;i<ii.length;i+=3){
   a.fromBufferAttribute(pos,ii[i]);b.fromBufferAttribute(pos,ii[i+1]);c.fromBufferAttribute(pos,ii[i+2]);
   assert.ok(b.sub(a).cross(c.sub(a)).lengthSq()>1e-14);
  }
  g.dispose();
 }
 assert.notDeepEqual(shapes[0].attributes.position.array,shapes[1].attributes.position.array);
 const compact=gardenLeafGeometry(T,[0,0,0],[.4,0,0],.15,{low:true});
 assert.ok(compact.index.count/3<=12);compact.dispose();
});
test('leaf relief uses one small shared map and has no transparent budget',()=>{
 const desktop=gardenLeafMaps(T),compact=gardenLeafMaps(T,{low:true});
 assert.ok(desktop.normalMap.isDataTexture&&!compact.normalMap);
 assert.equal(desktop.map.image.data.length,64*96*4);
 desktop.dispose();compact.dispose();
 const twig=gardenTwigGeometry(T,[0,0,0],[0,.5,0],.02,.01);
 assert.equal(twig.attributes.position.count/3,4);twig.dispose();
});
test('existing planter bases get low-growing plants without a new draw layer per pot',()=>{
 const scene=new T.Scene(),stone=new T.MeshStandardMaterial(),map=new Map(['wetstone','steel','bronze','soil'].map(k=>[k,stone]));
 const art=createHangingGardens(T,scene,map,{low:true}),s=art.stats();
 assert.ok(s.understory>=10&&s.creepers>=80);
 assert.ok(s.batches<=7&&s.triangles<39000,JSON.stringify(s));
 art.dispose();stone.dispose();assert.equal(scene.children.length,0);
});
