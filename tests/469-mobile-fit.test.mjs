import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const dist=new URL('../dist/',import.meta.url);
const read=n=>readFileSync(new URL(n,dist),'utf8');
// Pages à canvas principal qui ne sont ni des jeux ni des menus plein écran : visionneuses, laboratoires.
const EXCLUDED=new Set(['enemy-destruction-lab.html','rempart-preview.html','vortex-ar7-preview.html']);
const gamePages=()=>readdirSync(dist).filter(f=>f.endsWith('.html')&&/<canvas[^>]*id="(game|world|view)"/.test(read(f))&&!EXCLUDED.has(f));

test('le module commun impose le plein écran sans bande : max(100dvh, mesure), viewport-fit=cover, canvas fixe',()=>{
 const js=read('mobile-fit.js');
 assert.match(js,/viewport-fit=cover/);
 assert.match(js,/max\(100dvh,var\(--pw-vh,0px\)\)/);
 assert.match(js,/max\(100vw,var\(--pw-vw,0px\)\)/);
 for(const id of ['game','world','view'])assert.match(js,new RegExp('canvas#'+id));
 assert.match(js,/position:fixed;top:0;left:0;right:auto;bottom:auto/);
 assert.match(js,/@supports\(height:100dvh\)/);
 // la hauteur ne rétrécit jamais sous celle de la v3.86 (100dvh) : pas de retour de la bande noire.
 assert.doesNotMatch(js,/height:var\(--pw-vh\)[;}]/);
 for(const ev of ['resize','orientationchange','pageshow','visibilitychange'])assert.match(js,new RegExp("'"+ev+"'"));
 assert.match(js,/visualViewport/);
});

test('toutes les pages de jeu à canvas plein écran chargent le module (aucune page oubliée)',()=>{
 const pages=gamePages();
 assert.ok(pages.length>=40,'pages de jeu relevées : '+pages.length);
 for(const required of ['index.html','planque.html','niveau1bis.html','niveau2.html','niveau2bis.html','ligne9.html','foret.html','foret-exploration.html','couronne-helix.html','niveau20.html'])
  assert.ok(pages.includes(required),required+' absente du relevé');
 for(const f of pages){
  const html=read(f);
  assert.match(html,/<script src="mobile-fit\.js\?v=mobile-fit-\d+"><\/script>/,f+' sans mobile-fit.js');
  assert.match(html,/<meta[^>]*name="viewport"[^>]*viewport-fit=cover/,f+' sans viewport-fit=cover');
  for(const m of ['apple-mobile-web-app-capable','mobile-web-app-capable','apple-mobile-web-app-status-bar-style'])assert.match(html,new RegExp('name="'+m+'"'),f+' sans '+m);
  // le module doit s'exécuter avant tout style de page : juste après la balise viewport, dans <head>.
  assert.ok(html.indexOf('mobile-fit.js')<html.indexOf('<body'),f);
  assert.ok(html.indexOf('mobile-fit.js')<html.indexOf('<canvas'),f);
 }
});

test('chapitres 1 et 2 : plus de hauteur 100 % seule (cause de la bande noire sur iPhone 14 Pro)',()=>{
 for(const f of ['niveau1bis.html','niveau2.html','niveau2bis.html']){
  const html=read(f);assert.match(html,/mobile-fit\.js/,f);
  // la règle de page peut rester : le module la surclasse (html[data-pw-fit] a une spécificité supérieure).
  assert.match(read('mobile-fit.js'),/html\[data-pw-fit\] canvas#view/);
 }
});

test('les correctifs de la v3.86 restent en place (le module est additif)',()=>{
 assert.match(read('style.css'),/#world\{position:fixed;left:0;top:0;right:auto;bottom:auto;width:100vw;height:100dvh\}/);
 assert.match(read('niveau6.html'),/canvas#game\{position:fixed;top:0;left:0;right:auto;bottom:auto;width:100vw;height:100dvh\}/);
});
