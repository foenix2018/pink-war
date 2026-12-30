import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m14-layout.js';
import {createM14Mission} from '../dist/m14-mission.js';
import {createConvergenceLift,SHAFT} from '../dist/m14-lift-pweis.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {linesFor,ENDING,LOGS} from '../dist/m14-story.js';
const BASELINE=process.env.PW_REPRODUCE_N14==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau14.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};};
const key=(hero,campaign=true)=>(campaign?'pink-wars-m14-checkpoint-v1-':'pink-wars-preview-m14-checkpoint-v1-')+hero;
const saved=(storage,hero,campaign=true)=>JSON.parse(storage.getItem(key(hero,campaign))||'null');
function seed(storage,hero,stage,campaign=true){storage.setItem(key(hero,campaign),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id)}));}
function host(w,href){
 // Actual page presentation and missionCountdown run unchanged in a VM
 // with observable DOM/audio/render substitutions. No visual/device claim.
 const elements=new Map(),marks=new Map(),objectives=[],partner=[],notice=[],holds=[];
 let camera=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){}}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();return {ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){this.children=args;},append(){}};};
 doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=u};
 const params=new URLSearchParams(loc.search);
 const c=vm.createContext({L,URL,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=u;loc.search=new URL(u).search;}},mission:w.m,game:w.g,characterId:w.hero,lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,done=true)=>marks.set(id,done),setAvailable(){},partner:{sync:(_g,s)=>partner.push(s)},setResearchHold(){},setArchiveHold(){},setNetworkHold:h=>holds.push(h),setRadioHold(){}},
  missionTime:0,shotsFired:0,hits:0,$,document:doc,window:{},setTimeout:()=>0,clearTimeout(){},clock:0,noticeUntil:0,hitUntil:0,cue(){},
  combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v)},reading:null,yaw:0,levelArrow:()=>null,missionCountdown,lastDevices:'',
  completed:()=>w.m.completed,shade:node(),begin(){},running:true,paused:false,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){},openDocument(){},notice:n=>notice.push(n),
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission(', 'function clearVisuals('),slice('function interact(){','function finishMission('),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function retryMissionCheckpoint()','startButton.addEventListener')].join('\n'),c);
 const r1Statement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(r1Statement);
 w.stageHook=(i,s)=>c.showStage(i,s);
 return {c,loc,params,marks,objectives,partner,$,camera:()=>camera,notice,holds,action:(controls)=>{c.controls=controls;vm.runInContext(r1Statement,c);}};
}
function world(hero='ghju',storage=memory(),{campaign=true,physical=true}={}){
 const lift=physical?createConvergenceLift():null,traversal=L.createTraversal({lift}),cols=L.buildCollisions({lift}),g=new ArenaGame(cols,()=>.5,traversal,hero);g.campaignArrivalPolicy=true;const notices=[],stages=[],lines=[],liftFrames=[];let finishes=0,stageHook=null;
 const m=createM14Mission({game:g,characterId:hero,storage,campaign,hooks:{notice:n=>notices.push(n),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},say:n=>lines.push({id:n,lines:linesFor(n,hero)}),lift:s=>liftFrames.push(s),finish:()=>finishes++}});
 const place=(x,z,elevation,grounded=true)=>{Object.assign(g.player,{x,z,elevation:elevation??g.surfaceHeight(x,z),grounded,verticalSpeed:0});m.update();};
 const go=it=>place(it.x,it.z,it.y);
 const tick=(s,clear=false)=>{for(let i=0;i<Math.round(s*10);i++){g.time+=.1;if(clear)g.enemies.length=0;m.update();}};
 return {g,m,lift,notices,stages,lines,liftFrames,storage,hero,campaign,place,go,tick,finishes:()=>finishes,cp:()=>saved(storage,hero,campaign),set stageHook(f){stageHook=f;}};
}
function arrive(w,stage){const it=L.INTERACTIONS[stage];w.go(it.zoneAnchor??it);return it;}
function clear(w){w.g.enemies.length=0;w.m.update();}
function controls(button=5){const input=createPinkWarsInput(),p={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))},keys=new Set();input.read(.1,keys,[p],{focused:true});p.buttons[button]={pressed:true,value:1,touched:true};const r=input.read(.1,keys,[p],{focused:true});assert.equal(r.interact,button===5);return r;}
function start(w,a){a.c.startMission();w.g.invulnerable=1e9;}
const url=(hero,resume,campaign=true)=>'https://pink-war.vercel.app/niveau14.html?character='+hero+'&source=campaign&quality=balanced&renderer=webgl&suit=6'+(campaign?'':'&aerial=1')+(resume===null?'':'&resume='+resume);
const sayCount=(w,id)=>w.lines.filter(l=>l.id===id).length;
function walk(w,point,{update=true,frames=4600}={}){
 let steps=0;
 for(;steps<frames;steps++){
  const p=w.g.player,dx=point.x-p.x,dz=point.z-p.z,dist=Math.hypot(dx,dz);
  if(dist<.27&&Math.abs(p.elevation-point.y)<.27)return steps;
  const yaw=Math.atan2(-dx,-dz);
  w.g.step(1/60,{x:0,z:-Math.min(1,dist*2.7),yaw,moveYaw:yaw});
  if(update){w.g.enemies.length=0;w.m.update();}
 }
 assert.fail('unreached '+JSON.stringify(point)+' at '+JSON.stringify({x:w.g.player.x,z:w.g.player.z,y:w.g.player.elevation,stage:w.m.stageId}));
}
function waitReal(w,seconds,{moving=false,untilLanded=false}={}){
 for(let f=0;f<Math.round(seconds*30);f++){
  w.g.step(1/30,moving?{x:0,z:-1,yaw:-Math.PI/2,moveYaw:-Math.PI/2}:{});
  w.g.enemies.length=0;w.m.update();if(untilLanded&&w.lift.mode==='upper')return;
 }
}

