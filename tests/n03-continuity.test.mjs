import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import {reconstructionOpening as L,reconstructionTarget} from '../dist/m03-reconstruction-layout.js';
import {createM03Mission} from '../dist/m03-mission.js';
import {sectorTraversal,sectorObstacles} from '../dist/m03-nuit-world.js';
import * as CP from '../dist/m03-reconstruction-save.js';
import {m03NextChapterURL} from '../dist/m03-reconstruction-campaign.js';
import {m02bisShadowStorage} from '../dist/m02bis-handoff.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {missionCycleRedirect} from '../dist/refuge-mission-entry.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {ENDING,LOGS,linesFor,logFor} from '../dist/m03-story.js';
const BASELINE=process.env.PW_REPRODUCE_N03==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau3.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),dump:()=>[...data.entries()]};};
const S=L.STAGE_INDEX,at=id=>L.INTERACTIONS.find(i=>i.id===id);
const seed=(s,hero,id)=>{
 const stage=S[id],done=[['alimentation',2],['kit',4],['verin',6],['cellules',7],['cellule',8],['balise',11],['transfo',12],['chaine',13],['barriere',14],['accrochage',16],['treuil',16],['arrimage',18]].filter(v=>stage>=v[1]).map(v=>v[0]),opened=[['cellule',8],['barriere',14],['remorque',16]].filter(v=>stage>=v[1]).map(v=>v[0]),reads=[['dossier',3],['manifeste',5],['relais',10],['balise',11]].filter(v=>stage>=v[1]).map(v=>v[0]);
 const p={stage,stageId:id,done,opened,reads,said:[]};CP.writeM03ReconstructionSave(hero,p,s);return CP.readM03ReconstructionSave(hero,s);
};
const url=(hero,source='campaign',extra='')=>'https://pink-war.vercel.app/niveau3.html?source='+source+'&character='+hero+'&suit=6&quality=high&autostart=1&renderer=webgl&resume=1'+extra;
const base=sectorObstacles(),traversal=sectorTraversal();
function host(hero,storage,href,{session=memory(),firstRender=()=>{}}={}){
 const g=new ArenaGame(base,()=>.44,traversal,hero);g.configureWeaponAccess({mode:'campaign',level:3});g.enableArmorShield();g.enableProjectedShields();
 const elements=new Map(),marks=new Map(),events=new Map(),debrief=[],objectives=[],guides=[],notices=[],lines=[],doors=new Map(),power=new Map(),timers=[];let click=null,cam=null,cines=0;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){},toggle(){}},append(){}},exitPointerLock(){},createTextNode:t=>t};
 const node=()=>{const attrs=new Map(),classes=new Set();return {ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add:k=>classes.add(k),remove:k=>classes.delete(k),contains:k=>classes.has(k)},parentElement:{querySelector:()=>null,classList:{remove(){}}},append(){},querySelector(){return null;},closest(){return null;},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){this.children=args;},addEventListener:(name,fn)=>events.set(name,fn)};};doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=new URL(u,loc.href).href,replace:u=>loc.href=new URL(u,loc.href).href,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};
 const keys=new Set();
 const c=vm.createContext({L,URL,URLSearchParams,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=new URL(u,loc.href).href;loc.search=new URL(loc.href).search;}},game:g,characterId:hero,activeQuality:'high',localStorage:storage,sessionStorage:session,choice:null,createM03Mission,
  // Baseline imports use browser global storage; wrappers reproduce it explicitly in Node.
  ...CP,readM03ReconstructionSave:(hero,store=storage,official=true)=>CP.readM03ReconstructionSave(hero,store,official),writeM03ReconstructionSave:(hero,p,store=storage,official=true)=>CP.writeM03ReconstructionSave(hero,p,store,official),m03RestartIsAuthorized:(hero,token,store=session)=>CP.m03RestartIsAuthorized(hero,token,store),completeM03Restart:(hero,token,store=session,saves=storage,official=true)=>CP.completeM03Restart(hero,token,store,saves,official),
  readDurableM03Save:CP.readM03ReconstructionSave,writeDurableM03Save:CP.writeM03ReconstructionSave,completeDurableM03Restart:(hero,token,store=session,saves=storage,campaign=true)=>CP.completeM03Restart(hero,token,store,saves,campaign),m02bisShadowStorage,inspectMission:false,
  playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,on=true)=>marks.set(id,on),setAvailable(){},setMovable:(id,on)=>doors.set(id,on),setPower:(id,on)=>power.set(id,on),collapse:{restore(){}},update(){}},
  $,missionTime:0,shotsFired:0,hits:0,clock:0,noticeUntil:0,document:doc,window:{},setTimeout:(fn,delay)=>{timers.push({fn,delay});return timers.length;},clearTimeout(){},cue(){},console:{error(){},warn(){}},reading:null,yaw:0,combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),reset(){}},levelArrow:(...args)=>{guides.push(args[0]);return null;},arrowGuidance:()=>({}),missionCountdown,lastDevices:'',
  completed:()=>c.mission.completed,shade:node(),running:false,paused:false,recovering:false,loadingCheckpoint:false,reconstruction:true,started:true,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},notice:n=>notices.push(n),status:{},startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:node(),reset(){}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,ambience:null,cityBed:null,navigator:{getGamepads:()=>[pad]},skillMenu:null,
  LOGS,ENDING,linesFor,logFor,addHideoutDebrief:(_parent,options)=>{debrief.push(options);return node();},clearHideoutDebrief(){},boot(){},T:{},scene:{},camera:{},playerRig:null,companion:null,weapon:{visible:true},collisions:g.obstacles,
  lookFrom:p=>cam=p,clearVisuals(){},say:id=>{lines.push(id);c.subtitles.push(id);},missionLost(){},floorSensors:null,base,traversal,m03NextChapterURL,missionReturnURL:()=>null,GAME_VERSION:'test',
  reconstructionTarget,createM03Guidance:()=>({waypoint:()=>null}),m03Target:()=>null,blackout:{zone:null,render:async()=>firstRender(c)},snapCamera(){},updateLamp(){},renderer:{},lamp:null,lampOn:false,defenses:null,
  playEndCinematic:opts=>{cines++;return {opts,update(){},skip(){opts.onDone();}};}
 });
 const config=page.includes('const durable=')?slice('const durable=','const choice='):'';
 vm.runInContext([config,slice('function showStage(index,s)','const subtitles='),slice('function openDocument(id){','// ---------- World ----------'),slice('function startMission','function clearVisuals'),slice('function interact(){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'")),'async function launch(){'+slice('  const token=reconstruction?', '  try{filmLook=')+'}'].join('\n'),c);
 vm.runInContext(slice('mission=createM03Mission(', '\n game.campaignVisualCover').trim(),c);
 const m=c.mission;
 c.recovery={surveiller:(_canvas,{sauver})=>c.recoverySave=sauver};c.onRenderFailure=()=>{};
 vm.runInContext(page.split('\n').find(x=>x.includes('recovery.surveiller(canvas')),c);
 const go=(x,z,y=traversal.height(x,z,0))=>{Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});m.update(.016);};
 const clear=()=>{g.enemies.length=0;m.update(.016);};
 const advanceTime=secs=>{g.time+=secs;m.update(.016);clear();m.update(.016);};
 const tickReading=slice('function gameTick(dt){',' if(controls.companion)')+'\n return;\n}';vm.runInContext(tickReading,c);
 const frameGuard=page.match(/if\((running(?:\|\|reading)?)\)try\{gameTick\(dt\);\}/);assert.ok(frameGuard);
 const padPress=()=>{pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[5]={pressed:true,value:1,touched:true};};
 const action=()=>{padPress();c.controls=controller.read(.07,keys,[pad],{focused:true});assert.equal(c.controls.interact,true);vm.runInContext('if(controls.interact){if(blackout.zone&&!mission?.nearInteraction?.())toggleLamp();else interact();}',c);};
 const actionFrame=()=>{padPress();c.dt=.07;vm.runInContext('if('+frameGuard[1]+')gameTick(dt);',c);};
 const endTimer=()=>{const i=timers.findIndex(t=>t.delay===700||t.delay===300);assert.ok(i>=0);timers.splice(i,1)[0].fn();};
 return {c,g,m,loc,params,storage,marks,objectives,notices,guides,debrief,lines,doors,power,go,clear,advanceTime,action,actionFrame,$,cam:()=>cam,click:()=>click(),cinematics:()=>cines,skipCine:()=>vm.runInContext("endCine.skip()",c),endTimer,quality:v=>{c.quality.value=v;events.get('change')();},async start(){await c.launch();c.begin();g.invulnerable=1e9;}};
}
function stage(w,id){assert.equal(w.m.stageId,id);}
function use(w,id,{x,z,y,touch=false}={}){
 const i=at(id);w.go(x??i.x,z??i.z,y??(i.y||0));w.clear();w.c.updateHUD();assert.equal(w.m.nearInteraction()?.id,id,id);assert.match(w.$('prompt').textContent,/F \/ R1 · /);touch?w.c.interact():w.action();
}
function finishReg(w){stage(w,'regulation');use(w,'regulation',{x:5.52,z:-189.82,y:1.034});assert.equal(w.m.completed,true);assert.equal(w.c.reading,'regulation');}
const storageCP=(s,hero)=>CP.readM03ReconstructionSave(hero,s);
test('N3 pause-restart consumed only once; quality switch resumes new checkpoint'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const s=memory();seed(s,'ghju','echangeur');const h=host('ghju',s,url('ghju','campaign','&pause-restart=level'));await h.start();stage(h,'arrivee');use(h,'ines');stage(h,'alimentation');h.quality('balanced');const r=host('ghju',s,h.loc.href);await r.start();
 console.log(JSON.stringify({before:h.m.stageId,after:r.m.stageId,pauseRestart:new URL(r.loc.href).searchParams.get('pause-restart')}));
 if(BASELINE){stage(r,'arrivee');return;}stage(r,'alimentation');assert.equal(new URL(r.loc.href).searchParams.get('pause-restart'),null);assert.equal(r.marks.get('ines'),true);
});
test('N3 replay does not resume or erase official save; finishing does not credit campaign'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const s=memory(),old=seed(s,'lylu','regulation');const h=host('lylu',s,url('lylu','replay'));await h.start();
 if(BASELINE){finishReg(h);h.c.closeDocument();h.endTimer();h.skipCine();assert.equal(storageCP(s,'lylu'),null);assert.equal(s.getItem('pink-wars-last-cleared'),'3');console.log('Replay erased official registry checkpoint and advanced campaign');return;}
 stage(h,'arrivee');assert.deepEqual(storageCP(s,'lylu'),old);CP.writeM03ReconstructionSave('lylu',old,s,false);const r=host('lylu',s,url('lylu','replay'));await r.start();finishReg(r);r.actionFrame();r.endTimer();r.skipCine();assert.deepEqual(storageCP(s,'lylu'),old);assert.equal(s.getItem('pink-wars-last-cleared'),null);assert.equal(r.debrief[0].record,false);assert.equal(r.debrief[0].game,null);
});
for(const [hero,method] of [['ghju','R1'],['lylu','tactile']])test('N3 final registry closes via '+method+' and original cinematic remains gated'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const s=memory(),old=seed(s,hero,'regulation');const h=host(hero,s,url(hero));await h.start();finishReg(h);
 assert.equal(h.c.running,false);if(BASELINE)assert.equal(storageCP(s,hero),null);else assert.deepEqual(storageCP(s,hero),old);
 h.endTimer();assert.equal(h.cinematics(),0);if(method==='R1')h.actionFrame();else h.c.interact();
 console.log(JSON.stringify({hero,method,readingAfter:h.c.reading,checkpoint:storageCP(s,hero)?.stageId||null}));
 if(BASELINE){assert.equal(h.c.reading,'regulation');return;}
 assert.equal(h.c.reading,null);h.endTimer();assert.equal(h.cinematics(),1);h.skipCine();assert.equal(storageCP(s,hero),null);assert.equal(s.getItem('pink-wars-last-cleared'),'3');assert.equal(h.debrief[0].record,true);
});
test('N3 cable attached before winch and secondary archive survive quality reload'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const s=memory();seed(s,'ghju','echangeur');const h=host('ghju',s,url('ghju'));await h.start();use(h,'accrochage',{x:-7.05,z:-126.65});assert.ok(h.m.done.includes('accrochage'));
 h.quality('balanced');const r=host('ghju',s,h.loc.href);await r.start();stage(r,'echangeur');
 console.log(JSON.stringify({before:h.m.done.includes('accrochage'),after:r.m.done.includes('accrochage')}));
 if(BASELINE){assert.equal(r.m.done.includes('accrochage'),false);return;}
 assert.ok(r.m.done.includes('accrochage'));assert.equal(r.marks.get('accrochage'),true);assert.ok(!r.m.available('accrochage'));
});
test('N3 official checkpoint recognized on campaign cards, not preview or invalid stage'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory(),p=seed(s,'ghju','echangeur');const m=readCampaignCheckpoint(3,'ghju',s);if(BASELINE){assert.equal(m,null);assert.equal(readCampaignProgress(s)[3].state,'unplayed');return;}
 assert.deepEqual(m,p);assert.deepEqual(readCampaignProgress(s)[3],{state:'checkpoint',heroes:['ghju']});assert.equal(readCampaignCheckpoint(3,'lylu',s),null);
 CP.writeM03ReconstructionSave('ghju',null,s);CP.writeM03ReconstructionSave('lylu',p,s,false);assert.equal(readCampaignProgress(s)[3].state,'unplayed');
 CP.writeM03ReconstructionSave('ghju',{...p,stageId:'wrong'},s);assert.equal(readCampaignCheckpoint(3,'ghju',s),null);
});

