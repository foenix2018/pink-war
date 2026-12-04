import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {gunzipSync,gzipSync} from 'node:zlib';
import {fetchPinkBinary} from '../dist/pink-binary-payload.js';
import {RLH_FIREFIGHTER_GZIP} from '../dist/rlh-firefighter-data.js';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';
const dist=f=>new URL('../dist/'+f,import.meta.url),file=f=>readFileSync(dist(f));
const hero='assets/heroes/rlh-firefighter-rig.pwgz',probe='assets/enemies/sonde-s19-v3-game';

test('binary rig and probe uncompress to exactly the original characters and geometry',()=>{
 const original=Buffer.from(RLH_FIREFIGHTER_GZIP,'base64');
 assert.deepEqual(file(hero),original);
 assert.equal(gunzipSync(file(hero)).length,16806454);
 assert.deepEqual(gunzipSync(file(probe+'.pwgz')),file(probe+'.glb'));
 assert.ok(file(hero).length<file('rlh-firefighter-data.js').length*.76);
 assert.ok(file(probe+'.pwgz').length<file(probe+'.glb').length*.35);
});

test('common loader accepts gzip or an HTTP-decoded body, and rejects broken or missing assets',async()=>{
 const original=Buffer.from('glTF fixture');
 const f=(body,status=200)=>async()=>new Response(body,{status});
 const options={expectedBytes:original.length,valid:b=>b[0]===103};
 for(const body of [original,gzipSync(original)]){
  assert.deepEqual(Buffer.from(await fetchPinkBinary('https://example.com/fixture',{...options,fetchImpl:f(body)})),original);
 }
 await assert.rejects(fetchPinkBinary('https://example.com/fixture',{...options,fetchImpl:f('not a model!')}),/Malformed/);
 await assert.rejects(fetchPinkBinary('https://example.com/fixture',{...options,fetchImpl:f(null,404)}),/404/);
 const saved=globalThis.DecompressionStream;
 try{
  globalThis.DecompressionStream=undefined;
  assert.deepEqual(Buffer.from(await fetchPinkBinary('https://example.com/fixture',{...options,fetchImpl:f(gzipSync(original))})),original);
 }finally{globalThis.DecompressionStream=saved;}
});

test('all twenty chapters share the new production loading paths without eager character data',()=>{
 function modules(boot){
  const done=new Set(),pending=[boot];
  while(pending.length){
   const f=pending.pop();if(done.has(f)||f.includes('/')||!existsSync(dist(f)))continue;
   done.add(f);
   for(const hit of file(f).toString().matchAll(/(?:\bfrom\s*|\bimport\s*)['"]\.\/([^?'"]+\.js)(?:\?[^'"]*)?['"]/g))pending.push(hit[1]);
  }
  return done;
 }
 for(const [chapter,route] of Object.entries(CHAPTER_ROUTES)){
  const boot=({1:'vesper-combat',2:'level2-test',5:'ligne9'})[chapter]??'niveau'+chapter;
  assert.ok(file(route).toString().includes(boot+'.js'),route);
  const loaded=modules(boot+'.js');
  assert.ok(loaded.has('level2-player.js'),route);
  assert.ok(loaded.has('probe-s19-v3.js'),route);
  assert.ok(!loaded.has('rlh-firefighter-data.js'),route);
  assert.ok(!loaded.has('rlh-firefighter.js'),route+' must not preload the playable character before start');
 }
 assert.match(file('level2-player.js').toString(),/import\('\.\/soldier\.js'\)/);
 assert.match(file('rlh-firefighter.js').toString(),/binaryRig=await fetchPinkBinary/);
 assert.match(file('probe-s19-v3.js').toString(),/loader\.loadAsync\(S19_V3_ASSET\)/);
});
