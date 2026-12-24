import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
// Le niveau 20 charge ses modules depuis des adresses « blob: ». Un module partagé qui résout un chemin relatif
// contre import.meta.url l'empêche de démarrer (panne du 24 décembre, police de l'affichage du point de guidage).
const page=fs.readFileSync(new URL('../dist/niveau20.html',import.meta.url),'utf8');
const brut=JSON.parse(page.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1]);
const modules=JSON.parse(gunzipSync(Buffer.from(brut.__gzip__,'base64')));

test('niveau 20 : aucun module embarqué ne résout un chemin relatif contre une adresse blob:',()=>{
 for(const [nom,code] of Object.entries(modules))assert.doesNotMatch(code,/new URL\([^)]*,\s*import\.meta\.url\s*\)/,nom);
});
test('niveau 20 : chaque module importé par le paquet s’y trouve',()=>{
 for(const [nom,code] of Object.entries(modules))for(const m of code.matchAll(/(?:from|import)\s*\(?\s*['"]pw\/([^'"?]+)['"]/g))assert.ok(modules[m[1]]!==undefined,`${nom} importe ${m[1]}`);
});
test('niveau 20 : le repère lumineux est posé dans la vallée et dans le complexe',()=>{
 assert.match(modules['v32-campaign-entry.mjs'],/bindGuideWorld\(\(\)=>scene&&game&&!paused/);
 assert.match(modules['v32-campaign-entry.mjs'],/title:hint,at:\{x:object\.x,z:object\.z,y:object\.y\}/);
 assert.match(modules['m20-vallee-v14.mjs'],/at:\{x:tx,z:tz,y:/);
 const dist=fs.readFileSync(new URL('../dist/guide-point.js',import.meta.url),'utf8');
 assert.equal(modules['guide-point.js'].replace(/pw\//g,'./'),dist.replace(/\.js\?[^'"]*(?=['"])/g,'.js'),'même repère que les autres niveaux');
});
