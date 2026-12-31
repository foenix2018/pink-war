import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import * as L from '../dist/m13-layout.js';
import {createM13Mission} from '../dist/m13-mission.js';
import {createM13DoorController} from '../dist/m13-motor-doors.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {beginPrisonCapture,prisonCampaignURL,prisonCampaignReplay,readPrisonRescue,finishPrisonRescue,prisonKey} from '../dist/prison-campaign-route.js';
import {readRefugeCycle,cycleKey} from '../dist/refuge-mission-cycle.js';
const BASELINE=process.env.PW_REPRODUCE_N13==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau13.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),dump:()=>[...data.entries()]};};
const key=(hero,campaign=true)=>(campaign?'pink-wars-m13-checkpoint-v3-':'pink-wars-preview-m13-checkpoint-v3-')+hero;
const saved=(storage,hero,campaign=true)=>JSON.parse(storage.getItem(key(hero,campaign))||'null');
const index=id=>L.INTERACTIONS.findIndex(x=>x.id===id);
function seed(storage,hero,stage,campaign=true,rec03Health=2){storage.setItem(key(hero,campaign),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),rec03Health}));}
const sp=index('stase-power'),qu=index('quarantine'),ev=index('evacuation');
const url=(hero,resume,renderer='webgl',source='campaign',extra='')=>'https://pink-war.vercel.app/niveau13.html?character='+hero+'&source='+source+'&quality=high&renderer='+renderer+'&suit=5&autostart=1'+(resume===null?'':'&resume='+resume)+extra;
function world(hero='ghju',storage=memory(),href=url(hero,'1')){
 // The namespace is evaluated from the actual entry-point factory expression,
 // not from a guessed mode in this test. Storage is isolated only in Node.
 const mode=page.match(/campaign:([\s\S]*?),hooks:\{/);assert.ok(mode);const location={search:new URL(href).search};const params=new URLSearchParams(location.search);
 const campaign=vm.runInNewContext(mode[1],{params,location,localStorage:storage,prisonCampaignReplay:(s,st=storage)=>prisonCampaignReplay(s,st)});
 const t=L.createTraversal();t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);const doors=createM13DoorController(L.ROOMS,L.Y);
 const g=new ArenaGame([...L.buildCollisions(),...doors.colliders],()=>.5,t,hero);const notices=[],stages=[],lines=[],line=[],resonance=[];let stageHook=null,finishes=0;
 const m=createM13Mission({game:g,characterId:hero,storage,campaign,hooks:{notice:n=>notices.push(n),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},say:n=>lines.push(n),setLine:on=>line.push(on),resonance:on=>resonance.push(on),extendObstacles:cs=>[...cs,...doors.colliders],finish:()=>finishes++}});
 const go=it=>{Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y??g.surfaceHeight(it.x,it.z),grounded:true,verticalSpeed:0});doors.update(.1,[g.player,...g.enemies]);m.update();};
 const tick=(s,clear=false,stop=null)=>{for(let i=0;i<Math.round(s*10);i++){g.time+=.1;if(clear)g.enemies.length=0;doors.update(.1,[g.player,...g.enemies]);m.update();if(stop!==null&&m.stage!==stop)break;}};
 return {g,m,storage,hero,campaign,doors,notices,stages,lines,line,resonance,go,tick,finishes:()=>finishes,cp:()=>saved(storage,hero,campaign),set stageHook(f){stageHook=f;}};
}
function host(w,href){
 // Actual source entry functions; output observables for DOM/GPU/audio/video, no phone emulation.
 const elements=new Map(),marks=new Map(),objectives=[],guides=[],partner=[],events=new Map(),notice=[];let camera=null,click=null,actualCapture=null,music=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){}},append(){}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();const n={ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){n.children=args;},append(){},querySelector(){return node();},parentElement:{},addEventListener:(name,fn)=>events.set(name,fn)};return n;};
 doc.createElement=node;const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=new URL(u,loc.href).href,replace:u=>loc.href=new URL(u,loc.href).href,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};const keys=new Set();const noop=()=>{};
 const c=vm.createContext({L,URL,URLSearchParams,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=u;loc.search=new URL(u).search;}},mission:w.m,game:w.g,characterId:w.hero,lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,done=true)=>marks.set(id,done),setAvailable(){},partner:{sync:(_g,s)=>partner.push(s)}},missionTime:0,shotsFired:0,hits:0,$,document:doc,window:{addEventListener(){}},navigator:{getGamepads:()=>[pad]},setTimeout:()=>0,clearTimeout(){},clock:0,noticeUntil:0,hitUntil:0,cue(){},console:{error(){}},
  combatHud:{update(){},reset(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),setVisible(){},isOpen:false},reading:null,yaw:0,levelArrow:items=>{guides.push(items);return null;},missionCountdown,lastDevices:'',skillMenu:null,
  completed:()=>w.m.completed,shade:node(),hud:node(),running:false,paused:false,recovering:false,started:true,bootStep:'modules',audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){},openDocument(){},notice:n=>notice.push(n),
  startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},status:{},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,w.storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:node(),reset(){},state:{}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,
  ambience:null,cityBed:null,heroAudio:{stop(){}},resetFPSCameraMotion:noop,resetShoulderBoom:noop,resetCampaignHeroMotion:noop,pauseMenu:{show(){},hide(){},setVisible(){}},camera:{},localStorage:w.storage,
  prisonCampaignReplay:(s,st=w.storage)=>prisonCampaignReplay(s,st),readPrisonRescue:(h,s=w.storage)=>readPrisonRescue(h,s),beginPrisonCapture:(h,o)=>beginPrisonCapture(h,{...o,storage:w.storage}),prisonCampaignURL:(h,s,o)=>prisonCampaignURL(h,s,{...o,storage:w.storage}),
  mountOrdreAnimatic:(_doc,opts)=>{actualCapture={opts,started:null,hidden:false};return{root:node(),pauseButton:node(),start:o=>actualCapture.started=o,hide:()=>actualCapture.hidden=true};},menuPadRegister(){},setScreenMusic:(mode)=>music=mode
 });
 // The native boot prelude is executed up to the try/renderer boundary. No
 // WebGL/GLB/animation/media loading occurs in this Node harness.
 const prelude=slice('async function boot(){','\n try{')+'\n}';
 const pending=page.includes('function resumeN13Capture(')?slice('function resumeN13Capture(','if(resumeN13Capture())'):'';
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission(', 'function clearVisuals('),slice('function interact(){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),slice('function onRenderFailure(error){','function resize()'),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'")),pending,prelude].join('\n'),c);
 w.stageHook=(i,s)=>c.showStage(i,s);
 const actionStatement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(actionStatement);
 const control=(button)=>{pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[button]={pressed:true,value:1,touched:true};return controller.read(.07,keys,[pad],{focused:true});};
 function action(button=5){c.controls=control(button);assert.equal(c.controls.interact,button===5);vm.runInContext(actionStatement,c);}
 return {c,loc,params,marks,objectives,partner,$,camera:()=>camera,notice,guides,action,click:()=>click(),quality:v=>{c.quality.value=v;events.get('change')();},capture:()=>actualCapture,route:()=>vm.runInContext('captureRoute',c),music:()=>music,entry:async()=>{if(c.resumeN13Capture?.())return;await c.boot();}};
}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
function clear(w){w.m.update();w.g.enemies.length=0;w.m.update();}
function reach(w,stage,a){assert.equal(w.m.stage,stage);const it=L.INTERACTIONS[stage];w.go(it);clear(w);if(w.m.stage===stage&&!w.m.hold&&!automaticStage(13,it.id))a.action();return it;}
function finishStage(w,i){const it=L.INTERACTIONS[i];if(w.m.stage===i){const total=stageCycleSeconds(13,it.id,L.HOLDS[it.id]??0);if(total)assert.equal(w.m.hold.total,total);w.tick(total+.3,true,i);for(let n=0;n<3&&w.m.stage===i;n++)w.tick(6.2,true,i);}assert.equal(w.m.stage,i+1,it.id);}
function walk(w,points){const p=w.g.player;let n=0;for(const end of points){const dx=end[0]-p.x,dz=end[1]-p.z,steps=Math.ceil(Math.hypot(dx,dz)/.065);for(let j=0;j<steps;j++){w.doors.update(.1,[p,...w.g.enemies]);moveInArena(p,dx/steps,dz/steps,.55,w.g.obstacles);p.elevation=w.g.surfaceHeight(p.x,p.z,w.g.time,p.elevation+.3);n++;}assert.ok(Math.hypot(p.x-end[0],p.z-end[1])<.17,'physical target '+end+' actual '+[p.x,p.z]);assert.equal(p.elevation,L.Y);}w.m.update();return n;}

test('N13 native fresh campaign quality/recovery and REC-03 checkpoint'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',sp);seed(storage,'lylu',qu);const href=url('ghju','0','webgpu'),w=world('ghju',storage,href),a=host(w,href);assert.ok(w.campaign);a.c.startMission();assert.equal(w.m.stage,0);assert.equal(new URL(a.loc.href).searchParams.get('resume'),'0');a.c.begin();w.g.invulnerable=1e9;
 reach(w,0,a);assert.equal(w.m.stage,1);w.m.recordRec03Impact(1);reach(w,1,a);finishStage(w,1);assert.equal(w.m.stage,2);assert.equal(w.cp().stage,2);assert.equal(w.cp().rec03Health,1);a.quality('balanced');
 const q=new URL(a.loc.href),r=world('ghju',storage,q.href),h=host(r,q.href);start(r,h);
 if(BASELINE){assert.equal(q.searchParams.get('resume'),'0');assert.equal(r.m.stage,0);console.log(JSON.stringify({checkpointBefore:2,launchAfterQuality:q.searchParams.get('resume'),checkpointAfter:r.m.stage,lost:true}));return;}
 assert.equal(q.searchParams.get('resume'),'1');for(const [k,v] of [['renderer','webgpu'],['quality','balanced'],['suit','5'],['character','ghju'],['source','campaign']])assert.equal(q.searchParams.get(k),v);
 assert.equal(r.m.stage,2);assert.equal(r.cp().stage,2);assert.equal(r.m.rec03Health,1);assert.equal(h.marks.get('access'),true);assert.equal(h.marks.get('security'),true);assert.equal(h.camera(),L.STAGES[2].checkpoint);assert.equal(h.partner.at(-1),2);assert.equal(saved(storage,'lylu').stage,qu);
 r.m.recordRec03Impact(0);h.c.retryMissionCheckpoint();assert.equal(r.m.rec03Health,1);assert.equal(h.partner.at(-1),2);h.c.onRenderFailure(new Error('WebGPU lost'));assert.equal(new URL(h.loc.href).searchParams.get('renderer'),'webgl');assert.equal(new URL(h.loc.href).searchParams.get('resume'),'1');const re=world('ghju',storage,h.loc.href);start(re,host(re,h.loc.href));assert.equal(re.m.stage,2);assert.deepEqual(re.m.done,['access','security']);
 console.log(JSON.stringify({checkpointBefore:2,launchAfterQuality:q.searchParams.get('resume'),checkpointAfter:re.m.stage,lost:false,rendererRecovery:true,rec03:re.m.rec03Health}));
});
test('N13 actual replay and creator entry cannot overwrite campaign checkpoint'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',sp,true,1);seed(storage,'lylu',qu);const href=url('ghju','0','webgl','replay'),w=world('ghju',storage,href),a=host(w,href);start(w,a);
 if(BASELINE){assert.equal(w.campaign,true);assert.equal(saved(storage,'ghju').stage,0);console.log(JSON.stringify({mode:'replay',campaignCheckpointBefore:sp,campaignCheckpointAfter:saved(storage,'ghju').stage,overwritten:true}));return;}
 assert.equal(w.campaign,false);assert.equal(w.m.stage,0);assert.equal(saved(storage,'ghju',true).stage,sp);assert.equal(saved(storage,'ghju',true).rec03Health,1);assert.equal(saved(storage,'ghju',false).stage,0);reach(w,0,a);a.quality('low');const re=world('ghju',storage,a.loc.href);start(re,host(re,a.loc.href));assert.equal(re.campaign,false);assert.equal(re.m.stage,1);assert.equal(saved(storage,'ghju',true).stage,sp);assert.equal(saved(storage,'lylu').stage,qu);
 for(const extra of ['&creator=play','&debug=1','&aerial=1']){const u=url('ghju','1','webgl','campaign',extra),preview=world('ghju',storage,u);assert.equal(preview.campaign,false);}
 console.log(JSON.stringify({mode:'replay',campaignCheckpointBefore:sp,campaignCheckpointAfter:saved(storage,'ghju').stage,overwritten:false,previewStage:re.m.stage}));
});
test('N13 actual stase physical contact, R1 and quarantine purge semantics'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'lylu',sp);const href=url('lylu','1'),w=world('lylu',storage,href),a=host(w,href);start(w,a);const it=L.INTERACTIONS[sp];let steps=walk(w,[[-79,-34],[it.x,it.z]]);clear(w);assert.equal(w.m.nearInteraction()?.id,it.id);a.c.updateHUD();assert.match(a.$('prompt').textContent,/F \/ R1 · Isoler les conduites/);a.action(11);assert.equal(w.m.hold,null);a.action();assert.ok(w.m.hold);assert.equal(w.m.hold.total,20);w.tick(4);const rem=w.m.hold.remaining;assert.ok(rem>15.9&&rem<16.1);
 steps+=walk(w,[[-79,-34]]);w.tick(3);assert.ok(Math.abs(w.m.hold.remaining-rem)<1e-8);a.c.updateHUD();const frozenTitle=a.$('timer').getAttribute('aria-label'),frozenDetail=a.objectives.at(-1).detail;
 if(!BASELINE){assert.match(frozenTitle,/LIAISON INTERROMPUE/);assert.match(frozenDetail,/Reviens au pupitre/);assert.equal(w.m.staseStatus.phase,'suspended');}
 steps+=walk(w,[[it.x,it.z]]);w.tick(.2);if(!BASELINE){assert.equal(w.m.staseStatus.phase,'linked');assert.ok(w.notices.some(n=>n.includes('LIAISON RÉTABLIE')));}
 w.tick(rem+.2,true,sp);assert.equal(w.m.stage,qu);assert.ok(w.m.done.includes(it.id));const purge=reach(w,qu,a);assert.equal(w.m.hold.total,15);a.c.updateHUD();const notice=w.notices.at(-1),detail=a.objectives.at(-1).detail;w.go({x:-130,z:purge.z,y:purge.y});w.tick(4);assert.ok(w.m.hold.remaining<12);w.tick(11.4,true,qu);for(let n=0;n<3&&w.m.stage===qu;n++)w.tick(1,true,qu);assert.equal(w.m.stage,qu+1);assert.ok(w.m.done.includes('quarantine'));
 if(BASELINE){assert.doesNotMatch(frozenTitle,/LIAISON INTERROMPUE/);assert.doesNotMatch(frozenDetail,/Reviens au pupitre/);assert.ok(!w.notices.some(n=>n.includes('LIAISON RÉTABLIE')));assert.match(notice,/Garde la porte fermée/);console.log(JSON.stringify({physicalSteps:steps,actualStaseFrozen:true,frozenTitle,frozenDetail,misleadingPurgeNotice:notice,purgeAtDistance:true}));return;}
 assert.doesNotMatch(notice,/Garde la porte fermée/);assert.match(notice,/purge continue/);assert.match(detail,/continue si tu t’éloignes/);assert.equal(w.cp().stage,qu+1);console.log(JSON.stringify({physicalSteps:steps,actualStaseFrozen:true,frozenTitle,purgeNotice:notice,purgeAtDistance:true,checkpointAfter:qu+1}));
});
test('N13 capture official entry survives a reload before the same prison interlude'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const storage=memory(),hero='lylu';seed(storage,hero,ev);storage.setItem(cycleKey(hero),JSON.stringify({version:1,level:13,beat:'chapter',phase:'deployed',suit:6,weapon:0,sphere:true,brief:true}));const href=url(hero,'1'),w=world(hero,storage,href),a=host(w,href);start(w,a);w.g.nano.profile.equippedSuit=6;reach(w,ev,a);finishStage(w,ev);assert.equal(w.m.completed,true);assert.equal(w.cp(),null);a.c.finishMission();assert.ok(a.capture());assert.equal(a.capture().started.sound,false);assert.equal(readPrisonRescue(hero,storage).started,true);assert.equal(readPrisonRescue(hero,storage).completed,false);assert.equal(readRefugeCycle(hero,storage).phase,'deployed');
 const route=new URL(a.route(),a.loc.href);assert.equal(route.searchParams.get('character'),'lylu');assert.equal(route.searchParams.get('returnCharacter'),hero);assert.equal(route.searchParams.get('capturedSuit'),'6');a.quality('balanced');const re=world(hero,storage,a.loc.href),h=host(re,a.loc.href);await h.entry();
 if(BASELINE){assert.equal(new URL(h.loc.href).pathname,'/niveau13.html');assert.equal(h.c.bootStep,'rendu');start(re,h);assert.equal(re.m.stage,0);console.log(JSON.stringify({capturePending:true,routeAfterReload:new URL(h.loc.href).pathname,checkpointAfter:re.m.stage,missionRestarted:true}));return;}
 assert.match(page,/if\(resumeN13Capture\(\)\)await new Promise\(\(\)=>\{\}\);\s*await requireMissionCycleEntry\(13\)/);assert.equal(h.c.bootStep,'modules');const restored=new URL(h.loc.href);assert.equal(restored.pathname,'/interlude-prix-du-choix.html');for(const [k,v] of [['character','lylu'],['returnCharacter',hero],['capturedSuit','6'],['quality','balanced'],['renderer','webgl'],['resume','1'],['source','campaign']])assert.equal(restored.searchParams.get(k),v);assert.equal(saved(storage,hero),null);assert.equal(readRefugeCycle(hero,storage).phase,'deployed');const from=finishPrisonRescue(hero,{storage,search:restored.search});assert.match(from,/planque.html/);assert.equal(readPrisonRescue(hero,storage).completed,true);assert.equal(readRefugeCycle(hero,storage).phase,'returning');console.log(JSON.stringify({capturePending:true,routeAfterReload:restored.pathname,originalHero:hero,capturedSuit:restored.searchParams.get('capturedSuit'),missionRestarted:false}));
});
if(!BASELINE){
 test('N13 pending rescue guard rejects active/fresh/replay/completed and sibling captures',async()=>{
  const storage=memory(),hero='ghju';beginPrisonCapture(hero,{search:'?source=campaign',storage});
  // Legacy official capture without an active refuge cycle also resumes
  // before the preparation gate; the persisted capture is the authority.
  const legacyHref=url(hero,'1'),legacy=world(hero,storage,legacyHref),legacyHost=host(legacy,legacyHref);await legacyHost.entry();assert.equal(new URL(legacyHost.loc.href).pathname,'/interlude-prix-du-choix.html');assert.equal(readRefugeCycle(hero,storage),null);
  for(const [suffix,other,setup] of [[url(hero,'0'),hero,null],[url(hero,'1','webgl','replay'),hero,null],[url('lylu','1'),'lylu',null],[url(hero,'1'),hero,()=>seed(storage,hero,2)]]){
   setup?.();const w=world(other,storage,suffix),a=host(w,suffix);await a.entry();assert.equal(new URL(a.loc.href).pathname,'/niveau13.html');assert.equal(a.c.bootStep,'rendu');
  }
  storage.removeItem(key(hero));storage.setItem(prisonKey(hero),JSON.stringify({version:1,started:true,completed:true,returnCharacter:hero}));const href=url(hero,'1'),w=world(hero,storage,href),a=host(w,href);await a.entry();assert.equal(a.c.bootStep,'rendu');
 });
 for(const hero of ['ghju','lylu'])test('N13 '+hero+' all 22 objectives, PINK evidence, silent capture and replay isolation',()=>{
  const storage=memory(),href=url(hero,'0','webgl','replay'),w=world(hero,storage,href),a=host(w,href);start(w,a);assert.equal(w.campaign,false);
  for(let i=0;i<L.INTERACTIONS.length;i++){const it=reach(w,i,a);if(it.id==='verite')assert.ok(w.m.resonance);finishStage(w,i);a.c.updateHUD();assert.equal(a.marks.get(it.id),true);if(it.id==='verite')assert.equal(w.m.resonance,false);}
  assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);assert.ok(w.m.done.includes('truth-data')&&w.m.done.includes('shutdown'));a.c.finishMission();assert.equal(a.capture().started.sound,false);assert.equal(readPrisonRescue(hero,storage),null);const route=new URL(a.route(),a.loc.href);assert.equal(route.searchParams.get('replay'),'1');assert.equal(route.searchParams.get('returnCharacter'),hero);a.capture().opts.onSkip();assert.equal(new URL(a.loc.href).pathname,'/interlude-prix-du-choix.html');assert.equal(saved(storage,hero,true),null);
  assert.match(page,/onInteract:\(\)=>interact\(\)/);assert.match(page,/kind==='interact'\)interact\(\)/);assert.match(read('niveau13.html'),/niveau13\.js\?v=.*checkpoint-capture-1/);
 });
}
