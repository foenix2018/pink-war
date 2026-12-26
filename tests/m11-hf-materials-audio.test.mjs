import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {mix,SOURCES} from '../dist/m11-acoustics.js';
const assets=new URL('../dist/assets/m11/hf/',import.meta.url),meta=JSON.parse(readFileSync(new URL('sources.json',assets),'utf8'));
const mats=readFileSync(new URL('../dist/m11-materials.js',import.meta.url),'utf8');
const med=readFileSync(new URL('../dist/m11-interieurs-v213.js',import.meta.url),'utf8');
const sha=b=>createHash('sha256').update(b).digest('hex');
test('N11 scans CC0, exact bytes and shared prior files',()=>{
 assert.equal(meta.revision,'1e9f0c560ef92f1422dbaa3f2e8776f4903648f1');
 for(const f of meta.textures){assert.equal(f.license,'CC0-1.0');const b=readFileSync(new URL(f.output,assets));assert.equal(sha(b),f.outputSha256);}
 assert.ok(meta.textures.reduce((s,f)=>s+f.outputBytes,0)<35000);
 const tex=meta.reusedWood.files;
 for(const f of tex){assert.equal(sha(readFileSync(new URL('../dist/assets/ligne9/hf/'+f.output,import.meta.url))),f.output_sha256);}
 assert.equal(sha(readFileSync(new URL('../dist/'+meta.reusedAudio.path,import.meta.url))),meta.reusedAudio.sha256);
});
test('N11 compact photo materials respect existing batch/UV and dispose',()=>{
 assert.match(mats,/const hfMaps=new Set\(\)/);assert.match(mats,/for\(const t of hfMaps\)t\.dispose\(\)/);
 assert.match(mats,/t\.wrapS=t\.wrapT=T\.RepeatWrapping/);assert.match(mats,/low\?null:loadHF/);
 assert.match(mats,/if\(!map\)\{finish\.apply\(m,'fabric'\)/);
 assert.match(mats,/m\.userData\.hfLinenMean=\.727753710279381/);
 assert.doesNotMatch(mats,/new T\.(?:Mesh|BufferGeometry|BoxGeometry)\(/);
});
test('real medical textile no longer borrows steel relief',()=>{
 assert.match(med,/m\.name==='textile tisse naturel'&&o\.geometry\?\.attributes\.uv/);
 assert.match(med,/m\.roughnessMap=null;m\.metalnessMap=null;m\.bumpMap=null/);
 assert.match(med,/m\.roughness=\.92;m\.metalness=\.01/);
});
test('relay sound real localized, existing cutoff and same voice cap',()=>{
 assert.equal(SOURCES.length,7);assert.equal(SOURCES.filter(s=>s.kind==='transformer').length,3);
 const p={x:-8,z:-51,elevation:25};
 assert.equal(mix(p).sources[0].kind,'transformer');
 assert.ok(!mix(p,0,{done:['relais-a']}).sources.some(s=>s.id==='relay-0'));
 assert.ok(mix(p).sources.length<=2);
 const aid=mix({x:-87,z:12,elevation:8});assert.ok(aid.sources.some(s=>s.kind==='vent'));
 const f=readFileSync(new URL('../dist/m11-acoustics.js',import.meta.url),'utf8');
 assert.match(f,/transformerReady\?\{\.\.\.s,level:s\.level\*\.484\}:\{\.\.\.s,kind:'vent'\}/);
});
