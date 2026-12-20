import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('la visionneuse attend que la vraie Sonde V3 remplace sa coque de secours',()=>{
 const gallery=read('gallery-3d.js'), start=gallery.indexOf("  if(form==='probe'){"), end=gallery.indexOf("  return {root,animate:t=>",start);
 const handling=gallery.slice(start,end);
 assert.match(handling,/await root\.userData\.s19V3\?\.ready/);
 assert.match(handling,/probeReady:loaded/);
 assert.match(handling,/modèle de secours/);
});
test('la vignette ne fige jamais le vieux drone et montre les quatre rotors',()=>{
 const gallery=read('gallery-3d.js'), start=gallery.indexOf('async function renderGalleryThumbnail'), end=gallery.indexOf('function applyGalleryThumbnail',start);
 const render=gallery.slice(start,end);
 assert.match(render,/if\(name==='S-19'&&!actor\.probeReady\)throw/);
 assert.match(render,/if\(isPortrait&&name!=='S-19'\)/);
 assert.match(read('galerie.html'),/gallery-3d\.js\?v=[^"']*sonde-v3-1/);
});
