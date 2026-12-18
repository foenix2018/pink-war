import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, statSync} from 'node:fs';
import {humanLite, humanBodyUrl, HUMAN_BODIES} from '../dist/human-actor.js';

const iphone = {navigator: {userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)', platform: 'iPhone', maxTouchPoints: 5}, location: {search: ''}};
const pc = {navigator: {userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)', platform: 'Win32', maxTouchPoints: 0}, location: {search: ''}};

test('téléphone = corps légers, ordinateur = corps complets, paramètre prioritaire', () => {
  assert.equal(humanLite(iphone), true);
  assert.equal(humanLite(pc), false);
  assert.equal(humanLite({...pc, location: {search: '?humanlite=1'}}), true);
  assert.equal(humanLite({...iphone, location: {search: '?humanlite=0'}}), false);
  assert.match(humanBodyUrl('civ_f01', true), /assets\/humans\/lite\/civ_f01\.glb$/);
  assert.match(humanBodyUrl('civ_f01', false), /assets\/humans\/civ_f01\.glb$/);
});

test('chaque corps déclaré a une version légère nettement plus petite', () => {
  for (const id of Object.keys(HUMAN_BODIES)) {
    const full = statSync(`dist/assets/humans/${id}.glb`).size, lite = statSync(`dist/assets/humans/lite/${id}.glb`).size;
    assert.ok(lite < full * 0.85, `${id} : ${lite} / ${full}`);
    assert.equal(readFileSync(`dist/assets/humans/lite/${id}.glb`).subarray(0, 4).toString(), 'glTF');
  }
});

test('le chapitre 13 utilise l\'art compact sur téléphone même en qualité haute', () => {
  assert.match(readFileSync('dist/m13-art.js', 'utf8'), /compact=low\|\|mobile\b/);
});
