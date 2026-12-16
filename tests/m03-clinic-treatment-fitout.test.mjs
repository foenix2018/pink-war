import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {makeM03ClinicTreatmentFitout} from '../dist/m03-clinic-treatment-fitout.js';
import {readFileSync} from 'node:fs';
test('installation uses the existing bed footprint and head wall, away from circulation',()=>{
 const root=makeM03ClinicTreatmentFitout(T),box=new T.Box3().setFromObject(root);
 assert.equal(root.children.length,6);
 assert.ok(box.min.x>=-21.40&&box.max.x<=-18.119);
 assert.ok(box.min.z>=-24.45&&box.max.z<=-14.94);
 assert.ok(box.min.y>=.70&&box.max.y<=2.2);
 const tri=root.children.reduce((sum,n)=>sum+n.geometry.index.count/3,0);
 assert.ok(tri<2950,tri+' triangles');
 assert.equal(root.children.filter(n=>n.material.name.includes('écran diagnostic')).length,2);
});
test('screen materials register before the existing annexe power initialization',()=>{
 const s=readFileSync(new URL('../dist/m03-reconstruction-art.js',import.meta.url),'utf8');
 assert.match(s,/annexe.add\(treatmentFitout\).*\s+annexe.traverse/);
 assert.match(s,/écran diagnostic/);
 assert.match(s,/m.emissiveIntensity=on\?intensity:0/);
});
