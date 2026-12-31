import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import * as L from '../dist/m18bis-campaign-layout.js';
import * as Legacy from '../dist/m18-layout.js';
import {createM18Mission} from '../dist/m18-mission.js';
import {SOURCE,RELAY,SOURCE_STAND,RELAY_STAND} from '../dist/m18-pweis-local.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {m18SafeLaunch,m18RecoveryURL,m18CheckpointZ} from '../dist/m18-safe-launch.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {ENDING,LOGS} from '../dist/m18-story.js';
const BASELINE=process.env.PW_REPRODUCE_N18==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau18.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};};
const key=(hero,campaign=true)=>(campaign?'pink-wars-m18-checkpoint-v1-':L.CHECKPOINT_NAMESPACE)+hero;
const saved=(storage,hero,campaign=true)=>JSON.parse(storage.getItem(key(hero,campaign))||'null');
function seed(storage,hero,stage,campaign=true,extra={}){storage.setItem(key(hero,campaign),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),reads:['ridge'],...extra}));}
function host(w,href){
 // Real page functions and LCD clock; only WebGL/DOM/audio output use
 // observables. begin() is called after the simulated successful first render.
 const elements=new Map(),marks=new Map(),objectives=[],partner=[],notice=[],guides=[],door=[];
 let camera=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){}}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();return {ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){this.children=args;},append(){}};};
 doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=u};
 const params=new URLSearchParams(loc.search);
 const c=vm.createContext({L:w.layout,URL,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=u;loc.search=new URL(u).search;}},mission:w.m,game:w.g,characterId:w.hero,lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,done=true)=>marks.set(id,done),setAvailable(){},reset:()=>door.push('reset'),restoreDoor:()=>door.push('opened'),partner:{sync:(_g,s)=>partner.push(s)}},
  useBis:w.layout.LEVEL_ID==='m18bis-helix',isBisPreview:!w.campaign,traversal:w.g.traversal,defenses:{reset(){}},missionTime:0,shotsFired:0,hits:0,$,document:doc,window:{},setTimeout:()=>0,clearTimeout(){},clock:0,noticeUntil:0,hitUntil:0,cue(){},
  combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v)},reading:null,yaw:0,levelArrow:items=>{guides.push(items);return null;},missionCountdown,lastDevices:'',
  completed:()=>w.m.completed,shade:node(),running:false,paused:false,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){},openDocument(){},notice:n=>notice.push(n),
  startButton:{disabled:false},fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys:new Set(),pinkControls:{reset(){}},touchControls:{root:{},reset(){}},weaponFeel:{reset(){}},canvas:null
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission(', 'function clearVisuals('),slice('function interact(){','function finishMission('),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){','startButton.addEventListener')].join('\n'),c);
 const r1Statement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(r1Statement);
 w.stageHook=(i,s)=>c.showStage(i,s);
 return {c,loc,params,marks,objectives,partner,$,camera:()=>camera,notice,guides,door,action:(controls)=>{c.controls=controls;vm.runInContext(r1Statement,c);}};
}
function world(hero='ghju',storage=memory(),{campaign=true,enabled=true,layout=L}={}){
 const traversal=layout.createTraversal(),cols=layout.buildCollisions(),g=new ArenaGame(cols,()=>.5,traversal,hero);g.campaignArrivalPolicy=true;const notices=[],stages=[],pweis=[],lines=[];let finishes=0,stageHook=null;
 const m=createM18Mission({game:g,characterId:hero,storage,campaign,layout,localIsolation:enabled,...(layout===L?{syncRound:L.syncRound,checkpointNamespace:campaign?null:L.CHECKPOINT_NAMESPACE}:{}),hooks:{notice:n=>notices.push(n),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},say:n=>lines.push(n),pweis:s=>pweis.push(s),setObstacles:(_,{done})=>{if(!done.has('s8-0'))g.traversal.setCoreOpen?.(false);},finish:()=>finishes++}});
 const place=(x,z,elevation,grounded=true)=>{Object.assign(g.player,{x,z,elevation:elevation??g.surfaceHeight(x,z),grounded,verticalSpeed:0});m.update();};
 const go=it=>place(it.x,it.z,it.y);
 const tick=(s,clear=false,stopStage=null)=>{for(let i=0;i<Math.round(s*10);i++){g.time+=.1;if(clear)g.enemies.length=0;m.update();if(stopStage!==null&&m.stage!==stopStage)break;}};
 return {g,m,notices,stages,pweis,lines,storage,hero,campaign,layout,place,go,tick,finishes:()=>finishes,cp:()=>saved(storage,hero,campaign),set stageHook(f){stageHook=f;}};
}
function arrive(w,stage){const it=w.layout.INTERACTIONS[stage];w.go(it.face??it);return it;}
function clear(w){w.g.enemies.length=0;w.m.update();}
function controls(button=5){const input=createPinkWarsInput(),p={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))},keys=new Set();input.read(.1,keys,[p],{focused:true});p.buttons[button]={pressed:true,value:1,touched:true};const r=input.read(.1,keys,[p],{focused:true});assert.equal(r.interact,button===5);return r;}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
const url=(hero,resume,campaign=true)=>'https://pink-war.vercel.app/niveau18.html?character='+hero+'&source=campaign&quality=high&renderer=webgl&creator=play&suit=7'+(campaign?'':'&edition=18bis')+(resume===null?'':'&resume='+resume);
const CAL=L.INTERACTIONS.findIndex(x=>x.id==='s5-1'),ARENA=L.INTERACTIONS.findIndex(x=>x.id==='arena'),ISO=L.INTERACTIONS.findIndex(x=>x.id==='wave-b');
function reach(w,stage,a){assert.equal(w.m.stage,stage);const it=arrive(w,stage);clear(w);if(w.m.stage===stage&&!w.m.hold){w.go(it.face??it);a.action(controls());}return it;}
function walkPath(w,from,to){
 const path=L.findCampaignRoute(from,to);assert.ok(path.length>=2,'actual route '+JSON.stringify({from,to}));const p=w.g.player;
 Object.assign(p,{x:from.x,z:from.z,elevation:from.y,grounded:true,verticalSpeed:0});let steps=0;
 for(const end of path.slice(1)){
  const dx=end.x-p.x,dz=end.z-p.z,n=Math.ceil(Math.hypot(dx,dz)/.08);
  for(let j=0;j<n;j++){moveInArena(p,dx/n,dz/n,.55,w.g.obstacles);p.elevation=L.groundSample(p.x,p.z);steps++;}
 }
 assert.ok(Math.hypot(p.x-to.x,p.z-to.z)<.15,'physical destination');w.m.update();return steps;
}

