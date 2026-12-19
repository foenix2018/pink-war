import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const path=p=>new URL('../dist/'+p,import.meta.url);
const html=readFileSync(path('index.html'),'utf8'),css=readFileSync(path('home-poster.css'),'utf8'),splash=readFileSync(path('title-splash.js'),'utf8');

test('home selects new wide and tall posters, not character-specific old covers',()=>{
 const home=html.match(/<div id="welcome-art"[\s\S]*?<\/div>/)?.[0]??'';
 assert.ok(home.includes('(orientation: portrait)'));
 for(const orientation of ['large','portrait'])for(const detail of ['compact','full'])assert.ok(home.includes(`accueil-2026-${orientation}-${detail}.webp`));
 assert.doesNotMatch(home,/data-character-art|accueil(?:-lylu)?\.webp/);
 assert.match(html,/id="loading-screen"[^>]*><picture><source media="\(orientation: portrait\)" srcset="art\/chapters\/chapter-01-portrait\.webp/);
 assert.match(html,/<h1 aria-label="Pink Wars — Les Héritiers du Silence">/);
});
test('both title surfaces contain the protected poster and use precomputed margins',()=>{
 assert.match(css,/object-fit:contain!important/);
 assert.doesNotMatch(css,/filter:\s*blur\(/);
 assert.match(css,/accueil-2026-portrait-halo\.webp/);
 assert.match(css,/accueil-2026-large-halo\.webp/);
 for(const orientation of ['large','portrait']){
  assert.ok(statSync(path(`art/accueil-2026-${orientation}-halo.webp`)).size<1000);
  assert.ok(statSync(path(`art/accueil-2026-${orientation}-compact.webp`)).size<140000);
  assert.ok(statSync(path(`art/accueil-2026-${orientation}-full.webp`)).size<200000);
 }
});
test('title gate keeps bypasses and platform input, without downloading both images',()=>{
 assert.match(splash,/\['mode','autostart','resume','vr','skipSplash'\]/);
 assert.match(splash,/getGamepads/);assert.match(splash,/pw-title-accueil-2026/);
 assert.match(splash,/cloneNode\(true\)/);assert.doesNotMatch(splash,/new Image\(/);
});

test('the six home shortcuts are square independently of the launch cards',()=>{
 assert.match(css,/mode-choice>\*\{\s*grid-column:auto!important;grid-row:auto!important;aspect-ratio:1!important;height:auto!important;min-height:44px/);
 assert.match(css,/width:min\(100%,calc\(var\(--mode-side\) \* 3/);
});
test('the lobby poster fills the wall behind the unchanged shortcut grid',()=>{
 assert.match(css,/#welcome-art\.pw-home-backdrop picture\{\s*inset:0;transform:none;width:100%;height:100%;aspect-ratio:auto/);
 assert.match(css,/#welcome-art\.pw-home-backdrop picture img\{\s*object-fit:cover!important/);
});
test('the name-free helmets and gear retain accessible names and stable controls',()=>{
 for(const character of ['lylu','ghju']){
  const name=character.toUpperCase();
  const button=html.match(new RegExp('<button[^>]*data-character="'+character+'"[^>]*>[\\s\\S]*?</button>'))?.[0]??'';
  assert.ok(button.includes('aria-label="Choisir '+name));
  assert.ok(button.includes('pw-character-'+character+'-icon.webp'));
  assert.doesNotMatch(button,/character-switch-label/);
 }
 assert.match(css,/\.character-card:is\(\[data-character=lylu\],\[data-character=ghju\]\)::before\{\s*content:none!important/);
 assert.match(css,/inset:50% auto auto 50%!important;transform:translate\(-50%,-50%\)!important/);
 const gear=html.match(/<button id="pw-glass-settings"[\s\S]*?<\/button>/)?.[0]??'';
 assert.ok(gear.includes('aria-label="Ouvrir les paramètres"')&&gear.includes('<svg'));
 assert.doesNotMatch(gear,/PARAMÈTRES/);
 assert.match(css,/font-size:clamp\(19px,4.7vw,28px\)!important/);
});
