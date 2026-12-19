import test from 'node:test';
import assert from 'node:assert/strict';
import {m03ReadAsset,m03Wait} from '../dist/m03-startup-limits.js';
const address=new URL('https://game.invalid/avenue.glb');
test('the elapsed deadline includes a body stalled after a successful HTTP response',async()=>{
 let attempts=0,signals=[];
 await assert.rejects(m03ReadAsset(address,r=>r.arrayBuffer(),{ms:12,fetchFile:async(_,init)=>{
  attempts++;signals.push(init.signal);
  return {ok:true,arrayBuffer:()=>new Promise(()=>{})};
 }}),/Délai dépassé : avenue.glb/);
 assert.equal(attempts,2);assert(signals.every(x=>x.aborted));
});
test('a transient network error retries; a missing file is reported without retry',async()=>{
 let attempts=0;
 const data=await m03ReadAsset(address,r=>r.json(),{fetchFile:async()=>{
  if(++attempts===1)throw Error('offline a moment');return {ok:true,json:async()=>({ok:true})};
 }});
 assert.deepEqual(data,{ok:true});assert.equal(attempts,2);attempts=0;
 await assert.rejects(m03ReadAsset(address,r=>r.json(),{fetchFile:async()=>{attempts++;return {ok:false,status:404};}}),/HTTP 404/);
 assert.equal(attempts,1);
});
test('slow decoration is released and late resources are disposed',async()=>{
 let release,late=0;
 const asset=new Promise(r=>release=r);
 await assert.rejects(m03Wait(asset,8,'délai',{onLate:()=>late++}),/délai/);
 release({});await new Promise(r=>setImmediate(r));
 assert.equal(late,1);
});
