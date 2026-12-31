import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import * as L from '../dist/m10-layout.js';
import {createM10Mission} from '../dist/m10-mission.js';
import {BASTION_ARENA} from '../dist/m10-bastion-arena.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {ENDING,LOGS} from '../dist/m10-story.js';
const BASELINE=process.env.PW_REPRODUCE_N10==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau10.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};};
const key=hero=>'pink-wars-m10-checkpoint-v1-'+hero;
const saved=(storage,hero)=>JSON.parse(storage.getItem(key(hero))||'null');
function seed(storage,hero,stage,extra={}){storage.setItem(key(hero),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),...extra}));}
const arch=L.STAGE_INDEX.archives,conf=L.STAGE_INDEX.confinement,extract=L.STAGE_INDEX.extraction;
const url=(hero,resume,renderer='webgl')=>'https://pink-war.vercel.app/niveau10.html?character='+hero+'&source=campaign&quality=high&renderer='+renderer+'&creator=play&suit=6&autostart=1'+(resume===null?'':'&resume='+resume);
function world(hero='ghju',storage=memory()){
 const t=L.createTraversal();t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const g=new ArenaGame(L.buildCollisions(),()=>.5,t,hero);const notices=[],stages=[],lines=[],doors=new Map();let stageHook=null,finishes=0;
 const m=createM10Mission({game:g,characterId:hero,storage,hooks:{notice:n=>notices.push(n),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},say:n=>lines.push(n),setDoor:(id,on)=>doors.set(id,on),finish:()=>finishes++}});
 const go=it=>{Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y??g.surfaceHeight(it.x,it.z),grounded:true,verticalSpeed:0});m.update();};
 const tick=(s,clear=false,stop=null)=>{for(let i=0;i<Math.round(s*10);i++){g.time+=.1;if(clear)g.enemies.length=0;m.update();if(stop!==null&&m.stage!==stop)break;}};
 return {g,m,storage,hero,notices,stages,lines,doors,go,tick,finishes:()=>finishes,cp:()=>saved(storage,hero),set stageHook(f){stageHook=f;}};
}
function host(w,href){
 // Actual page functions; observable DOM/render/audio outputs (no browser/GPU).
 const elements=new Map(),marks=new Map(),objectives=[],guides=[],partner=[],events=new Map(),notice=[];let camera=null,debriefLevel=null,click=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){}},append(){}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();const n={ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){n.children=args;},append(){},querySelector(){return node();},parentElement:{},addEventListener:(name,fn)=>events.set(name,fn)};return n;};
 doc.createElement=node;const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=u,replace:u=>loc.href=u,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};const keys=new Set();const noop=()=>{};
 const c=vm.createContext({L,URL,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=u;loc.search=new URL(u).search;}},mission:w.m,game:w.g,characterId:w.hero,lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,done=true)=>marks.set(id,done),setAvailable(){},resetKessler(){},partner:{sync:(_g,s)=>partner.push(s)}},helixVigie:{reset(){}},preloadBastion(){},low:()=>false,missionTime:0,shotsFired:0,hits:0,$,document:doc,window:{addEventListener(){}},navigator:{getGamepads:()=>[pad]},setTimeout:()=>0,clearTimeout(){},clock:0,noticeUntil:0,hitUntil:0,cue(){},console:{error(){}},
  combatHud:{update(){},reset(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),isOpen:false},reading:null,yaw:0,levelArrow:items=>{guides.push(items);return null;},missionCountdown,lastDevices:'',skillMenu:null,
  completed:()=>w.m.completed,shade:node(),running:false,paused:false,recovering:false,started:true,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){},openDocument(){},notice:n=>notice.push(n),
  startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},status:{},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,w.storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:{},reset(){},state:{}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,
  lastClues:[],ambience:null,cityBed:null,heroAudio:{stop(){}},resetFPSCameraMotion:noop,resetShoulderBoom:noop,resetCampaignHeroMotion:noop,pauseMenu:{show(){},hide(){}},camera:{},localStorage:w.storage,ENDING,LOGS,addHideoutDebrief:(_parent,options)=>{debriefLevel=options.level;return{href:'./planque.html'};}
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission(', 'function clearVisuals('),slice('function interact(){','// Poste de recherche :'),slice('function syncDevices(){','function missionLost()'),slice('let pilotPanel=null','// ---------- Simulation tick ----------'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function pauseMission(){','async function boot()'),slice('function begin(){',"$('doc-close')"),slice('function onRenderFailure(error){','function resize()'),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'")),slice('function gameTick(dt){',' const sensitivity=aimSensitivity')+'\n return;\n}'].join('\n'),c);
 w.stageHook=(i,s)=>c.showStage(i,s);
 const actionStatement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(actionStatement);
 const control=(button)=>{pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});if(button!==null)pad.buttons[button]={pressed:true,value:1,touched:true};return controller.read(.07,keys,[pad],{focused:true});};
 function action(button=5){c.controls=control(button);assert.equal(c.controls.interact,button===5);vm.runInContext(actionStatement,c);}
 function pilotR1(){pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[5]={pressed:true,value:1,touched:true};c.gameTick(.07);}
 return {c,loc,params,marks,objectives,partner,$,camera:()=>camera,notice,guides,action,pilotR1,click:()=>click(),panel:()=>vm.runInContext('pilotPanel',c),quality:v=>{c.quality.value=v;events.get('change')();},debrief:()=>debriefLevel};
}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
function clear(w){w.m.update();w.g.enemies.length=0;w.m.update();}
function reach(w,stage,a){assert.equal(w.m.stage,stage);const it=L.INTERACTIONS[stage];w.go(it);clear(w);if(w.m.stage===stage&&!w.m.hold&&!automaticStage(10,it.id))a.action();return it;}
function dock(w){assert.ok(w.m.pilot);for(let i=0;i<120;i++)w.m.steer(1,0,1/60);for(let i=0;i<85;i++)w.m.steer(0,-1,1/60);assert.equal(w.m.pilot,null);assert.equal(w.m.hold.name,'archives');}
function walk(w,points){const p=w.g.player;let n=0;for(const end of points){const dx=end[0]-p.x,dz=end[1]-p.z,steps=Math.ceil(Math.hypot(dx,dz)/.065);for(let j=0;j<steps;j++){moveInArena(p,dx/steps,dz/steps,.55,w.g.obstacles);p.elevation=w.g.surfaceHeight(p.x,p.z);n++;}assert.ok(Math.hypot(p.x-end[0],p.z-end[1])<.17,'physical target '+end+' actual '+[p.x,p.z]);assert.equal(p.elevation,12);}return n;}

