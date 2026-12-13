import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {M02_SCENERY,m02Scene,m02RouteEdges,warmM02Scenery,settleM02Surfaces} from '../dist/m02bis-preload.js';

const wait=ms=>new Promise(r=>setTimeout(r,ms));
function jobs(failed=[]){
 const keys=Object.keys(M02_SCENERY).slice(1);
 const ready=new Set(),state={active:0,peak:0,received:[]};
 const tasks=Object.fromEntries(keys.map(id=>[id,{
  load:async()=>{state.active++;state.peak=Math.max(state.peak,state.active);state.received.push(id);
   await wait(7);state.active--;if(!failed.includes(id))ready.add(id);
  },isReady:()=>ready.has(id)
 }]));
 return {tasks,state};
}
test('all eight scenery sets must be ready before starting, with mobile parallelism capped at two',async()=>{
 const {tasks,state}=jobs(),events=[];
 assert.deepEqual(await warmM02Scenery(tasks,{onProgress:x=>events.push(x)}),{total:8,ready:8});
 assert.equal(state.peak,2);assert.equal(new Set(state.received).size,7);
 assert.deepEqual(events.map(p=>p.ready),[1,2,3,4,5,6,7,8]);
 assert.ok(events.every(p=>p.total===8));
});
test('failed sets keep the route incomplete and the reason is readable',async()=>{
 const {tasks}=jobs(['street','dock']),events=[];
 await assert.rejects(warmM02Scenery(tasks,{onProgress:x=>events.push(x)}),
  e=>e.missing.join('/')==='Rue et poste de soins/Quai du Directoire');
 assert.equal(events.at(-1).ready,6);
});
test('large scene requests have a deadline and late scenes do not enter the world',async()=>{
 let disposed=false;
 const loader={loadAsync:()=>wait(25).then(()=>({scene:{traverse(fn){fn({isMesh:true,geometry:{dispose(){disposed=true;}}});}}}))};
 await assert.rejects(m02Scene(loader,'dock',{ms:4}),/Quai du Directoire/);
 await wait(40);assert.ok(disposed);
});
test('a late optional texture cannot replace materials after startup',async()=>{
 let written=false;
 assert.equal((await settleM02Surfaces(async ok=>{await wait(17);if(ok())written=true;},{ms:3})).usedFallback,true);
 await wait(25);assert.equal(written,false);
 assert.equal((await settleM02Surfaces(ok=>{if(ok())written=true;},{ms:20})).usedFallback,false);
 assert.ok(written);
});
test('prepared geometry does not unlock the physical partitions or emit a wave ahead of its checkpoint',()=>{
 assert.deepEqual(m02RouteEdges(0),{transit:false,tower:false,dock:false});
 assert.deepEqual(m02RouteEdges(12),{transit:true,tower:false,dock:false});
 assert.deepEqual(m02RouteEdges(14),{transit:true,tower:true,dock:false});
 assert.deepEqual(m02RouteEdges(19),{transit:true,tower:true,dock:true});
 const code=readFileSync(new URL('../dist/m02bis-play.js',import.meta.url),'utf8');
 const frame=code.slice(code.indexOf(' function frame(now,xrFrame){'),code.indexOf(' if(official)fpsView='));
 assert.doesNotMatch(frame,/\bload(?:Market|Street|Transit|Tower|Vault|Dock|Radio)\(/);
 assert.match(code,/if\(stage<19\|\|dockActivated\|\|!dockReady\|\|!encounter\)return/);
 assert.match(code,/stage>=6&&marketReady&&marketGate<1/);
});
