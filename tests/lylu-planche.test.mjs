import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const dist=new URL('../dist/',import.meta.url),lire=f=>readFileSync(new URL(f,dist));
function glb(f){const d=lire(f),n=d.readUInt32LE(12);return {taille:d.length,...JSON.parse(d.subarray(20,20+n).toString('utf8'))};}
const triangles=j=>j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);

test('LYLU civil : modèle de la planche, squelette et mouvements de la version précédente',()=>{
 const url=lire('lylu-civil-hideout.js').toString('utf8').match(/assets\/heroes\/lylu-civil-v\d+\.glb/)[0];
 assert.equal(url,'assets/heroes/lylu-civil-v12.glb');
 const j=glb(url),v10=glb('assets/heroes/lylu-civil-v10.glb'),os=g=>g.skins[0].joints.map(i=>g.nodes[i].name);
 assert.deepEqual(os(j),os(v10));
 assert.deepEqual(j.animations.map(a=>a.name).sort(),v10.animations.map(a=>a.name).sort());
 assert.ok(j.nodes.some(n=>n.name==='lylu-visage'),'nœud reconnu par le chargeur');
 assert.ok(triangles(j)<126000,'budget de triangles');assert.ok(j.taille<11e6,'poids du fichier');
 const noms=j.meshes.find(m=>m.extras?.targetNames).extras.targetNames;
 for(const n of ['eyeBlinkLeft','eyeBlinkRight','mouthSmile','browDownLeft','browDownRight','browInnerUp'])assert.ok(noms.includes(n),n);
});

test('LYLU casque retiré : la même tête sur les tenues 1 à 6 et dans l’épilogue',async()=>{
 const {aTete}=await import('../dist/hero-head.js');assert.equal(aTete('lylu'),true);
 const j=glb('assets/heroes/lylu-tete-v12.glb'),noms=j.meshes[0].extras.targetNames;
 for(const n of ['jawOpen','mouthPucker','mouthStretch','eyeBlinkLeft','eyeBlinkRight'])assert.ok(noms.includes(n),n);
 assert.ok(!j.skins&&!j.animations);assert.ok(j.taille<3e6);assert.ok(triangles(j)<75000);
 assert.ok(existsSync(new URL('assets/heroes/lylu-civil-v12.LICENSE.md',dist)));
});
