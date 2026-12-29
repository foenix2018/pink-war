import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createM06AssetQueue} from '../dist/m06-asset-queue.js';
const read=n=>readFileSync(new URL('../'+n,import.meta.url),'utf8');
const before=read('proof/m06-prepare-yard-v84.txt');
const art=read('dist/m06-art.js'),from=art.indexOf('    prepareYard({onProgress'),to=art.indexOf('    dispose(){',from),after=art.slice(from,to);
const tasks=[...before.matchAll(/\bconst \w+Ready=(prepareM06\w+|loadM06\w+)\(/g)].map(m=>m[1]);tasks.push('loadScrapYard','foundryDepth.prepare',...['prepareRail','prepareForest','prepareSlag','prepareRefinery','preparePylons'].map(n=>'horizon.'+n));
assert.equal(tasks.length,34);
function fixture(block,{compactFixtures=false,fail=null,delay=5}={}){
 let active=0,peak=0;const changed=[],started=[],finished=[],args={},stats={},progress=[],warnings=[],yardAdds=[];let setAssembly=null;
 const marker=(name)=>({name,report:{name},stats:{name},scene:{name},meshes:1,sourceMeshes:1,triangles:2,group:{name}});
 const mock=name=>(...v)=>{
  args[name]=JSON.stringify(v.map(x=>typeof x==='function'?'function':x));active++;peak=Math.max(peak,active);started.push(name);
  return new Promise((resolve,reject)=>setTimeout(()=>{active--;finished.push(name);if(name===fail)reject(Error('test fail '+name));else resolve(marker(name));},name===fail?1:delay));
 };
 const ctx={createM06AssetQueue,compactFixtures,low:false,scene:{kind:'scene'},root:{kind:'root',add:s=>yardAdds.push(s.name)},T:{kind:'Three'},M:{kind:'materials'},stats,
  assembly:{setKit:k=>setAssembly=k?.name},CABLE_LAYOUT:{areaAt:()=>null},fenceTex:{kind:'fence'},craneMotion:{},yardTask:null,yardQueue:null,
  foundryDepth:{prepare:mock('foundryDepth.prepare')},horizon:Object.fromEntries(['prepareRail','prepareForest','prepareSlag','prepareRefinery','preparePylons'].map(n=>[n,mock('horizon.'+n)])),
  console:{warn:(...a)=>warnings.push(a.join(' '))}
 };
 for(const name of tasks)if(!name.includes('.'))ctx[name]=mock(name);
 const api=vm.runInNewContext('({'+block+'})',ctx);
 return {api,ctx,stats,progress,warnings,started,finished,args,yardAdds,peak:()=>peak,active:()=>active,assembly:()=>setAssembly,launch:()=>api.prepareYard({onProgress:x=>progress.push({...x})})};
}
test('Real prepareYard before/after: 34 simultaneously started → 4 on mobile; all same 34 kits, arguments, resulting metadata and cached references',async()=>{
 const b=fixture(before,{compactFixtures:true});await b.launch();assert.equal(b.peak(),34);
 const a=fixture(after,{compactFixtures:true});const first=a.launch(),again=a.launch();assert.equal(first,again);await first;
 assert.equal(a.peak(),4);assert.equal(a.started.length,34);assert.equal(a.finished.length,34);assert.equal(a.active(),0);assert.deepEqual(a.started,b.started);assert.deepEqual(a.args,b.args);
 assert.deepEqual(JSON.parse(JSON.stringify(a.stats)),JSON.parse(JSON.stringify(b.stats)));assert.deepEqual(a.yardAdds,b.yardAdds);assert.equal(a.assembly(),b.assembly());
 assert.equal(a.api.yardPreparation.finished,34);assert.equal(a.api.yardPreparation.peak,4);assert.ok(a.progress.every(p=>p.active<=4));
 assert.ok(a.progress.every((p,i)=>!i||p.finished>=a.progress[i-1].finished));console.log('N06 top-level kit peak before/after: '+b.peak()+' / '+a.peak());
});
test('Desktop high remains unlimited: exactly 34 tasks, identical order, args and scene kit results',async()=>{
 const b=fixture(before),a=fixture(after);await b.launch();await a.launch();assert.equal(a.peak(),34);assert.equal(a.api.yardPreparation.limit,Infinity);
 assert.deepEqual(a.started,b.started);assert.deepEqual(a.args,b.args);assert.deepEqual(JSON.parse(JSON.stringify(a.stats)),JSON.parse(JSON.stringify(b.stats)));assert.deepEqual(a.yardAdds,b.yardAdds);
});
test('Original optional loader fallback is retained; one missing basin does not abort any other kit',async()=>{
 const b=fixture(before,{compactFixtures:true,fail:'loadM06SlagBasin'}),a=fixture(after,{compactFixtures:true,fail:'loadM06SlagBasin'});
 await b.launch();await a.launch();assert.equal(a.started.length,34);assert.equal(a.finished.length,34);assert.equal(a.active(),0);assert.equal(a.peak(),4);assert.equal(a.stats.slagBasin.loaded,false);
 assert.deepEqual(JSON.parse(JSON.stringify(a.stats)),JSON.parse(JSON.stringify(b.stats)));assert.deepEqual(a.warnings,b.warnings);
});
test('Required task failure cancels queued jobs and drains active work before propagating, no late tasks',async()=>{
 const a=fixture(after,{compactFixtures:true,fail:'prepareM06Tail',delay:12});
 await assert.rejects(a.launch(),/test fail prepareM06Tail/);assert.equal(a.started.length,4);assert.equal(a.active(),0);assert.equal(a.api.yardPreparation.cancelled,30);
 assert.equal(a.api.yardPreparation.failed,1);const started=a.started.length;await new Promise(r=>setTimeout(r,20));assert.equal(started,a.started.length);
});
test('Page loss cancellation refuses any not-yet-started requests, lets active ones settle before returning error',async()=>{
 const a=fixture(after,{compactFixtures:true,delay:15});const pending=a.launch();const checked=assert.rejects(pending,/interrompu/);
 a.api.cancelYardPreparation();await checked;assert.equal(a.started.length,4);assert.equal(a.active(),0);assert.equal(a.api.yardPreparation.cancelled,30);
});
test('Finite queue yields between waves instead of starting all completed work within one microtask burst',async()=>{
 const q=createM06AssetQueue({maxActive:4,total:12});let started=0,firstWave=0;const jobs=Array.from({length:12},(_,i)=>q.run(String(i),()=>{started++;return Promise.resolve(i);}));
 await new Promise(resolve=>queueMicrotask(()=>{firstWave=started;resolve();}));assert.equal(firstWave,4);
 const values=await Promise.all(jobs);assert.equal(values.length,12);assert.equal(q.stats().peak,4);assert.equal(q.stats().active,0);
});
test('Active N06 entry keeps renderer profile/quality, PWEIS and HUD, V84 R1, physical collision build and exact asset calls',()=>{
 const js=read('dist/niveau6.js'),html=read('dist/niveau6.html');assert.match(html,/niveau6\.js\?v=queue-v87-r1-v84-/);
 assert.match(js,/m06-art\.js\?v=[^']*queue-v87/);assert.match(js,/const compactFixtures=profile\.phone&&renderer\.isWebGLRenderer&&!params\.has\('aerial'\)&&creatorMode\(params\)!=='control'/);
 assert.match(js,/art\.prepareYard\(\{onProgress/);assert.ok(js.indexOf('await art.prepareYard')<js.indexOf('art.build(baseCollisions)'));
 assert.match(js,/art\?\.cancelYardPreparation/);assert.match(js,/F \/ R1 · /);assert.match(js,/hud\.hidden=false;started=true/);assert.match(js,/setupPlayer\(art\.ember\.stats\.ready\?baseCollisions/);
 assert.match(art,/maxActive:compactFixtures\?4:Infinity/);assert.match(art,/await Promise\.allSettled\(\[\.\.\.feederReady,yardReady\]\)/);
});