test('actual N18 fresh launch, progression, quality and safe recovery'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',8);seed(storage,'lylu',17);seed(storage,'ghju',5,false);
 const w=world('ghju',storage),a=host(w,url('ghju','0'));a.c.startMission();
 assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(new URL(a.loc.href).searchParams.get('resume'),'0','fresh not consumed until gameplay begins');
 assert.equal(new URL(m18RecoveryURL(a.loc.href)).searchParams.get('resume'),'0','failed pre-game boot still honors fresh intent');
 a.c.begin();w.g.invulnerable=1e9;
 reach(w,0,a);assert.equal(w.m.stage,1);reach(w,1,a);assert.equal(w.m.hold.total,22);w.tick(22.2,true,1);assert.equal(w.m.stage,2);assert.equal(w.cp().stage,2);
 const next=missionQualityURL(a.loc.href,'balanced'),recover=m18RecoveryURL(next),q=new URL(recover).searchParams;
 assert.equal(q.get('safe'),'1');assert.equal(q.get('quality'),'balanced');for(const [k,v] of [['renderer','webgl'],['suit','7'],['character','ghju'],['source','campaign'],['creator','play']])assert.equal(q.get(k),v);
 const expectedZ=m18CheckpointZ({resume:q.get('resume')!=='0',save:w.cp(),interactions:L.INTERACTIONS,stages:L.STAGES});
 const re=world('ghju',storage),h=host(re,recover);start(re,h);
 if(BASELINE){assert.equal(q.get('resume'),'0');assert.equal(re.m.stage,0);assert.equal(re.cp().stage,0);assert.equal(expectedZ,L.STAGES[0].checkpoint.z);console.log(JSON.stringify({organicStageBeforeReload:2,resumeAfterRecovery:q.get('resume'),stageAfterRecovery:re.m.stage,checkpointLost:true,warmZ:expectedZ}));return;}
 assert.equal(q.get('resume'),'1');assert.equal(re.m.stage,2);assert.equal(re.cp().stage,2);assert.deepEqual(re.m.done,['s0-0','s0-1']);assert.equal(expectedZ,L.STAGES[2].checkpoint.z);assert.equal(h.camera(),L.STAGES[2].checkpoint);assert.equal(h.marks.get('s0-0'),true);assert.equal(h.marks.get('s0-1'),true);assert.equal(h.partner.at(-1),2);
 assert.equal(saved(storage,'lylu').stage,17);assert.equal(saved(storage,'ghju',false).stage,5);assert.equal(m18SafeLaunch(q,{phone:true,quality:'balanced'}),true);console.log(JSON.stringify({organicStageBeforeReload:2,resumeAfterRecovery:q.get('resume'),stageAfterRecovery:re.m.stage,checkpointLost:false,warmZ:expectedZ}));
});
test('N18 completed calibration survives checkpoint without granting module'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',CAL);const w=world('ghju',storage),a=host(w,url('ghju','1'));start(w,a);
 const it=reach(w,CAL,a);assert.equal(w.m.hold.total,22);w.tick(10,true);assert.notEqual(w.cp().moduleReady,true);
 const partial=world('ghju',storage),p=host(partial,url('ghju','1'));start(partial,p);assert.equal(partial.m.stage,CAL);assert.equal(partial.m.hold,null);assert.equal(partial.m.localIsolation.state,'seated');
 reach(partial,CAL,p);partial.tick(22.2,true,CAL);assert.equal(partial.m.stage,CAL);assert.equal(partial.m.localIsolation.state,'ready');assert.equal(partial.m.hold,null);assert.ok(!partial.m.done.includes('s5-1'));
 p.c.updateHUD();assert.ok(p.objectives.at(-1).detail.toLowerCase().includes('module'));assert.equal(partial.cp().stage,CAL);
 const checkpoint=partial.cp(),re=world('ghju',storage),h=host(re,m18RecoveryURL(p.loc.href));start(re,h);
 if(BASELINE){assert.equal(checkpoint.moduleReady,undefined);assert.equal(re.m.localIsolation.state,'seated');console.log(JSON.stringify({calibrated:true,stage:CAL,storedReady:false,stateAfterReload:re.m.localIsolation.state,calibrationLost:true}));return;}
 assert.equal(checkpoint.moduleReady,true);assert.equal(re.m.stage,CAL);assert.equal(re.m.localIsolation.state,'ready');assert.equal(re.m.hold,null);assert.equal(re.cp().moduleReady,true);assert.equal(re.pweis.at(-1).state,'ready');assert.equal(h.marks.get('intel-ridge'),true);assert.equal(h.marks.get('s5-1'),false);
 h.c.retryMissionCheckpoint();assert.equal(re.m.localIsolation.state,'ready');assert.equal(re.cp().moduleReady,true);assert.equal(re.m.nearInteraction()?.id==='pweis-module-take',false);
 const steps=walkPath(re,L.STAGES[CAL].checkpoint,SOURCE_STAND);
 h.c.updateHUD();assert.match(h.$('prompt').textContent,/F \/ R1/);assert.equal(re.m.nearInteraction()?.id,'pweis-module-take');assert.equal(h.guides.at(-1)[0].x,SOURCE_STAND.x);
 h.action(controls(11));assert.equal(re.m.localIsolation.state,'ready');h.action(controls());assert.equal(re.m.localIsolation.state,'carried');assert.equal(re.m.stage,ARENA);assert.ok(re.m.done.includes('s5-1'));assert.equal(re.cp().moduleReady,undefined);
 console.log(JSON.stringify({calibrated:true,stage:CAL,storedReady:true,stateAfterReload:'ready',calibrationLost:false,physicalSourceSteps:steps,moduleOnlyOnR1:true}));
});
if(!BASELINE){
 test('N18 module insertion interruption, real path and 3/3 local relays without civil cut',()=>{
  const storage=memory();seed(storage,'lylu',ISO);const w=world('lylu',storage),a=host(w,url('lylu','1'));start(w,a);assert.equal(w.m.localIsolation.state,'carried');
  // Existing real route leads to the local receiver. Do not trigger a
  // fictional command through a wall or from a different floor.
  const steps=walkPath(w,L.STAGES[ISO].checkpoint,RELAY_STAND);clear(w);assert.ok(steps>0);assert.equal(w.m.nearInteraction()?.id,'wave-b');
  a.c.updateHUD();assert.match(a.$('prompt').textContent,/F \/ R1/);assert.match(a.objectives.at(-1).detail,/4,5 S/);
  a.action(controls());assert.equal(w.m.localIsolation.state,'inserting');assert.equal(w.m.hold.total,50);a.c.updateHUD();assert.match(a.objectives.at(-1).detail,/RESTEZ AU PUPITRE/);assert.match(a.$('timer').getAttribute('aria-label'),/^ISOLEMENT LOCAL DES DÉFENSES/);
  w.tick(1.8,true);assert.equal(w.m.localIsolation.cascade,1);assert.equal(w.m.localIsolation.civilOnline,true);
  w.place(RELAY_STAND.x+2,RELAY_STAND.z,0);assert.equal(w.m.localIsolation.state,'carried');assert.equal(w.m.hold,null);assert.equal(w.cp().stage,ISO);assert.ok(w.notices.some(n=>n.includes('LIAISON INTERROMPUE')));
  const re=world('lylu',storage),h=host(re,url('lylu','1'));start(re,h);assert.equal(re.m.localIsolation.state,'carried');assert.equal(re.m.hold,null);
  re.go(RELAY_STAND);clear(re);h.action(controls());assert.equal(re.m.localIsolation.state,'inserting');
  re.tick(3,true);assert.equal(re.m.localIsolation.cascade,2);const retry=world('lylu',storage),k=host(retry,url('lylu','1'));start(retry,k);assert.equal(retry.m.localIsolation.state,'carried');assert.equal(retry.m.localIsolation.cascade,0);
  retry.go(RELAY_STAND);clear(retry);k.action(controls());retry.tick(4.6,true);assert.equal(retry.m.localIsolation.state,'inserted');assert.equal(retry.m.localIsolation.cascade,3);assert.equal(retry.m.localIsolation.civilOnline,true);assert.ok(retry.m.hold);assert.equal(retry.cp().stage,ISO);
  k.c.updateHUD();assert.match(k.objectives.at(-1).detail,/3\/3/);
  retry.place(RELAY_STAND.x+2,RELAY_STAND.z,0);retry.tick(45.6,true,ISO);assert.equal(retry.m.stage,ISO+1);assert.ok(retry.m.done.includes('wave-b'));
  const validated=world('lylu',storage);start(validated,host(validated,url('lylu','1')));assert.equal(validated.m.localIsolation.state,'inserted');assert.equal(validated.m.localIsolation.cascade,3);assert.equal(validated.m.localIsolation.civilOnline,true);
  console.log(JSON.stringify({receiverMovementSteps:steps,localRelays:3,civilOnline:true,partialInsertionReplayed:true,validatedInsertionRestored:true}));
 });
 test('N18 rejects ready flag outside canonical source and isolates hero/preview',()=>{
  const storage=memory();seed(storage,'ghju',CAL-1,true,{moduleReady:true});seed(storage,'lylu',CAL,true,{moduleReady:true});seed(storage,'ghju',CAL,false,{moduleReady:true});
  const w=world('ghju',storage);start(w,host(w,url('ghju','1')));assert.equal(w.m.localIsolation.state,'seated');assert.equal(w.cp().moduleReady,undefined);
  const preview=world('ghju',storage,{campaign:false});start(preview,host(preview,url('ghju','1',false)));assert.equal(preview.m.localIsolation.state,'ready');assert.equal(preview.cp().moduleReady,true);assert.equal(saved(storage,'lylu').moduleReady,true);
  const noVisual=world('ghju',storage,{campaign:false,enabled:false});start(noVisual,host(noVisual,url('ghju','1',false)));assert.equal(noVisual.m.localIsolation.enabled,false);assert.equal(noVisual.cp().moduleReady,undefined);assert.equal(saved(storage,'lylu').moduleReady,true);
  const bad={version:1,stage:CAL,done:['bad'],reads:[],moduleReady:true};storage.setItem(key('ghju'),JSON.stringify(bad));const reset=world('ghju',storage);start(reset,host(reset,url('ghju','1')));assert.equal(reset.m.stage,0);assert.equal(reset.m.localIsolation.state,'seated');assert.equal(reset.cp().moduleReady,undefined);
 });
 test('actual N18 all 21 objectives with active local PWEIS, gate and finish replay',()=>{
  const storage=memory(),w=world('ghju',storage),a=host(w,url('ghju','1'));start(w,a);
  for(let i=0;i<L.INTERACTIONS.length;i++){
   const it=L.INTERACTIONS[i];assert.equal(w.m.stage,i,it.id);
   if(it.id==='extract'){
    assert.ok(w.m.done.includes('s8-0'));assert.ok(!w.g.obstacles.some(c=>c.kind==='core-seal'));w.g.traversal.setCoreOpen(true);
    assert.equal(L.canActivate(it,{x:it.face.x,z:-223.57,elevation:it.face.y}),false);
   }
   if(i===ISO){w.go(RELAY_STAND);clear(w);a.action(controls());}
   else reach(w,i,a);
   if(i===CAL){assert.equal(w.m.hold.total,22);w.tick(22.2,true,i);assert.equal(w.m.localIsolation.state,'ready');w.go(SOURCE_STAND);a.action(controls());}
   else if(w.m.stage===i){const total=stageCycleSeconds(18,it.id,L.HOLDS[it.id]??0);if(total)assert.equal(w.m.hold.total,total);w.tick(total+.4,true,i);}
   for(let j=0;j<3&&w.m.stage===i;j++)clear(w);
   assert.equal(w.m.stage,i+1,it.id+': '+JSON.stringify(w.m.hold));assert.ok(w.m.done.includes(it.id));
   if(!w.m.completed)assert.equal(w.cp().stage,i+1);
   a.c.updateHUD();assert.equal(a.marks.get(it.id),true);
  }
  assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);
  const re=world('ghju',storage);seed(storage,'ghju',20);const h=host(re,url('ghju','1'));start(re,h);assert.equal(re.m.stageId,'extract');assert.ok(h.door.includes('opened'));assert.equal(h.marks.get('s8-0'),true);assert.equal(re.g.traversal.canWalk(9.62,-223.92,.55,{x:9.62,z:-223.57,elevation:.54}),true);
  let click,debriefLevel=null;const startButton={textContent:'',disabled:false,addEventListener:(_name,fn)=>click=fn};
  Object.assign(a.c,{ambience:null,cityBed:null,localStorage:storage,ENDING,LOGS,startButton,status:{},started:true,recovering:false,bootFailed:false,bootBusy:false,addHideoutDebrief:(_parent,options)=>{debriefLevel=options.level;return{href:'./planque.html'};}});
  vm.runInContext(slice('function finishMission(){','function missionLost()')+'\n'+slice("startButton.addEventListener('click'", "$('doc-close')"),a.c);
  a.c.finishMission();assert.equal(startButton.textContent,'REJOUER LE NIVEAU 18 →');assert.equal(debriefLevel,18);assert.equal(storage.getItem('pink-wars-last-cleared'),'18');
  seed(storage,'ghju',CAL,true,{moduleReady:true});seed(storage,'lylu',5);seed(storage,'ghju',4,false);click();assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(w.m.localIsolation.state,'seated');assert.equal(w.cp().moduleReady,undefined);assert.equal(saved(storage,'lylu').stage,5);assert.equal(saved(storage,'ghju',false).stage,4);
  assert.match(page,/onInteract:\(\)=>interact\(\)/);assert.match(page,/kind==='interact'\)interact\(\)/);assert.match(read('niveau18.html'),/niveau18\.js\?v=.*safe-launch-2-checkpoint-module-1/);
  assert.match(page,/if\(!checkBoot\(\)\)return;presentedFrames\+\+/);assert.match(page,/if\(recovering\|\|bootFailed\)\{location\.assign\(m18RecoveryURL/);
 });
}
