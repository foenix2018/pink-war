import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const source=readFileSync(new URL('../dist/planque.js',import.meta.url),'utf8');
const handler=source.slice(source.indexOf('function stopRefugeRender(reason){'),source.indexOf('function frame(now){'));
assert.equal(handler.split("import('./mission-outcome.js')").length,2);
function run({firstFrameDone=true,automatic=false,position=false,failImport=false}={}){
 const calls=[],modals=[],loading={hidden:true};
 const ctx={renderStopped:false,ready:true,firstFrameDone,characterId:'lylu',cameraYaw:0,
  refugeFlares:{hide:()=>calls.push('flare')},renderer:{setAnimationLoop:v=>{assert.equal(v,null);calls.push('stop')}},
  saveCurrent:()=>calls.push('save'),autoRefugeRecovery:()=>{calls.push('auto');return automatic},
  reprendreRefuge:()=>{calls.push('position');return position},$:id=>{assert.equal(id,'loading');return loading},
  progress:(p,reason)=>calls.push('progress:'+reason),mobileBoot:{clear:()=>calls.push('boot-clear')},
  exposeRefugeRecovery:()=>calls.push('fallback'),clearMotion:()=>calls.push('motion-stop'),heroAudio:{stop:()=>calls.push('pas-stop')},
  document:{exitPointerLock:()=>calls.push('pointer-stop')},setScreenMusic:v=>calls.push('music:'+v),
  updateRefugeAudio:(_,active)=>calls.push('audio:'+active),
  overlayImport:()=>failImport?Promise.reject(Error('module absent')):Promise.resolve({showMissionInterruption:o=>modals.push(o)}),
  location:{href:'https://pink-war.vercel.app/planque.html?character=lylu&renderer=webgl',reload:()=>calls.push('reload'),assign:u=>calls.push(u)},
  refugeRecoveryURL:u=>u+'&safe=1',console:{warn:()=>calls.push('warn')}
 };
 // The runtime's only asynchronous dependency is mocked; all actual handler
 // statements, recovery gates and the three actions remain original.
 vm.runInNewContext(handler.replace("import('./mission-outcome.js')",'overlayImport()')+'\nstopRefugeRender("WebGL perdu");stopRefugeRender("dupliqué");',ctx);
 return new Promise(resolve=>setImmediate(()=>resolve({calls,modals,ctx,loading})));
}
test('terminal refuge loss stops rendering, preserves the native save and displays exactly one technical modal',async()=>{
 const {calls,modals,ctx}=await run();assert.equal(modals.length,1);assert.equal(modals[0].mission,'refuge');assert.equal(modals[0].checkpoint,false);
 assert.equal(modals[0].characterId,'lylu');assert.equal(ctx.renderStopped,true);assert.equal(ctx.ready,false);
 assert.equal(calls.filter(v=>v==='save').length,1);assert.ok(calls.includes('stop'));assert.ok(calls.includes('audio:false'));
 modals[0].onReload();modals[0].onSafeReload();modals[0].onHome();
 assert.ok(calls.includes('reload'));assert.ok(calls.includes(ctx.location.href+'&safe=1'));assert.ok(calls.includes('./index.html?character=lylu'));
});
test('successful automatic startup or resume-position recovery preempts the technical modal',async()=>{
 for(const option of [{firstFrameDone:false,automatic:true},{position:true}]){
  const r=await run(option);assert.equal(r.modals.length,0);assert.ok(!r.calls.includes('fallback'));
 }
});
test('boot failure has no save claim; unavailable shared module keeps the native retry button',async()=>{
 const r=await run({firstFrameDone:false});assert.equal(r.modals.length,1);assert.match(r.modals[0].description,/chargement/);assert.ok(!r.calls.includes('save'));
 const f=await run({failImport:true});assert.equal(f.modals.length,0);assert.ok(f.calls.includes('warn'));assert.ok(f.calls.includes('fallback'));assert.equal(f.loading.hidden,false);
});
