import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import * as L from '../dist/m12-layout.js';
import {createM12Mission} from '../dist/m12-mission.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL,rememberMissionQuality} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {ENDING,LOGS} from '../dist/m12-story.js';
const BASELINE=process.env.PW_REPRODUCE_N12==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau12.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};};
const key=hero=>'pink-wars-m12-checkpoint-v1-'+hero;
const saved=(storage,hero)=>JSON.parse(storage.getItem(key(hero))||'null');
const index=id=>L.INTERACTIONS.findIndex(x=>x.id===id);
function seed(storage,hero,stage){storage.setItem(key(hero),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id)}));}
const ga=index('gen-a'),gb=index('gen-b'),gc=index('gen-c'),br=index('breche'),rr=index('relais');
const url=(hero,resume,renderer='webgl')=>'https://pink-war.vercel.app/niveau12.html?character='+hero+'&source=campaign&quality=high&renderer='+renderer+'&creator=play&suit=6&autostart=1'+(resume===null?'':'&resume='+resume);
function world(hero='ghju',storage=memory(),civilVans=true){
 const t=L.createTraversal();t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const g=new ArenaGame(L.buildCollisions({civilVans}),()=>.5,t,hero);const notices=[],stages=[],lines=[],line=[],resonance=[];let stageHook=null,finishes=0;
 const m=createM12Mission({game:g,characterId:hero,storage,civilVans,hooks:{notice:n=>notices.push(n),stage:(i,s)=>{stages.push(s.id);stageHook?.(i,s);},say:n=>lines.push(n),setLine:on=>line.push(on),resonance:on=>resonance.push(on),finish:()=>finishes++}});
 const go=it=>{Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y??g.surfaceHeight(it.x,it.z),grounded:true,verticalSpeed:0});m.update();};
 const tick=(s,clear=false,stop=null)=>{for(let i=0;i<Math.round(s*10);i++){g.time+=.1;if(clear)g.enemies.length=0;m.update();if(stop!==null&&m.stage!==stop)break;}};
 return {g,m,storage,hero,notices,stages,lines,line,resonance,go,tick,finishes:()=>finishes,cp:()=>saved(storage,hero),set stageHook(f){stageHook=f;}};
}
function host(w,href){
 // Actual source entry functions; output observables for DOM/GPU/audio, no phone emulation.
 const elements=new Map(),marks=new Map(),objectives=[],guides=[],partner=[],events=new Map(),notice=[];let camera=null,debriefLevel=null,click=null,technical=null,toggled=false;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){},remove(){}},append(){}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();const n={ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){n.children=args;},append(){},querySelector(){return node();},parentElement:{},addEventListener:(name,fn)=>events.set(name,fn)};return n;};
 doc.createElement=node;const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=u,replace:u=>loc.href=u,reload(){}};
 const params=new URLSearchParams(loc.search),controller=createPinkWarsInput(),pad={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))};const keys=new Set();const noop=()=>{};
 const c=vm.createContext({L,URL,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=u;loc.search=new URL(u).search;}},mission:w.m,game:w.g,characterId:w.hero,lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,done=true)=>marks.set(id,done),setAvailable(){},technical252:{context:()=>technical,toggle:()=>technical?(toggled=!toggled):null},partner:{sync:(_g,s)=>partner.push(s)}},missionTime:0,shotsFired:0,hits:0,$,document:doc,window:{addEventListener(){}},navigator:{getGamepads:()=>[pad]},setTimeout:()=>0,clearTimeout(){},clock:0,noticeUntil:0,hitUntil:0,cue(){},console:{error(){}},
  combatHud:{update(){},reset(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v),isOpen:false},reading:null,yaw:0,levelArrow:items=>{guides.push(items);return null;},missionCountdown,lastDevices:'',skillMenu:null,
  completed:()=>w.m.completed,shade:node(),running:false,paused:false,recovering:false,started:true,audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){},openDocument(){},notice:n=>notice.push(n),
  startButton:{disabled:false,textContent:'',addEventListener:(_n,fn)=>click=fn},status:{},quality:$('quality'),missionQualityURL,rememberMissionQuality:x=>rememberMissionQuality(x,w.storage),fireInput:{reset(){}},heldFire:false,mouseAim:false,jumpQueued:false,crouchQueued:false,firePressQueued:false,meleeQueued:false,chargeQueued:false,aimBlend:0,keys,pinkControls:controller,touchControls:{root:{},reset(){},state:{}},weaponFeel:{reset(){}},canvas:null,xr:null,touchSprinting:false,
  lastClues:[],ambience:null,cityBed:null,heroAudio:{stop(){}},resetFPSCameraMotion:noop,resetShoulderBoom:noop,resetCampaignHeroMotion:noop,pauseMenu:{show(){},hide(){}},camera:{},localStorage:w.storage,ENDING,LOGS,addHideoutDebrief:(_parent,options)=>{debriefLevel=options.level;return{href:'./planque.html'};}
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission(', 'const neutralizedAirModels'),slice('function interact(){','function missionLost()'),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function begin(){',"$('doc-close')"),slice('function onRenderFailure(error){','function resize()'),page.split('\n').find(x=>x.startsWith("quality.addEventListener('change'"))].join('\n'),c);
 w.stageHook=(i,s)=>c.showStage(i,s);
 const actionStatement=page.split('\n').find(s=>s.trim()==='if(controls.interact)interact();');assert.ok(actionStatement);
 const control=(button)=>{pad.buttons=Array.from({length:18},()=>({pressed:false,value:0,touched:false}));controller.read(.07,keys,[pad],{focused:true});pad.buttons[button]={pressed:true,value:1,touched:true};return controller.read(.07,keys,[pad],{focused:true});};
 function action(button=5){c.controls=control(button);assert.equal(c.controls.interact,button===5);vm.runInContext(actionStatement,c);}
 return {c,loc,params,marks,objectives,partner,$,camera:()=>camera,notice,guides,action,click:()=>click(),quality:v=>{c.quality.value=v;events.get('change')();},debrief:()=>debriefLevel,setTechnical:v=>technical=v,toggled:()=>toggled};
}
function start(w,a){a.c.startMission();a.c.begin();w.g.invulnerable=1e9;}
function clear(w){w.m.update();w.g.enemies.length=0;w.m.update();}
function reach(w,stage,a){assert.equal(w.m.stage,stage);const it=L.INTERACTIONS[stage];w.go(it);clear(w);if(w.m.stage===stage&&!w.m.hold&&!automaticStage(12,it.id))a.action();return it;}
function walk(w,points){const p=w.g.player;let n=0;for(const end of points){const dx=end[0]-p.x,dz=end[1]-p.z,steps=Math.ceil(Math.hypot(dx,dz)/.065);for(let j=0;j<steps;j++){moveInArena(p,dx/steps,dz/steps,.55,w.g.obstacles);p.elevation=w.g.surfaceHeight(p.x,p.z,w.g.time,p.elevation+.3);n++;}assert.ok(Math.hypot(p.x-end[0],p.z-end[1])<.17,'physical target '+end+' actual '+[p.x,p.z]);assert.equal(p.elevation,4);}w.m.update();return n;}

