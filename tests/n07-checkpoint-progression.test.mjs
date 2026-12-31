import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import * as L from '../dist/m07-layout.js';
import {createM07Mission,PORTAL_CHARGE,ADAPT_EVERY} from '../dist/m07-mission.js';
import {M07_ENTRY_SENSORS,M07_SENSOR_DELAY,M07_SENSOR_DONE} from '../dist/m07-entry-sensor-plan.js';
import {VEILLE_PANEL_ID} from '../dist/m07-veille-barrier-plan.js';
import {VEILLE_LETTER_ID} from '../dist/m07-veille-letter.js';
import {createTraceReader,SOURCE_TRACES,TRACE_SECONDS} from '../dist/m07-pweis-traces.js';
import {rasterizeCampaignGround} from '../dist/campaign-encounter-performance.js';
import {m07ClinicDoorState} from '../dist/m07-clinic-finish.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {missionCycleRedirect} from '../dist/refuge-mission-entry.js';
import {ENDING,LOGS} from '../dist/m07-story.js';
const BASELINE=process.env.PW_REPRODUCE_N07==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau7.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),dump:()=>[...data.entries()]};};
const key=(hero,campaign=true)=>(campaign?'pink-wars-m07-checkpoint-v1-':'pink-wars-preview-m07-checkpoint-v1-')+hero;
const saved=(storage,hero,campaign=true)=>JSON.parse(storage.getItem(key(hero,campaign))||'null');
const S=L.STAGE_INDEX,at=id=>L.INTERACTIONS.find(i=>i.id===id);
const url=(hero,resume,renderer='webgl',source='campaign',extra='')=>'https://pink-war.vercel.app/foret.html?character='+hero+'&source='+source+'&quality=high&renderer='+renderer+'&suit=6&autostart=1'+(resume===null?'':'&resume='+resume)+extra;
let cpModule=null;if(!BASELINE)cpModule=await import('../dist/m07-checkpoint.js');
function modeFor(href,storage){return BASELINE?true:cpModule.isM07Campaign(new URL(href).search,storage);}
function world(hero='ghju',storage=memory(),href=url(hero,'1')){
 const campaign=modeFor(href,storage),base=L.buildCollisions(),door=m07ClinicDoorState(3.8),t=L.createTraversal();t.navigation={rasterizeSolid:rasterizeCampaignGround};
 const g=new ArenaGame([...base,...door.boxes],()=>.46,t,hero);g.configureWeaponAccess({mode:'campaign',level:7});const notices=[],stages=[],lines=[],sensor=[],flow=[],barrier=[];let stageHook=null,finishes=0;
 const m=createM07Mission({game:g,characterId:hero,storage,campaign,baseCollisions:base,extraObstacles:door.boxes,hooks:{notice:n=>notices.push(n),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},say:n=>lines.push(n),entrySensor:id=>sensor.push(id),setMillFlow:on=>flow.push(on),veilleDoorState:(open,anim)=>barrier.push({open,anim}),veillePowered:()=>true,finish:()=>finishes++}});
 const go=(x,z,y=g.surfaceHeight(x,z))=>{Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0});m.update(.016);};
 const tick=(s,clear=false,stop=null)=>{for(let i=0;i<Math.ceil(s*4);i++){g.time+=Math.min(.25,s-i*.25);if(clear)g.enemies.length=0;m.update(.016);if(stop!==null&&m.stage!==stop)break;}};
 return {g,m,storage,hero,campaign,door,notices,stages,lines,sensor,flow,barrier,go,tick,finishes:()=>finishes,cp:()=>saved(storage,hero,campaign),set stageHook(f){stageHook=f;}};
}
function host(w,href){
 // Actual source entry functions; output observables for DOM/GPU/audio, no phone emulation.
 const elements=new Map(),marks=new Map(),objectives=[],guides=[],events=new Map(),notice=[],restored=[],docs=[],letter=[],debrief=[];let camera=null,click=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){}},append(){}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();const n={ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){n.children=args;},append(){},querySelector(){return node();},parentElement:{},addEventListener:(name,fn)=>events.set(name,fn)};return n;};
 doc.createElement=node;const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=new URL(u,loc.href).href,replace:u=>loc.href=new URL(u,loc.href).href,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};const keys=new Set();const noop=()=>{};const traceReader=createTraceReader(),dock={reset(){},letterRead:v=>letter.push(v),begin:()=>null,near:()=>false};
 const c=vm.createContext({L,URL,URLSearchParams,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=u;loc.search=new URL(u).search;}},mission:w.m,game:w.g,characterId:w.hero,campaignRun:w.campaign,activeQuality:new URL(href).searchParams.get('quality')||'high',lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,done=true)=>marks.set(id,done),setAvailable(){},resetControls(){},restoreMemory:v=>restored.push([...v]),sources:{watch:{reset(){}}},playControl(){},world:{grotte:{controlDock:dock}}},missionTime:0,shotsFired:0,hits:0,$,document:doc,window:{addEventListener(){}},navigator:{getGamepads:()=>[pad]},setTimeout:()=>0,clearTimeout(){},clock:0,noticeUntil:0,hitUntil:0,cue(){},console:{error(){}},
  combatHud:{update(){},reset(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),isOpen:false},reading:null,yaw:0,levelArrow:(...args)=>{guides.push(args[0]);return null;},missionCountdown,lastDevices:'',skillMenu:null,
  completed:()=>w.m.completed,shade:node(),running:false,paused:false,recovering:false,started:true,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){c.reading=null;},openDocument(log){docs.push(log);c.reading=log;},notice:n=>notice.push(n),
  startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},status:{},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,w.storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:node(),reset(){},state:{}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,
  ambience:null,cityBed:null,riverBedAudio:null,heroAudio:{stop(){}},resetFPSCameraMotion:noop,resetShoulderBoom:noop,resetCampaignHeroMotion:noop,pauseMenu:{show(){},hide(){}},camera:{},localStorage:w.storage,ENDING,LOGS,
  SOURCE_TRACES,traceReader,traceFX:null,createTraceFX:()=>({update(){}}),T:{},scene:{},companion:{name:'Gaby'},VEILLE_LETTER_ID,veilleTouchStrike:()=>false,veillePanel:()=>w.g.obstacles.find(b=>b.id===VEILLE_PANEL_ID),writeText:(n,v)=>n.textContent=v,addHideoutDebrief:(_parent,options)=>{debrief.push(options);return node();},clearHideoutDebrief(){},appendMissionQuality:(p,v)=>{p.set('quality',v);return p;},readMissionQuality:()=>new URL(loc.href).searchParams.get('quality')||'high'
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('const veilleDock=','function clearVisuals('),slice('function interact(scanned=false){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),slice('function onRenderFailure(error){','function resize()'),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'"))].join('\n'),c);
 w.stageHook=(i,s)=>c.showStage(i,s);
 const actionStatement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(actionStatement);
 const control=(button)=>{pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[button]={pressed:true,value:1,touched:true};return controller.read(.07,keys,[pad],{focused:true});};
 function action(button=5){c.controls=control(button);assert.equal(c.controls.interact,button===5);vm.runInContext(actionStatement,c);}
 const traceStatement=page.split('\n').find(s=>s.includes('const traceResult=traceReader.update('))?.trim().replace('updateMissionEscort(dt);','');assert.ok(traceStatement);
 function traceStep(dt){c.dt=dt;vm.runInContext('{'+traceStatement+'}',c);}
 return {c,loc,params,marks,objectives,$,camera:()=>camera,notice,restored,docs,letter,debrief,action,traceReader,traceStep,click:()=>click(),quality:v=>{c.quality.value=v;events.get('change')();}};
}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
function clear(w){w.g.enemies.length=0;w.m.update(.016);}
function use(w,a,id){const it=at(id);w.go(it.x,it.z,it.y);assert.equal(w.m.nearInteraction()?.id,id,id);a.action();if(a.c.reading)a.c.closeDocument();return it;}
function forest(w,a){const s=M07_ENTRY_SENSORS[0];w.go(s.x,s.z,L.walkHeight(s.x,s.z));assert.equal(w.m.stageId,'sousbois');assert.ok(w.m.pending.includes('sousbois'));w.tick(M07_SENSOR_DELAY+.1,true);assert.equal(w.m.entrySensor,s.id);return s;}
function toRuines(w,a){forest(w,a);w.go(-36,6);clear(w);use(w,a,'treuil');assert.equal(w.m.hold.total,30);w.tick(30.2,true,S.gue);assert.equal(w.m.stageId,'ruines');}
function toCentre(w,a){toRuines(w,a);w.go(4,-20);clear(w);w.tick(PORTAL_CHARGE+.5,true);use(w,a,'vanne');assert.equal(w.m.stageId,'cascade');clear(w);w.go(27,-66);w.go(30,-78);assert.equal(w.m.stageId,'grotte');clear(w);use(w,a,'turbine');assert.equal(w.m.hold.total,45);w.tick(45.2,true,S.grotte);assert.equal(w.m.stageId,'centre');}
function readDocs(w,a){use(w,a,'doc-journal');use(w,a,'doc-dossier');assert.ok(w.m.reads.includes('journal')&&w.m.reads.includes('dossier'));}
function walk(w,points){const p=w.g.player;let n=0;for(const end of points){const dx=end[0]-p.x,dz=end[1]-p.z,steps=Math.ceil(Math.hypot(dx,dz)/.065);for(let j=0;j<steps;j++){w.door.update(1/60,p);moveInArena(p,dx/steps,dz/steps,.55,w.g.obstacles);p.elevation=w.g.surfaceHeight(p.x,p.z);n++;}assert.ok(Math.hypot(p.x-end[0],p.z-end[1])<.17,'physical target '+end+' actual '+[p.x,p.z]);}w.m.update(.016);return n;}

test('N7 actual forest page quality reload retains validated route and menu checkpoint'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('ghju','0','webgpu'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toRuines(w,a);assert.equal(w.m.stage,S.ruines);a.quality('balanced');const next=new URL(a.loc.href),r=world('ghju',storage,next.href),h=host(r,next.href);start(r,h);
 if(BASELINE){assert.equal(saved(storage,'ghju'),null);assert.equal(readCampaignCheckpoint(7,'ghju',storage),null);assert.equal(r.m.stage,0);console.log(JSON.stringify({checkpointBefore:3,stored:false,checkpointAfter:r.m.stage,lost:true}));return;}
 assert.equal(next.searchParams.get('resume'),'1');assert.equal(r.m.stage,S.ruines);assert.ok(r.m.done.includes('treuil'));assert.equal(r.m.entrySensor,M07_ENTRY_SENSORS[0].id);assert.equal(h.marks.get('treuil'),true);assert.equal(h.camera(),L.STAGES[S.ruines].checkpoint);assert.equal(readCampaignCheckpoint(7,'ghju',storage).stage,S.ruines);assert.equal(readCampaignProgress(storage)[7].state,'checkpoint');assert.equal(readCampaignProgress(storage)[7].heroes[0],'ghju');assert.equal(missionCycleRedirect(7,'chapter',{search:next.search,storage}),null);
 h.c.onRenderFailure(new Error('WebGPU lost'));assert.equal(new URL(h.loc.href).searchParams.get('renderer'),'webgl');const re=world('ghju',storage,h.loc.href);start(re,host(re,h.loc.href));assert.equal(re.m.stage,S.ruines);assert.ok(re.m.done.includes('treuil'));assert.equal(saved(storage,'lylu'),null);console.log(JSON.stringify({checkpointBefore:3,stored:true,checkpointAfter:re.m.stage,lost:false,rendererRecovery:true,menuResume:true}));
});
test('N7 physical traces: R1 starts one scan, active HUD and cancellation cannot validate partial reading'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('lylu','1'),w=world('lylu',storage,href),a=host(w,href);start(w,a);const it=at('doc-sentier');w.go(it.x,it.z,it.y);a.c.updateHUD();assert.match(a.$('prompt').textContent,/F \/ R1 · SCANNER/);a.action(11);assert.equal(a.traceReader.state(),null);a.action();assert.ok(a.traceReader.state());a.traceStep(.15);a.c.updateHUD();const prompt=a.$('prompt').textContent,detail=a.objectives.at(-1).detail;
 if(BASELINE){assert.match(prompt,/F \/ R1 · SCANNER/);assert.doesNotMatch(detail,/ANALYSE/);console.log(JSON.stringify({activeScan:true,prompt,actionFalselyOffered:true}));return;}
 assert.match(prompt,/ANALYSE/);assert.doesNotMatch(prompt,/F \/ R1/);assert.match(detail,/Reste près/);assert.equal(a.objectives.at(-1).guided,false);const before=a.traceReader.state().left;a.action();assert.equal(a.traceReader.state().left,before);const physical=walk(w,[[it.x,it.z+it.radius+1.6]]);a.traceStep(.1);assert.equal(a.traceReader.state(),null);assert.ok(!w.m.reads.includes(it.log));assert.ok(!w.cp().reads.includes(it.log));w.go(it.x,it.z,it.y);a.action();for(let i=0;i<Math.ceil(TRACE_SECONDS/.1)+1;i++)a.traceStep(.1);assert.equal(a.traceReader.state(),null);assert.ok(w.m.reads.includes(it.log));assert.ok(w.cp().reads.includes(it.log));assert.equal(a.docs.at(-1),it.log);a.c.closeDocument();const re=world('lylu',storage,href),h=host(re,href);start(re,h);assert.ok(re.m.reads.includes(it.log));assert.equal(h.marks.get(it.id),true);console.log(JSON.stringify({activeScan:true,actionFalselyOffered:false,partialSaved:false,completedScanRestored:true,physicalSteps:physical}));
});
test('N7 journal+dossier before final guard, and no duplicate liaison during SY-05'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory(),href=url('ghju','1'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toCentre(w,a);assert.ok(w.m.alive('centre')>1);readDocs(w,a);assert.equal(w.m.stageId,'centre');a.c.updateHUD();if(!BASELINE){assert.match(a.objectives.at(-1).detail,/PREUVES LUES/);assert.equal(a.objectives.at(-1).guided,false);}clear(w);
 if(BASELINE){assert.equal(w.m.stageId,'centre');use(w,a,'doc-dossier');assert.equal(w.m.stageId,'cour');}else assert.equal(w.m.stageId,'cour');
 use(w,a,'liaison');w.tick(L.HOLDS.liaison-.2,true);w.g.time+=.4;w.m.update(.016);assert.ok(w.m.n08);w.go(at('liaison').x,at('liaison').z,at('liaison').y);const before=w.m.groups().n08.deployed;
 if(BASELINE){assert.equal(w.m.available('liaison'),true);a.action();assert.equal(w.m.hold.name,'liaison');console.log(JSON.stringify({centreBlockedAfterGuards:true,duplicateLiaisonDuringBoss:true,bossCount:before}));return;}
 assert.equal(w.m.available('liaison'),false);a.action();assert.equal(w.m.hold,null);assert.equal(w.m.groups().n08.deployed,before);a.c.updateHUD();assert.equal(a.$('prompt').style.display,'none');clear(w);assert.equal(w.m.stageId,'sortie');assert.ok(w.cp().done.includes('liaison'));const re=world('ghju',storage,href),h=host(re,href);start(re,h);assert.equal(re.m.stageId,'sortie');assert.equal(re.m.n08,null);assert.ok(re.m.pending.includes('sortie2'));assert.equal(h.marks.get('liaison'),true);re.go(L.EXIT.x,L.EXIT.z);assert.equal(re.m.completed,true);assert.equal(re.cp(),null);console.log(JSON.stringify({centreBlockedAfterGuards:false,duplicateLiaisonDuringBoss:false,bossCount:before,sortieReinforcementRestored:true}));
});
if(!BASELINE){
 test('N7 validated flags, partial timers, VEILLE and replay namespace remain independent',()=>{
  const storage=memory(),href=url('ghju','0'),w=world('ghju',storage,href),a=host(w,href);start(w,a);toRuines(w,a);w.go(4,-20);clear(w);assert.ok(w.m.done.includes('ruines-wave'));const initial=w.m.pending.includes('ruines2');assert.ok(initial);a.c.retryMissionCheckpoint();assert.ok(!w.m.done.includes('ruines-wave'));clear(w);assert.ok(w.m.pending.includes('ruines2'));w.tick(PORTAL_CHARGE+.5,true);use(w,a,'vanne');assert.equal(w.m.stageId,'cascade');assert.equal(w.flow.at(-1),true);w.go(27,-66);w.go(30,-78);clear(w);assert.equal(w.m.stageId,'grotte');assert.equal(w.m.breachVeille('punch'),true);use(w,a,'doc-lettre-veille');assert.ok(w.m.reads.includes(VEILLE_LETTER_ID));use(w,a,'turbine');w.tick(5,true);assert.ok(w.m.hold.remaining<45);assert.equal(w.cp().stage,S.grotte);assert.ok(!w.cp().done.includes('turbine'));
  const re=world('ghju',storage,url('ghju','1')),h=host(re,url('ghju','1'));start(re,h);assert.equal(re.m.stageId,'grotte');assert.equal(re.m.hold,null);assert.equal(re.flow.at(-1),true);assert.ok(re.m.done.includes('vanne'));assert.ok(!re.g.obstacles.some(b=>b.id===VEILLE_PANEL_ID));assert.ok(re.g.obstacles.includes(re.door.boxes[0]));assert.ok(re.m.reads.includes(VEILLE_LETTER_ID));assert.equal(h.letter.at(-1),true);assert.equal(h.marks.get('doc-lettre-veille'),true);assert.equal(h.restored.at(-1).includes(VEILLE_LETTER_ID),true);
  const reprise=url('ghju','0','webgl','replay'),preview=world('ghju',storage,reprise),p=host(preview,reprise);start(preview,p);assert.equal(preview.campaign,false);assert.equal(preview.m.stageId,'lisiere');assert.equal(saved(storage,'ghju',true).stage,S.grotte);assert.equal(saved(storage,'ghju',false).stage,S.lisiere);assert.equal(readCampaignCheckpoint(7,'ghju',storage).stage,S.grotte);assert.equal(preview.g.obstacles.some(b=>b.id===VEILLE_PANEL_ID),true);assert.equal(cpModule.isM07Campaign(url('ghju','1','webgl','campaign','&creator=play'),storage),false);
  // Forged advanced stage without the actual validated prerequisite flags is rejected.
  const bad=memory();bad.setItem(key('ghju'),JSON.stringify({version:1,stage:S.sortie,done:['liaison'],reads:['journal','dossier']}));assert.equal(readCampaignCheckpoint(7,'ghju',bad),null);const z=world('ghju',bad,url('ghju','1'));start(z,host(z,url('ghju','1')));assert.equal(z.m.stage,S.lisiere);
 });
 for(const hero of ['ghju','lylu'])test('N7 '+hero+' full real objective progression, fresh replay and campaign completion isolation',()=>{
  const storage=memory(),href=url(hero,'0','webgl','replay'),w=world(hero,storage,href),a=host(w,href);start(w,a);toCentre(w,a);clear(w);readDocs(w,a);assert.equal(w.m.stageId,'cour');use(w,a,'liaison');w.tick(89.8,true);w.g.time+=.4;w.m.update(.016);assert.ok(w.m.n08);for(let i=0;i<4;i++){w.g.time+=ADAPT_EVERY+.1;w.m.update(.016);}assert.equal(w.m.n08.adaptations,4);assert.equal(w.lines.filter(x=>x==='n08').length,1);clear(w);assert.equal(w.m.stageId,'sortie');w.go(L.EXIT.x,L.EXIT.z);assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);a.c.finishMission();assert.equal(a.debrief.at(-1).record,false);assert.equal(storage.getItem('pink-wars-last-cleared'),null);assert.equal(readCampaignCheckpoint(7,hero,storage),null);a.click();assert.equal(w.m.stageId,'lisiere');assert.equal(w.cp().stage,0);assert.match(read('foret.html'),/niveau7\.js\?v=.*checkpoint-forest-1/);
 });
}
