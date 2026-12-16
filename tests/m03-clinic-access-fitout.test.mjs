import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03ClinicAccessFitout} from '../dist/m03-clinic-access-fitout.js';
import {readFileSync} from 'node:fs';

test('clinic services stay overhead, bounded in the vestibule and batched',()=>{
  const root=makeM03ClinicAccessFitout(T), b=new T.Box3().setFromObject(root);
  assert.equal(root.children.length,4);
  assert.ok(b.min.x>=-16.56&&b.max.x<=-11.07);
  assert.ok(b.min.z>=-22&&b.max.z<=-15.5);
  assert.ok(b.min.y>=2.89&&b.max.y<=3.11);
  const triangles=root.children.reduce((total,x)=>total+x.geometry.index.count/3,0);
  assert.ok(triangles>=500&&triangles<=1200,triangles+' triangles');
  assert.ok(root.children.every(x=>!x.castShadow&&!x.material.map&&x.material.isMeshStandardMaterial));
});
test('clinic fitout is tied to the real annex and releases geometry and materials on exit',()=>{
  const source=readFileSync(new URL('../dist/m03-reconstruction-art.js',import.meta.url),'utf8');
  assert.match(source,/meta.landmarks&&!clinicFitout.+annexe.add\(clinicFitout\)/);
  assert.match(source,/\[westFitout,clinicFitout,treatmentFitout,workshopFitout,liftFitout\].+m\.geometry\.dispose\(\);m\.material\.dispose\(\)/);
});
