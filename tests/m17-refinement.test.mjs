import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {REFINEMENT} from '../dist/m17-refinement-data.js';
import {ZONES} from '../dist/m17-zones-data.js';

test('les neuf finitions Blender sont valides et légères',()=>{
 assert.deepEqual(REFINEMENT.map(z=>z.zone),ZONES.map(z=>z.zone));
 for(const part of REFINEMENT){
  const gz=readFileSync(new URL('../dist/assets/m17/finition-'+part.zone+'.glb.gz',import.meta.url));
  const glb=gunzipSync(gz);
  assert.equal(glb.readUInt32LE(0),0x46546c67);
  assert.equal(glb.byteLength,part.bytes);
  assert.equal(glb.readUInt32LE(8),part.bytes);
  assert.ok(part.triangles<14500);
  assert.ok(gz.length<160000);
  assert.ok(part.lights.every(l=>[l.x,l.y,l.z,l.color,l.power,l.distance].every(Number.isFinite)));
  assert.equal('colliders' in part,false,'la finition ne change pas les surfaces de collision');
 }
});

test('la campagne et les deux accès de contrôle utilisent les finitions et le streaming',()=>{
 const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');
 assert.match(read('niveau17.js'),/import \{attachM17Zones\} from/);
 assert.match(read('niveau17.js'),/startCreatorInspection\([^\n]+zones\?\.update\(p\.x,p\.z,dt\)/);
 assert.match(read('m17-drone.js'),/zones\.update\(camera\.position\.x,camera\.position\.z,dt,\{all:overviewMode\}\)/);
 assert.match(read('m17-drone.js'),/floorY:L\.Y/);
});
