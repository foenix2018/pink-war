import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {mix,SOURCES} from '../dist/m10-acoustics.js';
const assets=new URL('../dist/assets/m10/hf/',import.meta.url),manifest=JSON.parse(readFileSync(new URL('sources.json',assets),'utf8'));
const hall=readFileSync(new URL('../dist/m10-refonte-hall-v192.js',import.meta.url),'utf8');
test('HF CC0 texture and original recording hashes, compact transfer',()=>{
 assert.equal(manifest.texture.license,'CC0-1.0');assert.equal(manifest.audio.license,'CC0-1.0');
 const maps=manifest.texture.files.filter(f=>f.output);assert.equal(maps.length,2);
 for(const f of [...maps,manifest.audio]){const b=readFileSync(new URL(f.output,assets));assert.equal(b.length,f.outputBytes);assert.equal(createHash('sha256').update(b).digest('hex'),f.outputSha256);}
 assert.equal(maps.reduce((s,f)=>s+f.size[0]*f.size[1],0),81920);
 assert.ok(maps.reduce((s,f)=>s+f.outputBytes,manifest.audio.outputBytes)<60000);
});
test('N10 upholstery scope exact, unique materials, original UV/colors and cleanup',()=>{
 assert.match(hall,/o\.geometry\?\.attributes\.uv&&o\.material\?\.name==='textile acier bleute'/);
 assert.match(hall,/const targets=new Set\(\)/);assert.match(hall,/m\.color\.multiplyScalar\(1\/\.7147774651660725\)/);
 assert.match(hall,/t\.wrapS=t\.wrapT=T\.RepeatWrapping/);assert.match(hall,/t\.generateMipmaps=true/);
 assert.match(hall,/for\(const t of owned\)t\.dispose\(\)/);
 assert.doesNotMatch(hall,/new T\.(?:Mesh|BufferGeometry|BoxGeometry)/);
});
test('Archives rack recording local to archives, no additional source or voice',()=>{
 assert.equal(SOURCES.length,5);const src=SOURCES.find(s=>s.id==='archives-rack-air');assert.equal(src.kind,'server');
 assert.equal(SOURCES.filter(s=>s.kind==='server').length,1);
 const local=mix({x:26,z:-72,elevation:12});assert.equal(local.sources[0].kind,'server');assert.ok(local.sources.length<=2);
 const lab=mix({x:-25.5,z:-70,elevation:12});assert.equal(lab.sources[0].kind,'vent');
 const core=mix({x:0,z:-54,elevation:12},0,{done:['confinement']});assert.ok(!core.sources.some(s=>s.id==='core-cooling'));
});
test('Fallback to existing vent when new recording unavailable',()=>{
 const f=readFileSync(new URL('../dist/m10-acoustics.js',import.meta.url),'utf8');
 assert.match(f,/s\.kind==='server'&&!rackReady\?\{\.\.\.s,kind:'vent'\}:s/);
 assert.match(f,/rackReady=sound\.stats\(\)\.files===2/);
});
