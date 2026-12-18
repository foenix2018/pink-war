import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MEDICAL_PATIENTS_URL,MEDICAL_VARIANTS,isBioPatient,weaveNormal264} from '../dist/m13-medical-v262.js';
import {TANKS} from '../dist/m13-layout.js';

test('new distinct medical shell replaces the entire civilian garment, including shoes, on all 3 shapes',()=>{
 const bytes=readFileSync(MEDICAL_PATIENTS_URL);assert.ok(bytes.length<395000);
 const b=gunzipSync(bytes),n=b.readUInt32LE(12),g=JSON.parse(b.toString('utf8',20,20+n));
 assert.equal(g.images,undefined);
 const roots=g.scenes[0].nodes.map(i=>g.nodes[i]);
 assert.equal(roots.length,3);
 for(const o of roots){
  const c=o.children.map(i=>g.nodes[i]);
  const suit=c.find(x=>x.name.startsWith('Coque médicale'));
  const feet=c.find(x=>x.name.startsWith('Pieds nus'));
  assert.ok(c.some(x=>x.name.startsWith('Col droit')));
  assert.ok(c.some(x=>x.name.startsWith('Paupières closes')));
  assert.ok(suit&&feet);
  const a=model=>g.meshes[model.mesh].primitives[0], pos=model=>g.accessors[a(model).attributes.POSITION];
  assert.ok('COLOR_0'in a(suit).attributes&&'TEXCOORD_0'in a(suit).attributes);
  assert.ok(g.accessors[a(suit).indices].count>=1500);
  assert.ok(pos(suit).min[1]>.137&&pos(suit).max[1]>1.35);
  assert.ok(pos(feet).min[1]<.006&&pos(feet).max[1]<.16);
  assert.ok(g.accessors[a(feet).indices].count===8340);
  assert.ok(g.meshes[o.mesh].primitives.every(p=>g.accessors[p.attributes.POSITION].min[1]>.70),'head & hands only');
 }
});
test('exactly the same four contained BIO-LAB occupants use the new geometry',()=>{
 assert.deepEqual(TANKS.filter(isBioPatient).map(t=>t.id),['bio-pod-0','bio-pod-1','bio-pod-2','bio-pod-3']);
 assert.deepEqual(MEDICAL_VARIANTS,[0,1,2,1]);
});

test('fabric weave uses one repeating 4 kB normal map shared by all occupants',()=>{
 const t=weaveNormal264(T);
 assert.equal(t.image.data.length,4096);assert.ok(new Set(t.image.data).size>10);
 assert.equal(t.wrapS,T.RepeatWrapping);assert.equal(t.repeat.x,16);t.dispose();
});
