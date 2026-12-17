import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {indexStationGeometry} from '../dist/m01bis-index-static.js';
import {makeM01GeneratorV70,GENERATOR70,seesGenerator70} from '../dist/m01bis-generator-v70.js';
import {makeM01TechnicalBayV69} from '../dist/m01bis-technical-bay-v69.js';

test('La géométrie indexée reproduit exactement chaque triangle et attribut',()=>{
 const g=new T.BoxGeometry(1,1,1).toNonIndexed(),base=g.clone();
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3).fill(.25),3));
 const status=indexStationGeometry(T,g);
 assert(status.after<status.before);
 const unpacked=g.toNonIndexed();
 for(const [name,a] of Object.entries(base.attributes))assert.deepEqual(unpacked.getAttribute(name).array,a.array);
 assert(unpacked.getAttribute('color').array.every(n=>n===.25));
});
test('Les triangles aux UV ou normales différentes restent séparés',()=>{
 const base=new T.BoxGeometry(1,1,1).toNonIndexed();
 const a=base.attributes.uv;a.setXY(3,5,7);
 const {vertices}=indexStationGeometry(T,base);
 assert(vertices>=25);
 assert.equal(base.toNonIndexed().attributes.uv.getY(3),7);
});
test('Local précédent : mémoire géométrique réduite sans changer les triangles',()=>{
 for(const low of [true,false]){
  const bay=makeM01TechnicalBayV69(T,{low}),info=bay.stats();
  assert.equal(info.draws,5);
  for(const [i,m] of bay.root.children.filter(c=>c.isMesh).entries()){
   const p=info.packing[i];
   assert.equal(m.geometry.index?.count??m.geometry.attributes.position.count,p.source);
   assert(p.after<=p.before);
  }
  assert(info.packing.reduce((n,p)=>n+p.after,0)<info.packing.reduce((n,p)=>n+p.before,0)*.8);
 }
});
test('Travée du générateur : dix retouches, trois lots, aucune lumière ajoutée',()=>{
 for(const low of [true,false]){
  const bay=makeM01GeneratorV70(T,{low});
  assert.equal(GENERATOR70.features.length,10);
  assert.equal(bay.root.children.length,3);
  assert(bay.root.children.every(m=>m.isMesh&&m.geometry.index));
  const box=new T.Box3().setFromObject(bay.root);
  assert(box.max.x<GENERATOR70.maxX);
  assert(box.min.x>GENERATOR70.minimumX);
  assert(box.max.y<1.6);
 }
});
test('Pas de lot du générateur depuis les secteurs éloignés ; visible devant le démarreur',()=>{
 assert(seesGenerator70(-4.54,-21.28));
 const bay=makeM01GeneratorV70(T);
 for(const [x,z] of [[-2.1,19],[-31,-22],[33,-37],[112,-23]]){
  bay.update(x,z);assert.equal(bay.root.visible,false);
 }
});
test('Les neuf matériaux du couloir, local et générateur se partagent les six mêmes textures',async()=>{
 const source={materials:Array.from({length:3},()=>({map:new T.Texture(),normalMap:new T.Texture()})),ready:Promise.resolve(true)};
 const group=makeM01GeneratorV70(T,{source}),bay=makeM01TechnicalBayV69(T,{source});
 assert(await group.ready);assert(await bay.ready);
 const maps=new Set([...source.materials,...group.root.children.map(m=>m.material),...bay.root.children.slice(0,3).map(m=>m.material)].flatMap(m=>[m.map,m.normalMap]));
 assert.equal(maps.size,6);
});
