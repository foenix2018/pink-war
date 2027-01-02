// Calendrier de l'histoire : la Chute en novembre 2089, le jeu en 2096 (bible V4, décision du 2 janvier 2027).
import test from 'node:test';import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';import {gunzipSync} from 'node:zlib';
const D=new URL('../dist/',import.meta.url),lire=f=>readFileSync(new URL(f,D),'utf8');
// Un nombre à quatre chiffres du XXIIe siècle écrit dans une phrase, une date ou un titre (ni graine de tirage, ni réglage, ni maillage).
const DATE=/\d\d[/.]\d\d[/.]21\d\d|(?:[Jj]anvier|[Ff]évrier|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre|NOVEMBRE|MARS)\s+21\d\d|(?:en|depuis|dès|service :?|de|year:')\s?21(?:3[6-9]|[4-9]\d)\b|[«·—,]\s?21(?:3[6-9]|[4-9]\d)(?:\s?[»·—.:]|['"])|(?<![A-Za-z])[Xx][Xx]IIe(?![A-Za-z])|deux mille cent/g;
test('aucun texte du jeu ne garde l’ancien calendrier',()=>{
 const fautes=[];
 for(const f of readdirSync(D).filter(f=>/\.(js|html)$/.test(f)&&!/-data\.js$|-mesh\.js$|navette-aegis/.test(f)))for(const m of lire(f).matchAll(DATE))fautes.push(f+' : '+m[0]);
 for(const f of ['story-map-data.js','investigation-data.js'])for(const m of lire(f).matchAll(DATE))fautes.push(f+' : '+m[0]);
 assert.deepEqual(fautes,[]);
});
test('la Chute et l’année du jeu sont écrites telles que dans la bible',()=>{
 const bible=readFileSync(new URL('../docs/pink-wars/BIBLE_NARRATIVE_V4_GOLD_STANDARD.md',import.meta.url),'utf8');
 assert.match(bible,/\*\*Vesper, 16 novembre 2089\.\*\*/);assert.match(bible,/Sept ans plus tard \(2096\)/);
 assert.match(lire('prequel-story.js'),/novembre 2089/i);assert.match(lire('m08-story.js'),/17 novembre 2089/i);
});
test('les panneaux datés du niveau 8 et de l’Interlude I ont leur image et leur version téléphone',()=>{
 for(const n of ['m08-janus/img-j-arch','m08-janus/img-j-scelle','m08-janus/img-j-arret','m08-janus/img-e8-index','m08-janus/img-e8-badge','m08-janus/img-e8-kessler','m21/img-m-registre']){
  assert.equal(readFileSync(new URL('assets/'+n+'.webp',D)).subarray(8,12).toString(),'WEBP');
  assert.equal(gunzipSync(readFileSync(new URL('assets/'+n+'.pwt.gz',D))).subarray(0,4).toString(),'PWT1');}
});
