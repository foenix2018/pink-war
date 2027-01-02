import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {createN09ContextRecovery,n09RecoveryURL} from '../dist/m09-creator-recovery.js';
function fixture(opts={}){
 const canvas=new EventTarget(),queue=new Map(),timers=new Map(),notices=[];let id=0,lost=false,resize=0,reset=0;
 const fn=createN09ContextRecovery({canvas,renderer:{getContext:()=>({isContextLost:()=>lost}),frameBudget:{resetTiming:()=>reset++}},resize:()=>resize++,notify:e=>notices.push(e),raf:cb=>(queue.set(++id,cb),id),caf:i=>queue.delete(i),timer:cb=>(timers.set(++id,cb),id),untimer:i=>timers.delete(i),...opts});
 return {fn,queue,timers,notices,counts:()=>({resize,reset}),lose(){lost=true;const e=new Event('webglcontextlost',{cancelable:true});canvas.dispatchEvent(e);return e.defaultPrevented;},restore(){lost=false;canvas.dispatchEvent(new Event('webglcontextrestored'));},async tick(t){assert.equal(queue.size,1);const [key,cb]=queue.entries().next().value;queue.delete(key);await cb(t);}};
}
test('N09 first loss stops all RAF work, restores same camera and makes one new frame at safe ratio',async()=>{
 const f=fixture(),pose={x:7,y:4,z:12,heading:.3},samples=[];f.fn.start(v=>{samples.push({...v,pose:{...pose}});if(!v.restoring)pose.x+=v.dt;});assert.equal(f.fn.pixelRatio(1.15),1.15);await f.tick(100);assert.equal(f.fn.snapshot().frames,1);const saved={...pose};assert.equal(f.lose(),true);assert.equal(f.lose(),true);assert.equal(f.fn.snapshot().losses,1);assert.equal(f.queue.size,0);assert.equal(f.fn.canResize(),false);assert.equal(samples.length,1);assert.equal(f.fn.pixelRatio(1.15),.75);assert.equal(f.fn.pixelRatio(.6),.6);
 f.restore();f.restore();assert.deepEqual(f.counts(),{resize:1,reset:1});assert.equal(f.fn.snapshot().restoredFrames,0);await f.tick(20000);assert.deepEqual(pose,saved);assert.equal(samples.at(-1).restoring,true);assert.equal(samples.at(-1).dt,0);assert.equal(f.fn.snapshot().restoredFrames,1);assert.equal(f.fn.snapshot().phase,'running');await f.tick(20016);assert.ok(Math.abs(samples.at(-1).dt-1/60)<1e-8);assert.ok(samples.at(-1).time<1);assert.equal(f.lose(),true);f.restore();assert.equal(f.fn.snapshot().phase,'terminal');assert.equal(f.fn.snapshot().losses,2);assert.equal(f.queue.size,0);assert.equal(f.counts().resize,1);
});
test('loss during an asynchronous draw invalidates its stale completion',async()=>{
 const f=fixture();let release;f.fn.start(()=>new Promise(resolve=>{release=resolve;}));const pending=f.tick(20);assert.equal(f.fn.snapshot().inFlight,true);f.lose();f.restore();assert.equal(f.fn.snapshot().frames,0);assert.equal(f.queue.size,0);release();await pending;assert.equal(f.fn.snapshot().frames,0);assert.equal(f.queue.size,1);const next=f.tick(70);release();await next;assert.equal(f.fn.snapshot().restoredFrames,1);
});
test('early context loss while loading, restored before draw registration; no reset at start',async()=>{
 const f=fixture();f.lose();f.restore();assert.equal(f.queue.size,0);let v;f.fn.start(q=>{v=q;});await f.tick(9000);assert.equal(v.restoring,true);assert.equal(v.dt,0);assert.equal(f.fn.snapshot().restoredFrames,1);f.fn.dispose();assert.equal(f.queue.size,0);assert.equal(f.timers.size,0);f.lose();assert.equal(f.fn.snapshot().phase,'disposed');
});
test('failure/timeout is terminal, no spontaneous restore, no duplicate render and URL retains every parameter',async()=>{
 const f=fixture();f.fn.start(()=>{});f.lose();assert.equal(f.timers.size,1);[...f.timers.values()][0]();assert.equal(f.fn.snapshot().phase,'terminal');f.restore();assert.equal(f.queue.size,0);assert.equal(f.fn.snapshot().restoredFrames,0);const href='https://pink-war.vercel.app/niveau9.html?character=ghju&source=campaign&autostart=1&quality=high&creator=control&suit=6&renderer=webgl&foo=abc#camera';const u=new URL(n09RecoveryURL(href));for(const key of ['character','source','autostart','creator','suit','foo'])assert.equal(u.searchParams.get(key),new URL(href).searchParams.get(key));assert.equal(u.searchParams.get('quality'),'low');assert.equal(u.searchParams.get('renderer'),'webgl');assert.equal(u.searchParams.get('safe'),'1');assert.equal(u.hash,'#camera');assert.equal(fixture({safe:true}).fn.pixelRatio(1.15),.75);
 const g=fixture();g.fn.start(()=>{throw Error('GPU error');});await g.tick(1);assert.equal(g.fn.snapshot().phase,'terminal');assert.equal(g.queue.size,0);
});
test('N09 creator and campaign have distinct recovery owners; suit7 and gameplay setup unchanged',()=>{
 const s=readFileSync(new URL('../dist/niveau9.js',import.meta.url),'utf8'),html=readFileSync(new URL('../dist/niveau9.html',import.meta.url),'utf8');assert.match(s,/const creatorModule=creatorMode\(params\)==='control'\?await import/);assert.match(s,/\}else\{\s*campaignRecovery=createN09CampaignRecovery/);assert.match(s,/if\(creatorRecovery\)\{creatorRecovery\.fail\(error\);return;\}/);assert.match(s,/setupPlayer\(baseCollisions\)/);assert.match(s,/const gloves=\{astraHero:characterId,/);assert.match(s,/game\.suitStats\?\.level>=6&&game\.reloadRemaining<=0/);assert.match(html,/massifs2-context2/);
});

// The only caller of this optional protocol is N09 control. The default diag remains untouched.
test('N09 diagnostic reports completed frames instead of screen refresh, retains explicit diagnostics',()=>{
 const s=readFileSync(new URL('../dist/niveau9.js',import.meta.url),'utf8'),d=readFileSync(new URL('../dist/pw-diag.js',import.meta.url),'utf8');assert.match(s,/if\(creatorModule\)window\.__pwDiag\?\.metrics/);assert.match(d,/if\(!recovery\(\)\)setTimeout/);assert.match(d,/if\(!document\.body\?\.dataset\.pwOutcome\)montrer/);assert.match(d,/after\.frames-before\.frames/);assert.match(d,/c\.mesure=\{fps:Math\.round\(1000\*images\/Math\.max\(1,t1-t0\)\)/);assert.match(d,/contextes=new WeakMap/);assert.match(d,/if\(skipReadback\)/);assert.match(d,/non mesurable/);
});

test('shared diagnostic preserves normal-level report and only N09 opt-in masks unmeasurable render rate',()=>{
 const src=readFileSync(new URL('../dist/pw-diag.js',import.meta.url),'utf8');let lost=false;const gl={isContextLost:()=>lost,getExtension:()=>null,getParameter:()=>1024,getSupportedExtensions:()=>[]};class Canvas extends EventTarget{constructor(){super();this.clientWidth=393;this.clientHeight=852;this.width=451;this.height=979;this.isConnected=true;}getContext(){return gl;}}
 const canvases=[];const e={HTMLCanvasElement:Canvas,performance:{now:()=>1000},document:{hidden:false,addEventListener(){},getElementById:()=>null,querySelectorAll:()=>canvases},location:{pathname:'/niveau10.html',search:''},navigator:{userAgent:'Test'},innerWidth:393,innerHeight:852,devicePixelRatio:3,localStorage:{getItem:()=>null,setItem(){},removeItem(){}},addEventListener(){},setTimeout(){},setInterval(){},requestAnimationFrame(){},clearTimeout(){},console:{error(){},warn(){}},URLSearchParams};e.window=e;runInNewContext(src,e);const canvas=new Canvas();canvases.push(canvas);canvas.getContext('webgl2');assert.match(e.__pwDiag.rapport(),/images par seconde : non mesuré/);assert.doesNotMatch(e.__pwDiag.rapport(),/non mesurable/);
 let state={phase:'running',frames:1};e.__pwDiag.metrics(()=>['N09 réel'],{recoveryState:()=>state});assert.match(e.__pwDiag.rapport(),/images par seconde : non mesurable/);lost=true;state={phase:'lost',frames:1};assert.match(e.__pwDiag.rapport(),/affichage perdu : OUI/);assert.match(e.__pwDiag.rapport(),/dessins par image : 0 · images par seconde : non mesurable/);assert.match(e.__pwDiag.rapport(),/N09 réel/);
});
