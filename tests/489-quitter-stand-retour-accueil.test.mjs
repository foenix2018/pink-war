import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');

function homeBody(){
  const s=src('game.js'),a=s.indexOf('async function home()'),b=s.indexOf("$('quit-button').onclick = home");
  assert.ok(a>0&&b>a);return s.slice(a,b);
}

test('quitter le stand hors refuge : retour à l\'accueil d\'origine, jamais au lobby de game.js',()=>{
  const h=homeBody();
  assert.match(h,/new URL\('\.\/index\.html'/);
  assert.match(h,/location\.replace\(back\.href\)/);
  assert.doesNotMatch(h,/searchParams\.set\('mode'/,'aucun mode forcé : le mode Histoire ou le choix de l\'accueil décide');
  assert.doesNotMatch(h,/searchParams\.set\('(source|autostart)'/,'pas de relance automatique du stand');
});

test('le retour au refuge reste prioritaire et se fait avant la redirection vers l\'accueil',()=>{
  const h=homeBody();
  assert.ok(h.indexOf('isRefugeRange(params)')<h.indexOf("new URL('./index.html'"));
  assert.match(h,/hideoutURL\(\{characterId:character\.id/);
});

test('le héros et le rendu choisis sont conservés au retour',()=>{
  const h=homeBody();
  assert.match(h,/set\('character',character\.id\)/);
  assert.match(h,/renderer'\)==='webgl'/);
  assert.match(h,/localStorage\.setItem\('pink-war-character'/);
});

test('game.js garde le seul lobby qui l\'ennuyait : JOUER y relance le mode courant, donc il ne doit plus être réutilisé après un départ du stand',()=>{
  const s=src('game.js');
  assert.match(s,/\$\('play-button'\)\.onclick = start/);
  assert.match(s,/selectedMode=\[.*'training'/);
  // les chapitres 9 à 20 n'existent pas dans la liste de game.js : ils ne peuvent être lancés que depuis entry.js
  assert.doesNotMatch(s.match(/function selectMode[\s\S]{0,400}/)[0],/campaign9|campaign20/);
});

test('l\'accueil sans paramètre de mode applique le mode Histoire (pas le stand)',()=>{
  const e=src('entry.js');
  assert.match(e,/if\(!requestedMode&&character!=='nox'\)\{const story=storyModeOf\(character\)/);
});
