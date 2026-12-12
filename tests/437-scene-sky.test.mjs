import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

// 12 décembre 2026 : l'entraînement et l'arène échouaient au lancement (« paintSky is not defined ») : le retrait du
// runtime du chapitre 1 classique avait supprimé la fonction mais gardé un appel dans setCharacter.
const scene=readFileSync(new URL('../dist/scene.js',import.meta.url),'utf8');

test('every sky painter used by the scene is imported or declared',()=>{
  for(const name of new Set([...scene.matchAll(/\bpaint[A-Z][A-Za-z]*Sky\b/g)].map(m=>m[0]))){
    const defined=new RegExp(`import\\s*\\{[^}]*\\b${name}\\b[^}]*\\}|function\\s+${name}\\b|(?:const|let)\\s+${name}\\b`).test(scene);
    assert.ok(defined,`${name} is used in scene.js but neither imported nor declared`);
  }
  assert.ok(!/\bpaintSky\b/.test(scene),'no stale paintSky call');
});
