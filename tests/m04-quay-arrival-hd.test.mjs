import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,START,areaAt,createTraversal} from '../dist/m04bis-layout.js';

const asset=new URL('../dist/assets/m04bis/quai-dalles-jointes.webp',import.meta.url);
test('The arrival uses one unique atlas covering the full quay at the authored scale',()=>{
 const data=readFileSync(asset);
 assert.equal(data.toString('ascii',0,4),'RIFF');
 assert.equal(data.toString('ascii',8,12),'WEBP');
 assert.ok(data.length<64*1024);
 const {x1,x2,z1,z2}=AREAS.find(a=>a.id==='quai');
 assert.deepEqual([x1,x2,z1,z2],[-24,24,74,96]);
 const art=readFileSync(new URL('../dist/m04bis-art.js',import.meta.url),'utf8');
 assert.match(art,/platform\.map=tex\('quai-dalles-jointes\.webp'/);
 assert.match(art,/platform\.map\.wrapS=platform\.map\.wrapT=T\.ClampToEdgeWrapping/);
 assert.equal(art.match(/^\s*\/\/ (?:0[1-9]|10) ·/gm)?.length,10);
});
test('Arrival platform is at walking height and leads to the existing inspection sas',()=>{
 assert.equal(areaAt(START.x,START.z),'quai');
 const t=createTraversal();
 for(const x of [-23,-12,0,12,23])for(const z of [74.6,81,91,95.5])assert.equal(t.height(x,z),0);
 assert.equal(areaAt(0,69.5),'sas');
});
