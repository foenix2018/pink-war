import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {orderedShardDownload,fetchN16Asset,n16MobileGeometry} from '../dist/n16-startup-budget.js';
import {graphicsProfile} from '../dist/renderer-policy.js';
const lit=n=>readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
test('N16 high iPhone selects the existing compact Blender art without changing the user high display preference',()=>{
 const phone=graphicsProfile({userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X)',maxTouchPoints:5},'high',true);
 assert.equal(phone.phone,true);assert.equal(phone.quality,'high');assert.equal(n16MobileGeometry(phone),true);
 assert.equal(n16MobileGeometry(phone,{inspection:true}),false);
 assert.equal(n16MobileGeometry({phone:false,headset:false}),false);
 const entry=lit('niveau16.js'),art=lit('m16-art.js');
 assert.match(entry,/compactGeometry:phoneGeometry,spatialBudget:\(profile.economy\|\|phoneGeometry\)/);
 assert.match(art,/compact=low\|\|compactGeometry/);
 assert.match(art,/prepareN16Residual\(T,scene,\{low:compact,onProgress\}\)/);
 assert.match(entry,/scene.add\(camera\);resize\(\);enemyDestructionFX/);
});
test('compressed shards download within a three-request window, then decode in authored order and strictly one at a time',async()=>{
 const names=['a','b','c','d','e','f'],order=[],fetched=[],pending=new Map();let concurrent=0,max=0,decode=0,maxDecode=0;
 const job=orderedShardDownload(names,id=>{fetched.push(id);concurrent++;max=Math.max(max,concurrent);return new Promise(resolve=>pending.set(id,()=>{concurrent--;resolve(id); }));},async(name,bytes)=>{
  assert.equal(name,bytes);decode++;maxDecode=Math.max(maxDecode,decode);await new Promise(r=>setTimeout(r,1));order.push(name);decode--;
 });
 await new Promise(r=>setTimeout(r,1));assert.deepEqual(fetched,['a','b','c']);pending.get('c')();pending.get('b')();pending.get('a')();
 for(const id of ['d','e','f']){while(!pending.has(id))await new Promise(r=>setTimeout(r,1));pending.get(id)();}
 await job;assert.deepEqual(order,names);assert.ok(max<=3);assert.equal(maxDecode,1);
});
test('missing or stalled asset is bounded and fails rather than locking the loading screen',async()=>{
 const noResponse=(_,options)=>new Promise((resolve,reject)=>options.signal.addEventListener('abort',()=>reject(Error('aborted')),{once:true}));
 await assert.rejects(fetchN16Asset('http://test.invalid/stall',{fetchFile:noResponse,timeout:15}),/aborted/);
 await assert.rejects(fetchN16Asset('http://test.invalid/missing',{fetchFile:async()=>({ok:false}),timeout:20}),/Asset absent/);
 assert.equal(await fetchN16Asset('http://test.invalid/ok',{fetchFile:async()=>({ok:true,json:async()=>42}),read:r=>r.json()}),42);
 assert.match(lit('m16-residual-authored.js'),/controller.abort\(\);for\(const r of roots\)/);
 assert.match(lit('m16-pweis-render.js'),/bytes=await fetchN16Asset\(url\)/);
});
