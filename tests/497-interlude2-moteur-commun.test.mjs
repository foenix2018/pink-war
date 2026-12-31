import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

test('interlude II : la page charge le moteur commun et plus l\'ancienne mini-page',()=>{
  const h=src('interlude2.html');
  assert.match(h,/src="\.\/i2-progress-entry\.js/);
  assert.match(src('i2-progress-entry.js'),/import\('\.\/i2-play\.js/);
  assert.doesNotMatch(h,/signature\.js|signature\.css/);
  assert.match(h,/id="combat-hud"/);assert.match(h,/id="i2-bait"/);assert.match(h,/id="i2-radar"/);
});

test('interlude II : héros réel, caméra FPS/3P, HUD et pause communs, leurre et radar propres au niveau',()=>{
  const s=src('i2-play.js');
  for(const m of ['game-logic.js','level2-input.js','level2-player.js','fracture-menu.js','combat-hud.js','player-cover.js','view-options.js','campaign-player-companion.js'])
    assert.ok(s.includes(m),'import manquant : '+m);
  assert.match(s,/installPinkWarsSoldier\(T,scene,hero,mats\)/);
  assert.match(s,/createPauseMenu\(/);assert.match(s,/mountCombatHud\(/);
  assert.match(s,/function lure\(\)/);assert.match(s,/function radar\(\)/);
  assert.match(s,/KeyG/);
});

test('interlude II : les murs sont de vrais obstacles du moteur et le tapis ne passe qu\'accroupi',()=>{
  const s=src('i2-play.js');
  assert.match(s,/function buildObstacles\(\)/);
  assert.match(s,/kind:'mur'/);assert.match(s,/kind:'tapis'/);assert.match(s,/y:1\.12/);
  assert.match(s,/game\.replaceObstacles\(buildObstacles\(\)\)/);
});

test('interlude II : le monde se pose dans la scène commune, sans rendu ni caméra propres',()=>{
  const w=src('i2-world.js');
  assert.match(w,/export function createWorld\(T,host,onBuild\)/);
  assert.doesNotMatch(w,/WebGLRenderer|PerspectiveCamera|renderer\.render/);
});
