import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const dist=new URL('../dist/',import.meta.url),lire=f=>readFileSync(new URL(f,dist));
function glb(f){const d=lire(f),n=d.readUInt32LE(12);return {taille:d.length,...JSON.parse(d.subarray(20,20+n).toString('utf8'))};}
const triangles=j=>j.meshes.flatMap(m=>m.primitives).reduce((s,p)=>s+j.accessors[p.indices].count/3,0);

test('GHJU civile : modèle de la planche, squelette et mouvements communs aux deux héros',()=>{
 const source=lire('lylu-civil-hideout.js').toString('utf8'),url=source.match(/assets\/heroes\/ghju-civil-v\d+\.glb/)[0];
 assert.equal(url,'assets/heroes/ghju-civil-v6.glb');
 const j=glb(url),v5=glb('assets/heroes/ghju-civil-v5.glb'),os=g=>g.skins[0].joints.map(i=>g.nodes[i].name);
 assert.deepEqual(os(j),os(v5));
 assert.deepEqual(j.animations.map(a=>a.name).sort(),v5.animations.map(a=>a.name).sort());
 assert.ok(j.nodes.some(n=>n.name==='ghju-visage'),'nœud reconnu par le chargeur');
 assert.ok(triangles(j)<110000,'budget de triangles');
 assert.ok(j.taille<10.5e6,'poids du fichier');
});

test('GHJU : clignement, sourire et sourcils restent pilotables',()=>{
 const noms=glb('assets/heroes/ghju-civil-v6.glb').meshes.find(m=>m.extras?.targetNames).extras.targetNames;
 for(const n of ['eyeBlinkLeft','eyeBlinkRight','mouthSmile','browDownLeft','browDownRight','browInnerUp'])assert.ok(noms.includes(n),n);
});

test('GHJU : l’entraînement change encore la silhouette civile',()=>{
 const s=lire('lylu-civil-hideout.js').toString('utf8');
 assert.match(s,/if\(ghju&&planche\)\{const \{set,fitted\}=createLyluCivilShape\(T,visual,\{force:\.55\}\)/);assert.doesNotMatch(s,/set\(\)\{\},fitted:true/);
});

test('casque retiré : la même tête sur les tenues 1 à 6 et dans l’épilogue, avec un secours',async()=>{
 const {aTete}=await import('../dist/hero-head.js');assert.equal(aTete('ghju'),true);
 const j=glb('assets/heroes/ghju-tete-v6.glb'),noms=j.meshes[0].extras.targetNames;
 for(const n of ['jawOpen','mouthPucker','mouthStretch','eyeBlinkLeft','eyeBlinkRight'])assert.ok(noms.includes(n),n);
 assert.ok(!j.skins&&!j.animations);assert.ok(j.taille<2.6e6);assert.ok(triangles(j)<60000);
 for(const f of ['hero-bare-head.js','m20-disarm.js']){const s=lire(f).toString('utf8');assert.match(s,/chargerTete\(id\)/);assert.match(s,/ghju-portrait\.js/);}
 assert.ok(existsSync(new URL('assets/heroes/ghju-civil-v6.LICENSE.md',dist)));
});
