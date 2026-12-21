import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=(file,encoding)=>readFileSync(new URL('../dist/'+file,import.meta.url),encoding);
test('game companion portraits use two small, separate WebP stills',()=>{
 const assets=['gab-1','car-14'].map(bot=>read('assets/hud-companions/'+bot+'.webp'));
 for(const b of assets){
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.ok(b.length<18*1024);
 }
 assert.notDeepEqual(assets[0],assets[1]);
});
test('portrait follows the selected companion without adding a renderer to the game',()=>{
 const js=read('companion-portrait.js','utf8'),hud=read('combat-hud.js','utf8');
 assert.match(js,/ghju:new URL\('\.\/assets\/hud-companions\/gab-1\.webp/);
 assert.match(js,/lylu:new URL\('\.\/assets\/hud-companions\/car-14\.webp/);
 assert.match(js,/paintGeneration\.get\(canvas\)!==generation/);
 assert.match(js,/portraits\.has\(hero\)/);
 assert.doesNotMatch(js,/new (?:T\.)?WebGLRenderer/);
 assert.match(hud,/companion-portrait\.js\?v=phase-shell-v2/);
 assert.match(hud,/portraitHero!==hero/);
 assert.match(hud,/\.pw-hud-companion-name/);
});
test('companion names are not drawn below the icon and the pack fallback still works',()=>{
 const hud=read('combat-hud.js','utf8');
 assert.match(hud,/<span class="pw-hud-companion-name" hidden aria-hidden="true">SAC<\/span>/);
 assert.doesNotMatch(hud,/pw-hud-companion-name'\)\.textContent=label/);
 assert.match(hud,/pack\.hidden=available/);
 assert.match(hud,/Ouvrir les armes et grenades de/);
});
test('the present companion uses a square, flush frame without changing the sack fallback',()=>{
 const css=read('combat-hud.css','utf8'),js=read('combat-hud.js','utf8');
 assert.match(css,/\.pw-hud-companion:not\(\[data-companion-absent=true\]\)\{\s*aspect-ratio:1\/1;height:auto;min-height:0;padding:0;gap:0;/);
 assert.match(css,/\.pw-hud-companion:not\(\[data-companion-absent=true\]\) canvas\{\s*display:block;width:100%;height:100%;/);
 assert.match(js,/combat-hud\.css\?v=portrait-carre-1/);
});
