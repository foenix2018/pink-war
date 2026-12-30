import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m11-layout.js';
import {createM11Mission} from '../dist/m11-mission.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {missionQualityURL} from '../dist/mission-quality.js';
import {missionCountdown} from '../dist/mission-countdown.js';
import {FLOOR_ALERTS,FLOOR_ALERT_DELAY} from '../dist/campaign-floor-alert.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {readSweep,sweepAngle,scanOrigin} from '../dist/m11-scan-pweis.js';
import {footprintContains,bodyOverlapsHeight} from '../dist/world-collision.js';
const BASELINE=process.env.PW_REPRODUCE_N11==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),page=read('niveau11.js');
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const memory=()=>{const data=new Map();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k)};};
const key=hero=>'pink-wars-m11-checkpoint-v1-'+hero, base=L.buildCollisions();
const saved=(storage,hero)=>JSON.parse(storage.getItem(key(hero))||'null');
function seed(storage,hero,stage){storage.setItem(key(hero),JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id)}));}
function host(w,href){
 // Execute actual page functions and actual LCD missionCountdown. The DOM
 // and presentation objects are observing stubs, not a rendered/phone run.
 const elements=new Map(),marks=new Map(),objectives=[],partner=[],notice=[];
 let camera=null;
 const doc={head:{querySelector:()=>null,append(){}},body:{classList:{add(){}}},exitPointerLock(){}};
 const node=()=>{const attrs=new Map();return {ownerDocument:doc,dataset:{},hidden:false,style:{},textContent:'',classList:{toggle(){},add(){},remove(){},contains(){return false;}},setAttribute:(k,v)=>attrs.set(k,v),getAttribute:k=>attrs.get(k)??null,replaceChildren(...args){this.children=args;},append(){}};};
 doc.createElement=node;
 const $=n=>{if(!elements.has(n))elements.set(n,node());return elements.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>loc.href=u};
 const params=new URLSearchParams(loc.search);
 const c=vm.createContext({L,URL,params,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=u;loc.search=new URL(u).search;}},mission:w.m,game:w.g,characterId:w.hero,lookFrom:p=>camera=p,playerCover:{show(){}},subtitles:[],subtitle:null,comms:{clear(){}},art:{markDone:(id,done=true)=>marks.set(id,done),setAvailable(){},partner:{sync:(_g,s)=>partner.push(s)}},
  missionTime:0,shotsFired:0,hits:0,$,document:doc,window:{},setTimeout:()=>0,clearTimeout(){},clock:0,noticeUntil:0,hitUntil:0,cue(){},
  combatHud:{update(){},setContext:v=>objectives.push({context:v}),setObjective:v=>objectives.push(v)},reading:null,yaw:0,levelArrow:()=>null,missionCountdown,lastDevices:'',
  completed:()=>w.m.completed,shade:node(),begin(){},running:true,paused:false,blackout:{zone:false},toggleLamp:()=>notice.push('lamp'),audioReady(){},enableAudio:false,audioCtx:null,playWorldControl(){},closeDocument(){},openDocument(){},notice:n=>notice.push(n),
 });
 vm.runInContext([slice('function showStage(index,s)','const subtitles='),slice('function startMission(', 'function updateOrdreDefenses('),slice('function interact(){','function finishMission('),slice('const HOLD_LABEL=','// ---------- Loop, pause, boot ----------'),slice('function retryMissionCheckpoint()','startButton.addEventListener')].join('\n'),c);
 const r1Statement=page.split('\n').find(s=>s.trim().startsWith('if(controls.interact){if(blackout.zone'));assert.ok(r1Statement);
 return {c,loc,params,marks,objectives,partner,$,camera:()=>camera,notice,action:(controls)=>{c.controls=controls;vm.runInContext(r1Statement,c);}};
}
function world(hero='ghju',storage=memory()){
 const g=new ArenaGame(base,()=>.5,L.createTraversal(),hero);g.campaignArrivalPolicy=true;const notices=[],stages=[],floor=[],lines=[];let finishes=0;
 const m=createM11Mission({game:g,characterId:hero,storage,hooks:{notice:n=>notices.push(n),stage:(_i,s)=>stages.push(s.id),floorSensor:n=>floor.push(n),say:n=>lines.push(n),finish:()=>finishes++}});
 const place=(x,z,elevation,grounded=true)=>{Object.assign(g.player,{x,z,elevation:elevation??g.surfaceHeight(x,z),grounded,verticalSpeed:0});m.update();};
 const go=it=>place(it.x,it.z,it.y);
 const tick=(s,clear=false)=>{for(let i=0;i<Math.round(s*10);i++){g.time+=.1;if(clear)g.enemies.length=0;m.update();}};
 return {g,m,notices,stages,floor,lines,storage,hero,place,go,tick,finishes:()=>finishes,cp:()=>saved(storage,hero)};
}
function arrive(w,stage){const it=L.INTERACTIONS[stage];w.go(it.zoneAnchor??it);return it;}
function clear(w){w.g.enemies.length=0;w.m.update();}
function auto(w,stage){assert.equal(w.m.stage,stage);assert.equal(automaticStage(11,L.INTERACTIONS[stage].id),true);arrive(w,stage);clear(w);}
function controlsR1(){const input=createPinkWarsInput(),p={id:'Wireless Controller',index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0,touched:false}))},keys=new Set();input.read(.1,keys,[p],{focused:true});p.buttons[5]={pressed:true,value:1,touched:true};const r=input.read(.1,keys,[p],{focused:true});assert.equal(r.interact,true);return r;}
function start(w,a){a.c.startMission();w.g.invulnerable=1e9;}
const url=(hero,resume)=>'https://pink-war.vercel.app/niveau11.html?character='+hero+'&source=campaign&quality=balanced&renderer=webgl&suit=6'+(resume===null?'':'&resume='+resume);
test('real N11 page · explicit fresh start, actual progression, quality reload'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',4);seed(storage,'lylu',7);
 const w=world('ghju',storage),a=host(w,url('ghju','0'));start(w,a);
 assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(saved(storage,'lylu').stage,7);
 auto(w,0);assert.equal(w.m.stageId,'civils');auto(w,1);assert.equal(w.m.stageId,'surveillance');assert.equal(w.cp().stage,2);
 const next=missionQualityURL(a.loc.href,'high'),re=world('ghju',storage),h=host(re,next);start(re,h);
 const q=new URL(next).searchParams;
 assert.equal(q.get('quality'),'high');for(const [k,v] of [['renderer','webgl'],['suit','6'],['character','ghju'],['source','campaign']])assert.equal(q.get(k),v);
 if(BASELINE){assert.equal(q.get('resume'),'0');assert.equal(re.m.stage,0);assert.equal(re.cp().stage,0);console.log(JSON.stringify({fresh:true,organicStageBeforeReload:2,resumeAfterQuality:q.get('resume'),actualStageAfterReload:re.m.stage,checkpointLost:true}));return;}
 assert.equal(q.get('resume'),'1');assert.equal(re.m.stage,2);assert.equal(re.cp().stage,2);assert.deepEqual(re.m.done,['access','civils']);assert.equal(h.camera(),L.STAGES[2].checkpoint);assert.equal(h.marks.get('access'),true);assert.equal(h.marks.get('civils'),true);assert.equal(h.marks.get('surveillance'),false);assert.equal(h.partner.at(-1),2);
 assert.equal(saved(storage,'lylu').stage,7);console.log(JSON.stringify({fresh:true,organicStageBeforeReload:2,resumeAfterQuality:q.get('resume'),actualStageAfterReload:re.m.stage,checkpointLost:false}));
});
test('actual N11 LCD HUD identifies the active relay'+(BASELINE?' (baseline reproduction)':''),()=>{
 const storage=memory();seed(storage,'ghju',4);const w=world('ghju',storage),a=host(w,url('ghju','1'));start(w,a);
 const it=arrive(w,4);clear(w);w.go(it);a.c.interact();assert.equal(w.m.hold.total,8);a.c.updateHUD();
 const title=a.$('timer').getAttribute('aria-label'),objective=a.objectives.at(-1).label;
 assert.match(title,BASELINE?/^OBJECTIF : /:/^ISOLEMENT · RELAIS A : /);assert.match(objective,BASELINE?/CHAPITRE 10/:/CHAPITRE 11/);
 console.log(JSON.stringify({relay:'relais-a',title,objective}));
});
if(!BASELINE){
 test('N11 default resume and explicit fresh replay only reset selected character',()=>{
  const storage=memory();seed(storage,'ghju',3);seed(storage,'lylu',6);
  const w=world('lylu',storage),a=host(w,url('lylu',null));start(w,a);assert.equal(w.m.stage,6);assert.equal(w.m.hasPowerCut,true);assert.equal(a.marks.get('surveillance'),true);assert.equal(a.partner.at(-1),6);
  assert.deepEqual(w.m.done,L.INTERACTIONS.slice(0,6).map(x=>x.id));assert.equal(w.m.hold,null);
  a.c.startMission({resume:false});assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(a.marks.get('surveillance'),false);assert.equal(saved(storage,'ghju').stage,3);
  assert.match(page,/if\(completed\(\)\)\{startMission\(\{resume:false\}\);\}/);
 });
 test('actual N11 S-19 quiet cut · R1, cancellation, retry, completed power cut',()=>{
  const s=memory();seed(s,'ghju',2);const w=world('ghju',s),a=host(w,url('ghju','1'));start(w,a);
  const it=arrive(w,2);assert.ok(w.m.groups()['sonde-vigie-s19']?.deployed>0);assert.equal(w.m.groups().surveillance,undefined);assert.equal(w.m.interact(),null);
  const near={x:-46.15,z:-4.2,y:12};assert.ok(Math.hypot(near.x-it.x,near.z-it.z)<it.radius);assert.ok(!FLOOR_ALERTS[11].points.some(p=>Math.hypot(near.x-p.x,near.z-p.z)<=p.radius));assert.equal(w.g.surfaceHeight(near.x,near.z),12);
  assert.equal(base.some(o=>!o.walkableSurface&&bodyOverlapsHeight({x:near.x,z:near.z,elevation:12,bodyHeight:1.65},o)&&footprintContains(o,near.x,near.z,.3)),false);
  w.go(near);w.m.update();assert.equal(w.m.scan.quiet,true);assert.equal(w.m.nearInteraction()?.id,'surveillance');a.c.updateHUD();assert.match(a.$('prompt').textContent,/F \/ R1/);assert.match(a.objectives.at(-1).detail,/PUPITRE/);
  a.action(controlsR1());assert.equal(w.m.hold.name,'surveillance');assert.equal(w.m.hold.total,3);a.c.updateHUD();assert.match(a.$('timer').getAttribute('aria-label'),/^COUPURE DU RÉSEAU : /);assert.match(a.objectives.at(-1).detail,/RESTEZ AU PUPITRE/);
  w.tick(1);w.place(L.M11_SURVEILLANCE_LINK.inside.x,L.M11_SURVEILLANCE_LINK.inside.z,12,false);assert.equal(w.m.hold,null);assert.equal(w.m.hasPowerCut,false);assert.equal(w.cp().stage,2);assert.ok(w.notices.some(n=>n.includes('LIAISON INTERROMPUE')));
  a.c.retryMissionCheckpoint();assert.equal(w.m.stage,2);assert.equal(w.m.hold,null);assert.equal(w.m.scan.quiet,true);assert.equal(a.marks.get('surveillance'),false);
  arrive(w,2);w.go(near);a.action(controlsR1());assert.ok(w.m.hold);w.tick(3.2);
  assert.equal(w.m.stageId,'barrage');assert.equal(w.m.hasPowerCut,true);assert.equal(w.cp().stage,3);assert.ok(w.m.done.includes('surveillance'));assert.equal(w.m.scan,null);assert.equal(w.m.groups().surveillance,undefined);assert.ok(w.m.groups()['ronde-vigie-hors-tension']?.deployed>0);
  a.c.updateHUD();assert.equal(a.marks.get('surveillance'),true);assert.match(a.objectives.at(-1).label,/CHAPITRE 11/);
  a.c.retryMissionCheckpoint();assert.equal(w.m.stageId,'barrage');assert.equal(w.m.hasPowerCut,true);assert.equal(w.g.player.x,-53);assert.equal(w.g.player.z,-10);assert.equal(a.marks.get('surveillance'),true);
 });
 test('actual detection by fictional S-19 and floor sensor triggers combat fallback',()=>{
  const s=memory();seed(s,'lylu',2);const w=world('lylu',s),a=host(w,url('lylu','1'));start(w,a);arrive(w,2);
  const e=w.g.enemies.find(e=>e.m11Group==='sonde-vigie-s19');assert.ok(e);
  let sample=null;for(let i=0;i<40&&!sample;i++){
   const k=i*Math.PI/20,x=e.x+4*Math.sin(k),z=e.z+4*Math.cos(k);if(w.g.surfaceHeight(x,z)!==12)continue;
   if(base.some(o=>!o.walkableSurface&&bodyOverlapsHeight({x,z,elevation:12,bodyHeight:1.65},o)&&footprintContains(o,x,z,.3)))continue;
   w.place(x,z,12,false);e.yaw=(e.yaw||0)+Math.atan2(x-e.x,z-e.z)-sweepAngle(e,w.g.time);if(readSweep(w.g,e)?.contact)sample={x,z};
  }
  assert.ok(sample,'actual unoccluded sweep point');
  for(let i=0;i<13;i++){w.g.time+=.1;e.yaw=(e.yaw||0)+Math.atan2(sample.x-e.x,sample.z-e.z)-sweepAngle(e,w.g.time);w.m.update();}
  assert.equal(w.m.scan.locked,true);assert.ok(w.m.groups().surveillance?.deployed>0);assert.ok(w.notices.some(n=>n.includes('BALAYAGE DÉTECTÉ')));
  // A floor trigger is independent of the beam and retains its real delay.
  a.c.retryMissionCheckpoint();arrive(w,2);const p=FLOOR_ALERTS[11].points[0];w.place(p.x,p.z,p.y,true);
  assert.equal(w.m.floorSensor,p.id);assert.ok(w.m.pending.includes('surveillance'));w.tick(FLOOR_ALERT_DELAY-.2);assert.ok(w.m.pending.includes('surveillance'));w.tick(.4);assert.ok(w.m.groups().surveillance?.deployed>0);assert.equal(w.m.pending.length,0);
  const it=L.INTERACTIONS[2];clear(w);w.go(it);a.action(controlsR1());assert.equal(w.m.stageId,'barrage');assert.equal(w.m.hold,null);assert.equal(w.m.hasPowerCut,true);
 });
 test('real N11 all remaining stages, timers labelled for the actual relays, vannes and extraction',()=>{
  const s=memory();seed(s,'ghju',3);const w=world('ghju',s),a=host(w,url('ghju','1'));start(w,a);
  const titles={'relais-a':'ISOLEMENT · RELAIS A','relais-b':'ISOLEMENT · RELAIS B','relais-c':'ISOLEMENT · RELAIS C','vannes':'OUVERTURE DES VANNES',extraction:'LIAISON AEGIS'};
  auto(w,3);assert.equal(w.m.stageId,'relais-a');
  for(let i=4;i<10;i++){
   const it=L.INTERACTIONS[i];assert.equal(w.m.stage,i);arrive(w,i);clear(w);
   if(!automaticStage(11,it.id)){w.go(it);a.c.interact();}
   const duration=stageCycleSeconds(11,it.id,L.HOLDS[it.id]);assert.equal(w.m.hold?.total??0,duration);
   a.c.updateHUD();
   if(duration>0){assert.match(a.$('timer').getAttribute('aria-label'),new RegExp('^'+titles[it.id]+' : '));assert.equal(w.cp().stage,i);w.tick(duration+.2,true);}
   else{assert.equal(it.id,'contre-attaque');w.tick(.2,true);}
   assert.equal(w.m.stage,i+1);a.c.updateHUD();assert.equal(a.marks.get(it.id),true);
  }
  assert.equal(w.m.completed,true);assert.equal(w.finishes(),1);assert.equal(w.cp(),null);
  // Real finish UI and its click handler: even a stale checkpoint cannot
  // turn the deliberate replay into an accidental resume.
  let click,debriefLevel=null;const startButton={textContent:'',disabled:false,addEventListener:(_name,fn)=>click=fn};
  Object.assign(a.c,{ambience:null,cityBed:null,localStorage:s,ENDING:{text:{ghju:'Fin de La Traversée'},next:'Retour à la planque'},LOGS:{},startButton,status:{},started:true,addHideoutDebrief:(_parent,options)=>{debriefLevel=options.level;return{href:'./planque.html'};}});
  vm.runInContext(slice('function finishMission(){','function missionLost()')+'\n'+slice("startButton.addEventListener('click'", "$('doc-close')"),a.c);
  a.c.finishMission();assert.equal(startButton.textContent,'REJOUER LE NIVEAU 11 →');assert.equal(debriefLevel,11);assert.equal(s.getItem('pink-wars-last-cleared'),'11');
  seed(s,'ghju',4);seed(s,'lylu',6);click();assert.equal(w.m.stage,0);assert.equal(w.cp().stage,0);assert.equal(saved(s,'lylu').stage,6);assert.equal(a.marks.get('surveillance'),false);
  assert.match(page,/REJOUER LE NIVEAU 11/);assert.match(page,/onInteract:\(\)=>interact\(\)/);assert.match(page,/kind==='interact'\)interact\(\)/);assert.match(read('niveau11.html'),/niveau11\.js\?v=.*checkpoint-hud-1/);
 });
}
