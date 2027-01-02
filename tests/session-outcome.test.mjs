import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source=readFileSync(new URL('../dist/game.js',import.meta.url),'utf8');
const entry=readFileSync(new URL('../dist/entry.js',import.meta.url),'utf8');
const scene=readFileSync(new URL('../dist/scene.js',import.meta.url),'utf8');
function sandbox({mode='arena',hero='ghju',state='won',source:href='https://pink-war.vercel.app/'}={}){
 const nodes=new Map(),storage=[],calls=[],restarts=[],js={
  phase:'playing',selectedMode:mode,character:{id:hero,colorWord:'rose'},game:{mode,state,score:3910,wave:20,time:77,weaponIndex:3,snapshot:()=>({lab:{diploma:true}})},vr:{mode:'off'},world:{backend:'webgl',closePortals(){}},portalAudio:{closeAll(){}},
  $:id=>{if(!nodes.has(id))nodes.set(id,{open:false,hidden:false,textContent:'',showModal(){this.open=true;}});return nodes.get(id);},clearHideoutDebrief(){},setScreenMusic(){},ambience:{pause(){}},resetInput(){}, MAX_LEVEL:20,timeString:String,
  localStorage:{getItem:()=>1000,setItem:(...a)=>storage.push(a)},mountSessionOutcomeAppearance:(d,o)=>calls.push(['session',d.open,o]),showMissionInterruption:o=>calls.push(['interruption',o]),showMissionResult:o=>calls.push(['result',o]),showLaunchError:()=>calls.push(['legacy']),document:{exitPointerLock(){}},resume:()=>calls.push(['resume']),home:()=>calls.push(['home']),location:{href,replace:u=>restarts.push(u)},URL,URLSearchParams,isRefugeRange:q=>q.get('source')==='refuge',GAME_VERSION:'test',trainingWeaponIndex:0
 };
 const block=(a,b)=>{const x=source.indexOf(a),y=source.indexOf(b,x);assert(x>=0&&y>x);return source.slice(x,y);};
 runInNewContext(block('function showDiplomaResult(){','function updateHud() {')+'\n'+block('function showSessionInterruption(', 'async function recoverGraphics('),js);
 return{js,nodes,storage,calls,restarts};
}
test('real arena end handlers preserve score, wave, retry and endless actions, with no duplicate credit',()=>{
 for(const won of [true,false]){
  const t=sandbox({state:won?'won':'over'});t.js.gameOver(won);t.js.gameOver(won);
  assert.equal(t.storage.length,1);assert.deepEqual(t.storage[0],['rosee-best','3910']);
  assert.equal(t.nodes.get('end-score').textContent,3910);assert.equal(t.nodes.get('end-wave').textContent,20);
  assert.equal(t.nodes.get('survival-button').hidden,!won);assert.equal(t.calls.length,1);
  assert.equal(t.calls[0][1],true);assert.equal(t.calls[0][2].kind,won?'success':'failure');
  assert.match(t.nodes.get('retry-button').textContent,/ARÈNE/);
 }
 assert.match(source,/\$\('play-button'\)\.onclick = start; \$\('retry-button'\)\.onclick = start;/);
 assert.match(source,/\$\('survival-button'\)\.onclick=continueSurvival/);
});
test('terminal graphics loss keeps existing score and launches identical mode in safe WebGL without a false checkpoint',()=>{
 for(const mode of ['arena','training','noxlab']){
 const t=sandbox({mode,hero:mode==='noxlab'?'nox':'lylu',source:'https://pink-war.vercel.app/?source=refuge&quality=high'});
 t.js.showSessionInterruption(Error('context lost'),'rendu','webgl');
 assert.equal(t.storage.length,0);assert.equal(t.calls[0][0],'interruption');
 const o=t.calls[0][1];assert.equal(o.mission,mode==='training'?'range':mode);assert.equal(o.checkpoint,false);
 o.onSafeReload();let u=new URL(t.restarts[0]);assert.equal(u.searchParams.get('mode'),mode);assert.equal(u.searchParams.get('character'),mode==='noxlab'?'nox':'lylu');assert.equal(u.searchParams.get('source'),'refuge');assert.equal(u.searchParams.get('renderer'),'webgl');assert.equal(u.searchParams.get('quality'),'low');assert.equal(u.searchParams.get('retry-session'),'1');
 o.onHome();assert.equal(t.calls[1][0],'home');
 }
 assert.match(scene,/webglcontextlost/);assert.match(scene,/!released&&!lost/);
 assert.match(source,/game\.replaceObstacles\(world\.obstacles\)/);
 assert.match(source,/phase=returnPhase/);
 assert.match(entry,/else if\(retrySession\|\|refugeRange/);
});
test('NOX diploma only at real persisted lab-learned event, no added score or campaign credit',()=>{
 const t=sandbox({mode:'noxlab',hero:'nox'});t.js.showDiplomaResult();t.js.showDiplomaResult();
 assert.equal(t.storage.length,0);assert.equal(t.calls.length,1);assert.equal(t.js.phase,'paused');
 const o=t.calls[0][1];assert.equal(o.kind,'success');assert.equal(o.mission,'noxlab');o.actions[0].action();assert.equal(t.calls[1][0],'resume');
 assert.match(source,/event\.id==='diploma'&&game\.mode==='noxlab'&&game\.snapshot\(\)\.lab\.diploma/);
});
