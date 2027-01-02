import test from 'node:test';
import assert from 'node:assert/strict';
import {createN09CampaignRecovery,n09CampaignRecoveryURL,retireN09Actor} from '../dist/m09-campaign-recovery.js';
function fixture({initialise=true}={}){
 const doc=new EventTarget(),canvas=new EventTarget();doc.hidden=false;canvas.ownerDocument=doc;
 let lost=false,n=0,suspend=0,prepare=0,draw=0,resume=0,terminal=0,notes=0;
 const queue=new Map(),deadlines=new Map();
 const control=createN09CampaignRecovery({canvas,renderer:{getContext:()=>({isContextLost:()=>lost})},
  suspend:()=>suspend++,prepare:()=>prepare++,draw:()=>draw++,resume:()=>resume++,terminal:()=>terminal++,notify:()=>notes++,
  raf:cb=>{queue.set(++n,cb);return n;},caf:id=>queue.delete(id),timer:cb=>{deadlines.set(++n,cb);return n;},untimer:id=>deadlines.delete(id)});
 const event=(type,value)=>{lost=value;const e=new Event(type,{cancelable:true});canvas.dispatchEvent(e);return e;};
 if(initialise){control.presented();assert.equal(control.activate(),true);}
 return {control,doc,event,stats:()=>({suspend,prepare,draw,resume,terminal,notes}),queue,deadlines,
  frame:async()=>{const [id,cb]=queue.entries().next().value;queue.delete(id);await cb();},
  expiry:()=>{const [id,cb]=deadlines.entries().next().value;deadlines.delete(id);cb();}};
}
test('loss freezes and first successfully restored actual frame resumes once',async()=>{
 const f=fixture();assert.equal(f.event('webglcontextlost',true).defaultPrevented,true);
 assert.equal(f.control.snapshot().phase,'lost');assert.equal(f.stats().suspend,1);assert.equal(f.control.canResize(),false);
 f.control.presented();assert.equal(f.control.snapshot().frames,1);f.event('webglcontextrestored',false);
 assert.equal(f.control.snapshot().phase,'restoring');assert.equal(f.stats().prepare,1);assert.equal(f.stats().resume,0);
 await f.frame();assert.deepEqual(f.stats(),{suspend:1,prepare:1,draw:1,resume:1,terminal:0,notes:2});
 assert.deepEqual(f.control.snapshot(),{phase:'running',losses:1,restores:1,frames:2,restoredFrames:1,safe:true});
 assert.equal(f.queue.size,0);assert.equal(f.deadlines.size,0);
 f.event('webglcontextlost',true);assert.equal(f.control.snapshot().phase,'terminal');assert.equal(f.stats().terminal,1);
});
test('timeout & pre-ready loss are terminal, never automatic retry',()=>{
 const f=fixture();f.event('webglcontextlost',true);f.expiry();
 assert.equal(f.control.snapshot().phase,'terminal');f.event('webglcontextrestored',false);assert.equal(f.queue.size,0);
 const b=fixture({initialise:false});b.event('webglcontextlost',true);assert.equal(b.control.activate(),false);assert.equal(b.stats().terminal,1);
});
test('background loss waits until visibility returns; no draw while hidden',async()=>{
 const f=fixture();f.doc.hidden=true;f.event('webglcontextlost',true);
 assert.equal(f.deadlines.size,0);f.event('webglcontextrestored',false);assert.equal(f.queue.size,0);
 f.doc.hidden=false;f.doc.dispatchEvent(new Event('visibilitychange'));assert.equal(f.queue.size,1);await f.frame();
 assert.equal(f.stats().resume,1);f.control.dispose();assert.equal(f.control.snapshot().phase,'disposed');
});
test('manual recovery preserves High and campaign selection, no invented checkpoint',()=>{
 const u=new URL(n09CampaignRecoveryURL('https://pink-war.vercel.app/niveau9.html?character=ghju&quality=high&source=campaign&suit=6&autostart=1',{checkpoint:true}));
 for(const [k,v] of Object.entries({character:'ghju',quality:'high',source:'campaign',suit:'6',autostart:'1',renderer:'webgl',safe:'1',resume:'1'}))assert.equal(u.searchParams.get(k),v);
 const fresh=new URL(n09CampaignRecoveryURL('https://pink-war.vercel.app/niveau9.html?quality=high&resume=0'));
 assert.equal(fresh.searchParams.get('resume'),'0');
});
test('owned actor disposal exactly once; detached and shared templates safe',()=>{
 let special=0,removed=0,geometry=0;
 const actor={parent:{},userData:{dispose:()=>special++,n09FallbackGeometry:{dispose:()=>geometry++}},removeFromParent(){removed++;this.parent=null;}};
 assert.equal(retireN09Actor(actor),true);assert.equal(retireN09Actor(actor),false);assert.deepEqual([special,removed,geometry],[1,1,1]);
 assert.equal(retireN09Actor({userData:{},dispatchEvent:e=>{assert.equal(e.type,'removed');removed++;}}),true);assert.equal(removed,2);
});

test('restored GPU binds the default framebuffer and detaches invalid old targets without deleting dead handles',async()=>{
 const {resetN09RestoredGPU,verifyN09RestoredGPU}=await import('../dist/m09-campaign-recovery.js');
 let calls=[],codes=[1282,0,0];const shared={dispose:()=>calls.push('dispose')};
 const a={isLight:true,shadow:{map:shared,mapPass:shared}},b={isLight:true,shadow:{map:shared}};
 const gl={NO_ERROR:0,getError:()=>codes.shift()??0,isContextLost:()=>false};
 const renderer={isWebGLRenderer:true,shadowMap:{needsUpdate:false},getContext:()=>gl,
  resetState:()=>calls.push('reset'),setRenderTarget:t=>calls.push(t),setScissorTest:v=>calls.push(v)};
 resetN09RestoredGPU(renderer,{traverse:cb=>[a,b].forEach(cb)});
 assert.deepEqual(calls,['reset',null,false]);assert.equal(a.shadow.map,null);assert.equal(a.shadow.mapPass,null);assert.equal(b.shadow.map,null);
 assert.equal(a.shadow.needsUpdate,true);assert.equal(renderer.shadowMap.needsUpdate,true);verifyN09RestoredGPU(renderer);
 codes=[1282];assert.throws(()=>verifyN09RestoredGPU(renderer),/0x502/);
});
