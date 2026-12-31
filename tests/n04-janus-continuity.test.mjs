import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m04bis-layout.js';
import {createM04Mission,SHIELD} from '../dist/m04bis-mission.js';
import * as CP from '../dist/m04bis-checkpoint.js';
import {m02bisShadowStorage} from '../dist/m02bis-handoff.js';
import {finishM04Campaign,m04NextChapterURL} from '../dist/m04-campaign.js';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {missionCycleRedirect} from '../dist/refuge-mission-entry.js';
import {readHideoutProfile} from '../dist/hideout-state.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {linesFor,logFor,LOGS,ENDING} from '../dist/m04-story.js';
const BASELINE=process.env.PW_REPRODUCE_N04==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau4.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),dump:()=>[...data.entries()]};};
const key=hero=>CP.JANUS_CHECKPOINT+hero;
const saved=(storage,hero)=>JSON.parse(storage.getItem(key(hero))||'null');
const S=L.STAGE_INDEX,at=id=>L.INTERACTIONS.find(i=>i.id===id);
const url=(hero,resume='1',source='campaign',extra='')=>'https://pink-war.vercel.app/niveau4.html?source='+source+'&character='+hero+'&suit=6&quality=high&autostart=1&renderer=webgl'+(resume===null?'':'&resume='+resume)+extra;
function world(hero='ghju',storage=memory()){
 const tr=L.createTraversal();tr.navigation={...tr.navigation,rasterizeSolid:rasterizeCampaignGround};
 const g=new ArenaGame(L.buildCollisions(),()=>.46,tr,hero);g.configureWeaponAccess({mode:'campaign',level:4});g.enableArmorShield();g.enableProjectedShields();
 const lines=[],stages=[],notices=[],doors=new Map(),power=new Map(),progress=new Map(),breach=[];let stageHook=null,finishHook=null;
 const m=createM04Mission({game:g,characterId:hero,hooks:{say:id=>lines.push(id),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},notice:n=>notices.push(n),setDoor:(id,on)=>doors.set(id,on),setPower:(id,on)=>power.set(id,on),progress:(id,v)=>progress.set(id,v),breach:v=>breach.push(v),finish:()=>finishHook?.()}});
 const go=(x,z,y=g.surfaceHeight(x,z))=>{Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});m.update(.016);};
 const clear=(keepGuardian=false)=>{g.enemies=g.enemies.filter(e=>keepGuardian&&e.guardian);m.update(.016);};
 const tick=(secs,keepGuardian=false)=>{for(let i=0;i<Math.ceil(secs*4);i++){g.time+=Math.min(.25,secs-i*.25);g.enemies=g.enemies.filter(e=>keepGuardian&&e.guardian);m.update(.016);}};
 return {g,m,hero,storage,go,clear,tick,lines,stages,notices,doors,power,progress,breach,set stageHook(v){stageHook=v;},set finishHook(v){finishHook=v;}};
}
function host(w,href){
 const elements=new Map(),marks=new Map(),events=new Map(),debrief=[],objectives=[],guides=[],notices=[],bodyClasses=new Set(),timeouts=[];let camera=null,click=null,cinematics=0;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add:k=>bodyClasses.add(k),remove:k=>bodyClasses.delete(k),toggle(k,v){if(v)bodyClasses.add(k);else bodyClasses.delete(k);}},append(){}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();const n={ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},parentElement:{querySelector:()=>null},append(){},querySelector(){return null;},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){n.children=args;},addEventListener:(name,fn)=>events.set(name,fn)};return n;};doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=new URL(u,loc.href).href,replace:u=>loc.href=new URL(u,loc.href).href,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};
 const keys=new Set(),noop=()=>{};
 const timer=(fn,ms)=>{timeouts.push({fn,ms});return timeouts.length;};
 const c=vm.createContext({L,URL,URLSearchParams,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=new URL(u,loc.href).href;loc.search=new URL(loc.href).search;}},mission:w.m,game:w.g,characterId:w.hero,activeQuality:'high',localStorage:w.storage,
  ...CP,m02bisShadowStorage,finishM04Campaign,m04NextChapterURL,missionReturnURL:()=>null,
  lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,on=true)=>marks.set(id,on),setAvailable(){}},$,missionTime:0,shotsFired:0,hits:0,clock:0,noticeUntil:0,hitUntil:0,document:doc,window:{},setTimeout:timer,clearTimeout(){},cue(){},console:{error(){},warn(){}},reading:null,yaw:0,combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),reset(){}},levelArrow:(...args)=>{guides.push(args[0]);return null;},missionCountdown,lastDevices:'',
  completed:()=>w.m.completed,shade:node(),running:false,paused:false,recovering:false,started:true,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},notice:n=>notices.push(n),status:{},startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,w.storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:node(),reset(){}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,ambience:null,cityBed:null,navigator:{getGamepads:()=>[pad]},
  LOGS,ENDING,linesFor,logFor,addHideoutDebrief:(_parent,options)=>{debrief.push(options);return node();},clearHideoutDebrief(){},boot(){},T:{},scene:{},camera:{},playerRig:null,companion:null,weapon:{visible:true},collisions:w.m.collisions,endCine:null,segmentBox:()=>null,
  playEndCinematic:opts=>{cinematics++;return {opts,update(){},skip(){opts.onDone();}};}
 });
 const gameTick=slice('function gameTick(dt){',' if(controls.companion)')+'\n return;\n}';
 vm.runInContext([slice('const durable=','document.documentElement.dataset'),slice('function showStage(index,s)','const subtitles='),slice('function openDocument(id){','// ---------- World ----------'),slice('function startMission','function clearVisuals'),slice('function interact(){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),slice('function onRenderFailure(error){','function resize()'),gameTick,page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'"))].join('\n'),c);
 w.stageHook=(i,s)=>c.showStage(i,s);w.finishHook=()=>c.finishMission();
 const statement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(statement);
 const frameGuard=page.match(/if\((running(?:\|\|reading)?)\)try\{gameTick\(dt\);\}/);assert.ok(frameGuard,'actual animation polling condition');
 function controls(button=5){pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[button]={pressed:true,value:1,touched:true};}
 function action(button=5){controls(button);c.controls=controller.read(.07,keys,[pad],{focused:true});assert.equal(c.controls.interact,button===5);vm.runInContext(statement,c);}
 function actionFrame(button=5){controls(button);c.dt=.07;vm.runInContext('if('+frameGuard[1]+')gameTick(dt);',c);}
 const endTimer=()=>{const t=timeouts.find(t=>t.ms===700||t.ms===300);assert.ok(t);timeouts.splice(timeouts.indexOf(t),1);t.fn();};
 return {c,loc,params,marks,objectives,notices,debrief,bodyClasses,camera:()=>camera,$,action,actionFrame,endTimer,cinematics:()=>cinematics,click:()=>click(),quality:v=>{c.quality.value=v;events.get('change')();}};
}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
function use(w,a,id){const t=at(id);w.go(t.x,t.z,t.y||0);assert.equal(w.m.nearInteraction()?.id,id,id);a.action();a.c.checkpointChanged();return t;}
function toRelays(w,a){use(w,a,'poste');use(w,a,'scanner');w.clear();a.c.checkpointChanged();assert.equal(w.m.stageId,'relais');}
function repair(w,a,id){w.go(at(id).x,at(id).z,at(id).y||0);w.clear();use(w,a,id);assert.ok(w.m.hold);a.c.updateHUD();assert.ok(!a.$('timer').hidden);assert.equal(w.m.exportCheckpoint(),null);w.tick(L.HOLDS[id]+.15);a.c.checkpointChanged();assert.ok(w.m.repaired.includes(id));assert.equal(w.power.get(id),false);}
function toJournal(w,a){
 for(const id of ['relais-ouest','relais-est']){
  if(w.m.done.includes(id))continue;
  if(!w.m.repaired.includes(id))repair(w,a,id);
  use(w,a,id);
 }
 assert.equal(w.m.stageId,'maintenance');w.go(0,-46);assert.equal(w.m.stageId,'stabilisateurs');assert.ok(w.m.guardian);
 for(const id of ['stab-1','stab-2','stab-3']){w.clear(true);use(w,a,id);w.tick(L.HOLDS[id]+.15,true);a.c.checkpointChanged();}
 assert.equal(w.m.stageId,'gardien');assert.equal(w.m.guardian.shield,SHIELD[3]);w.clear();a.c.checkpointChanged();assert.equal(w.m.stageId,'journal');
}
test('N4 actual entry: fresh run, repaired voltage and second R1 survive quality reload'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('ghju','0'),w=world('ghju',storage),a=host(w,href);start(w,a);toRelays(w,a);repair(w,a,'relais-ouest');a.c.updateHUD();assert.equal(w.progress.get('relais-ouest'),1);assert.equal(w.power.get('relais-ouest'),false);assert.equal(saved(storage,'ghju').stage,'relais');assert.deepEqual(saved(storage,'ghju').repaired,['relais-ouest']);
 a.quality('balanced');const nextHref=a.loc.href,v=world('ghju',storage),b=host(v,nextHref);start(v,b);b.c.updateHUD();
 console.log(JSON.stringify({checkpointBefore:w.m.stageId,checkpointAfter:v.m.stageId,repairedAfter:v.m.repaired,resume:new URL(nextHref).searchParams.get('resume')}));
 if(BASELINE){assert.equal(v.m.stageId,'quai');assert.equal(v.m.repaired.length,0);return;}
 assert.equal(v.m.stageId,'relais');assert.deepEqual(v.m.repaired,['relais-ouest']);assert.equal(v.power.get('relais-ouest'),false);assert.equal(v.progress.get('relais-ouest'),1);assert.equal(v.doors.get('sas'),true);assert.equal(v.doors.get('maintenance'),false);assert.equal(new URL(nextHref).searchParams.get('resume'),'1');assert.equal(new URL(nextHref).searchParams.get('suit'),'6');assert.equal(readCampaignCheckpoint(4,'ghju',storage).stage,'relais');
 assert.equal(missionCycleRedirect(4,'chapter',{search:new URL(url('ghju','1')).search,storage}),null);v.go(at('relais-ouest').x,at('relais-ouest').z,0);b.c.updateHUD();assert.match(b.$('prompt').textContent,/réarmer ouest/i);
 use(v,b,'relais-ouest');assert.ok(v.m.done.includes('relais-ouest'));assert.equal(v.m.hold,null);assert.equal(v.power.get('relais-ouest'),true);
});
test('N4 explicit replay cannot erase official save or award campaign finish'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),official=url('lylu','0'),w=world('lylu',storage),a=host(w,official);start(w,a);toRelays(w,a);repair(w,a,'relais-est');const old=saved(storage,'lylu');
 const href=url('lylu','0','replay'),v=world('lylu',storage),b=host(v,href);start(v,b);toRelays(v,b);toJournal(v,b);use(v,b,'console');assert.equal(v.m.completed,true);assert.equal(b.c.reading,'journal-reacteur');
 b.c.closeDocument();b.endTimer();assert.equal(b.cinematics(),1);b.c.endCine.skip();
 console.log(JSON.stringify({lastCleared:storage.getItem('pink-wars-last-cleared'),campaignSaved:!!saved(storage,'lylu'),completion:readHideoutProfile('lylu',storage).completed,game:!!b.debrief[0]?.game}));
 if(BASELINE){assert.equal(storage.getItem('pink-wars-last-cleared'),'4');assert.equal(saved(storage,'lylu'),null);return;}
 assert.equal(storage.getItem('pink-wars-last-cleared'),null);assert.deepEqual(saved(storage,'lylu'),old);assert.equal(readHideoutProfile('lylu',storage).completed.includes(4),false);assert.equal(b.debrief[0].record,false);assert.equal(b.debrief[0].game,null);
});
for(const [hero,mode] of [['ghju','R1'],['lylu','tactile']])test('N4 final archive remains closable with '+mode+' before original cinematic'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url(hero,'0'),w=world(hero,storage),a=host(w,href);start(w,a);toRelays(w,a);toJournal(w,a);use(w,a,'console');assert.equal(a.c.reading,'journal-reacteur');assert.equal(a.c.running,false);assert.equal(a.cinematics(),0);assert.equal(w.m.completed,true);
 a.endTimer();assert.equal(a.cinematics(),0,'cinematic waits while archive open');
 if(mode==='R1')a.actionFrame();else a.c.interact();
 console.log(JSON.stringify({hero,mode,readingAfter:a.c.reading,docHidden:a.$('doc').hidden,running:a.c.running}));
 if(BASELINE){assert.equal(a.c.reading,'journal-reacteur');assert.equal(a.$('doc').hidden,false);return;}
 assert.equal(a.c.reading,null);assert.equal(a.$('doc').hidden,true);assert.equal(a.c.running,false);a.endTimer();assert.equal(a.cinematics(),1);a.c.endCine.skip();assert.equal(a.debrief.length,1);assert.equal(readHideoutProfile(hero,storage).completed.includes(4),true);assert.equal(saved(storage,hero),null);
});
if(!BASELINE){
 for(const [hero,first,second] of [['ghju','relais-ouest','relais-est'],['lylu','relais-est','relais-ouest']])test('N4 '+hero+' renderer recovery keeps rearmed relay, kit, not an unfinished repair, then original guardian/archive',()=>{
  const storage=memory(),href=url(hero,'0').replace('renderer=webgl','renderer=webgpu'),w=world(hero,storage),a=host(w,href);start(w,a);toRelays(w,a);repair(w,a,first);use(w,a,first);assert.equal(w.power.get(first),true);
  w.g.player.hp=73;w.g.ammo[0]=4;assert.equal(vm.runInContext('writeCheckpoint()',a.c),true);assert.equal(saved(storage,hero).kit.health,73);
  w.go(at(second).x,at(second).z,0);w.clear();use(w,a,second);w.tick(6);assert.ok(w.m.hold);assert.equal(vm.runInContext('writeCheckpoint()',a.c),false);assert.equal(saved(storage,hero).done.includes(second),false);
  a.c.onRenderFailure(new Error('WebGPU test'));const next=a.loc.href;assert.equal(new URL(next).searchParams.get('renderer'),'webgl');assert.equal(new URL(next).searchParams.get('resume'),'1');assert.equal(new URL(next).searchParams.get('suit'),'6');
  const v=world(hero,storage),b=host(v,next);start(v,b);b.c.updateHUD();assert.equal(v.m.stageId,'relais');assert.equal(v.m.hold,null);assert.equal(v.power.get(first),true);assert.equal(v.power.get(second),false);assert.equal(v.m.repaired.length,0);assert.equal(v.g.player.hp,73);assert.equal(v.g.ammo[0],4);assert.equal(b.marks.get(first),true);assert.equal(b.marks.get(second),false);
  toJournal(v,b);assert.equal(v.doors.get('maintenance'),true);assert.equal(v.breach.at(-1),0);use(v,b,'console');assert.equal(v.m.completed,true);assert.equal(vm.runInContext('writeCheckpoint()',b.c),false);b.actionFrame();b.endTimer();assert.ok(b.c.endCine);b.c.endCine.skip();assert.equal(b.debrief.length,1);assert.equal(saved(storage,hero),null);assert.ok(readHideoutProfile(hero,storage).completed.includes(4));
 });
 test('N4 replay checkpoint namespace persists across quality and retry while debug remains shadow-only',()=>{
  const storage=memory(),href=url('ghju','0'),w=world('ghju',storage),a=host(w,href);start(w,a);toRelays(w,a);repair(w,a,'relais-ouest');const old=saved(storage,'ghju');
  const replay=url('ghju','0','replay'),r=world('ghju',storage),b=host(r,replay);start(r,b);use(r,b,'poste');use(r,b,'scanner');assert.equal(CP.readJanusCheckpoint(storage,'ghju',false).stage,'cour');assert.deepEqual(saved(storage,'ghju'),old);
  b.quality('balanced');const next=b.loc.href,v=world('ghju',storage),z=host(v,next);start(v,z);assert.equal(v.m.stageId,'cour');z.c.retryMissionCheckpoint();assert.equal(v.m.stageId,'cour');assert.equal(v.m.groups().cour.deployed,L.ENCOUNTERS.cour.units.length);assert.deepEqual(saved(storage,'ghju'),old);
  const before=storage.dump(),debug=url('ghju','0','campaign','&debug=1'),d=world('ghju',storage),f=host(d,debug);start(d,f);use(d,f,'poste');assert.equal(vm.runInContext('readJanusCheckpoint(checkpointStorage,characterId,false).stage',f.c),'sas');assert.deepEqual(storage.dump(),before);
  for(const extra of ['&creator=play','&preview=1','&official=0','&aerial=1','&rehearsal=1','&replay=1'])assert.equal(CP.isJanusCampaign(new URL(url('ghju','1','campaign',extra)).search,storage),false);
  assert.equal(CP.isJanusCampaign(new URL(url('ghju','1')).search,storage),true);
  assert.equal(readCampaignCheckpoint(4,'ghju',storage).stage,'relais');assert.equal(readCampaignProgress(storage)[4].state,'checkpoint');
 });
 test('N4 explicit new run does not overwrite previous checkpoint until real launch',()=>{
  const storage=memory(),href=url('ghju','0'),w=world('ghju',storage),a=host(w,href);start(w,a);toRelays(w,a);repair(w,a,'relais-ouest');const old=saved(storage,'ghju');
  const r=world('ghju',storage),b=host(r,href);b.c.startMission();assert.equal(r.m.stageId,'quai');assert.equal(vm.runInContext('writeCheckpoint()',b.c),false);assert.deepEqual(saved(storage,'ghju'),old);
  b.c.begin();assert.equal(saved(storage,'ghju').stage,'quai');assert.equal(readCampaignCheckpoint(4,'ghju',storage),null);assert.equal(new URL(b.loc.href).searchParams.get('resume'),'1');assert.equal(CP.readJanusCheckpoint(storage,'lylu'),null);
 });
}
