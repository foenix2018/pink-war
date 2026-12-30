import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m08-layout.js';
import {createM08Mission} from '../dist/m08-mission.js';
import {linesFor,lineSeconds} from '../dist/m08-story.js';
import {campaignVoiceSeconds} from '../dist/campaign-voice.js';
import {m08CheckpointKey,m08RequiredDone,readM08Checkpoint} from '../dist/m08-checkpoint.js';
const BASELINE=process.env.PW_REPRODUCE_N08_RADIO==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
const page=read('niveau8.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};};
const base=L.buildCollisions();
function host(hero,storage){
 // Execute production page functions verbatim, not a local radio scheduler.
 // DOM elements and Web Audio output are observing stubs, so this is not a
 // visual/physical-device test. Real voice duration lookup remains in use.
 const journal=[],elements=new Map(),shown=[],timers=[];
 const element=()=>({style:{},textContent:'',innerHTML:'',append(){},classList:{toggle(){}}});
 const $=n=>{if(!elements.has(n))elements.set(n,element());return elements.get(n);};
 globalThis.localStorage=storage;
 const c=vm.createContext({L,characterId:hero,linesFor,lineSeconds,campaignVoiceSeconds,subtitles:[],subtitle:null,reading:null,xr:null,subtitlePlane:null,$,document:{createElement:element,createTextNode:t=>t},
  comms:{push:line=>journal.push({...line}),update(){},clear(){}},running:true,paused:false,clock:0,noticeUntil:0,hitUntil:0,guardToastUntil:0,
  combatHud:{update(){},setContext(){},setObjective:o=>shown.push(o)},watchControls:{climbing:false,near:()=>null},levelArrow:()=>null,yaw:0,writeText:(e,t)=>e.textContent=t,
  missionCountdown:(_el,hold)=>timers.push(hold),completed:()=>false,art:{setAvailable(){},markDone(){}},lastDevices:'',syncDevices(){}});
 vm.runInContext(slice('function say(id)','// ---------- Documents ----------')+'\n'+slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),c);
 return {c,journal,shown,timers};
}
function world(hero,nox){
 const storage=memory(),record={version:1,stage:8,done:m08RequiredDone(8),reads:['maj-17-11','autorisation-kessler'],identityRecovered:true};
 storage.setItem(m08CheckpointKey(hero),JSON.stringify(record));
 if(nox)storage.setItem('pink-wars-hideout-v1-'+hero,JSON.stringify({completed:[1,2,3,4,5,6,7],nox:{found:true,reserve:1000,shown:1}}));
 const a=host(hero,storage),g=new ArenaGame(base,()=>.5,L.createTraversal(),hero),notices=[],door=new Map();
 let finishes=0;
 const m=createM08Mission({game:g,characterId:hero,baseCollisions:base,storage,hooks:{say:k=>a.c.say(k),extractionRadioReady:()=>a.c.extractionRadioReady?.()??true,notice:n=>notices.push(n),setDoor:(id,open)=>door.set(id,open),finish:()=>{finishes++;a.c.running=false;}}});
 Object.assign(a.c,{mission:m,game:g});m.start({resume:true});g.invulnerable=1e9;
 const go=(x,z,y)=>{Object.assign(g.player,{x,z,elevation:y??g.surfaceHeight(x,z),grounded:true});g.step(1/60,{});m.update(1/60);};
 const step=(s,{paused=false}={})=>{for(let i=0;i<Math.round(s*10);i++){
  if(a.c.running&&!paused){g.time+=.1;g.enemies.length=0;m.update(.1);}
  a.c.updateSubtitles(a.c.running&&!paused?.1:0);
 }};
 const call=()=>{g.enemies.length=0;const p=L.INTERACTIONS.find(i=>i.id==='appel');go(p.x,p.z,p.y);g.enemies.length=0;assert.equal(m.interact()?.id,'appel');};
 return {...a,g,m,notices,door,storage,go,step,call,finishes:()=>finishes,cp:()=>readM08Checkpoint(hero,storage,true)};
}
for(const [hero,nox] of [['ghju',false],['lylu',true]]){
 test('actual N8 radio and cabin exit · '+hero+(nox?' + NOX':'')+(BASELINE?' (baseline reproduction)':''),()=>{
  const w=world(hero,nox);
  try{
   assert.equal(w.m.stageId,'ascenseur');assert.equal(w.door.get('ascenseur'),false);
   const expected=linesFor('fin',hero);
   assert.equal(expected.length,nox?8:6);assert.equal(expected[5].who,hero==='ghju'?'gaby':'cara');
   // A previous genuine receipt line is playing when the player calls the
   // lift; the old code lost the tail on a fast boarding. No fake voice length.
   w.c.say('transmissionOk');w.c.updateSubtitles(0);
   assert.equal(w.c.subtitle.who,'voss');
   const receiptSeconds=w.c.subtitle.left;assert.ok(receiptSeconds>6);
   w.call();assert.equal(w.m.hold.total,30);
   w.c.updateHUD();assert.ok(w.timers.at(-1)?.remaining>29);
   w.step(29.8);assert.equal(w.door.get('ascenseur'),false);
   w.step(.5);assert.equal(w.door.get('ascenseur'),true);assert.equal(w.m.hold,null);
   assert.ok(!w.g.obstacles.some(o=>o.door==='ascenseur'));
   w.go(L.LIFT.x,L.LIFT.z);
   const presented=()=>w.journal.filter(l=>expected.some(e=>e.who===l.who&&e.text===l.text));
   if(BASELINE){
    assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);
    const delivered=presented().map(l=>l.text);assert.ok(expected.some(l=>!delivered.includes(l.text))||w.c.subtitle!==null&&expected.some(l=>l.text===w.c.subtitle.text)&&w.c.subtitle.left>0);
    const left=w.c.subtitle?.left;w.step(20);assert.equal(w.c.subtitle?.left,left);
    console.log(JSON.stringify({hero,nox,receiptSeconds,openSeconds:30,speechBudget:expected.reduce((a,l)=>a+campaignVoiceSeconds(l,lineSeconds(l.text)),0),shownFinalLines:presented().length,totalFinalLines:expected.length,queued:w.c.subtitles.length,truncated:true}));
    return;
   }
   assert.equal(w.m.completed,false);assert.equal(w.m.waitingRadio,true);assert.equal(w.finishes(),0);assert.equal(w.cp().stage,8);
   w.c.updateHUD();assert.equal(w.shown.at(-1).detail,'CABINE · ÉCOUTER LE CANAL AEGIS');
   assert.equal(w.timers.at(-1),null);assert.ok(w.notices.some(n=>n.includes('LIAISON AEGIS EN COURS')));
   const before=w.c.subtitle?.left;w.step(1,{paused:true});assert.equal(w.c.subtitle?.left,before);assert.equal(w.finishes(),0);
   // Step out: no false completion when the next line finishes outside.
   const consolePosition=L.INTERACTIONS.find(i=>i.id==='appel');w.go(consolePosition.x,consolePosition.z,consolePosition.y);
   assert.equal(w.m.waitingRadio,false);
   w.c.updateHUD();assert.notEqual(w.shown.at(-1).detail,'CABINE · ÉCOUTER LE CANAL AEGIS');
   let extra=0;
   while(!w.c.extractionRadioReady()&&extra<80){w.step(.1);extra+=.1;}
   assert.equal(w.c.extractionRadioReady(),true);assert.equal(w.finishes(),0);
   assert.deepEqual(presented().map(l=>[l.who,l.text]),expected.map(l=>[l.who,l.text]));
   const announcement=w.journal.findIndex(l=>l.extractionBeat==='ascenseur'),firstFinal=w.journal.findIndex(l=>l.extractionBeat==='fin');assert.ok(announcement>=0&&announcement<firstFinal);
   w.go(L.LIFT.x,L.LIFT.z);assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);
   w.step(2);assert.equal(w.finishes(),1);
   console.log(JSON.stringify({hero,nox,receiptSeconds,openSeconds:30,speechBudget:expected.reduce((a,l)=>a+campaignVoiceSeconds(l,lineSeconds(l.text)),0),shownFinalLines:presented().length,totalFinalLines:expected.length,additionalRadioSeconds:Number(extra.toFixed(1)),boardedAfterRadio:true}));
  }finally{delete globalThis.localStorage;}
 });
}
if(!BASELINE)test('checkpoint replay while final radio is pending: real retry clears stale cards and replays gate',()=>{
 const w=world('ghju',true);
 try{
  w.call();w.step(30.3);w.go(L.LIFT.x,L.LIFT.z);assert.equal(w.m.waitingRadio,true);assert.equal(w.cp().stage,8);
  let looks=0;
  Object.assign(w.c,{playerCover:{show(){}},shade:{classList:{remove(){}}},defenses:{reset(){}},lookFrom:()=>looks++,begin(){}});
  vm.runInContext(slice('function retryMissionCheckpoint()','startButton.addEventListener'),w.c);
  w.c.retryMissionCheckpoint();assert.equal(looks,1);assert.equal(w.c.subtitle,null);assert.equal(w.c.subtitles.length,0);assert.equal(w.m.waitingRadio,false);assert.equal(w.m.stageId,'ascenseur');assert.equal(w.m.opened.includes('ascenseur'),false);
  w.call();assert.equal(w.m.hold.total,30);w.c.updateSubtitles(0);assert.equal(w.c.subtitle.extractionBeat,'ascenseur');
  w.step(30.3);w.go(L.LIFT.x,L.LIFT.z);let extra=0;while(!w.m.completed&&extra<80){w.step(.1);extra+=.1;}assert.equal(w.finishes(),1);
 }finally{delete globalThis.localStorage;}
});
if(!BASELINE)test('actual HTML host wires checkpoint, radio readiness, HUD and controller/touch routes',()=>{
 assert.match(read('niveau8.html'),/niveau8\.js\?v=.*n08-checkpoint-1-feel-v80.*radio-1/);
 assert.match(page,/createM08Mission\(\{game,characterId,baseCollisions,campaign:m08CheckpointScope\(params\),hooks:\{/);
 assert.match(page,/say,stage:showStage,finish:finishMission,extractionRadioReady,clear:clearVisuals/);
 assert.match(page,/updateSubtitles\(running\?dt:0\)/);
 assert.match(page,/onInteract:\(\)=>interact\(\)/);assert.match(page,/controls\.interact/);assert.match(page,/mountCombatHud/);
});
