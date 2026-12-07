import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {loadOptionalAegisDecor,AEGIS_DECOR_WAIT_MS} from '../dist/aegis-optional-decor.js';
import {loadAegisArchiveKit} from '../dist/aegis-archive-blender.js';

test('a responsive real Blender pack still parses and is not disposed early',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../dist/assets/aegis-blender/archive.glb.gz',import.meta.url)));
 const kit=await loadOptionalAegisDecor(loadAegisArchiveKit,{timeoutMs:1000,fetchImpl:async(_url,{signal})=>{
  assert.equal(signal.aborted,false);
  return new Response(raw);
 }});
 assert.equal(kit.stats().models,3);kit.dispose();
});
test('headers alone do not release the optional wait; a stalled body gets cancelled',async()=>{
 let aborted=false;
 const out=await loadOptionalAegisDecor(read=>read('https://invalid.test/a',{expectedBytes:3}),{low:true,timeoutMs:20,fetchImpl:async(_url,{signal})=>({
  ok:true,arrayBuffer:()=>new Promise((_resolve,reject)=>signal.addEventListener('abort',()=>{aborted=true;reject(signal.reason);},{once:true}))
 })});
 assert.equal(out,null);assert.ok(aborted);
});
test('independent decorations can finish while a stalled pack falls back',async()=>{
 const [slow,fast]=await Promise.all([
  loadOptionalAegisDecor(()=>new Promise(()=>{}),{timeoutMs:20}),
  loadOptionalAegisDecor(()=>({ready:true}),{low:true})
 ]);
 assert.equal(slow,null);assert.deepEqual(fast,{ready:true});
});
test('errors and late parse completion never replace the fallback; late kits are disposed',async()=>{
 let finish,disposed=0;
 const stalled=loadOptionalAegisDecor(()=>new Promise(resolve=>{finish=resolve;}),{timeoutMs:10});
 assert.equal(await stalled,null);finish({dispose(){disposed++;}});await new Promise(r=>setImmediate(r));assert.equal(disposed,1);
 assert.equal(await loadOptionalAegisDecor(()=>{throw Error('missing');}),null);
 assert.ok(AEGIS_DECOR_WAIT_MS.mobile<AEGIS_DECOR_WAIT_MS.desktop);
});
test('all 13 optional Blender downloads are guarded without wrapping the essential layout',()=>{
 const source=readFileSync(new URL('../dist/hideout-art.js',import.meta.url),'utf8');
 assert.equal([...source.matchAll(/=loadOptionalAegisDecor\(/g)].length,13);
 assert.match(source,/'planque\.pwm\.gz','materials\.json','layout\.json'\]\.map\(f=>fetch/);
});
