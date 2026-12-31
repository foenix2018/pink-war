import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m17-layout.js';
import * as M from '../dist/m17-mission.js';
import {ROAD,SOURCE,DESTINATION} from '../dist/m17-relief-local.js';
import {installN17GroundIndex} from '../dist/n17-performance-budget.js';
import {m02bisShadowStorage} from '../dist/m02bis-handoff.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {createInvestigation,ENQUETE_STORAGE_KEY} from '../dist/investigation-engine.js';
import {creatorMode} from '../dist/creator-mode.js';
import {readCampaignCheckpoint} from '../dist/campaign-progress.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {ENDING,LOGS,linesFor,logFor} from '../dist/m17-story.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {VEILLE_POST} from '../dist/m17-veille.js';
const BASELINE=process.env.PW_REPRODUCE_N17==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau17.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),dump:()=>[...data.entries()]};};
const ck=(hero,campaign=true)=>M.m17CheckpointKey(hero,campaign);
const save=(storage,hero,stage)=>storage.setItem(ck(hero),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(i=>i.id),reads:['ridge']}));
const saved=(storage,hero,campaign=true)=>JSON.parse(storage.getItem(ck(hero,campaign))||'null');
const idStage=id=>L.INTERACTIONS.findIndex(it=>it.id===id);
const at=id=>L.objectiveStations().find(i=>i.id===id);
const url=(hero,resume='1',source='campaign',extra='')=>'https://pink-war.vercel.app/niveau17.html?source='+source+'&character='+hero+'&suit=6&quality=high&autostart=1&renderer=webgl&resume='+resume+extra;
function host(hero,storage,href,{pweis=true}={}){
 const g=new ArenaGame(L.buildCollisions(),()=>.44,L.createTraversal(),hero);installN17GroundIndex(g);g.invulnerable=1e9;
 const elements=new Map(),marks=new Map(),events=new Map(),debrief=[],objectives=[],guides=[],notices=[],pweisEvents=[],lines=[],enabled=new Set();let click=null,cam=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){},toggle(){}},append(){}},exitPointerLock(){},createTextNode:t=>t};
 const node=()=>{const attrs=new Map(),classes=new Set();return {ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},parentElement:{querySelector:()=>null,classList:{remove(){}}},append(){},querySelector(){return null;},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){this.children=args;},addEventListener:(name,fn)=>events.set(name,fn)};};doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=new URL(u,loc.href).href,replace:u=>loc.href=new URL(u,loc.href).href,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};
 const keys=new Set(),noop=()=>{};
 const c=vm.createContext({L,...M,createM17Mission:args=>M.createM17Mission({storage,...args}),URL,URLSearchParams,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=new URL(u,loc.href).href;loc.search=new URL(loc.href).search;}},game:g,characterId:hero,activeQuality:'high',localStorage:storage,creatorMode:q=>creatorMode(q,storage),m02bisShadowStorage,createInvestigation,
  playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,on=true)=>marks.set(id,on),setAvailable:ids=>{enabled.clear();ids.forEach(id=>enabled.add(id));},pweisEnabled:()=>pweis,setPweis:s=>pweisEvents.push(s),partner:{sync(){}},setDoor(){},setLine(){},setResonance(){}},
  $,missionTime:0,shotsFired:0,hits:0,clock:0,noticeUntil:0,hitUntil:0,document:doc,window:{},setTimeout:()=>0,clearTimeout(){},cue(){},console:{error(){},warn(){}},reading:null,yaw:0,combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),reset(){}},levelArrow:(...args)=>{guides.push(args[0]);return null;},missionCountdown,lastDevices:'',
  completed:()=>c.mission.completed,shade:node(),running:false,paused:false,recovering:false,bootFailed:false,checkpointStarted:false,started:true,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},notice:n=>notices.push(n),status:{},startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:node(),reset(){}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,ambience:null,cityBed:null,navigator:{getGamepads:()=>[pad]},skillMenu:null,
  LOGS,ENDING,linesFor,logFor,addHideoutDebrief:(_parent,options)=>{debrief.push(options);return node();},clearHideoutDebrief(){},boot(){},T:{},scene:{},camera:{},playerRig:null,companion:null,weapon:{visible:true},collisions:g.obstacles,
  lookFrom:p=>cam=p,clearVisuals(){},say:id=>lines.push(id),openVeille(){},postDialog:null,resumeRecoveredM17Context:()=>false
 });
 // Page owns source applicability, checkpoint save, HUD, radio and action.
 const config=page.includes('const durable=')?slice('const durable=','document.documentElement.dataset'):'';
 vm.runInContext([config,slice("const ENQ17=","let postProps="),slice('let postProps=','const weaponFeel=').replace('let postProps=null,postDialog=null,lastClues=[];','let lastClues=[];'),slice('function showStage(index,s)','const subtitles='),slice('function openDocument(id,extra=[]){','// ---------- World ----------'),slice('function startMission','function clearVisuals'),slice('function interact(){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'"))].join('\n'),c);
 vm.runInContext(slice('mission=createM17Mission(', '\n const lylu=').trim(),c);
 const m=c.mission;
 const go=(x,z,y=L.groundSample(x,z))=>{Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});m.update();};
 const clear=()=>{g.enemies.forEach(e=>e.hp=0);m.update();};
 const advanceTime=secs=>{g.time+=secs;m.update();clear();m.update();};
 const statement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(statement);
 const action=()=>{pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[5]={pressed:true,value:1,touched:true};c.controls=controller.read(.07,keys,[pad],{focused:true});assert.equal(c.controls.interact,true);vm.runInContext(statement,c);};
 return {c,g,m,loc,params,storage,marks,enabled,objectives,notices,guides,debrief,pweisEvents,lines,go,clear,advanceTime,action,$,cam:()=>cam,click:()=>click(),quality:v=>{c.quality.value=v;events.get('change')();},start(){c.startMission();c.begin();g.invulnerable=1e9;},startBeforeBegin(){c.startMission();g.invulnerable=1e9;}};
}
function stage(w,id){assert.equal(w.m.stageId,id);}
function station(w,id,{touch=false}={}){const t=at(id);w.go(t.face.x,t.face.z,t.y);w.clear();w.c.updateHUD();assert.equal(w.m.nearInteraction()?.id,id,id);assert.match(w.$('prompt').textContent,/F \/ R1 · /);touch?w.c.interact():w.action();}
function auto(w,id){const t=L.INTERACTIONS[idStage(id)];w.go(t.x,t.z,t.y);w.clear();w.m.update();}
function hold(w,id){const seconds=stageCycleSeconds(17,id,L.HOLDS[id]);w.advanceTime(seconds+.1);}
function prepareBar(w){stage(w,'s0-1');station(w,'s0-1');assert.equal(w.m.pweis.barrier,'released');w.go(ROAD.x,ROAD.gripZ,12);w.c.updateHUD();assert.equal(w.m.nearInteraction()?.kind,'pweis-push');w.action();assert.equal(w.m.pweis.barrier,'pushing');}
function parkBar(w){for(let x=ROAD.x-.4;x>=ROAD.parkX-.2;x-=.4)w.go(Math.max(x,ROAD.parkX),ROAD.gripZ,12);w.go(ROAD.parkX,ROAD.gripZ,12);assert.equal(w.m.pweis.barrier,'parked');}
function readyKit(w){stage(w,'s1-1');station(w,'s1-1');hold(w,'s1-1');stage(w,'s1-1');assert.equal(w.m.pweis.kit,'ready');w.c.updateHUD();assert.match(w.objectives.at(-1).detail,/Récupérez les secours/);}
function takeKit(w){station(w,'s1-1');stage(w,'s2-0');assert.equal(w.m.pweis.kit,'carried');assert.ok(!w.g.obstacles.some(c=>c.id==='pweis-relief-kit'));}
function finishExtraction(w){stage(w,'s8-0');station(w,'s8-0');stage(w,'extract');auto(w,'extract');hold(w,'extract');assert.equal(w.m.completed,true);assert.equal(w.lines.at(-1),'fin');}
test('N17 fresh entry uses one-shot resume=0, quality reload retains stage and HUD'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory(),h=host('ghju',s,url('ghju','0'));h.start();auto(h,'s0-0');stage(h,'s0-1');h.c.updateHUD();h.quality('balanced');const r=host('ghju',s,h.loc.href);r.start();r.c.updateHUD();console.log(JSON.stringify({before:h.m.stageId,after:r.m.stageId,quality:new URL(r.loc.href).searchParams.get('quality'),resume:new URL(r.loc.href).searchParams.get('resume')}));
 if(BASELINE){stage(r,'s0-0');return;}stage(r,'s0-1');assert.equal(new URL(r.loc.href).searchParams.get('resume'),'1');assert.equal(new URL(r.loc.href).searchParams.get('suit'),'6');assert.equal(r.m.done.length,1);assert.equal(r.marks.get('s0-0'),true);assert.equal(readCampaignCheckpoint(17,'ghju',s).stage,1);
});
test('N17 replay cannot overwrite campaign checkpoint or credit campaign finish'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory();save(s,'lylu',idStage('s8-0'));const original=saved(s,'lylu');const h=host('lylu',s,url('lylu','1','replay'));h.start();
 if(BASELINE){stage(h,'s8-0');finishExtraction(h);assert.equal(saved(s,'lylu'),null);assert.equal(s.getItem('pink-wars-last-cleared'),'17');assert.notEqual(h.debrief[0].record,false);console.log('Replay reused and removed official checkpoint; recorded completion');return;}
 stage(h,'s0-0');assert.deepEqual(saved(s,'lylu'),original);assert.equal(saved(s,'lylu',false).stage,0);
 // A replay at its own final checkpoint still uses the original extraction.
 const p=saved(s,'lylu');s.setItem(ck('lylu',false),JSON.stringify(p));const r=host('lylu',s,url('lylu','1','replay'));r.start();finishExtraction(r);assert.deepEqual(saved(s,'lylu'),original);assert.equal(saved(s,'lylu',false),null);assert.equal(s.getItem('pink-wars-last-cleared'),null);assert.equal(r.debrief[0].record,false);assert.equal(r.debrief[0].game,null);
});
test('N17 resume during prepared relief kit keeps it ready instead of repeating 22s'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory();save(s,'ghju',idStage('s1-1'));const h=host('ghju',s,url('ghju'));h.start();readyKit(h);h.quality('low');const r=host('ghju',s,h.loc.href);r.start();r.c.updateHUD();console.log(JSON.stringify({before:h.m.pweis.kit,after:r.m.pweis.kit,stage:r.m.stageId}));
 if(BASELINE){assert.equal(r.m.pweis.kit,'seated');return;}
 assert.equal(r.m.pweis.kit,'ready');assert.match(r.objectives.at(-1).detail,/Récupérez les secours/);takeKit(r);
});
test('N17 resume after parked relief barrier keeps position and does not ask to push again'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory();save(s,'ghju',idStage('s0-1'));const h=host('ghju',s,url('ghju'));h.start();prepareBar(h);parkBar(h);assert.equal(h.m.hold.total,22);h.quality('balanced');const r=host('ghju',s,h.loc.href);r.start();
 console.log(JSON.stringify({before:h.m.pweis.barrier,after:r.m.pweis.barrier,position:r.m.pweis.x}));if(BASELINE){assert.equal(r.m.pweis.barrier,'locked');return;}
 assert.equal(r.m.pweis.barrier,'parked');assert.equal(r.m.pweis.x,ROAD.parkX);assert.equal(r.g.obstacles.find(o=>o.id==='pweis-relief-barrier').x,ROAD.parkX);assert.equal(r.m.hold,null);station(r,'s0-1');hold(r,'s0-1');stage(r,'s1-0');
});
if(!BASELINE){
 test('N17 boot before ready leaves old checkpoint in place; debug does not change it or investigation',()=>{
  const s=memory();save(s,'lylu',13);const old=saved(s,'lylu');const h=host('lylu',s,url('lylu','0'));h.startBeforeBegin();assert.deepEqual(saved(s,'lylu'),old);assert.equal(h.c.checkpointStarted,false);h.c.begin();assert.equal(saved(s,'lylu').stage,0);
  save(s,'lylu',13);const d=host('lylu',s,url('lylu','0','campaign','&debug=1'));d.start();auto(d,'s0-0');assert.deepEqual(saved(s,'lylu'),old);assert.equal(saved(s,'lylu',false),null);assert.equal(s.getItem(ENQUETE_STORAGE_KEY),null);
 });
 test('N17 resumed partial barrier, actual walking and final parked collision stay in sync',()=>{
  const s=memory();save(s,'ghju',idStage('s0-1'));const h=host('ghju',s,url('ghju'));h.start();
  function walk(w,x,z,y=12){for(let frame=0;frame<1600;frame++){const dx=x-w.g.player.x,dz=z-w.g.player.z,d=Math.hypot(dx,dz);if(d<.13&&Math.abs(w.g.player.elevation-y)<.2)return;
   const yaw=Math.atan2(-dx,-dz);w.g.step(1/60,{x:0,z:-Math.min(1,d*3),yaw,moveYaw:yaw});w.m.update();}assert.fail('path blocked '+JSON.stringify([x,z,w.g.player.x,w.g.player.z,w.g.player.elevation]));}
  walk(h,-145,118.5);walk(h,at('s0-1').face.x,at('s0-1').face.z);h.action();assert.equal(h.m.pweis.barrier,'released');
  walk(h,ROAD.x,ROAD.gripZ);h.action();assert.equal(h.m.pweis.barrier,'pushing');walk(h,ROAD.x-2,ROAD.gripZ);walk(h,ROAD.x-2,ROAD.gripZ+1.15);assert.equal(h.m.pweis.barrier,'released');
  const before=h.m.pweis.x;assert.ok(before<ROAD.x-1.6&&before>ROAD.parkX);
  h.quality('balanced');const r=host('ghju',s,h.loc.href);r.start();assert.equal(r.m.pweis.x,before);assert.equal(r.m.pweis.barrier,'released');
  walk(r,-145,118.5);walk(r,before,ROAD.gripZ);r.action();assert.equal(r.m.pweis.barrier,'pushing');walk(r,ROAD.parkX-.28,ROAD.gripZ);assert.equal(r.m.pweis.barrier,'parked');
  assert.equal(r.g.obstacles.find(o=>o.id==='pweis-relief-barrier').x,ROAD.parkX);walk(r,-145,ROAD.gripZ);walk(r,-145,108);hold(r,'s0-1');stage(r,'s1-0');console.log(JSON.stringify({barrierPartialX:before,parkedX:r.m.pweis.x,exit:[r.g.player.x,r.g.player.z],stage:r.m.stageId}));
 });
 test('N17 delivered aid remains delivered after reload; untouched legacy and corrupt PWEIS states normalize',()=>{
  const s=memory();save(s,'lylu',idStage('s3-1'));let h=host('lylu',s,url('lylu'));h.start();assert.equal(h.m.pweis.kit,'carried');auto(h,'s3-1');h.go(DESTINATION.stand.x,DESTINATION.stand.z,DESTINATION.stand.y);h.clear();h.action();assert.equal(h.m.pweis.kit,'delivered');assert.equal(h.m.hold.total,22);
  h.quality('balanced');const r=host('lylu',s,h.loc.href);r.start();assert.equal(r.m.pweis.kit,'delivered');assert.equal(r.m.hold,null);auto(r,'s3-1');hold(r,'s3-1');stage(r,'s4-0');
  save(s,'ghju',1);const p=saved(s,'ghju');p.pweis={barrier:'parked',x:999,kit:'delivered'};s.setItem(ck('ghju'),JSON.stringify(p));h=host('ghju',s,url('ghju'));h.start();assert.equal(h.m.pweis.barrier,'locked');assert.equal(h.m.pweis.x,ROAD.x);assert.equal(h.m.pweis.kit,'seated');
 });
 test('N17 archived clues read by replay remain shadow-only; actual end-screen replay navigation is non-campaign',()=>{
  const s=memory();save(s,'lylu',idStage('s8-0'));const original=saved(s,'lylu');let h=host('lylu',s,url('lylu','1','replay'));h.start();
  const entry=L.EXPLORATION_LOGS.find(i=>i.log==='maintenance'),terminal=L.terminalPosition(entry);h.go(terminal.x+.5,terminal.z, L.groundSample(terminal.x,terminal.z));assert.equal(h.m.nearInteraction()?.log,'maintenance');h.action();assert.equal(h.c.reading,'maintenance');assert.ok(h.m.reads.includes('maintenance'));assert.equal(s.getItem(ENQUETE_STORAGE_KEY),null);h.c.closeDocument();assert.deepEqual(saved(s,'lylu'),original);
  h=host('lylu',s,url('lylu','1','campaign','&official=1&route=campaign'));h.start();finishExtraction(h);h.click();const q=new URL(h.loc.href).searchParams;assert.equal(q.get('source'),'replay');assert.equal(q.get('resume'),'0');assert.equal(q.get('official'),null);assert.equal(q.get('route'),null);assert.equal(q.get('suit'),'6');
 });
 test('N17 full genuine mission engine with PWEIS in both heroes: all 21 actions and original final radio',()=>{
  for(const hero of ['ghju','lylu']){
   const s=memory(),h=host(hero,s,url(hero,'0'));h.start();let stages=[];
   for(const it of L.INTERACTIONS){stage(h,it.id);stages.push(it.id);
    if(it.id==='s0-1'){prepareBar(h);parkBar(h);hold(h,it.id);}
    else if(it.id==='s1-1'){readyKit(h);takeKit(h);}
    else if(it.id==='s3-1'){auto(h,it.id);assert.equal(h.m.pweis.kit,'carried');h.go(DESTINATION.stand.x,DESTINATION.stand.z,DESTINATION.stand.y);h.clear();h.c.updateHUD();assert.equal(h.m.nearInteraction()?.kind,'pweis-deliver');assert.match(h.$('prompt').textContent,/Déposer les secours/);h.action();hold(h,it.id);}
    else{if(automaticStage(17,it.id))auto(h,it.id);else station(h,it.id,{touch:it.id==='s2-1'});if(L.HOLDS[it.id])hold(h,it.id);}
    assert.ok(h.m.done.includes(it.id),it.id);
   }
   assert.deepEqual(h.m.done,L.INTERACTIONS.map(i=>i.id));assert.equal(h.m.completed,true);assert.equal(h.lines.at(-1),'fin');assert.equal(h.debrief[0].record,true);assert.equal(s.getItem('pink-wars-last-cleared'),'17');assert.equal(saved(s,hero),null);assert.equal(h.m.pweis.kit,'delivered');console.log(JSON.stringify({hero,stages:stages.length,finished:h.m.completed,radio:h.lines.slice(-5),kit:h.m.pweis.kit}));
  }
 });
}
