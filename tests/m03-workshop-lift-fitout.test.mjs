import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03WorkshopLiftFitout} from '../dist/m03-workshop-lift-fitout.js';
import {readFileSync} from 'node:fs';
test('lift details remain within the existing equipment envelope and are lighter on compact profiles',()=>{
 function inspect(compact){
  const g=makeM03WorkshopLiftFitout(T,{compact}),b=new T.Box3().setFromObject(g);
  assert.equal(g.children.length,4);
  assert.ok(b.min.x>=24.89&&b.max.x<=28.90);
  assert.ok(b.min.y>=.18&&b.max.y<=2.86);
  assert.ok(b.min.z>=-22.34&&b.max.z<=-19.95);
  assert.ok(g.children.every(o=>!o.castShadow&&!o.material.map));
  return g.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0);
 }
 const normal=inspect(false),light=inspect(true);
 assert.ok(normal<=1250,normal+' triangles');
 assert.ok(light<normal*.9,`${normal} / ${light} triangles`);
});
test('retrieval still targets only the original authored cylinder parts',()=>{
 const s=readFileSync(new URL('../dist/m03-reconstruction-art.js',import.meta.url),'utf8');
 assert.match(s,/makeM03WorkshopLiftFitout\(T,\{compact\}\);atelier.add\(liftFitout\)/);
 assert.match(s,/\[atelier,'verin','Vérin ·'\]/);
 const g=makeM03WorkshopLiftFitout(T);
 assert.ok(g.children.every(n=>!n.name.startsWith('Vérin ·')));
});
