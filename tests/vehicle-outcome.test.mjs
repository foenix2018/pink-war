import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync as read} from 'node:fs';
const src=n=>read(new URL('../dist/'+n,import.meta.url),'utf8');
for(const [file,fn,mode] of [['vallee-play.js','interruptValley','vallee'],['t01-essai-play.js','interruptT01','t01'],['shaheen-essai-play.js','interruptShaheen','shaheen'],['ile-play.js','interruptIsland','ile']]){
 test(mode+' authentic handler freezes once, retains correct route, no credit',()=>{
  let calls=[],reloaded=0,assigned=[],replaced=[];
  const script=src(file),part=script.slice(script.indexOf('function '+fn),script.indexOf('\nasync function boot()',script.indexOf('function '+fn)));
  const noop=()=>{},hud={setVisible:noop,visible:noop,racine:{hidden:false}},location={href:'https://game.test/'+mode+'.html?character=lylu&hangarTrip=trip123',reload:()=>reloaded++,assign:v=>assigned.push(v),replace:v=>replaced.push(v)};
  const ctx=vm.createContext({renderInterrupted:false,playing:true,running:true,enJeu:true,active:true,paused:false,enPause:false,quitte:false,leaving:false,hangarLeaving:false,hero:'lylu',chasse:false,hud,location,URL,clear:noop,reset:noop,lacher:noop,relacher:noop,footfalls:{reset:noop},valleyVoice:{stop:noop},pas:{pause:noop},audio:{suspend:noop},sons:{taire:noop},feel:{pause:noop},launch:{fail:noop},console:{error:noop},lireIle:()=>2,retourPlanque:()=>'/planque.html?hangarTrip=trip123',planqueURL:()=>'/planque.html?hangarTrip=trip123',retour:()=>'/planque.html?hangarTrip=trip123',showMissionInterruption:o=>calls.push(o)});
  vm.runInContext(part+'\n'+fn+'(new Error("Perte WebGL"));'+fn+'(new Error("Double appel"));',ctx);
  assert.equal(calls.length,1);assert.equal(calls[0].mission,mode);assert.equal(calls[0].characterId,'lylu');assert.equal(ctx.renderInterrupted,true);
  calls[0].onReload();calls[0].onHome();
  if(mode==='ile'){assert.equal(calls[0].checkpoint,true);assert.match(replaced[0],/resume=1/);assert.match(assigned[0],/screen=chapters/);}
  else{assert.equal(calls[0].checkpoint,false);assert.equal(reloaded,1);assert.match(assigned[0],/hangarTrip=trip123/);}
  if(mode==='shaheen'){calls[0].onSafeReload();assert.match(replaced[0],/shaheenSafe=1/);assert.match(replaced[0],/hangarTrip=trip123/);}
  assert.match(script,/webglcontextlost/);assert.match(script,/if\(renderInterrupted\)return;requestAnimationFrame\(frame\)/);
  assert.doesNotMatch(part,/localStorage\.|noterIle|finishHangarTrip|recordHideoutArrival/);
 });
}
test('Shaheen C viewer stops animation and distinguishes rendering loss from result',()=>{
 const s=src('shaheen-c.html');
 assert.match(s,/if\(renderInterrupted\)return;try/);assert.match(s,/webglcontextlost/);assert.match(s,/showMissionInterruption/);assert.match(s,/start\(\).catch\(interruptViewer\)/);
});
