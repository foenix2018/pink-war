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

test('a continuous solid roof closes above the five lanes and the back access',()=>{
 const art=createShootingRangeArt(T,new T.Scene(),{low:true});
 const roof=art.root.getObjectByName('Plafond continu / tôle acoustique');
 assert.ok(roof?.isMesh&&!roof.material.transparent);
 const box=new T.Box3().setFromObject(roof);
 assert.ok(box.min.x<-13.5&&box.max.x>13.5&&box.min.z<-64&&box.max.z>36);
 assert.ok(Math.abs(box.min.y-4.94)<1e-5);
 assert.equal(art.root.children.filter(o=>o.name==='Retombée latérale du plafond').length,2);
 assert.ok(art.root.getObjectByName('Retombée arrière du plafond'));
 assert.ok(art.obstacles.some(o=>Math.abs(o.y-box.min.y)<1e-5&&o.hx>13.5&&o.hz>50));
 art.dispose();
});

test('only the five individual digits label the shooting lanes; the controls stay in place',()=>{
 const art=createShootingRangeArt(T,new T.Scene(),{low:true});
 const signs=art.root.children.filter(o=>o.userData.laneNumber);
 assert.deepEqual(signs.map(o=>o.userData.laneNumber),['1','2','3','4','5']);
 assert.ok(signs.every((o,i)=>Math.abs(o.position.x-(i-2)*4.6)<1e-5&&o.position.z===19.25));
 assert.equal(art.root.children.filter(o=>o.name==='Patte de fixation / numéro').length,10);
 assert.equal(art.root.children.filter(o=>o.name==='Pied de commande').length,5);
 assert.equal(art.root.children.filter(o=>o.name==='Plaque émaillée · cibles / marche-arrêt').length,0);
 art.dispose();
});
