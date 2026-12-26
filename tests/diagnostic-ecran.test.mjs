import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
const dist=new URL('../dist/',import.meta.url),lire=n=>readFileSync(new URL(n,dist),'utf8');

test('Toute page de jeu charge le diagnostic avant ses modules',()=>{
 const pages=readdirSync(dist).filter(n=>n.endsWith('.html')&&/<script[^>]*type=["']module["']/.test(lire(n)));
 assert.ok(pages.length>60);
 for(const n of pages){const s=lire(n),i=s.indexOf('pw-diag.js');assert.ok(i>=0,n+' : ajouter <script src="./pw-diag.js?v=1"></script> en tête');assert.ok(i<s.search(/type=["']module["']/),n+' : le diagnostic doit précéder les modules');}
});

test('Le diagnostic reste local et sans dépendance',()=>{
 const s=lire('pw-diag.js');
 assert.doesNotMatch(s,/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|\bimport\b/);
 assert.doesNotThrow(()=>new Function(s),'script classique valide');
});
