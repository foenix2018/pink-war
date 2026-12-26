import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {m01PhotoOverride,M01_HF_MATERIALS} from '../dist/m01-hf-materials.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url));
const dir='assets/m01/';
const roles=['asphalte','coffrage','sol'];
function webpDims(data) {
 assert.equal(data.subarray(0,4).toString(),'RIFF');
 assert.equal(data.subarray(8,12).toString(),'WEBP');
 const tag=data.subarray(12,16).toString();
 if(tag==='VP8X')return [1+data.readUIntLE(24,3),1+data.readUIntLE(27,3)];
 if(tag==='VP8 '){assert.deepEqual([...data.subarray(23,26)],[0x9d,1,0x2a]);return [data.readUInt16LE(26)&0x3fff,data.readUInt16LE(28)&0x3fff];}
 if(tag==='VP8L')return [1+(data.readUInt32LE(21)&0x3fff),1+((data.readUInt32LE(21)>>14)&0x3fff)];
 throw Error('Unsupported WebP chunk '+tag);
}
test('Only three N1 surface families receive a real-world photo/scale override',()=>{
 assert.deepEqual(Object.keys(M01_HF_MATERIALS),roles);
 assert.deepEqual(roles.map(r=>m01PhotoOverride('m01',r).metres),[3,4,2.5]);
 for(const d of ['m18','m02','creuset','m19-ile','m19-citadelle','planque','stand','epilogue','m03','vallee'])
  for(const r of roles)assert.equal(m01PhotoOverride(d,r),null);
 for(const r of ['beton','metal','peint','parquet','mousse','carreau','brique','toString','constructor'])
  assert.equal(m01PhotoOverride('m01',r),null);
});
test('Both compressed and fallback paths use scoped materials without changing shader or mip policy',()=>{
 const s=source('m18-rendu.js').toString();
 assert.match(s,/photo=r=>m01PhotoOverride\(dossier,r\),matiereDossier=r=>photo\(r\)\?DOSSIER\.m01:dossierDe\(r\)/);
 assert.match(s,/pas=r=>photo\(r\)\?\.metres\?\?/);
 assert.match(s,/const d=matiereDossier\(role\),regler=/);
 assert.match(s,/petite\(`mat-\$\{r\}-m`,matiereDossier\(r\)\)/);
 assert.match(s,/if\(!shared\.has\(role\)\)shared\.set\(role,astc\?petite/);
 assert.match(s,/\['c','r',\.\.\.\(compact\?\[\]:\['n'\]\)\]/);
 const decor=source('m01-decor.js').toString();
 assert.match(decor,/createM18Rendu\(T,root,\{compact,dossier:'m01',renderer,economie\}\)/);
});
test('All desktop and compact fallback WebPs are complete at the previous dimensions',()=>{
 let mobile=0,desktop=0;
 for(const role of roles){
  for(const suffix of ['c','n','r']){
   const b=source(dir+`mat-${role}-${suffix}.webp`);assert.deepEqual(webpDims(b),[1024,1024]);
   desktop+=b.length;
  }
  for(const suffix of ['c-m','r-m']){
   const b=source(dir+`mat-${role}-${suffix}.webp`);assert.deepEqual(webpDims(b),[512,512]);mobile+=b.length;
  }
 }
 assert.ok(mobile<=257000, 'fallback mobile budget: '+mobile);
 assert.ok(desktop<=1850000,'desktop budget: '+desktop);
});
test('All compact ASTC textures are valid PWT1, 512² 5x5 blocks, 10 complete mips',()=>{
 let packed=0;
 for(const role of roles){
  const gz=source(dir+`mat-${role}-m.pwt.gz`),b=gunzipSync(gz);packed+=gz.length;
  assert.equal(b.subarray(0,4).toString(),'PWT1');
  assert.equal(b.readUInt16LE(4),512);assert.equal(b.readUInt16LE(6),512);
  assert.deepEqual([...b.subarray(8,12)],[5,10,1,0]);
  let expected=12;
  for(let n=0;n<10;n++){const q=Math.max(1,512>>n);expected+=Math.ceil(q/5)**2*16;}
  assert.equal(b.length,expected);
 }
 assert.ok(packed<=637433,'must not exceed previous mobile transfer: '+packed);
});
test('Each exact source has documented CC0 provenance and all three channels',()=>{
 const p=JSON.parse(source(dir+'sources-hf.json'));assert.equal(p.sources.length,9);
 assert.equal(p.revision,'1e9f0c560ef92f1422dbaa3f2e8776f4903648f1');
 for(const role of roles){
  const group=p.sources.filter(s=>s.role===role);assert.equal(group.length,3);assert.deepEqual(group.map(s=>s.channel),['diff','nor_gl','rough']);
  for(const s of group){assert.equal(s.license,'CC0-1.0');assert.match(s.sha256,/^[a-f0-9]{64}$/);assert.ok(s.bytes>1000);assert.ok(s.source.includes(p.revision));}
 }
});
