import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03WorkshopServiceFitout} from '../dist/m03-workshop-service-fitout.js';
import {readFileSync} from 'node:fs';
test('the three bench positions remain above the tops and outside workshop travel geometry',()=>{
 const g=makeM03WorkshopServiceFitout(T), b=new T.Box3().setFromObject(g);
 assert.equal(g.children.length,5);
 assert.ok(b.min.x>=18.64&&b.max.x<=30.02);
 assert.ok(b.min.z>=-15.001&&b.max.z<=-13.74);
 assert.ok(b.min.y>=1.08499&&b.max.y<=3.17);
 assert.equal(g.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0),2048);
 assert.ok(g.children.every(o=>!o.castShadow&&!o.material.map));
});
test('existing manifold, lift objective and chapter scene are not replaced by the bench meshes',()=>{
 const src=readFileSync(new URL('../dist/m03-reconstruction-art.js',import.meta.url),'utf8');
 assert.match(src,/meta.landmarks&&!workshopFitout.+atelier.add\(workshopFitout\)/);
 assert.match(src,/\[atelier,'verin','Vérin ·'\]/);
 assert.match(src,/\[westFitout,clinicFitout,treatmentFitout,workshopFitout,liftFitout\].+m\.geometry\.dispose/);
});
