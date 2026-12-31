import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m06-layout.js';
import {createM06Mission} from '../dist/m06-mission.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {missionCycleRedirect} from '../dist/refuge-mission-entry.js';
import {LOGS,ENDING} from '../dist/m06-story.js';
const BASELINE=process.env.PW_REPRODUCE_N06==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau6.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),dump:()=>[...m.entries()]};};
const key=(hero,campaign=true)=>(campaign?'pink-wars-m06-checkpoint-v1-':'pink-wars-preview-m06-checkpoint-v1-')+hero;
const cp=(s,hero,campaign=true)=>JSON.parse(s.getItem(key(hero,campaign))||'null');
const S=L.STAGE_INDEX,at=n=>L.INTERACTIONS.find(i=>i.id===n);
const url=(hero,resume='1',source='campaign',extra='')=>'https://pink-war.vercel.app/niveau6.html?source='+source+'&character='+hero+'&suit=6&quality=high&autostart=1&renderer=webgl'+(resume===null?'':'&resume='+resume)+extra;
let checkpoint=null;if(!BASELINE)checkpoint=await import('../dist/m06-checkpoint.js');
function world(hero='ghju',storage=memory(),href=url(hero),session=memory()){
 const campaign=BASELINE?true:checkpoint.isM06Campaign(new URL(href).search,storage);
 const traversal=L.createTraversal();traversal.navigation={rasterizeSolid:rasterizeCampaignGround};
 const baseCollisions=L.buildCollisions(),g=new ArenaGame(baseCollisions,()=>.46,traversal,hero);g.configureWeaponAccess({mode:'campaign',level:6});
 const notices=[],stages=[],lines=[],doors=new Map(),circuit=[],crane=[],line=[],documents=[],done=[];
 let stageHook=null,finishHook=null;
 const m=createM06Mission({game:g,characterId:hero,storage,campaign,baseCollisions,hooks:{notice:n=>notices.push(n),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},say:n=>lines.push(n),setDoor:(id,on)=>doors.set(id,on),setCircuit:ids=>circuit.push([...ids]),setCraneParked:on=>crane.push(on),setLine:on=>line.push(on),read:id=>documents.push(id),finish:()=>finishHook?.()}});
 const go=(x,z,y=g.surfaceHeight(x,z))=>{Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});m.update(.016);};
 const tick=(secs,clear=false)=>{for(let i=0;i<Math.ceil(secs*4);i++){g.time+=Math.min(.25,secs-i*.25);if(clear)g.enemies.length=0;m.update(.016);}};
 const clear=()=>{g.enemies.length=0;m.update(.016);};
 return {g,m,hero,storage,session,campaign,go,tick,clear,notices,stages,lines,doors,circuit,crane,line,documents,baseCollisions,set stageHook(v){stageHook=v;},set finishHook(v){finishHook=v;}};
}
function host(w,href){
 const elements=new Map(),marks=new Map(),events=new Map(),docs=[],debrief=[],objectives=[],guides=[],notices=[];let camera=null,click=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){}},append(){}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();const n={ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},parentElement:{},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){n.children=args;},addEventListener:(name,fn)=>events.set(name,fn)};return n;};doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=new URL(u,loc.href).href,replace:u=>loc.href=new URL(u,loc.href).href,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};
 const keys=new Set(),noop=()=>{};
 const c=vm.createContext({L,URL,URLSearchParams,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=new URL(u,loc.href).href;loc.search=new URL(loc.href).search;}},mission:w.m,game:w.g,characterId:w.hero,campaignRun:w.campaign,activeQuality:'high',localStorage:w.storage,sessionStorage:w.session,gpuCheckpointKey:checkpoint?checkpoint.m06GpuCheckpointKey(w.hero,w.campaign):'pinkwars:n6:gpu-recovery:'+w.hero,
  lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,on=true)=>marks.set(id,on),setAvailable(){},ember:{watch:{reset(){}}}},foundryVigie:{reset(){}},$,
  missionTime:0,shotsFired:0,hits:0,clock:0,noticeUntil:0,hitUntil:0,document:doc,window:{},setTimeout:()=>0,clearTimeout(){},cue(){},console:{error(){}},lastClues:[],clueNote:()=>[],reading:null,yaw:0,combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),reset(){}},levelArrow:(...args)=>{guides.push(args[0]);return null;},missionCountdown,lastDevices:-1,lastDone:-1,lastRead:-1,lastStage:-1,
  completed:()=>w.m.completed,shade:node(),running:false,paused:false,recovering:false,started:true,gpuRecoveryHref:null,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){c.reading=null;},openDocument(log){docs.push(log);c.reading=log;},openPost(){},notice:n=>notices.push(n),status:{},startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,w.storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:node(),reset(){}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,ambience:null,cityBed:null,
  LOGS,ENDING,writeText:(n,v)=>n.textContent=v,addHideoutDebrief:(_parent,options)=>{debrief.push(options);return node();},clearHideoutDebrief(){}, boot(){},m06CheckpointKey:key
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission','function clearVisuals'),slice('function interact(){','// Poste de maintenance'),slice('function syncDevices(){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'"))].join('\n'),c);
 w.stageHook=(i,s)=>c.showStage(i,s);w.finishHook=()=>c.finishMission();
 const statement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(statement);
 function action(button=5){pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[button]={pressed:true,value:1,touched:true};c.controls=controller.read(.07,keys,[pad],{focused:true});assert.equal(c.controls.interact,button===5);vm.runInContext(statement,c);}
 return {c,loc,params,marks,objectives,notices,docs,debrief,camera:()=>camera,$,action,click:()=>click(),quality:v=>{c.quality.value=v;events.get('change')();}};
}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
function use(w,a,id){const it=at(id);w.go(it.x,it.z,it.y);assert.equal(w.m.nearInteraction()?.id,id,id);a.action();if(a.c.reading)a.c.closeDocument();}
function toPortail(w,a){w.go(-40,84);w.clear();use(w,a,'cle');assert.equal(w.m.stageId,'portail');}
function toChaine(w,a){toPortail(w,a);use(w,a,'commande');w.tick(L.HOLDS.commande+.15,true);assert.equal(w.m.stageId,'coulee');w.go(0,60);w.clear();assert.equal(w.m.stageId,'varenne');use(w,a,'varenne');assert.equal(w.m.stageId,'chaine');w.go(60,30);w.clear();}
function toCoeur(w,a){for(const id of ['disj-1','disj-2','disj-3']){if(w.m.done.includes(id))continue;w.clear();use(w,a,id);w.tick(L.HOLDS[id]+.15,true);}assert.equal(w.m.stageId,'pont');w.clear();use(w,a,'kim');assert.equal(w.m.stageId,'coeur');}
function toSortie(w,a){w.go(10,-30);assert.ok(w.m.n08);w.clear();assert.equal(w.m.stageId,'noyau');use(w,a,'noyau');assert.equal(w.m.stageId,'sortie');use(w,a,'nox');}
test('N6 actual page: F/R1 gate, Varenne, checkpoint survives quality and menu resume'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('ghju','0'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toChaine(w,a);a.c.updateHUD();assert.ok(a.$('objective').textContent.includes('CHAÎNE'));
 const previous=w.m.stage;const stored=cp(storage,'ghju');a.quality('balanced');const nextHref=a.loc.href,v=world('ghju',storage,nextHref),b=host(v,nextHref);start(v,b);b.c.updateHUD();
 console.log(JSON.stringify({checkpointBefore:previous,stored:!!stored,checkpointAfter:v.m.stage,lost:previous!==v.m.stage}));
 if(BASELINE){assert.equal(stored,null);assert.equal(v.m.stageId,'voie');return;}
 assert.equal(v.m.stageId,'chaine');assert.ok(v.m.done.includes('varenne'));assert.equal(v.doors.get('portail'),true);assert.equal(v.crane.at(-1),true);assert.equal(b.marks.get('varenne'),true);assert.equal(b.marks.get('commande'),true);assert.equal(v.m.collisions.some(x=>x.door==='portail'),false);
 assert.ok(readCampaignCheckpoint(6,'ghju',storage));assert.equal(readCampaignProgress(storage)[6].state,'checkpoint');
 assert.equal(missionCycleRedirect(6,'chapter',{search:new URL(url('ghju','1')).search,storage}),null);
 assert.equal(new URL(nextHref).searchParams.get('resume'),'1');assert.equal(new URL(nextHref).searchParams.get('quality'),'balanced');assert.equal(new URL(nextHref).searchParams.get('suit'),'6');
});
test('N6 actual checkpoint reset: initial voie patrol survives retry'+(BASELINE?' (baseline reproduction)':''),()=>{
 const w=world(),a=host(w,url('ghju'));start(w,a);assert.equal(w.m.groups().voie.deployed,L.ENCOUNTERS.voie.units.length);a.c.retryMissionCheckpoint();const count=w.m.groups().voie?.deployed||0;
 console.log(JSON.stringify({before:L.ENCOUNTERS.voie.units.length,after:count}));
 assert.equal(count,BASELINE?0:L.ENCOUNTERS.voie.units.length);
});
test('N6 replay must not record completion or NOX into campaign'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('lylu','0','replay'),w=world('lylu',storage,href),a=host(w,href);start(w,a);toChaine(w,a);toCoeur(w,a);toSortie(w,a);w.go(-80,-66);assert.equal(w.m.hold?.name,'evac');w.tick(L.HOLDS.evac+.2,true);assert.equal(w.m.completed,true);assert.equal(a.debrief.length,1);
 console.log(JSON.stringify({lastCleared:storage.getItem('pink-wars-last-cleared'),record:a.debrief[0].record??true,game:!!a.debrief[0].game,noxFound:a.debrief[0].noxFound}));
 if(BASELINE){assert.equal(storage.getItem('pink-wars-last-cleared'),'6');assert.equal(a.debrief[0].record??true,true);return;}
 assert.equal(storage.getItem('pink-wars-last-cleared'),null);assert.equal(a.debrief[0].record,false);assert.equal(a.debrief[0].game,null);assert.equal(cp(storage,'lylu'),null);assert.equal(cp(storage,'lylu',false),null);
});
if(!BASELINE){
 test('N6 quality interruption restores only completed circuit operations, not a partial hold; GPU key and fresh run isolation',()=>{
  const storage=memory(),session=memory(),href=url('ghju','0'),w=world('ghju',storage,href,session),a=host(w,href);
  // A boot that never reaches begin does not overwrite an existing checkpoint.
  start(w,a);toChaine(w,a);use(w,a,'disj-1');w.tick(L.HOLDS['disj-1']+.1,true);w.clear();
  assert.ok(w.m.done.includes('disj-1'));use(w,a,'disj-2');w.tick(6,true);assert.ok(w.m.hold?.remaining>0);a.c.updateHUD();assert.ok(a.$('timer').children[0].textContent.includes('FREINAGE DU CONVOYEUR'));assert.equal(w.m.available('disj-3'),false);assert.equal(w.m.done.includes('disj-2'),false);
  const old=cp(storage,'ghju');assert.deepEqual(old.done.filter(x=>x.startsWith('disj')),['disj-1']);
  const GPU=checkpoint.m06GpuCheckpointKey('ghju',true);session.setItem(GPU,JSON.stringify(w.m.exportGpuCheckpoint()));const recoveredHref=url('ghju','1','campaign','&resume-gpu=1');
  const v=world('ghju',storage,recoveredHref,session),b=host(v,recoveredHref);start(v,b);b.c.updateHUD();
  assert.equal(session.getItem(GPU),null);assert.equal(v.m.stageId,'chaine');assert.equal(v.m.hold,null);assert.ok(v.m.done.includes('disj-1'));assert.equal(v.m.done.includes('disj-2'),false);assert.deepEqual(v.circuit.at(-1),['disj-1']);assert.equal(b.marks.get('disj-1'),true);assert.equal(b.marks.get('disj-2'),false);assert.equal(new URL(b.loc.href).searchParams.has('resume-gpu'),false);
  assert.notEqual(checkpoint.m06GpuCheckpointKey('ghju',false),GPU);assert.equal(checkpoint.readM06Checkpoint('lylu',storage),null);
  const p=world('ghju',storage,url('ghju','0','replay'),session),z=host(p,url('ghju','0','replay'));start(p,z);assert.equal(p.m.stageId,'voie');assert.deepEqual(cp(storage,'ghju'),old);assert.equal(cp(storage,'ghju',false).stage,0);
  const freshHref=url('ghju','0'),f=world('ghju',storage,freshHref,session),h=host(f,freshHref);h.c.startMission();assert.equal(f.m.stageId,'voie');assert.deepEqual(cp(storage,'ghju'),old);h.c.begin();assert.equal(cp(storage,'ghju').stage,0);assert.equal(new URL(h.loc.href).searchParams.get('resume'),'1');
  // Old death retry rule remains: incomplete chain segment resets its breakers.
  v.m.restoreCheckpoint();assert.equal(v.m.done.includes('disj-1'),false);
 });
 for(const hero of ['ghju','lylu'])test('N6 '+hero+' objective progression via R1, real doors, NOX retrieval and exit checkpoint',()=>{
  const storage=memory(),href=url(hero,'0'),w=world(hero,storage,href),a=host(w,href);start(w,a);
  use(w,a,'doc-bon');assert.ok(w.m.reads.includes('bon-p0'));toChaine(w,a);toCoeur(w,a);toSortie(w,a);
  assert.ok(cp(storage,hero).done.includes('nox'));assert.equal(cp(storage,hero).stage,S.sortie);
  assert.deepEqual(new Set(w.m.opened),new Set(['portail','coeur','quai']));assert.ok(!w.m.collisions.some(x=>x.door));assert.ok(w.line.includes(false));
  const resumed=world(hero,storage,url(hero,'1')),b=host(resumed,url(hero,'1'));start(resumed,b);assert.equal(resumed.m.stageId,'sortie');assert.ok(resumed.m.done.includes('nox'));assert.ok(resumed.m.reads.includes('journal-n08'));assert.ok(resumed.m.reads.includes('bon-p0'));b.c.updateHUD();assert.equal(b.marks.get('nox'),true);assert.equal(b.marks.get('noyau'),true);assert.equal(resumed.m.available('nox'),false);
  resumed.go(-80,-66);assert.equal(resumed.m.hold?.name,'evac');resumed.tick(L.HOLDS.evac+.2,true);assert.equal(resumed.m.completed,true);assert.equal(cp(storage,hero),null);assert.equal(b.debrief.length,1);assert.equal(b.debrief[0].record,true);assert.equal(b.debrief[0].noxFound,true);assert.equal(storage.getItem('pink-wars-last-cleared'),'6');assert.equal(b.c.running,false);
  b.click();assert.equal(resumed.m.stageId,'voie');assert.equal(resumed.m.done.length,0);assert.equal(cp(storage,hero).stage,0);
 });
 test('N6 invalid saves cannot open locked doors, skip NOX, reuse wrong hero or enter future stages',()=>{
  const storage=memory(),href=url('ghju','0'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toChaine(w,a);
  const good=cp(storage,'ghju');assert.equal(checkpoint.normalizeM06Checkpoint(good,'lylu'),null);
  for(const bad of [{...good,stage:S.sortie},{...good,opened:['portail','coeur']},{...good,done:['cle','commande']},{...good,reads:['fake']},{...good,done:[...good.done,'disj-1','disj-2','disj-3']}]){assert.equal(checkpoint.normalizeM06Checkpoint(bad,'ghju'),null);assert.equal(w.m.restoreGpuCheckpoint(bad),false);}
  storage.setItem(key('ghju'),JSON.stringify({...good,stage:99}));assert.equal(readCampaignCheckpoint(6,'ghju',storage),null);
  const v=world('ghju',storage,url('ghju','1')),b=host(v,url('ghju','1'));start(v,b);assert.equal(v.m.stageId,'voie');assert.equal(v.doors.get('portail'),false);
 });
}
