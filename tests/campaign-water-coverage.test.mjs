import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {basename} from 'node:path';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';
const at=name=>new URL('../dist/'+name,import.meta.url);
const read=name=>readFileSync(at(name),'utf8');

function references(text){
 const esm=[...text.matchAll(/['"]\.\/([^'"?#\s]+\.js)(?:[?#][^'"\s]*)?['"]/g)].map(x=>basename(x[1]));
 const scriptTags=[...text.matchAll(/<script[^>]+src=['"]([^'"?#\s]+\.js)(?:[?#][^'"\s]*)?['"]/gi)].map(x=>basename(x[1]));
 return [...esm,...scriptTags];
}
function graph(entry){
 const stack=[entry],seen=new Set();
 while(stack.length){
  const n=stack.pop();if(seen.has(n)||!existsSync(at(n)))continue;
  seen.add(n);for(const ref of references(read(n)))if(!seen.has(ref))stack.push(ref);
 }
 return seen;
}
// Real authoring files reachable from the official campaign, not inactive drone snapshots.
const waterSources={
 1:'m01bis-rescue-weather.js',2:'m02bis-street-finish.js',3:'m03-reconstruction-art.js',4:'m04bis-art.js',
 5:'ligne9-art.js',7:'foret.js',8:'m08-art.js',9:'m09-art.js',10:'couronne-art.js',
 11:'m11-art.js',12:'m12-art.js',13:'m13-art.js',15:'m15-art.js',16:'m16-art.js',17:'m17-zones.js',19:'m19bis-basin-art.js',
};
const dry=[6,14,18,20];
test('les vingt entrées officielles sont présentes et chaque surface déclarée est dans son chemin actif',()=>{
 assert.deepEqual(Object.keys(CHAPTER_ROUTES).map(Number),Array.from({length:20},(_,i)=>i+1));
 assert.equal(new Set(Object.values(CHAPTER_ROUTES)).size,20);
 for(const [chapter,route] of Object.entries(CHAPTER_ROUTES)){
  const g=graph(route);assert.ok(g.size>2,route);
  if(waterSources[chapter]){
   assert.ok(g.has(waterSources[chapter]),chapter+' : '+waterSources[chapter]);
   if(chapter!=='17')assert.ok(g.has('neritic-surface.js'),chapter+' : surface non intégrée');
  }else assert.ok(dry.includes(+chapter),chapter+' : non classé');
 }
 assert.ok(graph('planque.html').has('aegis-apartment-v3-art.js'));
 assert.ok(graph('planque.html').has('water-films.js'));
 assert.ok(graph('index.html').has('arena-fortress.js'));
 assert.ok(graph('prologue.html').has('story-prologue.js'));
 const epilogue=graph('niveau20.html');assert.ok(epilogue.has('m20-film-controller.js'));
});
test('la fontaine de HELIX conserve sa collision et sépare fond, margelle, eau et buses',()=>{
 const s=read('couronne-art.js'),f=read('m10-fountain-circulation.js');
 assert.match(s,/const rim=\.25, insideW=w-rim\*2,insideD=d-rim\*2/);
 assert.match(s,/y\+o\.height-\.222/);
 assert.match(s,/pane\.position\.set\(o\.x,y\+o\.height-\.10,o\.z\)/);
 assert.match(s,/pane\.name='HELIX \/ surface de la fontaine'/);
 assert.match(s,/fountainSurface\?\.update\(t\)/);
 assert.match(f,/buses et circulation/);
 const level=read('couronne-layout.js');assert.match(level,/at\('fountain', 0, 33, 5, 5, 0, \.75/);
});
