import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {chapter19CliffBands,loadChapter19Treads} from '../dist/m19bis-surface-family.js';

test('distant cliff bands never enter the existing settlement or the main routes',()=>{
 const full=chapter19CliffBands(),compact=chapter19CliffBands({low:true});
 assert.deepEqual(full,chapter19CliffBands());
 assert.equal(full.length,4);
 assert.ok(full.flatMap(z=>z.sites).length<=72);
 assert.ok(compact.flatMap(z=>z.sites).length<full.flatMap(z=>z.sites).length);
 assert.ok(full.flatMap(z=>z.sites).every(p=>Math.abs(p.x)-p.w*.5>=39&&p.z>=-247));
});
test('four deck finishes share one PBR texture triplet',async()=>{
 const requested=[];
 const loader=class {async loadAsync(url){requested.push(url);return new T.Texture();}};
 const t=loadChapter19Treads({...T,TextureLoader:loader});
 await t.ready;
 assert.equal(requested.length,3);assert.equal(new Set(requested).size,3);
 assert.ok([t.warm,t.service,t.interior].every(m=>m.map===t.wet.map&&m.normalMap===t.wet.normalMap&&m.vertexColors));
 assert.equal(t.wet.vertexColors,true);
 assert.notEqual(t.warm.color.getHex(),t.interior.color.getHex());
});
