import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import {tmpdir} from 'node:os';
import {gunzipSync} from 'node:zlib';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
import {patchM20Navigation} from '../dist/m20-v77-navigation-patch.js';
import {patchM20RefugeCycle} from '../dist/m20-refuge-cycle-patch.js';
import {patchM20GameFeel} from '../dist/m20-v81-gamefeel-patch.js';
import {patchM20ValleyBudget} from '../dist/m20-v114-valley-budget.js';
import {readCampaignCheckpoint,readCampaignProgress} from '../dist/campaign-progress.js';
import {missionCycleRedirect} from '../dist/refuge-mission-entry.js';
const BASELINE=process.env.PW_REPRODUCE_N20==='1';
const read=n=>fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8'),html=read('niveau20.html'),entryName='v32-campaign-entry.mjs',missionName='m20-brief-mission-v11.mjs';
const packText=html.match(/<script type="application\/json" id="pw-modules">([\s\S]*?)<\/script>/)[1];assert.equal(createHash('sha256').update(packText).digest('hex'),'7542425f8d69e455ed742a8726d940feedf827b22efc733c3e4bf5bf7ce197a9');
let files=JSON.parse(gunzipSync(Buffer.from(JSON.parse(packText).__gzip__,'base64')));
const sandbox=vm.createContext({console});vm.runInContext(read('m20-v50-loader-patches.js'),sandbox);const classic=sandbox.__PW_M20_LOADER_PATCHES;
files=patchM20Navigation(files);files[entryName]=classic.patchM20Entry(files[entryName]);
for(const n of ['patchM20Physical','patchM20Pweis','patchM20Melee','patchM20AnalogPad'])files=classic[n](files);
files[entryName]=patchM20RefugeCycle(files[entryName]);files=patchM20GameFeel(files);files=patchM20ValleyBudget(files);
const priorContinuity={...files};
let CP={};
if(!BASELINE){CP=await import('../dist/m20-continuity.js');files=CP.patchM20Continuity(files);assert.deepEqual(Object.keys(files).filter(k=>files[k]!==priorContinuity[k]).sort(),[missionName,entryName].sort());assert.deepEqual(Object.keys(files),Object.keys(priorContinuity));}
const anchors=vm.runInNewContext(html.slice(html.indexOf('const anchors=[[')+'const anchors='.length,html.indexOf('let loadPatched=loadSource;')).trim().replace(/;\s*$/,''));
for(const [from,to] of anchors){assert.ok(files[entryName].includes(from),from);files[entryName]=files[entryName].replace(from,to);}
const page=files[entryName];
const slice=(a,b)=>{const i=page.indexOf(a),j=page.indexOf(b,i);assert.ok(i>=0&&j>i,[a,b]);return page.slice(i,j);};
const tmp=fs.mkdtempSync(path.join(tmpdir(),'pw20-continuity-')),pkg=path.join(tmp,'node_modules','pw');
fs.mkdirSync(pkg,{recursive:true});fs.writeFileSync(path.join(pkg,'package.json'),JSON.stringify({name:'pw',type:'module',exports:{'./*':'./*'}}));
const external=['projectile-contact.js','armor-contact.js','melee-body-contact.js','enemy-optical-vfx.js','level2-input.js','campaign-gold-look.js'];
for(const name of external)files[name]=read(name);
if(!BASELINE)files['m20-continuity.js']=read('m20-continuity.js');
// Only decoded program sources; never load the external media/asset packs.
for(const [name,code] of Object.entries(files)){if(!/\.(?:mjs|js)$/.test(name))continue;const p=path.join(pkg,name);fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,code);}
const three=path.join(tmp,'node_modules','three');fs.mkdirSync(three,{recursive:true});fs.writeFileSync(path.join(three,'package.json'),'{"name":"three","type":"module","exports":"./index.js"}');fs.writeFileSync(path.join(three,'index.js'),"export * from 'pw/vendor/three.module.min.js';");
const imp=n=>import(pathToFileURL(path.join(pkg,n)).href);
const {ArenaGame}=await imp('game-logic.js'),{createBriefMission}=await imp(missionName),L=await imp('m20-plan-reference.mjs'),{createConvergenceLifts,wrapConvergenceTraversal}=await imp('m20-lifts-brief.mjs'),{briefWalls}=await imp('m20-brief-walls-v13.mjs'),{PRIME_POSITION}=await imp('m20-prime-reference.mjs'),{RELEASE_SECONDS}=await imp('m20-consent-gold.mjs');
const {readNanoProfile}=await imp('nano-forge.js');
const {createPinkWarsInput}=await import('../dist/level2-input.js');
test.after(()=>fs.rmSync(tmp,{recursive:true,force:true}));
const memory=()=>{const data=new Map();return{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v)),removeItem:k=>data.delete(k),dump:()=>[...data.entries()]};};
const key=hero=>'pw-convergence-v32-cp-'+hero;
const saved=(s,hero)=>JSON.parse(s.getItem(key(hero))||'null');
const W=L.world;
const pos=(g,q)=>Object.assign(g.player,{x:q.x,z:q.z,elevation:q.y,grounded:true,verticalSpeed:0});
function engine(hero,s,{campaign=true,finish=()=>{}}={}){
 let m;const lift=createConvergenceLifts({changed:()=>m?.refreshPrimeLift()});
 const g=new ArenaGame([],()=>.42,wrapConvergenceTraversal(L.createTraversal(),lift),hero);g.invulnerable=1e9;
 const notices=[],lines=[],doors=[],checks=[];
 m=createBriefMission({game:g,lift,character:hero,campaign,storage:s,walls:briefWalls,door:opened=>doors.push(opened),notice:n=>notices.push(n),checkpointNotice:n=>checks.push(n),onNarrative:id=>{lines.push(id);return 2;},finish});
 const go=q=>{pos(g,q);m.update(0);},tick=(secs,held=false)=>{for(let n=0;n<Math.ceil(secs*20-1e-8);n++){g.time+=.05;g.invulnerable=1e9;m.update(.05,{releaseHeld:held});}};
 return {g,m,lift,notices,lines,doors,checks,go,tick,start(){m.start({...L.START,hp:100,shield:50});g.invulnerable=1e9;}};
}
function seeded(s,hero,phase,p,patch={}){
 const w=engine(hero,s);w.start();const c=saved(s,hero);
 const value={...c,phase,p,label:phase,opened:false,distributionVerified:phase!=='centralDown',endingCut:false,...patch};s.setItem(key(hero),JSON.stringify(value));return value;
}
function readyDistribution(w){w.start();w.go(W(8,1,-4));assert.equal(w.m.phase,'centralRoom');assert.equal(w.m.nearInteraction()?.kind,'distribution');w.m.interact();assert.equal(w.m.localProcedure.id,'distribution');w.tick(4.6);assert.equal(w.m.phase,'centralReturn');assert.equal(w.m.distributionVerified,true);}
function openSas(w){assert.equal(w.m.resumeSaved(),true);assert.equal(w.m.phase,'down');w.go(W(130,15.2,-2.65));assert.equal(w.m.nearInteraction()?.kind,'sas');w.m.interact();w.tick(2.9);assert.equal(w.m.localProcedure,null);assert.equal(w.doors.at(-1),true);}
const url=(hero,source='campaign',resume='1',extra='')=>'https://pink-war.vercel.app/niveau20.html?character='+hero+'&source='+source+'&resume='+resume+'&suit=6&quality=high&autostart=1&renderer=webgl'+extra;
function host(hero,s,href,{mission=null,importer=null}={}){
 const nodes=new Map(),route=[],records=[],filmEvents=[],returnCalls=[];let films=0;
 const node=()=>({hidden:false,style:{},textContent:'',disabled:false,querySelector(){return null;},setAttribute(){}});
 const $=n=>{if(!nodes.has(n))nodes.set(n,node());return nodes.get(n);};
 const loc={href,search:new URL(href).search,assign:u=>route.push(new URL(u,loc.href).href),replace:u=>route.push(new URL(u,loc.href).href)};
 const c=vm.createContext({...CP,URL,URLSearchParams,globalThis:null,location:loc,history:{state:null,replaceState:(_s,_t,u)=>{loc.href=new URL(u,loc.href).href;loc.search=new URL(loc.href).search;}},localStorage:s,campaign:true,inMemory:new Map(),params:new URLSearchParams(loc.search),selected:hero,choice:'start',finalized:false,refugeCycleFinalURL:null,game:mission?.g||{},mission:mission?.m||{clearSaved(){s.removeItem(key(hero));},resumeSaved(){return !!saved(s,hero);}},
  $,modal(){},closeFinalFilm(){},toggleView(){},playFinalFilm(){films++;},recordHideoutArrival:o=>{records.push(o);s.setItem('test-completion:'+hero,'1');},__PW_M20_REFUGE_CYCLE:{missionReturnURL:o=>{returnCalls.push(o);return '/planque.html';}},
  hideoutURL:()=>'/planque.html',sheet:node(),hud:{setVisible(){},reset(){}},film:null,filmOpening:false,filmGeneration:0,filmMusic:null,comms:{clear(){}},initAudio(){},hostImport:importer,T:{},audioCtx:null,renderer:{render(){},info:{}},camera:{},matchMedia:()=>({matches:false}),readNanoProfile:()=>({equippedSuit:6}),status:node(),console:{warn(){}},valley:{active:true,deactivate(){this.active=false;},scene:{traverse(){}}},scene:{},lighting:[null,null],yaw:0,ceiling:{invalidate(){}},nativeHUD(){},
  ...{startNew(){},running:true,paused:false,pauseMode:'welcome',enableAudio:false,window:{},document:{hidden:false,addEventListener(){}}}
 });
 // VM globalThis defaults to the context global object, not Node's.
 vm.runInContext('globalThis=this;',c);
 const scope=page.split('\n').filter(l=>/^const (?:durableStorage|campaignOfficial|campaignStorage)=/.test(l)).join('\n');
 const boot=slice("if(campaign&&params.get('resume')","choice='start';");
 const firstRenderLine=page.split('\n').find(l=>l.trim().startsWith('renderer.render(scene,camera);'));
 const finish=slice('function finishCampaign(){','function openRun(){');
 const reset=page.split('\n').find(l=>l.startsWith("$('#reset').onclick="));
 const endLinks=page.split('\n').find(l=>l.startsWith("if(campaign){$('#home-link').onclick="));
 const attach='';
 // The corrected helper is kept adjacent to openRun. The original does not have it.
 vm.runInContext([scope,attach,finish,reset,endLinks,'function bootResume(){'+boot+' return !valley.active;}','function firstRender(){'+firstRenderLine+'}'].join('\n'),c);
 if(importer)vm.runInContext(slice('function closeFinalFilm(){','function finishCampaign(){'),c);
 return {c,loc,$,records,route,films:()=>films,returnCalls,storage:()=>vm.runInContext('campaignStorage',c),bootResume:()=>c.bootResume(),render:()=>c.firstRender()};
}
test('N20 exact active menu checkpoint was invisible before cutover'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory(),p=seeded(s,'ghju','terrace',W(202,3.8,12));const cp=readCampaignCheckpoint(20,'ghju',s);
 if(BASELINE){assert.equal(cp,null);assert.equal(readCampaignProgress(s)[20].state,'unplayed');return;}
 assert.equal(cp.phase,'terrace');assert.deepEqual(cp.p,p.p);assert.deepEqual(readCampaignProgress(s)[20],{state:'checkpoint',heroes:['ghju']});assert.equal(missionCycleRedirect(20,'chapter',{search:new URL(url('ghju')).search,storage:s}),null);
});
test('N20 actual packed replay scope cannot read/erase official checkpoint or credit completion'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory(),old=seeded(s,'lylu','terrace',W(202,3.8,12),{endingCut:true}),h=host('lylu',s,url('lylu','replay'));
 const w=engine('lylu',h.storage());const resumed=w.m.resumeSaved();
 if(BASELINE){assert.equal(resumed,true);w.go(W(230,0,12));assert.equal(saved(s,'lylu'),null);h.c.finishCampaign();assert.equal(h.records.length,1);console.log('Replay reused and removed the official ended checkpoint, and wrote completion');return;}
 assert.equal(resumed,false);readyDistribution(w);assert.deepEqual(saved(s,'lylu'),old);h.c.finishCampaign();assert.equal(h.records.length,0);assert.equal(h.returnCalls.length,0);assert.equal(h.films(),1,'original epilogue available even in replay');h.$('#home-link').onclick();assert.match(h.route[0],/index\.html\?screen=chapters/);
});
test('N20 finished local distribution verification is restored, not repeated'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory(),w=engine('ghju',s);readyDistribution(w);const r=engine('ghju',s);assert.equal(r.m.resumeSaved(),true);console.log(JSON.stringify({before:w.m.phase,after:r.m.phase,verified:r.m.distributionVerified}));
 if(BASELINE){assert.equal(r.m.phase,'centralDown');assert.equal(r.m.distributionVerified,false);return;}
 assert.equal(r.m.phase,'centralReturn');assert.equal(r.m.distributionVerified,true);assert.equal(r.m.localProcedure,null);
});
test('N20 sas once locally verified is open after reload'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory();seeded(s,'lylu','down',W(130,17.4,-2.65));const w=engine('lylu',s);openSas(w);const r=engine('lylu',s);assert.ok(r.m.resumeSaved());console.log(JSON.stringify({before:w.doors.at(-1),after:r.doors.at(-1)}));
 if(BASELINE){assert.equal(r.doors.at(-1),false);return;}
 assert.equal(r.doors.at(-1),true);assert.equal(r.m.localProcedure,null);assert.equal(r.m.phase,'down');
});
test('N20 fresh-run URL is consumed only on a successful first renderer draw'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory(),h=host('ghju',s,url('ghju','campaign','0'));assert.equal(h.bootResume(),false);
 // The real boot records its successful launch only after renderer.render returns.
 if(!BASELINE)h.c.prepareM20Launch(true);
 h.render();seeded(s,'ghju','down',W(130,17.4,-2.65));const r=host('ghju',s,h.loc.href);
 const resumed=r.bootResume();console.log(JSON.stringify({resumeURL:new URL(h.loc.href).searchParams.get('resume'),resumed}));
 if(BASELINE){assert.equal(resumed,false);return;}assert.equal(resumed,true);assert.equal(new URL(h.loc.href).searchParams.get('suit'),'6');
});
test('N20 clicking reset merely offers restart, must not delete existing save before a successful new draw'+(BASELINE?' (baseline reproduction)':''),()=>{
 const s=memory(),old=seeded(s,'ghju','down',W(130,17.4,-2.65)),h=host('ghju',s,url('ghju'));h.$('#reset').onclick();
 if(BASELINE){assert.equal(saved(s,'ghju'),null);return;}
 assert.deepEqual(saved(s,'ghju'),old);h.c.prepareM20Launch(true);h.c.renderer.render=()=>{throw Error('GPU refused first draw')};assert.throws(()=>h.render(),/GPU refused/);assert.deepEqual(saved(s,'ghju'),old);
 h.c.renderer.render=()=>{};h.c.renderer.getContext=()=>({isContextLost:()=>true});h.render();assert.deepEqual(saved(s,'ghju'),old);h.c.renderer.getContext=()=>({isContextLost:()=>false});h.render();assert.equal(saved(s,'ghju'),null);
});
test('N20 closing and immediately reopening epilogue does not let the earlier pending request own the new film'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const deferred=[],created=[];
 const h=host('ghju',memory(),url('ghju'),{importer:name=>new Promise(resolve=>deferred.push({name,resolve}))});
 const make=(request)=>({createM20Film:()=>{created.push(request);return{ready:Promise.resolve(),close(){}};}});
 const sound={setScreenMusic(){}};
 const p1=h.c.playFinalFilm();assert.equal(deferred.length,2);h.c.closeFinalFilm();const p2=h.c.playFinalFilm();assert.equal(deferred.length,4);
 deferred[0].resolve(make(1));deferred[1].resolve(sound);await p1;
 if(BASELINE){assert.deepEqual(created,[1]);assert.equal(h.c.filmOpening,false);deferred[2].resolve(make(2));deferred[3].resolve(sound);await p2;return;}
 assert.deepEqual(created,[]);assert.equal(h.c.filmOpening,true);
 deferred[2].resolve(make(2));deferred[3].resolve(sound);await p2;assert.deepEqual(created,[2]);assert.equal(h.c.filmOpening,false);h.c.closeFinalFilm();
});
test('N20 actual boss reward in a replay cannot create official nano receipt'+(BASELINE?' (baseline reproduction)':''),async()=>{
 const s=memory(),h=host('ghju',s,url('ghju','replay','0'));const previous=globalThis.localStorage;globalThis.localStorage=s;let w;try{w=engine('ghju',h.storage());w.start();}finally{globalThis.localStorage=previous;}
 const {awardBossNano}=await imp('nano-forge.js');assert.equal(readNanoProfile('ghju',s).bossNanoReceipts?.includes('convergence-prime')??false,false);
 awardBossNano(w.g,'convergence-prime',PRIME_POSITION);
 const leaked=readNanoProfile('ghju',s).bossNanoReceipts?.includes('convergence-prime')??false;console.log(JSON.stringify({replayOfficialNanoReceipt:leaked}));
 if(BASELINE){assert.equal(leaked,true);return;}
 assert.equal(leaked,false);assert.equal(readNanoProfile('ghju',h.storage()).bossNanoReceipts.includes('convergence-prime'),true);
});
if(!BASELINE){
 test('N20 real packed loader keeps only two executable payload modules changed and parses final entry',()=>{
  assert.match(html,/const \{patchM20Continuity\}=await import\('\.\/m20-continuity\.js\?v=1'\)/);
  assert.match(html,/imports\['pw\/m20-continuity\.js'\]=new URL/);
  assert.match(page,/hud\.update\(game\);hud\.setObjective/);
  assert.match(page,/hud\.setContext\(mission\.nearInteraction\(\)\?\.label/);
  assert.match(page,/releaseHeld:!document\.hidden&&\(releasePointer!==null\|\|keys\.has\('KeyF'\)\|\|ctrl\.interactHeld\)/);
  assert.match(page,/openRun\(\);if\(valley\.active\)sayNative\('s0-0'\);prepareM20Launch\(launchWasFresh\)/);
  execFileSync(process.execPath,['--check',path.join(pkg,entryName)]);execFileSync(process.execPath,['--check',path.join(pkg,missionName)]);
 });
 test('N20 actual completion writes native profile once and retains identity and quality in replay menu',async()=>{
  const {recordHideoutArrival,readHideoutProfile}=await imp('hideout-state.js');
  const s=memory(),h=host('lylu',s,url('lylu'));const w=engine('lylu',s);w.start();let calls=0;
  h.c.game=w.g;h.c.recordHideoutArrival=o=>{calls++;recordHideoutArrival({...o,storage:s});};h.c.finishCampaign();h.c.finishCampaign();assert.equal(calls,1);assert.ok(readHideoutProfile('lylu',s).completed.includes(20));assert.ok(!readHideoutProfile('ghju',s).completed.includes(20));
  const replay=host('ghju',s,url('ghju','replay'));replay.c.recordHideoutArrival=o=>recordHideoutArrival({...o,storage:s});replay.c.finishCampaign();assert.ok(!readHideoutProfile('ghju',s).completed.includes(20));replay.$('#home-link').onclick();const q=new URL(replay.route[0]).searchParams;assert.equal(q.get('character'),'ghju');assert.equal(q.get('quality'),'high');assert.equal(q.get('suit'),'6');assert.equal(q.get('renderer'),'webgl');
 });
 test('N20 preview scope reads official equipment without persisting shadow rewards; canonical/preview checkpoints independent',()=>{
  const s=memory(),p=seeded(s,'ghju','terrace',W(202,3.8,12),{endingCut:true});
  for(const kind of ['replay','exploration']){const h=host('ghju',s,url('ghju',kind));assert.equal(h.storage().getItem(key('ghju')),null);}
  const h=host('ghju',s,url('ghju','replay'));h.storage().setItem(key('ghju'),JSON.stringify({...p,label:'preview'}));assert.deepEqual(saved(s,'ghju'),p);assert.equal(JSON.parse(host('ghju',s,url('ghju','replay')).storage().getItem(key('ghju'))).label,'preview');
  const d=host('ghju',s,url('ghju','campaign','1','&debug=1'));assert.equal(d.storage().getItem(key('ghju')),null);d.storage().setItem(key('ghju'),JSON.stringify({...p,label:'debug'}));assert.equal(JSON.parse(d.storage().getItem(key('ghju'))).label,'debug');assert.equal(JSON.parse(h.storage().getItem(key('ghju'))).label,'preview');
  for(const invalid of [{...p,phase:'boss'},{...p,phase:'centralDown'},{...p,endingCut:'false'},{...p,p:{...p.p,y:400}}]){s.setItem(key('ghju'),JSON.stringify(invalid));assert.equal(CP.readM20CampaignSave('ghju',s),null);}
  s.setItem(key('ghju'),JSON.stringify(p));assert.equal(CP.readM20CampaignSave('lylu',s),null);h.c.pauseMode='done';h.$('#reset').onclick();assert.match(h.route.at(-1),/source=replay/);assert.match(h.route.at(-1),/resume=0/);
 });
 function ride(w,lift,landing){
  if(landing){w.go(landing);assert.equal(w.m.nearInteraction()?.kind,'lift');assert.match(w.m.nearInteraction().label,/Appeler/);w.m.interact();for(let i=0;i<200&&lift.moving;i++){w.m.updatePrimeLift(.05);w.m.update(.05);}assert.equal(lift.moving,false);assert.equal(lift.y,landing.y);}
  w.go({x:lift.layout.x,z:lift.layout.z,y:lift.y});assert.equal(w.m.nearInteraction()?.kind,'lift');w.m.interact();for(let i=0;i<200&&lift.moving;i++){w.m.updatePrimeLift(.05);w.m.update(.05);}assert.equal(lift.moving,false);assert.equal(w.g.player.elevation,lift.y);
 }
 for(const hero of ['ghju','lylu'])test('N20 '+hero+' native lifts / PWEIS / boss saved / deliberate consent / completion (QA reposition between route areas)',()=>{
  const s=memory();let finished=0,w=engine(hero,s,{finish:()=>finished++});w.start();
  ride(w,w.lift.states[0]);assert.equal(w.g.player.elevation,5);ride(w,w.lift.states[0]);assert.equal(w.g.player.elevation,-4);assert.equal(w.m.phase,'centralRoom');
  w.go(W(8,1,-4));assert.equal(w.m.nearInteraction()?.kind,'distribution');w.m.interact();w.tick(4.6);assert.equal(w.m.phase,'centralReturn');assert.equal(saved(s,hero).distributionVerified,true);
  w=engine(hero,s,{finish:()=>finished++});assert.ok(w.m.resumeSaved());const power=w.lift.states[0];ride(w,power,{x:power.layout.x,z:power.layout.z1+1,y:-4});assert.equal(w.g.player.elevation,5);ride(w,power);assert.equal(w.g.player.elevation,12);assert.equal(w.m.phase,'gallery');
  w.go(W(100,0,12));assert.equal(w.m.phase,'approach');ride(w,w.lift.states[1]);assert.equal(w.g.player.elevation,-2.65);assert.equal(w.m.phase,'down');
  w.go(W(130,17.4,-2.65));w.go(W(130,15.2,-2.65));assert.equal(w.m.nearInteraction()?.kind,'sas');w.m.interact();w.tick(2.9);assert.equal(saved(s,hero).opened,true);
  w.go({...PRIME_POSITION,y:-19});assert.equal(w.m.phase,'boss');
  assert.ok(w.g.onCampaignPropImpact({prime:true,id:'feed-west'},{bullet:{damage:100000}}));
  w=engine(hero,s,{finish:()=>finished++});assert.ok(w.m.resumeSaved());assert.equal(w.doors.at(-1),true);assert.equal(saved(s,hero).prime.parts['feed-west'],0);w.go({...PRIME_POSITION,y:-19});assert.equal(w.m.phase,'boss');
  for(const id of ['feed-east','feed-south','ring-low','ring-mid','ring-top','prime-core'])assert.ok(w.g.onCampaignPropImpact({prime:true,id},{bullet:{damage:100000}}),id);
  w.tick(.1);assert.equal(w.m.phase,'back');assert.ok(readNanoProfile(hero,s).bossNanoReceipts.includes('convergence-prime'));const balance=readNanoProfile(hero,s).balance;
  w=engine(hero,s,{finish:()=>finished++});assert.ok(w.m.resumeSaved());w.go({...PRIME_POSITION,y:-19});w.tick(.1);assert.equal(w.m.phase,'back');assert.equal(readNanoProfile(hero,s).balance,balance);
  ride(w,w.lift.states[1]);assert.equal(w.g.player.elevation,5);assert.equal(w.m.phase,'ascend');w.go(W(108,15,12));assert.equal(w.m.phase,'terrace');
  w.go(W(230,0,12));assert.equal(finished,0);assert.equal(w.m.phase,'terrace');w.go(W(202,3.8,12));assert.equal(w.m.nearInteraction()?.kind,'consent');w.m.interact();w.tick(5.6);assert.equal(w.m.nearInteraction()?.kind,'cut');
  // Standard pad R1 = button 5. Real input facade retains separate held signal.
  const input=createPinkWarsInput(); const pad=held=>({index:0,connected:true,mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:17},(_,i)=>({pressed:i===5&&held,value:i===5&&held?1:0}))});
  assert.equal(input.read(.05,new Set(),[pad(false)],{focused:true}).interactHeld,false);
  assert.equal(input.read(.05,new Set(),[pad(true)],{focused:true}).interactHeld,true);
  w.tick(1,true);assert.ok(w.m.releaseProgress>0);w.tick(.1,false);assert.equal(w.m.releaseProgress,0);assert.notEqual(saved(s,hero).endingCut,true);w.tick(RELEASE_SECONDS+.1,true);assert.ok(w.m.companionAbsent);assert.equal(saved(s,hero).endingCut,true);
  w=engine(hero,s,{finish:()=>finished++});assert.ok(w.m.resumeSaved());assert.ok(w.m.companionAbsent);assert.equal(w.m.nearInteraction(),null);w.go(W(230,0,12));assert.equal(finished,1);assert.equal(w.m.phase,'done');assert.equal(saved(s,hero),null);w.tick(1);assert.equal(finished,1);
  console.log(hero+': lifts 12→5→−4→5→12; both PWEIS checkpoints, Prime durable once, cancel and hold consent, terrace resume and one completion.');
 });
}
