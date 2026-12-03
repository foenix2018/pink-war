import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';

const file=f=>new URL('../dist/'+f,import.meta.url),read=f=>readFileSync(file(f),'utf8');
// Dimensions d'un WebP (VP8 / VP8L / VP8X) sans dépendance.
function webpSize(buffer){
  assert.equal(buffer.toString('ascii',0,4),'RIFF');assert.equal(buffer.toString('ascii',8,12),'WEBP');
  const kind=buffer.toString('ascii',12,16);
  if(kind==='VP8X')return [1+buffer.readUIntLE(24,3),1+buffer.readUIntLE(27,3)];
  if(kind==='VP8 ')return [buffer.readUInt16LE(26)&0x3fff,buffer.readUInt16LE(28)&0x3fff];
  if(kind==='VP8L'){const b=buffer.readUInt32LE(21);return [1+(b&0x3fff),1+((b>>14)&0x3fff)];}
  throw new Error('format '+kind);
}

test('la planque a son fond d’écran paysage et portrait, aux dimensions des fonds existants',()=>{
  const land=webpSize(readFileSync(file('art/planque.webp'))),port=webpSize(readFileSync(file('art/planque-portrait.webp')));
  const ref=webpSize(readFileSync(file('art/chapters/chapter-08.webp'))),refPort=webpSize(readFileSync(file('art/chapters/chapter-08-portrait.webp')));
  assert.deepEqual(land,ref,'paysage : même taille que les couvertures de chapitre');assert.deepEqual(port,refPort,'portrait : même taille que les couvertures portrait');
  for(const f of ['art/planque.webp','art/planque-portrait.webp']){const size=statSync(file(f)).size;assert.ok(size>80_000&&size<450_000,f+' : poids raisonnable ('+size+')');}
});

test('l’écran de chargement de la planque affiche ce fond selon l’orientation, avec un texte lisible',()=>{
  const html=read('planque.html'),css=read('planque.css');
  assert.match(html,/<div id="loading"[^>]*><picture class="hub-wallpaper" aria-hidden="true"><source media="\(orientation: portrait\)" srcset="art\/planque-portrait\.webp\?v=\d+"><img src="art\/planque\.webp\?v=\d+" alt=""/);
  assert.match(html,/planque\.css\?v=refuge-wallpaper-1/,'version de cache du CSS changée');
  assert.match(css,/#loading \.hub-wallpaper[^{]*\{[^}]*object-fit:cover/);assert.match(css,/#loading::before\{[^}]*linear-gradient/,'voile sombre sous le texte');
  assert.match(css,/#loading>:not\(\.hub-wallpaper\)\{[^}]*text-shadow/,'texte de progression lisible sur l’image');
  assert.ok(!html.includes('éé'),'aucun texte parasite');
});
