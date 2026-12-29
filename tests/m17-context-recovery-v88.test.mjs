import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {createM17ContextRecovery,createM17FlatFrameLoop,m17ContextAvailable,m17ContextCheckpointURL} from '../dist/m17-context-recovery.js';
const source=readFileSync(new URL('../dist/niveau17.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../dist/niveau17.html',import.meta.url),'utf8');
const old=readFileSync(new URL('../proof/n17-render-failure-v84.txt',import.meta.url),'utf8');
function clock(){let id=0;const work=new Map();return {set(fn,delay){work.set(++id,{fn,delay});return id;},clear(i){work.delete(i);},fire(){for(const [i,t] of [...work]){work.delete(i);t.fn();}},size:()=>work.size,delays:()=>[...work.values()].map(x=>x.delay)};}
function raf(){let id=0;const callbacks=new Map(),cancelled=new Set();return {request(fn){callbacks.set(++id,fn);return id;},cancel(i){cancelled.add(i);},flush(t){for(const [i,fn] of [...callbacks]){callbacks.delete(i);fn(t);}},pending:()=>[...callbacks.keys()].filter(i=>!cancelled.has(i)).length,cancelled};}
test('Context recovery waits 6 seconds, ignores duplicate loss, accepts late restoration, never auto-selects resume',()=>{
 const c=clock(),states=[];const recovery=createM17ContextRecovery({setTimer:c.set,clearTimer:c.clear,onState:s=>states.push(s)});
 assert.equal(recovery.lost(),true);assert.equal(recovery.lost(),false);assert.equal(c.size(),1);assert.deepEqual(c.delays(),[6000]);assert.equal(recovery.take(),null);
 c.fire();assert.equal(recovery.state,'checkpoint');assert.equal(recovery.restored(false),false);
 assert.equal(recovery.restored(true),true);assert.equal(recovery.state,'restored');assert.equal(recovery.take(), 'live');assert.equal(recovery.state,'idle');assert.deepEqual(states,['waiting','checkpoint','restored']);
});
test('Lost again before user clicks, and failed first restored draw require explicit choice',()=>{
 const c=clock();const r=createM17ContextRecovery({setTimer:c.set,clearTimer:c.clear});
 r.lost();r.restored(true);r.lost();assert.equal(r.state,'waiting');assert.equal(r.take(),null);r.restored(true);assert.equal(r.take(false),null);assert.equal(r.state,'checkpoint');
 r.failed();assert.equal(r.restored(true),false);assert.equal(r.take(),'checkpoint');assert.equal(c.size(),0);
});
test('Cancellation clears timeout and actual context availability checked before resume',()=>{
 const c=clock(),r=createM17ContextRecovery({setTimer:c.set,clearTimer:c.clear});r.lost();r.cancel();assert.equal(c.size(),0);c.fire();assert.equal(r.state,'idle');
 assert.equal(m17ContextAvailable({getContext:()=>({isContextLost:()=>false})}),true);
 assert.equal(m17ContextAvailable({getContext:()=>({isContextLost:()=>true})}),false);assert.equal(m17ContextAvailable({getContext:()=>{throw Error('GPU');}}),false);
});
test('Flat RAF stop cancels pending frame, stale callback ignored even after a new scheduled one; no double frame',()=>{
 const f=raf();let draws=0;const loop=createM17FlatFrameLoop({draw:()=>draws++,request:f.request,cancel:f.cancel});
 assert.equal(loop.schedule(),true);assert.equal(loop.schedule(),false);loop.stop();assert.equal(loop.schedule(),true);assert.equal(loop.schedule(),false);f.flush(10000);assert.equal(draws,1);assert.equal(loop.pending,false);assert.equal(f.pending(),0);
});
const block=source.slice(source.indexOf('function freezeForRenderFailure'),source.indexOf('function resize(){'));
const begin=source.slice(source.indexOf('function begin(){'),source.indexOf('function retryMissionCheckpoint'));
const start=source.slice(source.indexOf("startButton.addEventListener('click'"),source.indexOf("$('doc-close').addEventListener"));
const listeners=source.split('\n').filter(l=>l.includes("canvas.addEventListener('webglcontext")).join('\n');
function gameFixture({started=true,quality='high',checkpointStarted=true}={}){
 const c=clock(),f=raf(),route=[],resets=[],views=[],phases=[];let lost=false,simTicks=0,resizeCount=0,contextFlag=true;
 const startButton=new EventTarget();startButton.disabled=false;const canvas=new EventTarget();
 const game={player:{x:105,z:65,elevation:12,hp:53,shield:18},time:173.25,enemies:[{id:1,hp:120}],ammo:[11]},mission={stage:19,done:['s0-0','s0-1'],hold:{remaining:4.7}};
 const ctx={createM17ContextRecovery,createM17FlatFrameLoop,m17ContextAvailable,m17ContextCheckpointURL,
  started,checkpointStarted,bootFailed:false,recovering:false,running:true,paused:false,framePending:true,last:100,game,mission,activeQuality:quality,canvas,startButton,
  xr:{active:false},params:new URLSearchParams('character=ghju&source=campaign&autostart=1&resume=0&quality='+quality+'&suit=6'),
  completed:()=>false,camera:{},location:{href:'https://pink-war.vercel.app/niveau17.html?character=ghju&source=campaign&autostart=1&resume=0&quality='+quality+'&suit=6',replace:u=>route.push(u)},
  renderer:{getContext:()=>({isContextLost:()=>lost})},rendererBackend:()=> 'webgl',m17RecoveryURL:href=>href,
  shade:{style:{},classList:{add(){},remove(){},contains(){return false;}}},status:{textContent:''},document:{body:{classList:{add(){},remove(){}}},exitPointerLock(){resets.push('pointer');}},
  window:{__pwDiag:{phase:s=>phases.push(s)}},pauseMenu:{hide:v=>{assert.equal(v,false);resets.push('pause-menu');}},playerCover:{show:()=>{}},
  heroAudio:{stop:()=>{}},cityBed:{mute:()=>{}},ambience:{pause:()=>{}},combatHud:{reset:()=>resets.push('HUD')},touchControls:{reset:()=>resets.push('touch'),root:{}},pinkControls:{reset:()=>resets.push('pad')},fireInput:{reset:()=>resets.push('fire')},weaponFeel:{reset:()=>resets.push('weapon')},
  keys:new Set(['KeyF']),heldFire:true,mouseAim:true,firePressQueued:true,jumpQueued:true,crouchQueued:true,meleeQueued:true,chargeQueued:true,touchSprinting:true,aimBlend:1,retryRecoveredContext:false,
  resetFPSCameraMotion:()=>resets.push('camera'),resetShoulderBoom:()=>resets.push('shoulder'),resetCampaignHeroMotion:()=>resets.push('hero'),resize:()=>{resizeCount++;},audioReady:()=>{},
  boot:()=>assert.fail('Must not boot'),retryMissionCheckpoint:()=>assert.fail('No checkpoint restart when GPU returns'),startMission:()=>assert.fail('No mission restart'),console:{error:()=>{}}
 };
 vm.runInNewContext(block+'\n'+begin+'\n'+start+'\n'+listeners,ctx);
 ctx.liveContextRecovery=createM17ContextRecovery({setTimer:c.set,clearTimer:c.clear,onState:s=>ctx.showContextRecovery(s)});
 ctx.flatFrames=createM17FlatFrameLoop({request:f.request,cancel:f.cancel,draw:()=>{if(ctx.recovering)return;simTicks++;ctx.flatFrames.schedule();}});
 ctx.flatFrames.schedule();
 const emitLoss=()=>{lost=true;const e=new Event('webglcontextlost',{cancelable:true});canvas.dispatchEvent(e);assert.equal(e.defaultPrevented,true);};
 const emitRestore=(available=true)=>{lost=!available;canvas.dispatchEvent(new Event('webglcontextrestored'));};
 return {ctx,c,f,route,resets,phases,game,mission,emitLoss,emitRestore,click:()=>startButton.dispatchEvent(new Event('click')),simTicks:()=>simTicks,resizeCount:()=>resizeCount};
}
test('Actual N17 handlers: loss and restoration freeze same mission data, voluntary button resumes once, no navigation or synthetic progress',()=>{
 const a=gameFixture(),{ctx}=a;const before=JSON.stringify([a.game,a.mission]);a.emitLoss();
 assert.equal(ctx.recovering,true);assert.equal(ctx.running,false);assert.equal(ctx.paused,true);assert.equal(ctx.startButton.disabled,true);assert.ok(a.resets.includes('pad'));assert.equal(ctx.keys.size,0);assert.equal(ctx.heldFire,false);
 a.f.flush(1000);assert.equal(a.simTicks(),0);assert.equal(JSON.stringify([a.game,a.mission]),before);
 a.emitRestore();assert.equal(ctx.liveContextRecovery.state,'restored');assert.equal(ctx.running,false);assert.equal(ctx.startButton.disabled,false);assert.match(ctx.startButton.textContent,/MÊME POINT/);assert.equal(a.route.length,0);
 a.click();assert.equal(ctx.recovering,false);assert.equal(ctx.running,true);assert.equal(ctx.last,0);assert.equal(ctx.framePending,false);assert.equal(a.resizeCount(),1);assert.equal(JSON.stringify([a.game,a.mission]),before);assert.equal(a.route.length,0);
 a.f.flush(10000);assert.equal(a.simTicks(),1);assert.equal(a.f.pending(),1);assert.equal(a.c.size(),0);assert.equal(ctx.keys.size,0);
});
test('Actual N17 no restoration after 6s: explicit lightweight checkpoint, all mission launch parameters preserved, no auto navigation',()=>{
 const a=gameFixture();a.emitLoss();a.emitRestore(false);assert.equal(a.ctx.liveContextRecovery.state,'waiting');a.c.fire();assert.equal(a.ctx.liveContextRecovery.state,'checkpoint');assert.equal(a.route.length,0);assert.equal(a.ctx.running,false);
 assert.match(a.ctx.startButton.textContent,/QUALITÉ BASSE/);a.click();assert.equal(a.route.length,1);const q=new URL(a.route[0]).searchParams;
 for(const [k,v] of [['character','ghju'],['source','campaign'],['autostart','1'],['suit','6'],['renderer','webgl'],['resume','1'],['quality','low']])assert.equal(q.get(k),v);
});
test('Restored draw fails: explicit checkpoint fallback, not an automatic retry loop',()=>{
 const a=gameFixture();a.emitLoss();a.emitRestore();a.click();assert.equal(a.ctx.retryRecoveredContext,true);
 a.ctx.onRenderFailure(new Error('Shader replay error'));assert.equal(a.ctx.liveContextRecovery.state,'checkpoint');assert.equal(a.ctx.running,false);assert.equal(a.route.length,0);a.emitRestore();assert.equal(a.ctx.liveContextRecovery.state,'checkpoint');a.click();assert.equal(a.route.length,1);
});
test('Boot-stage loss stays generic and cannot create live resume',()=>{
 const a=gameFixture({started:false,checkpointStarted:false});a.emitLoss();a.emitRestore();assert.equal(a.ctx.liveContextRecovery.state,'idle');assert.equal(a.ctx.recovering,true);assert.equal(a.simTicks(),0);
});
test('Active entry cache bust; original lacked recovery listener, animation suspension and actual renderer/camera settings preserved',()=>{
 assert.match(html,/niveau17\.js\?v=restore-v88-r1-v84-/);assert.doesNotMatch(old,/function onM17ContextRestored/);
 assert.match(source,/canvas\.addEventListener\('webglcontextlost',onM17ContextLost\)/);assert.match(source,/canvas\.addEventListener\('webglcontextrestored',onM17ContextRestored\)/);
 assert.ok(source.indexOf('await createCompatibleRenderer')<source.indexOf("canvas.addEventListener('webglcontextrestored'"));assert.doesNotMatch(source,/requestAnimationFrame\(animation\)/);
 assert.match(source,/function animation\(t,frame\)\{\s*if\(recovering\)return/);assert.match(source,/frameDelta\(last\?\(t-last\)\/1000:1\/60/);assert.match(source,/if\(recovering\|\|!paused\)return/);
 assert.match(source,/if\(recovering\)return;\s*bootStep='prêt'/);assert.match(source,/F \/ R1 · /);assert.match(source,/mountN17RenderBudget/);assert.match(source,/m17IphoneBudget\(profile/);assert.match(source,/zones\.whenReady\(checkpoint.x,checkpoint.z/);
});
