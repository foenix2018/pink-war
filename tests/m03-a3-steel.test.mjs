import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';

const asset=new URL('../dist/assets/m03-reconstruction/',import.meta.url);
const binary=readFileSync(new URL('relais.glb',asset));
const mesh=JSON.parse(binary.subarray(20,20+binary.readUInt32LE(12)));
const manifest=JSON.parse(readFileSync(new URL('relais.json',asset),'utf8'));
const src=readFileSync(new URL('../dist/m03-reconstruction-sector.js',import.meta.url),'utf8');
test('A3 treads, tread relief, tubular handrails and barrier use separate metallic PBR surfaces',()=>{
 for(const word of ['acier strié microbillé','relief acier poli','tube galvanisé brossé','acier plié du barrage']){
   const i=mesh.materials.findIndex(m=>m.name.startsWith('A3 / '+word));
   assert.ok(i>=0,word);
   assert.ok(mesh.materials[i].pbrMetallicRoughness.metallicFactor>.7,word);
   assert.ok(mesh.meshes.some(m=>m.primitives.some(p=>p.material===i)),word);
   assert.ok(src.includes(word),word);
 }
 assert.equal(manifest.bundles.relais.bytes,binary.length);
});
test('both barrier arms carry steel folds and independent safety strips; the static collision count stays the same',()=>{
 for(const side of ['-1','1']){
   const moving=mesh.nodes.map(n=>n.name||'').filter(n=>n.startsWith('PW_Bras_'+side+'_'));
   assert.ok(moving.some(n=>n.includes('profil principal en acier')));
   assert.equal(moving.filter(n=>n.includes('pli de rigidité')).length,2);
   assert.ok(moving.some(n=>n.includes('bande réfléchissante')));
   assert.equal(moving.filter(n=>n.includes('bande rouge')).length,8);
 }
 assert.equal(manifest.bundles.relais.colliders.length,2);
 assert.ok(manifest.bundles.relais.colliders.every(c=>c.kind.startsWith('Barrage · socle béton')));
});
