import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PBR_ASSETS} from '../dist/level2-materials.js';
import {URBAN_ALBEDO} from '../dist/urban-surface-palette.js';
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url));
test('N02 replaces the road albedo but keeps its original PBR source and leaves facade albedos alone',()=>{
 assert.equal(PBR_ASSETS.asphalt.asset,'asphalt_03');
 assert.equal(PBR_ASSETS.asphalt.diff,URBAN_ALBEDO.asphalt);
 assert.equal(PBR_ASSETS.concrete.diff,undefined);
 assert.ok(Object.entries(PBR_ASSETS).every(([key,v])=>key==='asphalt'||!v.diff));
});
test('N02 reserves the neutral palette for the existing pavement, slab and dock surfaces',()=>{
 for(const a of Object.values(URBAN_ALBEDO))assert.equal(source('assets/'+a).subarray(8,12).toString(),'WEBP');
 const art=source('m02-extension-art.js').toString();
 for(const mat of ['slab','M.dockFloor','M.trackConcrete']){
  assert.match(art,new RegExp(mat.replace('.','\\.')+"\\s*[:=]\\s*pbr\\(urbanScan\\('concrete_floor',URBAN_ALBEDO.concrete\\)"));
 }
 assert.match(art,/asphalt:\s*pbr\(urbanScan\('asphalt_03',URBAN_ALBEDO\.asphalt\)/);
 assert.match(source('../tests/fixtures/retired-m02/level2-test.js.txt').toString(),/load\('\.\/assets\/'\+URBAN_ALBEDO\.paving/);
});