test('N3 interrupted first draw cannot consume the old authorised save through graphics recovery'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const s=memory(),old=seed(s,'ghju','echangeur'),session=memory(),token=CP.authorizeM03Restart('ghju',session);
 const h=host('ghju',s,url('ghju','campaign','&restart='+token),{session,firstRender:c=>{c.recoverySave();throw Error('first-draw abort for test');}});
 await assert.rejects(h.start(),/first-draw abort/);
 if(BASELINE){assert.equal(storageCP(s,'ghju'),null);return;}
 assert.deepEqual(storageCP(s,'ghju'),old);assert.equal(CP.m03RestartIsAuthorized('ghju',token,session),true);
 const r=host('ghju',s,url('ghju','campaign','&restart='+token),{session});await r.start();stage(r,'arrivee');assert.equal(storageCP(s,'ghju'),null);assert.equal(CP.m03RestartIsAuthorized('ghju',token,session),false);
});
if(!BASELINE){
 test('N3 previously read secondary archive persists, checkpoint resume does not replay arrival briefing',async()=>{
  const s=memory();seed(s,'lylu','alimentation');const h=host('lylu',s,url('lylu'));await h.start();assert.equal(h.c.subtitles.length,0);
  use(h,'doc-couvre-feu');assert.ok(h.m.reads.includes(at('doc-couvre-feu').log));h.c.closeDocument();h.quality('balanced');const r=host('lylu',s,h.loc.href);await r.start();
  stage(r,'alimentation');assert.ok(r.m.reads.includes(at('doc-couvre-feu').log));assert.equal(r.marks.get('doc-couvre-feu'),true);assert.equal(r.c.subtitles.length,0);
 });
 test('N3 debug shadow cannot write durable official or preview checkpoints; replay after final cinematic has new URL',async()=>{
  const s=memory(),old=seed(s,'ghju','regulation');const d=host('ghju',s,url('ghju','campaign','&debug=1'));await d.start();stage(d,'arrivee');use(d,'ines');assert.deepEqual(storageCP(s,'ghju'),old);assert.equal(CP.readM03ReconstructionSave('ghju',s,false),null);
  const h=host('ghju',s,url('ghju','campaign','&route=campaign&official=1'));await h.start();finishReg(h);h.actionFrame();h.endTimer();h.skipCine();h.click();const q=new URL(h.loc.href).searchParams;
  assert.equal(q.get('source'),'replay');assert.equal(q.get('resume'),'0');assert.equal(q.get('route'),null);assert.equal(q.get('official'),null);assert.equal(q.get('suit'),'6');
  assert.deepEqual(CP.M03_CHECKPOINT_STAGE_IDS,L.STAGES.slice(0,-1).map(s=>s.id));
 });
}
if(!BASELINE)test('N3 real canonical mission engine across every stage, three escorts and all five timed operations for both heroes',async()=>{
 for(const hero of ['ghju','lylu']){
  const s=memory(),h=host(hero,s,url(hero));await h.start();const seen=[],timings=[];
  const step=(id,where={})=>{seen.push(h.m.stageId);use(h,id,where);if(h.c.reading)h.c.closeDocument();};
  const timer=(id,seconds)=>{assert.equal(h.m.hold?.name,id);assert.equal(h.m.hold.total,seconds);timings.push(seconds);h.advanceTime(seconds+.1);if(h.c.reading)h.c.closeDocument();assert.ok(h.m.done.includes(id));};
  const follow=until=>{seen.push(h.m.stageId);let n=0;while(h.m.stageId!==until&&n++<3500){const v=h.m.van;Object.assign(h.g.player,{x:v.x+3.45,z:v.z+4,elevation:0,grounded:true});h.g.time+=.1;h.g.enemies.length=0;h.m.update(.1);}assert.equal(h.m.stageId,until,JSON.stringify(h.m.van));};
  step('ines');step('alimentation');step('dossier');step('kit');h.clear();stage(h,'atelier');
  step('manifeste');step('verin');stage(h,'depot');h.go(12.15,-34.16,.134);h.advanceTime(1.3);assert.ok(h.m.groups().depot?.deployed>0);step('cellules');
  stage(h,'detenus');step('cellule');follow('a3');step('relais',{x:12.38,z:-82.49,y:3.402});step('balise',{x:12.36,z:-81.84,y:3.402});timer('balise',22);
  step('transfo');timer('transfo',28);step('chaine');step('barriere');timer('barriere',30);follow('echangeur');
  step('accrochage',{x:-7.05,z:-126.65});step('treuil',{x:-15.1,z:-124.18});timer('treuil',30);follow('arrimage');step('arrimage');timer('arrimage',45);
  seen.push('assaut');stage(h,'regulation');seen.push('regulation');finishReg(h);h.actionFrame();h.endTimer();h.skipCine();
  assert.equal(h.m.completed,true);assert.equal(h.debrief[0].record,true);assert.equal(storageCP(s,hero),null);assert.deepEqual([...new Set(seen)],L.STAGES.slice(0,-1).map(s=>s.id));assert.deepEqual(timings,[22,28,30,30,45]);console.log(JSON.stringify({hero,stages:[...new Set(seen)],timings,escorts:3,reads:h.m.reads,opened:h.m.opened,completed:h.m.completed}));
 }
});
