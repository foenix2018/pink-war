import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {IncompleteM01RouteError,m01LoadDeadline,m01SceneryVisibility,preloadM01Route} from '../dist/m01bis-preload.js';
const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {resolve,promise};};
const tick=()=>new Promise(r=>setImmediate(r));
test('the route gate waits for all required sectors and limits simultaneous installs',async()=>{
 const waits=Array.from({length:5},deferred),installed=Array(5).fill(false),started=[],steps=[];
 let active=0,peak=0,complete=false;
 const run=preloadM01Route(waits.map((w,i)=>({label:'Zone '+i,isReady:()=>installed[i],async load(){
  started.push(i);peak=Math.max(peak,++active);await w.promise;installed[i]=true;active--;
 }})),{limit:2,onProgress:p=>steps.push(p)}).then(v=>{complete=true;return v;});
 assert.deepEqual(started,[0,1]);
 waits[1].resolve();await tick();assert.deepEqual(started,[0,1,2]);
 waits[0].resolve();waits[2].resolve();await tick();assert.deepEqual(started,[0,1,2,3,4]);
 waits[3].resolve();await tick();assert.equal(complete,false);
 waits[4].resolve();assert.deepEqual(await run,{ready:5,total:5});assert.equal(peak,2);
 assert.deepEqual(steps.map(p=>p.ready),[1,2,3,4,5]);
});
test('a missing or failed core scene never authorizes partially initialized play',async()=>{
 await assert.rejects(preloadM01Route([
  {label:'Caserne',load:async()=>0,isReady:()=>true},
  {label:'Archives',load:async()=>false,isReady:()=>false},
  {label:'Grande serre',load:async()=>{throw Error('offline');},isReady:()=>true}
 ]),error=>error instanceof IncompleteM01RouteError&&error.missing.join('/')==='Archives/Grande serre');
});
test('timed out optional textures are disposed rather than published after entry',async()=>{
 const late=deferred(),disposed=[];
 await assert.rejects(m01LoadDeadline(()=>late.promise,{ms:5,label:'verre',disposeLate:t=>disposed.push(t)}),/verre/);
 late.resolve('hors délai');await tick();assert.deepEqual(disposed,['hors délai']);
 assert.equal(await m01LoadDeadline(()=>Promise.resolve('prêt'),{ms:30}),'prêt');
});
test('nearby visible shells overlap every connector independent of camera heading',()=>{
 const links=[
  [27.9,-51,['street','annex']],[28.1,-64.75,['annex','west','shop']],
  [52.9,-87.32,['west','viaduct']],[85.8,-92.35,['viaduct','terrace']],
  [118.55,-86.05,['terrace','archives']],[119.15,-41.50,['archives','greenhouse']]
 ];
 for(const [x,z,names] of links){
  const first=m01SceneryVisibility(x,z,{yaw:0}),back=m01SceneryVisibility(x,z,{yaw:Math.PI});
  assert.deepEqual(first,back);for(const n of names)assert.equal(first[n],true,n);
 }
 const start=m01SceneryVisibility(-2.1,19.1);assert.ok(Object.values(start).every(v=>!v));
});
test('play only starts after the route gate and never calls entrance scenery streaming during a frame',()=>{
 const source=readFileSync(new URL('../dist/m01bis-play.js',import.meta.url),'utf8');
 const frame=source.slice(source.indexOf(' function frame(now,xrFrame)'),source.indexOf(" if(query.has('debug'))window.__M01_BIS_TEST"));
 assert.doesNotMatch(frame,/\bload(?:Vehicle|Rescue|Annex|West|Bridge|A3|Archives|Greenhouse)\(/);
 assert.ok(source.indexOf('await preloadM01Route(routeJobs')<source.indexOf(' ready=true;'));
 assert.ok(source.indexOf("loadingRoute('Préparation de la première image'")<source.indexOf(' ready=true;'));
 const page=readFileSync(new URL('../dist/niveau1bis.html',import.meta.url),'utf8');
 assert.match(page,/id="m01-route-loading"/);assert.match(page,/id="m01-load-retry"/);
});
