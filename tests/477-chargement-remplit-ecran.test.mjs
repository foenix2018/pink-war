import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const css=readFileSync(new URL('../dist/scenario-loading.css',import.meta.url),'utf8');
const html=readFileSync(new URL('../dist/index.html',import.meta.url),'utf8');
test("l'image de chargement est dans un <picture> : les règles de remplissage visent picture>img",()=>{
 assert.match(html,/<div id="loading-screen"[^>]*><picture>/);
 assert.match(css,/#loading-screen>picture\{position:absolute;inset:0;display:block/);
 assert.match(css,/#loading-screen>picture>img\{[^}]*width:100%;height:100%;object-fit:cover/);
});
test("stand de tir et arène : image centrée, et en paysage le bas est rogné (logo conservé)",()=>{
 assert.match(css,/\[data-mode="training"\]>picture>img,#loading-screen\[data-mode="arena"\]>picture>img\{object-position:center/);
 assert.match(css,/@media\(orientation:landscape\)\{#loading-screen\[data-mode="training"\]>picture>img[^}]*object-position:center top/);
});
test("la feuille est rechargée par une nouvelle version d'adresse",()=>{
 assert.match(html,/scenario-loading\.css\?v=picture-fill-1/);
});