test('N10 native initial fresh launch, quality reload, and checkpoint doors'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',arch);seed(storage,'lylu',conf);const w=world('ghju',storage),a=host(w,url('ghju','0','webgpu'));a.c.startMission();assert.equal(w.m.stage,0);assert.equal(new URL(a.loc.href).searchParams.get('resume'),'0');a.c.begin();w.g.invulnerable=1e9;
 reach(w,0,a);assert.equal(w.m.stage,1);reach(w,1,a);assert.equal(w.m.stage,2);assert.equal(w.cp().stage,2);assert.ok(w.doors.get('access'));a.quality('balanced');
 const q=new URL(a.loc.href),r=world('ghju',storage),h=host(r,q.href);start(r,h);
 if(BASELINE){assert.equal(q.searchParams.get('resume'),'0');assert.equal(r.m.stage,0);console.log(JSON.stringify({checkpointBefore:2,launchAfterQuality:q.searchParams.get('resume'),checkpointAfter:r.m.stage,lost:true}));return;}
 assert.equal(q.searchParams.get('resume'),'1');for(const [k,v] of [['renderer','webgpu'],['quality','balanced'],['suit','6'],['character','ghju'],['source','campaign'],['creator','play']])assert.equal(q.searchParams.get(k),v);
 assert.equal(r.m.stage,2);assert.equal(r.cp().stage,2);assert.ok(r.doors.get('access'));assert.equal(r.g.obstacles.some(b=>b.doorId==='access'),false);assert.equal(h.marks.get('access'),true);assert.equal(h.marks.get('esplanade'),true);assert.equal(h.camera().id,'security');assert.equal(h.partner.at(-1),2);assert.equal(saved(storage,'lylu').stage,conf);
 h.c.onRenderFailure(new Error('WebGPU lost'));assert.equal(new URL(h.loc.href).searchParams.get('renderer'),'webgl');assert.equal(new URL(h.loc.href).searchParams.get('resume'),'1');const re=world('ghju',storage);start(re,host(re,h.loc.href));assert.equal(re.m.stage,2);assert.deepEqual(re.m.done,['access','esplanade']);
 console.log(JSON.stringify({checkpointBefore:2,launchAfterQuality:q.searchParams.get('resume'),checkpointAfter:re.m.stage,lost:false,rendererRecovery:true}));
});
test('N10 real archive pilot R1, telemetry, pause, and destination'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'lylu',arch);const w=world('lylu',storage),a=host(w,url('lylu','1'));start(w,a);assert.ok(w.doors.get('archives'));const steps=walk(w,[[0,-55.5],[20,-55.5],[20,-61],[20,-68.3]]);clear(w);assert.equal(w.m.nearInteraction()?.id,'archives');a.action(11);assert.equal(w.m.pilot,null);a.action();assert.ok(w.m.pilot);a.c.updateHUD();
 if(BASELINE){assert.match(a.$('prompt').textContent,/Copier les archives/);assert.equal(a.objectives.at(-1).guided,true);a.c.pauseMission();assert.equal(a.panel().hidden,false);console.log(JSON.stringify({physicalSteps:steps,prompt:a.$('prompt').textContent,wrongAction:true,telemetryOverPause:true}));return;}
 assert.match(a.$('prompt').textContent,/F \/ R1 · Rappeler la sphère/);assert.equal(a.objectives.at(-1).guided,false);assert.equal(a.objectives.at(-1).guidance,null);assert.match(a.objectives.at(-1).detail,/PILOTAGE/);assert.equal(a.panel().hidden,false);
 a.c.pauseMission();assert.equal(a.panel().hidden,true);assert.ok(w.m.pilot);a.c.unpauseMission();assert.equal(a.panel().hidden,false);w.m.steer(1,0,1/60);a.pilotR1();assert.equal(w.m.pilot,null);assert.equal(a.panel().hidden,true);assert.match(a.$('prompt').textContent,/Copier les archives/);
 a.action();dock(w);a.c.pilotDisplay(w.m.pilot);a.c.updateHUD();assert.equal(a.$('prompt').style.display,'none');assert.equal(a.objectives.at(-1).guided,false);assert.match(a.objectives.at(-1).detail,/COPIE EN COURS/);assert.match(a.$('timer').getAttribute('aria-label'),/^COPIE DES ARCHIVES/);assert.equal(w.m.hold.total,12);
 const st=walk(w,[[20,-61],[20,-55.5]]);w.tick(12.2,true,arch);assert.equal(w.m.stage,conf);assert.ok(w.m.done.includes('archives'));assert.ok(w.lines.includes('capture'));const next=world('lylu',storage),h=host(next,url('lylu','1'));start(next,h);assert.equal(next.m.stage,conf);assert.ok(next.m.done.includes('archives'));assert.ok(next.doors.get('archives'));assert.equal(h.marks.get('archives'),true);assert.ok(!next.doors.get('evacuation'));
 h.c.retryMissionCheckpoint();assert.equal(next.m.stage,conf);assert.equal(h.marks.get('archives'),true);assert.equal(h.partner.at(-1),conf);
 console.log(JSON.stringify({physicalSteps:steps+st,wrongAction:false,telemetryOverPause:false,archiveDockAndRemoteTransfer:true,stageAfterReload:next.m.stage}));
});
if(!BASELINE){
 test('N10 complete real objectives, physical lock, campaign end title and replay',()=>{
  const storage=memory(),w=world('ghju',storage),a=host(w,url('ghju','0'));start(w,a);
  for(let i=0;i<extract;i++){const it=reach(w,i,a);if(it.id==='archives'){dock(w);a.c.pilotDisplay(null);}if(w.m.hold){assert.equal(w.m.hold.total,stageCycleSeconds(10,it.id,L.HOLDS[it.id]));w.tick(w.m.hold.total+.2,true,i);}assert.equal(w.m.stage,i+1,it.id);a.c.updateHUD();assert.equal(a.marks.get(it.id),true);}
  assert.ok(w.doors.get('evacuation'));const lock=BASTION_ARENA.door.id;assert.ok(w.doors.get(lock));w.go(BASTION_ARENA.retry);assert.equal(w.m.arenaStarted,true);assert.equal(w.doors.get(lock),false);const boss=w.g.enemies.find(e=>e.bastionRx);assert.ok(boss);boss.hp=0;w.m.update();assert.ok(w.m.bossDefeated);assert.ok(w.doors.get(lock));assert.equal(w.cp().bossDefeated,true);
  a.c.retryMissionCheckpoint();assert.equal(w.g.player.x,BASTION_ARENA.returnPoint.x);assert.equal(w.g.player.z,BASTION_ARENA.returnPoint.z);assert.ok(w.doors.get(lock));w.go(L.INTERACTIONS[extract]);assert.ok(w.m.hold);w.tick(w.m.hold.total+.2,true,extract);assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);
  a.c.finishMission();assert.equal(a.$('panel-title').innerHTML,'La Couronne <em>HELIX</em>');assert.equal(a.debrief(),10);assert.equal(storage.getItem('pink-wars-last-cleared'),'10');assert.equal(a.c.startButton.textContent,'REJOUER LE NIVEAU 10 →');seed(storage,'ghju',arch);seed(storage,'lylu',conf);a.click();assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(saved(storage,'lylu').stage,conf);assert.equal(w.doors.get('access'),false);
  assert.match(page,/onInteract:\(\)=>interact\(\)/);assert.match(page,/kind==='interact'\)interact\(\)/);assert.match(read('niveau10.html'),/niveau10\.js\?v=.*checkpoint-archives-1/);
 });
}
