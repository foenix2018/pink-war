import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ZONES} from '../dist/m17-zones-data.js';

test('la rue garde 40 colliders et les 13 éclairages ; seuls trois établis , un râtelier et deux servantes et une bobine bougent',()=>{
 const z=ZONES[1];assert.equal(z.colliders.length,40);assert.equal(z.lights.length,13);
 assert.equal(createHash('sha256').update(JSON.stringify([z.colliders.filter(c=>!['établi','Râtelier incliné des ateliers'].includes(c.kind)&&!(c.kind==='Servante sur roulettes'&&c.z>60)&&!(c.kind==='bobine'&&c.z>55)),z.lights])).digest('hex'),
  '99b47ae2a8ffd3150c6b24c91818a2fe8ffed2e3dcf81945ca38ea2ed606f2a9');
 assert.equal(z.exit,'right');assert.deepEqual(z.center,[-145,45]);
});
test('les anciennes matières de façade et des toiles restent et la finition reste dans le budget',()=>{
 const p=readFileSync(new URL('../dist/assets/m17/zone-2.glb.gz',import.meta.url));
 const b=gunzipSync(p),z=ZONES[1];assert.equal(b.length,z.bytes);
 const d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 for(const name of ['Pierre ateliers','Garance atelier','Chanvre atelier','Zinc de Vesper','Rail acier'])
  assert.ok(d.materials.some(m=>m.name===name),name);
 assert.ok(z.triangles>68013&&z.triangles<70000);assert.ok(p.length<900000);
 assert.ok(!d.nodes.some(n=>n.name.includes('tour_vesper')));
});