test('actual N14 new start, organic progression and quality reload'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',13);seed(storage,'lylu',17);seed(storage,'ghju',5,false);
 const w=world('ghju',storage),a=host(w,url('ghju','0'));start(w,a);
 assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(w.lift.mode,'lower');assert.equal(saved(storage,'lylu').stage,17);
 arrive(w,0);clear(w);assert.equal(w.m.stageId,'scan');
 const it=arrive(w,1);clear(w);assert.equal(w.m.stageId,'scan');a.action(controls());assert.equal(w.m.hold.total,18);w.tick(18.2,true);assert.equal(w.m.stageId,'admin');assert.equal(w.cp().stage,2);
 const next=missionQualityURL(a.loc.href,'high'),re=world('ghju',storage),h=host(re,next);start(re,h);
 const q=new URL(next).searchParams;
 assert.equal(q.get('quality'),'high');for(const [k,v] of [['renderer','webgl'],['suit','6'],['character','ghju'],['source','campaign']])assert.equal(q.get(k),v);
 if(BASELINE){assert.equal(q.get('resume'),'0');assert.equal(re.m.stage,0);assert.equal(re.cp().stage,0);console.log(JSON.stringify({organicStageBeforeReload:2,resumeAfterQuality:q.get('resume'),actualStageAfterReload:re.m.stage,checkpointLost:true}));return;}
 assert.equal(q.get('resume'),'1');assert.equal(re.m.stage,2);assert.equal(re.cp().stage,2);assert.deepEqual(re.m.done,['access','scan']);assert.equal(h.camera(),L.STAGES[2].checkpoint);assert.equal(h.marks.get('access'),true);assert.equal(h.marks.get('scan'),true);assert.equal(h.marks.get('admin'),false);assert.equal(h.partner.at(-1),2);
 assert.equal(saved(storage,'lylu').stage,17);assert.equal(saved(storage,'ghju',false).stage,5);console.log(JSON.stringify({organicStageBeforeReload:2,resumeAfterQuality:q.get('resume'),actualStageAfterReload:re.m.stage,checkpointLost:false}));
});
test('actual N14 optical contact cancellation does not announce neutralization'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',9);const w=world('ghju',storage),a=host(w,url('ghju','1'));start(w,a);
 const it=arrive(w,9);clear(w);assert.equal(it.id,'lock-a');assert.equal(w.m.nearInteraction()?.id,'lock-a');a.c.updateHUD();assert.match(a.$('prompt').textContent,/F \/ R1/);
 a.action(controls(11));assert.equal(w.m.hold,null);
 a.action(controls());assert.equal(w.m.hold.total,15);a.c.updateHUD();
 const early=sayCount(w,'lock-a');assert.equal(early,BASELINE?1:0);
 if(BASELINE)assert.match(w.lines.find(l=>l.id==='lock-a').lines[0].text,/neutralisé/);
 else{assert.equal(w.m.hold.contactRemaining,2.5);assert.equal(w.m.hold.contactEstablished,false);assert.match(a.$('hint').textContent,/2,5 s/);assert.match(a.objectives.at(-1).detail,/RESTEZ AU TERMINAL/);assert.match(a.$('timer').getAttribute('aria-label'),/^RELAIS OPTIQUE · A : 00:15/);}
 const status=a.objectives.at(-1).detail;
 w.tick(1,true);w.place(it.x,it.z+2.6,it.y);assert.equal(w.m.hold,null);assert.equal(w.m.stage,9);assert.equal(w.cp().stage,9);assert.equal(w.m.done.includes('lock-a'),false);assert.ok(w.notices.some(n=>n.includes('LIAISON OPTIQUE INTERROMPUE')));
 console.log(JSON.stringify({lock:'lock-a',neutralizedMessageBeforeSuccess:early,stageAfterCancel:w.m.stage,done:false,hud:status}));
 if(BASELINE)return;
 a.c.retryMissionCheckpoint();assert.equal(w.m.hold,null);assert.equal(a.marks.get('lock-a'),false);assert.equal(sayCount(w,'lock-a'),0);
 for(let i=9;i<=11;i++){
  const goal=arrive(w,i);clear(w);w.go(goal);a.action(controls());assert.equal(w.m.hold.total,15);assert.equal(sayCount(w,goal.id),0);
  w.tick(2.4,true);assert.equal(w.m.hold.contactEstablished,false);w.tick(.2,true);assert.equal(w.m.hold.contactEstablished,true);a.c.updateHUD();assert.match(a.objectives.at(-1).detail,/STABILISÉE/);
  w.place(goal.x,goal.z+2.6,goal.y);assert.ok(w.m.hold);w.tick(12,true);assert.equal(w.m.stage,i);w.tick(.6,true);assert.equal(w.m.stage,i+1);assert.equal(sayCount(w,goal.id),1);assert.equal(w.m.done.includes(goal.id),true);assert.equal(w.cp().stage,i+1);
  a.c.updateHUD();assert.equal(a.marks.get(goal.id),true);
 }
 assert.equal(w.m.stageId,'lift');assert.equal(w.lift.mode,'lower');
});

