import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import {createHash} from 'node:crypto';
const assets=new URL('../dist/assets/m09/hf/',import.meta.url);
const manifest=JSON.parse(readFileSync(new URL('sources.json',assets),'utf8'));
const art=readFileSync(new URL('../dist/m09-art.js',import.meta.url),'utf8');
test('N09 authentic CC0 HF assets and exact imported bytes',()=>{
 assert.equal(manifest.revision,'1e9f0c560ef92f1422dbaa3f2e8776f4903648f1');
 const files=manifest.assets.flatMap(a=>{assert.equal(a.license,'CC0-1.0');return a.files.filter(f=>f.output)});
 assert.equal(files.length,5);
 for(const f of files){const b=readFileSync(new URL(f.output,assets));assert.equal(b.length,f.outputBytes);assert.equal(createHash('sha256').update(b).digest('hex'),f.outputSha256)}
 assert.ok(files.reduce((sum,f)=>sum+f.outputBytes,0)<47748+95701+43691);
});
test('N09 replacement uses fewer texels than previous bark alone',()=>{
 const files=manifest.assets.flatMap(a=>a.files.filter(f=>f.output));
 const full=files.reduce((sum,f)=>sum+f.size[0]*f.size[1],0);
 assert.equal(full,229376);assert.ok(full<3*512*512);
 assert.match(art,/name==='soil'&&low\?null:photo\?\.normal/);
});
test('N09 photo scope limited to soil and shared bark/biotic materials',()=>{
 assert.match(art,/const photo=name==='soil'\?gardenPhotoAssets\.soil:\(name==='bark'\|\|name==='biotic'\)\?gardenPhotoAssets\.bark:null/);
 assert.match(art,/name==='soil'&&map\?new T.Color\(\.55,\.55,\.55\):new T.Color\(\.\.\.m\.color\)/);
 assert.match(art,/catch\{hfPhoto\.failed\+\+;return fallback\(\);\}/);
});
test('N09 retains renderer colorspace, repeated UVs, optional mipmaps and disposal',()=>{
 assert.match(art,/t\.wrapS=t\.wrapT=T\.RepeatWrapping/);
 assert.match(art,/t\.colorSpace=color\?T\.SRGBColorSpace:T\.NoColorSpace/);
 assert.match(art,/const key=path\+'\/'\+scale\+'\/'\+color/);
 assert.match(art,/for\(const texture of textures\)texture\.dispose\(\)/);
});
