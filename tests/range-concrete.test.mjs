import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.core.min.js';
import {createShootingRangeArt} from '../dist/shooting-range-art.js';

test('stand pavement is flush, non-blocking and carries continuous metric UVs between three zones',()=>{
 const art=createShootingRangeArt(T,new T.Scene(),{low:true});
 const names=['Dalle du couloir d’entraînement','Béton protégé / postes','Dalle claire / accès et armurerie'];
 const slabs=names.map(n=>art.root.children.find(o=>o.name===n));
 assert.ok(slabs.every(Boolean));
 const edges=slabs.map(s=>[s.position.z-s.geometry.parameters.depth/2,s.position.z+s.geometry.parameters.depth/2]);
 for(let i=0;i<edges.length-1;i++)assert.ok(Math.abs(edges[i][1]-edges[i+1][0])<1e-8);
 assert.deepEqual(slabs.map(o=>o.material.metalness),[0,0,0]);
 for(const slab of slabs){
  const pos=slab.geometry.getAttribute('position'),uv=slab.geometry.getAttribute('uv');
  for(let i=0;i<pos.count;i++)assert.ok(Math.abs(uv.getY(i)-(pos.getZ(i)+slab.position.z)/2.8)<1e-5);
 }
 const joints=art.root.children.find(o=>o.name==='Joints de dilatation / béton');
 const drains=art.root.children.find(o=>o.name==='Caniveaux périphériques affleurants');
 const lamps=art.root.children.find(o=>o.name==='Colliers de fixation des luminaires');
 assert.ok([joints,drains,lamps].every(o=>o?.isInstancedMesh));
 assert.ok(!art.obstacles.some(o=>o.hx===13.5&&o.height===.22));
 art.dispose();
});

test('the five target switch instruction plaques are visual props fixed to their respective controls',()=>{
 const art=createShootingRangeArt(T,new T.Scene(),{low:true});
 const plaques=art.root.children.filter(o=>o.name==='Plaque émaillée · cibles / marche-arrêt');
 assert.equal(plaques.length,5);
 for(const plaque of plaques){
  const {x,z}=plaque.position;
  assert.ok(art.obstacles.some(o=>Math.abs(o.x-x)<.001&&Math.abs(o.z-(z-.10))<.001&&o.hx===.1));
 }
 assert.equal(art.root.children.filter(o=>o.name==='Vis de plaque').length,10);
 art.dispose();
});