if(!BASELINE){
 test('actual N14 physical cabin, gate collision, safe abort, checkpoint at upper bridge',()=>{
  const storage=memory();seed(storage,'lylu',12);const w=world('lylu',storage),a=host(w,url('lylu','1'));start(w,a);
  assert.equal(w.m.stageId,'lift');assert.equal(w.lift.mode,'lower');assert.equal(w.g.player.elevation,44);
  assert.match(a.$('hint').textContent,/cabine au niveau 44 m/);
  w.place(SHAFT.x,SHAFT.z,68);assert.equal(w.m.nearInteraction(),null);a.action(controls());assert.equal(w.m.hold,null);
  a.c.retryMissionCheckpoint();assert.equal(w.lift.mode,'lower');
  let walking=0;for(const p of L.GUIDES[12].slice(1))walking+=walk(w,p);assert.ok(walking>0);
  assert.equal(w.m.nearInteraction()?.id,'lift');a.c.updateHUD();assert.match(a.$('prompt').textContent,/F \/ R1/);a.action(controls(11));assert.equal(w.lift.moving,false);
  a.action(controls());assert.equal(w.lift.moving,true);assert.equal(w.m.hold.total,12);assert.equal(w.m.lift.cabinClosed,true);
  waitReal(w,2);assert.ok(w.lift.y>44&&w.lift.y<68);assert.ok(Math.abs(w.g.player.elevation-w.lift.y)<.35);
  a.c.updateHUD();assert.match(a.objectives.at(-1).detail,/ASCENSEUR · .* \/ 68 M/);assert.match(a.$('timer').getAttribute('aria-label'),/ASCENSEUR · MONTÉE 44 → 68 M/);
  assert.ok(w.g.obstacles.filter(o=>o.kind==='m14-cabin-gate').every(o=>o.height>4&&Math.abs(o.y-w.lift.y)<.01));
  // Try walking across the real closed x gate while moving. The player
  // must remain inside, and a forced escape then proves the abort recovery.
  waitReal(w,2,{moving:true});assert.equal(w.lift.moving,true);assert.ok(Math.abs(w.g.player.x-SHAFT.x)<4.13);assert.equal(w.cp().stage,12);
  w.place(SHAFT.x+4.8,SHAFT.z,w.lift.y);assert.equal(w.m.stageId,'lift');assert.equal(w.m.hold,null);assert.equal(w.lift.mode,'lower');assert.equal(w.g.player.elevation,44);assert.equal(w.cp().stage,12);assert.ok(w.notices.some(n=>n.includes('RETOUR SÉCURISÉ')));
  // Fresh host from the same incomplete checkpoint must never resume midway
  // up the shaft. Its normal authored lower route remains usable.
  const re=world('lylu',storage),h=host(re,missionQualityURL(a.loc.href,'high'));start(re,h);assert.equal(re.m.stageId,'lift');assert.equal(re.lift.y,44);assert.equal(re.m.hold,null);
  for(const p of L.GUIDES[12].slice(1))walking+=walk(re,p);h.action(controls());assert.equal(re.lift.moving,true);waitReal(re,6);assert.ok(Math.abs(re.lift.y-56)<.3);waitReal(re,6.1,{untilLanded:true});
  assert.equal(re.lift.mode,'upper');assert.equal(re.g.player.elevation,68);assert.ok(re.m.done.includes('lift'));assert.equal(re.cp().stage,13);
  assert.ok(re.g.obstacles.filter(o=>o.kind==='m14-upper-gate').every(o=>o.height<.01&&o.y<-900));
  const top=world('lylu',storage),t=host(top,url('lylu','1'));start(top,t);assert.equal(top.m.stageId,'arrival');assert.equal(top.lift.y,68);assert.equal(top.g.player.elevation,68);assert.equal(t.marks.get('lift'),true);assert.equal(t.camera(),L.STAGES[13].checkpoint);
  // Real engine walk across the upper ring and bridge towards PINK.
  top.m.update();clear(top);assert.equal(top.m.stageId,'pink');let upperSteps=0;for(const x of [44,50,67,86])upperSteps+=walk(top,{x,z:SHAFT.z,y:68});assert.ok(upperSteps>0);assert.ok(top.g.player.x>85.5&&Math.abs(top.g.player.elevation-68)<.15);
  console.log(JSON.stringify({lowerMovementFrames:walking,upperMovementFrames:upperSteps,liftLow:44,liftMid:56,liftHigh:68,abortedSafe:true,upperCheckpoint:13}));
 });
 test('actual N14 all 22 stage validations with physical lift and unchanged holds',()=>{
  const storage=memory(),w=world('ghju',storage),a=host(w,url('ghju','1'));start(w,a);
  for(let i=0;i<L.INTERACTIONS.length;i++){
   const it=L.INTERACTIONS[i];assert.equal(w.m.stage,i,it.id);arrive(w,i);clear(w);
   if(w.m.stage===i&&!automaticStage(14,it.id)){w.go(it);a.action(controls());}
   const duration=stageCycleSeconds(14,it.id,L.HOLDS[it.id]??0);
   if(it.id==='lift'){assert.equal(w.lift.moving,true);w.tick(12.2,true);assert.equal(w.lift.y,68);}
   else if(w.m.stage===i){if(duration)assert.equal(w.m.hold.total,duration);w.tick(duration+.3,true);}
   assert.equal(w.m.stage,i+1,it.id+': '+JSON.stringify(w.m.hold));assert.ok(w.m.done.includes(it.id));
   if(!w.m.completed)assert.equal(w.cp().stage,i+1);
   a.c.updateHUD();assert.equal(a.marks.get(it.id),true);
  }
  assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);
  // actual finish UI and its callback force a real replay even with a
  // stale injected checkpoint, without touching the other scope/hero.
  let click,debriefLevel=null;const startButton={textContent:'',disabled:false,addEventListener:(_name,fn)=>click=fn};
  Object.assign(a.c,{ambience:null,cityBed:null,localStorage:storage,ENDING,LOGS,startButton,status:{},started:true,addHideoutDebrief:(_parent,options)=>{debriefLevel=options.level;return{href:'./planque.html'};}});
  vm.runInContext(slice('function finishMission(){','function missionLost()')+'\n'+slice("startButton.addEventListener('click'", "$('doc-close')"),a.c);
  a.c.finishMission();assert.equal(startButton.textContent,'REJOUER LE NIVEAU 14 →');assert.equal(debriefLevel,14);assert.equal(storage.getItem('pink-wars-last-cleared'),'14');
  seed(storage,'ghju',13);seed(storage,'lylu',5);seed(storage,'ghju',4,false);click();assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(w.lift.y,44);assert.equal(saved(storage,'lylu').stage,5);assert.equal(saved(storage,'ghju',false).stage,4);
  assert.match(page,/onInteract:\(\)=>interact\(\)/);assert.match(page,/kind==='interact'\)interact\(\)/);assert.match(read('niveau14.html'),/niveau14\.js\?v=.*checkpoint-optique-1/);
  assert.match(page,/if\(art.physicalLift\)\{traversal=L.createTraversal\(\{lift:createConvergenceLift\(\)\}\)/);
 });
}
