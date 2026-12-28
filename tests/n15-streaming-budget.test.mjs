import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createArchiveDownloadQueue} from '../dist/m15-archive-reading.js';
import {orderedShardDownload} from '../dist/n16-startup-budget.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('N15 residual keeps all authored chunks and downloads no more than three at once',async()=>{
 const names=['a','b','c','d','e','f'],order=[],consumed=[],ongoing={n:0,max:0},concurrentDecodes={n:0,max:0};
 await orderedShardDownload(names,async name=>{ongoing.max=Math.max(ongoing.max,++ongoing.n);await new Promise(r=>setTimeout(r,name==='a'?8:2));ongoing.n--;order.push(name);return name;},async(name,value)=>{assert.equal(name,value);concurrentDecodes.max=Math.max(concurrentDecodes.max,++concurrentDecodes.n);await new Promise(r=>setTimeout(r,2));concurrentDecodes.n--;consumed.push(name);},{width:3});
 assert.equal(ongoing.max,3);assert.equal(concurrentDecodes.max,1);assert.deepEqual(consumed,names);assert.equal(order.length,names.length);
 assert.match(source('m15-residual-authored.js'),/await orderedShardDownload/);
 assert.match(source('m15-residual-authored.js'),/controller.abort\(\).*freeSource/);
 assert.match(source('m15-residual-authored.js'),/counts.get\(key\)!==n/);
});
test('archive downloader starts a new deadline only on obtaining a slot and caps outstanding fetches',async()=>{
 let active=0,max=0;
 const queue=createArchiveDownloadQueue(async asset=>{max=Math.max(max,++active);await new Promise(r=>setTimeout(r,6));active--;return {ok:true,arrayBuffer:async()=>asset};},{concurrency:2,fetchTimeout:30,phaseTimeout:120});
 const assets=Array.from({length:8},(_,i)=>new Uint8Array([i]).buffer);
 const result=await Promise.all(assets.map(a=>queue.get(a)));queue.finish();
 assert.equal(max,2);assert.deepEqual(result,assets);
});
test('phase deadline aborts active transfers and rejects every queued job',async()=>{
 let active=0,aborted=0;
 const queue=createArchiveDownloadQueue((asset,{signal})=>new Promise((resolve,reject)=>{active++;signal.addEventListener('abort',()=>{aborted++;reject(signal.reason);},{once:true});}),{concurrency:2,fetchTimeout:100,phaseTimeout:12});
 const result=await Promise.allSettled(Array.from({length:8},(_,i)=>queue.get(i)));
 assert.equal(active,2);assert.equal(aborted,2);assert.ok(result.every(x=>x.status==='rejected'));
});
test('mobile archive queue and spatial batching are N15 only, creator inspection retains full scene',()=>{
 assert.match(source('m15-art.js'),/mobile\?\{downloadConcurrency:4,fetchTimeout:12000,phaseTimeout:18000\}/);
 assert.match(source('niveau15.js'),/spatialBudget:\(profile.economy\|\|profile.phone&&startupBudget.compactArt\)&&!params.has\('aerial'\)&&creatorMode\(params\)!=='control'/);
 assert.match(source('niveau15.js'),/onProgress:\(i,n\)=>\{status.textContent='Modèles Blender/);
});
