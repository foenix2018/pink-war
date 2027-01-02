import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m09-layout.js';
import * as M from '../dist/m09-mission.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {missionCycleRedirect} from '../dist/refuge-mission-entry.js';
import {REUNION_IMPACT,REUNION_DURATION,SPHERE_EXCHANGE_DURATION,REUNION_RETURN} from '../dist/m09-reunion-rules.js';
import {LOGS,ENDING} from '../dist/m09-story.js';
import {n09CampaignRecoveryURL} from '../dist/m09-campaign-recovery.js';
const BASELINE=process.env.PW_REPRODUCE_N09==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau9.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),dump:()=>[...data.entries()]};};
const key=(h,c=true)=>(c?'pink-wars-m09-checkpoint-v1-':'pink-wars-preview-m09-checkpoint-v1-')+h;
const saved=(s,h,c=true)=>JSON.parse(s.getItem(key(h,c))||'null');
const S=L.STAGE_INDEX,at=id=>L.INTERACTIONS.find(i=>i.id===id);
const url=(hero,resume='1',source='campaign',extra='')=>'https://pink-war.vercel.app/niveau9.html?source='+source+'&character='+hero+'&suit=6&quality=high&autostart=1&renderer=webgl'+(resume===null?'':'&resume='+resume)+extra;
function world(hero='ghju',storage=memory(),href=url(hero),ready=true){
 const campaign=BASELINE?true:M.isM09Campaign(new URL(href).search,storage);
 const tr=L.createTraversal();tr.navigation.rasterizeSolid=makeGardenNavigationRaster(tr.navigation.surface);
 const baseCollisions=L.buildCollisions(),g=new ArenaGame(baseCollisions,()=>.46,tr,hero);g.campaignArrivalPolicy=true;g.configureWeaponAccess({mode:'campaign',level:9});
 const calls=[],stages=[],reunion=[],doors=new Map(),irrigation=[],line=[],notices=[];let stageHook=null,sceneHook=null,finishHook=null;
 const m=M.createM09Mission({game:g,characterId:hero,storage,campaign,baseCollisions,hooks:{say:id=>calls.push(id),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},reunion:phase=>{reunion.push(phase);sceneHook?.(phase);},setDoor:(id,on)=>doors.set(id,on),setIrrigation:on=>irrigation.push(on),setLine:on=>line.push(on),notice:n=>notices.push(n),canReunite:()=>ready,finish:()=>finishHook?.()}});
 const go=(x,z,y=g.surfaceHeight(x,z))=>{Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});m.update(.016);};
 const clear=()=>{g.enemies.length=0;m.update(.016);};
 const put=(it)=>Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y,grounded:true,verticalSpeed:0});
 return {g,m,hero,storage,campaign,go,put,clear,baseCollisions,calls,stages,reunion,doors,irrigation,line,notices,set ready(v){ready=v;},set stageHook(v){stageHook=v;},set sceneHook(v){sceneHook=v;},set finishHook(v){finishHook=v;}};
}
function host(w,href){
 const elements=new Map(),marks=new Map(),events=new Map(),docs=[],debrief=[],interruptions=[],objectives=[],guides=[],notices=[],partner=[],bodyClasses=new Set();let camera=null,click=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add:k=>bodyClasses.add(k),remove:k=>bodyClasses.delete(k),contains:k=>bodyClasses.has(k),toggle(k,v){if(v)bodyClasses.add(k);else bodyClasses.delete(k);}},append(){}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();const n={ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},parentElement:{},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){n.children=args;},addEventListener:(name,fn)=>events.set(name,fn)};return n;};doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=new URL(u,loc.href).href,replace:u=>loc.href=new URL(u,loc.href).href,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};
 const keys=new Set(),noop=()=>{};
 const c=vm.createContext({L,URL,URLSearchParams,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=new URL(u,loc.href).href;loc.search=new URL(loc.href).search;}},mission:w.m,game:w.g,characterId:w.hero,campaignRun:w.campaign,activeQuality:'high',localStorage:w.storage,
  lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,on=true)=>marks.set(id,on),setAvailable(){},partner:{sync:(_g,stage)=>partner.push(stage),setCompanionVisible(){}}},$,missionTime:0,shotsFired:0,hits:0,clock:0,noticeUntil:0,hitUntil:0,document:doc,window:{},setTimeout:()=>0,clearTimeout(){},cue(){},console:{error(){}},reading:null,yaw:0,combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),reset(){}},levelArrow:(...args)=>{guides.push(args[0]);return null;},missionCountdown,lastDevices:'',
  completed:()=>w.m.completed,shade:node(),running:false,paused:false,recovering:false,started:true,creatorRecovery:null,campaignRecovery:null,campaignRecoveryUI:null,framePending:false,last:0,cancelN09Frame:noop,heroAudio:{stop:noop},suitLock:{clear:noop},setScreenMusic:noop,hud:$('hud'),pauseMenu:{actions:{hidden:false},isOpen:false,hide:noop,setVisible:noop},n09CampaignRecoveryURL,showMissionInterruption:opts=>interruptions.push(opts),dismissMissionInterruption:()=>interruptions.push({dismissed:true}),creatorMode:()=>null,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){c.reading=null;},openDocument(log){docs.push(log);c.reading=log;},notice:n=>notices.push(n),status:{},startButton:{disabled:false,textContent:'',dataset:{},addEventListener:(_n,fn)=>click=fn},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,w.storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:node(),reset(){}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,ambience:null,cityBed:null,
  LOGS,ENDING,addHideoutDebrief:(_parent,options)=>{debrief.push(options);return node();},clearHideoutDebrief(){},boot(){},skillMenu:null,weapon:{visible:true},companion:null,combatEffects:null,enemyDestructionFX:null,robotShutdownAudio:{stop(){}},shotMeshes:new Map(),reunionFilm:{restore(){}},snapCamera(){},inReunion:()=>['film','sphere'].includes(w.m.reunion?.phase)
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission','function clearVisuals'),slice('function interact(){','function playReunionImpact'),slice('function syncDevices(){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),slice('function suspendN09(){','function baseN09Profile('),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'"))].join('\n'),c);
 w.stageHook=(i,s)=>c.showStage(i,s);w.sceneHook=phase=>c.onReunion(phase);w.finishHook=()=>c.finishMission();
 const statement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(statement);
 function action(button=5){pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[button]={pressed:true,value:1,touched:true};c.controls=controller.read(.07,keys,[pad],{focused:true});assert.equal(c.controls.interact,button===5);vm.runInContext(statement,c);}
 return {c,loc,params,marks,objectives,notices,docs,debrief,interruptions,partner,bodyClasses,camera:()=>camera,$,action,click:()=>click(),quality:v=>{c.quality.value=v;events.get('change')();}};
}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
function finishObjective(w,a,id){const target=at(id),st=w.m.stage;w.put(target);w.m.update(.016);if(w.m.alive(id))assert.equal(w.m.available(id),false,'guards');w.clear();if(w.m.stage===st&&!w.m.hold){assert.equal(w.m.nearInteraction()?.id,id,id);a.action();}if(w.m.hold){a.c.updateHUD();assert.ok(!a.$('timer').hidden);assert.equal(w.m.nearInteraction(),null);w.g.time+=w.m.hold.remaining+.01;w.m.update(.016);}assert.equal(w.m.stage,st+1,id);}
function toValve(w,a){for(const id of ['access','research','pavilion'])finishObjective(w,a,id);assert.equal(w.m.stageId,'bridge');}
function toMeeting(w,a){toValve(w,a);finishObjective(w,a,'bridge');assert.equal(w.m.stageId,'meeting');w.put(at('meeting'));a.action();assert.equal(w.m.reunion?.phase,'film');w.m.update(REUNION_IMPACT+.01);assert.ok(w.m.reunionBroken);w.m.update(REUNION_DURATION+.01);assert.equal(w.m.reunion.phase,'combat');assert.equal(w.m.groups().meeting.deployed,1);}
function toSphere(w,a){toMeeting(w,a);w.clear();assert.equal(w.m.reunion.phase,'sphere');assert.ok(a.bodyClasses.has('m09-reunion-active'));}
function finish(w,a){w.m.update(SPHERE_EXCHANGE_DURATION+.01);assert.equal(w.m.stageId,'core');for(const id of ['core','control','liberation','extraction'])finishObjective(w,a,id);assert.equal(w.m.completed,true);}
test('N9 actual page: fresh start, physical irrigation, quality reload keeps route'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('ghju','0'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toValve(w,a);a.c.updateHUD();assert.ok(w.irrigation.at(-1));assert.equal(w.doors.get('access'),true);
 const before=w.m.stage,record=saved(storage,'ghju');assert.equal(record.stage,S.bridge);
 a.quality('balanced');const nextHref=a.loc.href,v=world('ghju',storage,nextHref),b=host(v,nextHref);start(v,b);b.c.updateHUD();
 console.log(JSON.stringify({checkpointBefore:before,checkpointAfter:v.m.stage,irrigationAfter:v.irrigation.at(-1),resume:new URL(nextHref).searchParams.get('resume')}));
 if(BASELINE){assert.equal(v.m.stageId,'access');assert.equal(v.irrigation.at(-1),false);return;}
 assert.equal(v.m.stageId,'bridge');assert.equal(v.irrigation.at(-1),true);assert.equal(v.doors.get('access'),true);assert.equal(b.marks.get('pavilion'),true);assert.equal(b.marks.get('access'),true);assert.equal(new URL(nextHref).searchParams.get('resume'),'1');assert.equal(new URL(nextHref).searchParams.get('quality'),'balanced');assert.equal(new URL(nextHref).searchParams.get('suit'),'6');assert.equal(readCampaignCheckpoint(9,'ghju',storage).stage,S.bridge);
 assert.equal(missionCycleRedirect(9,'chapter',{search:new URL(url('ghju','1')).search,storage}),null);
});
test('N9 interruption after Brute defeat resumes dialogue, not a second Brute'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('ghju','1'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toSphere(w,a);const v=world('ghju',storage,href,BASELINE?true:false),b=host(v,href);start(v,b);
 console.log(JSON.stringify({phaseBefore:w.m.reunion.phase,phaseAfter:v.m.reunion?.phase,bruteAfter:v.m.groups().meeting?.alive||0,breached:v.m.reunionBroken}));
 if(BASELINE){assert.equal(v.m.reunion.phase,'combat');assert.equal(v.m.groups().meeting.alive,1);return;}
 assert.equal(v.m.reunion.phase,'sphere');assert.equal(v.m.groups().meeting,undefined);assert.equal(v.m.reunionBroken,true);assert.ok(b.bodyClasses.has('m09-reunion-active'));assert.equal(v.g.player.x,REUNION_RETURN.x);v.m.update(SPHERE_EXCHANGE_DURATION+1);assert.equal(v.m.reunion.elapsed,0,'restored scene waits for actual cast ready');v.ready=true;v.m.update(SPHERE_EXCHANGE_DURATION+.01);assert.equal(v.m.stageId,'core');assert.equal(v.m.reunion,null);assert.ok(!b.bodyClasses.has('m09-reunion-active'));assert.equal(saved(storage,'ghju').stage,S.core);
});
test('N9 explicit replay preserves official saved route and does not credit completion'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),official=url('lylu','0'),w=world('lylu',storage,official),a=host(w,official);start(w,a);toValve(w,a);const old=saved(storage,'lylu');
 const href=url('lylu','0','replay'),v=world('lylu',storage,href),b=host(v,href);start(v,b);toSphere(v,b);finish(v,b);assert.equal(b.debrief.length,1);
 console.log(JSON.stringify({lastCleared:storage.getItem('pink-wars-last-cleared'),record:b.debrief[0].record??true,campaignSaved:!!saved(storage,'lylu')}));
 if(BASELINE){assert.equal(storage.getItem('pink-wars-last-cleared'),'9');assert.equal(saved(storage,'lylu'),null);return;}
 assert.equal(storage.getItem('pink-wars-last-cleared'),null);assert.deepEqual(saved(storage,'lylu'),old);assert.equal(b.debrief[0].record,false);assert.equal(b.debrief[0].game,null);assert.equal(saved(storage,'lylu',false),null);
});
if(!BASELINE){
 for(const hero of ['ghju','lylu'])test('N9 '+hero+' complete ordered route, partial hold recovery, compatible renderer, official debrief',()=>{
  const storage=memory(),href=url(hero,'0').replace('renderer=webgl','renderer=webgpu'),w=world(hero,storage,href),a=host(w,href);start(w,a);toSphere(w,a);
  // Pause checkpoint during the exchange retains the defeated Brute and the pending dialogue.
  a.c.retryMissionCheckpoint();assert.equal(w.m.reunion.phase,'sphere');assert.equal(w.m.groups().meeting,undefined);assert.ok(w.m.reunionBroken);
  w.m.update(SPHERE_EXCHANGE_DURATION+.01);assert.equal(w.m.stageId,'core');finishObjective(w,a,'core');
  assert.equal(w.m.stageId,'control');w.put(at('control'));w.m.update(.016);w.clear();assert.equal(w.m.nearInteraction()?.id,'control');a.action();assert.ok(w.m.hold);w.g.time+=5;w.m.update(.016);a.c.updateHUD();assert.ok(a.$('timer').children[0].textContent.includes('ATTAQUE DE DONNÉES'));
  assert.ok(w.m.hold.remaining<L.HOLDS.control);assert.equal(w.m.done.includes('control'),false);assert.equal(saved(storage,hero).stage,S.control);assert.equal(saved(storage,hero).done.includes('control'),false);
  // Actual normal renderer failure callback preserves route, suit, character and consumed resume flag.
  a.c.onRenderFailure(new Error('WebGPU test'));assert.equal(a.loc.href,href.replace('resume=0','resume=1'),'never reload without player action');assert.equal(a.c.running,false);assert.equal(a.c.recovering,true);assert.equal(a.c.hud.hidden,true);assert.equal(a.c.startButton.disabled,false);assert.equal(a.interruptions.length,2);assert.equal(a.interruptions[0].waiting,true);assert.equal(a.interruptions[1].refresh,true);assert.equal(a.interruptions[1].checkpoint,true);assert.equal(a.interruptions[1].mission,9);assert.equal(a.interruptions[1].characterId,hero);assert.equal(typeof a.interruptions[1].onReload,'function');a.interruptions[1].onReload();const next=a.loc.href;assert.equal(new URL(next).searchParams.get('renderer'),'webgl');assert.equal(new URL(next).searchParams.get('safe'),'1');assert.equal(new URL(next).searchParams.get('quality'),'high');assert.equal(new URL(next).searchParams.get('resume'),'1');assert.equal(new URL(next).searchParams.get('suit'),'6');
  const v=world(hero,storage,next),b=host(v,next);start(v,b);b.c.updateHUD();assert.equal(v.m.stageId,'control');assert.equal(v.m.hold,null);assert.ok(v.m.done.includes('core'));assert.equal(v.line.at(-1),false);assert.equal(v.irrigation.at(-1),true);assert.ok(v.m.reunionBroken);assert.equal(v.m.reunion,null);assert.equal(b.marks.get('core'),true);assert.equal(b.partner.at(-1),S.control);
  for(const id of ['control','liberation','extraction'])finishObjective(v,b,id);
  assert.ok(v.m.completed);assert.deepEqual(v.m.done,L.INTERACTIONS.map(i=>i.id));assert.equal(saved(storage,hero),null);assert.equal(b.debrief.length,1);assert.equal(b.debrief[0].record,true);assert.equal(storage.getItem('pink-wars-last-cleared'),'9');
  b.click();assert.equal(v.m.stageId,'access');assert.equal(v.m.reunionBroken,false);assert.equal(v.irrigation.at(-1),false);assert.equal(v.doors.get('access'),false);
 });
 test('N9 fresh boot, preview isolation, valid legacy v1 and malformed phase rules',()=>{
  const storage=memory(),href=url('ghju','0'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toValve(w,a);const old=saved(storage,'ghju');
  const f=world('ghju',storage,href),b=host(f,href);b.c.startMission();assert.equal(f.m.stageId,'access');assert.deepEqual(saved(storage,'ghju'),old,'fresh boot pending first rendered frame does not destroy old save');b.c.begin();assert.equal(saved(storage,'ghju').stage,0);assert.equal(new URL(b.loc.href).searchParams.get('resume'),'1');
  storage.setItem(key('ghju'),JSON.stringify(old));
  for(const extra of ['&creator=play','&preview=1','&official=0','&debug=1','&replay=1']){
   const preview=url('ghju','1','campaign',extra),r=world('ghju',storage,preview),z=host(r,preview);start(r,z);assert.equal(r.campaign,false);assert.equal(r.m.stageId,'access');assert.deepEqual(saved(storage,'ghju'),old);
  }
  assert.equal(readCampaignCheckpoint(9,'lylu',storage),null);assert.equal(readCampaignProgress(storage)[9].state,'checkpoint');
  const meeting={version:1,stage:S.meeting,done:L.INTERACTIONS.slice(0,S.meeting).map(x=>x.id),breached:true};
  storage.setItem(key('ghju'),JSON.stringify(meeting));let r=world('ghju',storage,url('ghju','1')),z=host(r,url('ghju','1'));start(r,z);assert.equal(r.m.reunion?.phase,'combat');assert.equal(r.m.groups().meeting.deployed,1);
  storage.setItem(key('ghju'),JSON.stringify({...meeting,breached:false,reunionPhase:'sphere'}));r=world('ghju',storage,url('ghju','1'));z=host(r,url('ghju','1'));start(r,z);assert.equal(r.m.reunion,null);assert.equal(r.m.reunionBroken,false);
  storage.setItem(key('ghju'),JSON.stringify({...meeting,stage:S.extraction,done:['access'],reunionPhase:'sphere'}));r=world('ghju',storage,url('ghju','1'));z=host(r,url('ghju','1'));start(r,z);assert.equal(r.m.stageId,'access');assert.equal(r.m.reunionBroken,false);
 });
}