test('N12 native fresh launch, quality reload, checkpoint and independent hero'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',gc);seed(storage,'lylu',rr);const w=world('ghju',storage),a=host(w,url('ghju','0','webgpu'));a.c.startMission();assert.equal(w.m.stage,0);assert.equal(new URL(a.loc.href).searchParams.get('resume'),'0');a.c.begin();w.g.invulnerable=1e9;
 reach(w,0,a);assert.equal(w.m.stage,1);reach(w,1,a);assert.equal(w.m.stage,ga);assert.equal(w.cp().stage,ga);a.quality('balanced');
 const q=new URL(a.loc.href),r=world('ghju',storage),h=host(r,q.href);start(r,h);
 if(BASELINE){assert.equal(q.searchParams.get('resume'),'0');assert.equal(r.m.stage,0);console.log(JSON.stringify({checkpointBefore:ga,launchAfterQuality:q.searchParams.get('resume'),checkpointAfter:r.m.stage,lost:true}));return;}
 assert.equal(q.searchParams.get('resume'),'1');for(const [k,v] of [['renderer','webgpu'],['quality','balanced'],['suit','6'],['character','ghju'],['source','campaign'],['creator','play']])assert.equal(q.searchParams.get(k),v);
 assert.equal(r.m.stage,ga);assert.equal(r.cp().stage,ga);assert.equal(h.marks.get('access'),true);assert.equal(h.marks.get('civils'),true);assert.equal(h.marks.get('gen-a'),false);assert.equal(h.camera(),L.STAGES[ga].checkpoint);assert.equal(h.partner.at(-1),ga);assert.equal(saved(storage,'lylu').stage,rr);
 h.c.onRenderFailure(new Error('WebGPU lost'));assert.equal(new URL(h.loc.href).searchParams.get('renderer'),'webgl');assert.equal(new URL(h.loc.href).searchParams.get('resume'),'1');const re=world('ghju',storage);start(re,host(re,h.loc.href));assert.equal(re.m.stage,ga);assert.deepEqual(re.m.done,['access','civils']);
 console.log(JSON.stringify({checkpointBefore:ga,launchAfterQuality:q.searchParams.get('resume'),checkpointAfter:re.m.stage,lost:false,rendererRecovery:true}));
});
test('N12 real cabinet, R1, suspend, resume and clear remaining guards after repair'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'lylu',ga);const w=world('lylu',storage),a=host(w,url('lylu','1'));start(w,a);const it=L.INTERACTIONS[ga];let steps=walk(w,[[-62,26],[-75,16],[it.x,it.z]]);assert.ok(w.m.alive(it.id)>0);assert.equal(w.m.nearInteraction()?.id,it.id);a.c.updateHUD();assert.match(a.$('prompt').textContent,/F \/ R1 · Rétablir le générateur A/);a.action(11);assert.equal(w.m.hold,null);a.action();assert.ok(w.m.hold);assert.equal(w.m.hold.total,5);assert.ok(!w.m.done.includes(it.id));w.tick(2);const rem=w.m.hold.remaining;assert.ok(rem>2.9&&rem<3.1);
 steps+=walk(w,[[-75,16]]);w.tick(3);assert.ok(Math.abs(w.m.hold.remaining-rem)<1e-8,'repair timer actually frozen outside');a.c.updateHUD();const frozenTitle=a.$('timer').getAttribute('aria-label'),frozenDetail=a.objectives.at(-1).detail;
 if(!BASELINE){assert.match(frozenTitle,/LIAISON SUSPENDUE/);assert.match(frozenDetail,/Reviens près du coffret/);assert.equal(a.objectives.at(-1).guided,true);assert.equal(w.m.repairStatus.phase,'suspended');}
 steps+=walk(w,[[it.x,it.z]]);w.tick(rem+.2);assert.equal(w.m.hold.remaining,0);assert.equal(w.m.stage,ga);assert.ok(w.m.alive(it.id)>0);assert.ok(!w.m.done.includes(it.id));a.c.updateHUD();const completedTitle=a.$('timer').getAttribute('aria-label');const before=w.notices.filter(s=>s.includes('LIAISON SUSPENDUE')).length;
 steps+=walk(w,[[-75,16]]);w.tick(.2);const after=w.notices.filter(s=>s.includes('LIAISON SUSPENDUE')).length;
 if(BASELINE){assert.doesNotMatch(frozenTitle,/LIAISON SUSPENDUE/);assert.doesNotMatch(frozenDetail,/Reviens près du coffret/);assert.equal(after,before+1);console.log(JSON.stringify({physicalSteps:steps,actualTimerFrozen:true,frozenTitle,frozenDetail,repairCompleteTitle:completedTitle,falseSuspensionAfterCompletion:true}));return;}
 assert.equal(w.m.repairStatus.phase,'repaired');assert.match(completedTitle,/RÉPARÉ/);assert.match(a.objectives.at(-1).detail,/Neutralise/);assert.equal(a.objectives.at(-1).guided,false);assert.equal(after,before,'no fake suspended link after physical repair complete');assert.equal(w.cp().stage,ga);assert.equal(w.line.at(-1),true);
 clear(w);assert.equal(w.m.stage,gb);assert.ok(w.m.done.includes(it.id));assert.equal(w.m.repairStatus,null);assert.equal(w.cp().stage,gb);a.c.updateHUD();assert.equal(a.marks.get(it.id),true);assert.equal(w.line.at(-1),true);
 const re=world('lylu',storage),h=host(re,url('lylu','1'));start(re,h);assert.equal(re.m.stage,gb);assert.equal(h.marks.get(it.id),true);h.c.retryMissionCheckpoint();assert.equal(h.partner.at(-1),gb);assert.equal(h.marks.get(it.id),true);
 console.log(JSON.stringify({physicalSteps:steps,actualTimerFrozen:true,frozenTitle,repairCompleteTitle:completedTitle,falseSuspensionAfterCompletion:false,validatedStageAfterReload:re.m.stage}));
});
if(!BASELINE){
 test('N12 partially completed repair stays incomplete after relaunch; cabinet C activates defenses only on validation',()=>{
  const storage=memory();seed(storage,'ghju',gc);const w=world('ghju',storage,false),a=host(w,url('ghju','1'));start(w,a);const it=L.INTERACTIONS[gc];w.go(it);assert.equal(w.m.nearInteraction()?.id,it.id);a.action();assert.equal(w.m.hold.total,6);w.tick(2);assert.equal(w.cp().stage,gc);assert.equal(w.line.at(-1),true);assert.ok(!w.m.done.includes(it.id));
  const re=world('ghju',storage,false),h=host(re,url('ghju','1'));start(re,h);assert.equal(re.m.stage,gc);assert.equal(re.m.hold,null);assert.equal(re.m.repairStatus,null);assert.equal(re.line.at(-1),true);re.go(it);h.action();assert.equal(re.m.hold.total,6);re.tick(6.2,true,gc);assert.equal(re.m.stage,br);assert.ok(re.m.done.includes(it.id));assert.equal(re.line.at(-1),false);h.c.updateHUD();assert.equal(h.marks.get(it.id),true);
  h.setTechnical('Balises du quai');h.action();assert.ok(h.toggled());assert.ok(h.notice.some(n=>n.includes('balises du quai activées')));assert.equal(re.m.stage,br);h.setTechnical(null);
 });
 for(const hero of ['ghju','lylu'])test('N12 '+hero+' all objectives, Resonance, first reinforcement, evacuation and fresh replay',()=>{
  const storage=memory(),w=world(hero,storage),a=host(w,url(hero,'0'));start(w,a);
  for(let i=0;i<L.INTERACTIONS.length;i++){const it=reach(w,i,a);if(it.id==='resonance'||it.id==='assaut')assert.ok(w.m.resonance);if(w.m.stage===i){const total=stageCycleSeconds(12,it.id,L.HOLDS[it.id]??0);if(total)assert.equal(w.m.hold.total,total);w.tick(Math.max(total+.3,6.2),true,i);for(let n=0;n<3&&w.m.stage===i;n++)w.tick(6.2,true,i);}assert.equal(w.m.stage,i+1,it.id);a.c.updateHUD();assert.equal(a.marks.get(it.id),true);if(it.id==='gen-c')assert.equal(w.line.at(-1),false);if(it.id==='assaut')assert.equal(w.m.resonance,false);}
  assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);assert.ok(w.lines.includes('memory'));assert.ok(w.lines.includes('fin'));a.c.finishMission();assert.equal(a.$('panel-title').innerHTML,'La nuit <em>d’ORDRE</em>');assert.equal(a.debrief(),12);assert.equal(storage.getItem('pink-wars-last-cleared'),'12');seed(storage,hero,rr);a.click();assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(w.line.at(-1),true);
  assert.match(page,/onInteract:\(\)=>interact\(\)/);assert.match(page,/kind==='interact'\)interact\(\)/);assert.match(read('niveau12.html'),/niveau12\.js\?v=.*checkpoint-repair-1/);
 });
}
