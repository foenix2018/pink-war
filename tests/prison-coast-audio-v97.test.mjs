import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {createPrisonCoastGround,createPrisonCoastSurf,prisonSurfMix} from '../dist/prison-coast-audio.js';
import {smoothLoop} from '../dist/nature-audio.js';
import {createFootfallCadence} from '../dist/player-footfall-cadence.js';
import {createSurfaceSteps,SURFACE_CLIPS} from '../dist/surface-steps.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url));
const sha=p=>createHash('sha256').update(read(p)).digest('hex');
const manifest=JSON.parse(read('dist/assets/prison/prison-v93-collisions.json'));
const ground=createPrisonCoastGround(manifest),p=(x,z,elevation,grounded=true)=>({x,z,elevation,grounded});
test('V98 exact terrain: only Q00 at its actual support height is sand, Q01–06 stone, prison metal',()=>{
 assert.equal(sha('dist/assets/prison/prison-v93-collisions.json'),'c740ed40d408a2721e6a711cf04f90850cdfbb61a39370daa4aca4637b8b0f09');
 assert.equal(ground(p(-8,224,-28)).surface,'sand');
 assert.equal(ground(p(-12,228,-28)).surface,'sand');
 assert.equal(ground(p(1,212,-28)).surface,'sand');
 for(const v of [p(1.01,224,-28),p(-12.01,224,-28),p(-8,228.01,-28),p(-8,211.99,-28),p(-8,224,-27.8),p(-8,224,-28,false)])assert.notEqual(ground(v).surface,'sand');
 for(const [x,y,z] of manifest.coastCheckpoints.slice(1,-1))assert.equal(ground(p(x,z,y)).surface,'stone');
 assert.equal(ground(p(0,155,-2)).surface,'stone');assert.equal(ground(p(0,151,0)).surface,'metal');
 assert.equal(ground(p(0,111,8)).surface,'metal');assert.equal(ground(p(0,55,-3)).surface,'metal');
});
test('Existing physical cadence: steps walking and running, no sand footsteps stationary, blocked, air, jetpack, mantle, grapple, restart',()=>{
 const cadence=createFootfallCadence();let contacts=0,steps=[];
 const actor=p(-8,224,-28);const tick=(moving=true,suppressed=false)=>{const a=ground(actor,{moving,suppressed});const event=cadence.step(1/60,actor,{moving,suppressed:a.suppressed});if(event){contacts++;steps.push([event.kind,a.surface]);}};
 for(let i=0;i<80;i++){actor.z-=3/60;tick();} assert.ok(contacts>=3);assert.ok(steps.every(([kind,s])=>kind==='step'&&s==='sand'));const n=contacts;
 for(let i=0;i<80;i++)tick(false);assert.equal(contacts,n);
 for(let i=0;i<80;i++)tick(true);assert.equal(contacts,n);
 actor.grounded=false;actor.verticalSpeed=-5;for(let i=0;i<30;i++){actor.z+=.02;tick();}actor.grounded=true;tick();assert.equal(contacts,n);
 for(const key of ['jetpackActive','mantle']){actor[key]=true;for(let i=0;i<50;i++){actor.z+=.02;tick();}actor[key]=false;tick();assert.equal(contacts,n);}
 for(let i=0;i<30;i++){actor.z+=.02;tick(true,true);}assert.equal(contacts,n);cadence.reset();actor.z=224;tick();assert.equal(contacts,n);
 for(let i=0;i<30;i++){actor.z-=6/60;tick();}assert.ok(contacts>n);
});
test('Surf distance and spatial pan: audible at Q00, decreases on successive coastal checkpoints, zero at threshold and interior',()=>{
 const gains=manifest.coastCheckpoints.map(([x,y,z])=>prisonSurfMix(p(x,z,y)).gain);
 assert.ok(gains[0]>.6);for(let i=1;i<gains.length;i++)assert.ok(gains[i]<gains[i-1]);assert.equal(gains.at(-1),0);
 const left=prisonSurfMix(p(-8,224,-28),Math.PI/2),right=prisonSurfMix(p(-8,224,-28),-Math.PI/2);
 assert.ok(left.pan*right.pan<0);assert.ok(prisonSurfMix(p(-8,224,-28)).cutoff>prisonSurfMix(p(0,165,-8)).cutoff);
 for(const v of [p(0,152,0),p(0,121,8),p(0,55,-3),p(0,-37,0)])assert.equal(prisonSurfMix(v).gain,0);
 assert.equal(prisonSurfMix(p(-8,224,-28),0,false).gain,0);
});
function mockAudio(){
 const nodes=[],makeParam=(value=0)=>({value,targets:[],setTargetAtTime(v,t,tc){this.value=v;this.targets.push({v,t,tc});},cancelScheduledValues(){}});
 const ctx={state:'running',currentTime:1,destination:{},nodes,createBuffer(ch,n,sr){const a=Array.from({length:ch},()=>new Float32Array(n));return{length:n,numberOfChannels:ch,sampleRate:sr,duration:n/sr,getChannelData:i=>a[i]};},
 createBufferSource(){let n={kind:'source',buffer:null,loop:false,starts:0,stops:0,playbackRate:makeParam(1),connect(){},disconnect(){},start(){this.starts++},stop(){this.stops++}};nodes.push(n);return n},
 createGain(){let n={kind:'gain',gain:makeParam(),connect(){},disconnect(){}};nodes.push(n);return n},
 createBiquadFilter(){let n={kind:'filter',frequency:makeParam(),connect(){},disconnect(){}};nodes.push(n);return n},
 createStereoPanner(){let n={kind:'pan',pan:makeParam(),connect(){},disconnect(){}};nodes.push(n);return n}};
 return ctx;
}
test('Real loop crossfade module has one adjacent seam sample difference, fades no silence',()=>{
 const ctx=mockAudio(),b=ctx.createBuffer(1,4000,1000),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.sin(i*.071);
 const out=smoothLoop(ctx,b,.75),o=out.getChannelData(0);assert.equal(out.length,3250);
 assert.equal(o[0],d[3250]);assert.ok(Math.abs(o[0]-o.at(-1))<.072);assert.equal(o[749],d[749]);
});
test('Loop loads lazily once, stops audibly on pause/menu or suspend, resumes same buffer/source, no duplication, disposes',async()=>{
 const ctx=mockAudio();let count=0;ctx.decodeAudioData=async()=>ctx.createBuffer(1,4000,1000);
 const c=createPrisonCoastSurf(ctx,{fetchFile:async u=>{assert.match(u.pathname,/ocean-surf.mp3$/);count++;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}}});
 const pos=p(-8,224,-28);c.update({position:pos,enabled:false});assert.equal(count,0);
 c.update({position:pos,enabled:true});await c.ready();c.update({position:pos,enabled:true});assert.equal(count,1);
 const sources=()=>ctx.nodes.filter(n=>n.kind==='source'),g=ctx.nodes.find(n=>n.kind==='gain');assert.equal(sources().length,1);assert.equal(g.gain.value,prisonSurfMix(pos).gain);assert.ok(sources()[0].loop);
 c.update({position:pos,enabled:false});assert.equal(g.gain.value,0);assert.equal(c.stats().active,false);
 c.update({position:pos,enabled:true});assert.equal(sources().length,1);assert.ok(g.gain.value>0);ctx.state='suspended';c.update({position:pos,enabled:true});assert.equal(g.gain.value,0);ctx.state='running';
 c.update({position:p(0,55,-3),enabled:true});assert.equal(g.gain.value,0);c.dispose();assert.equal(sources()[0].stops,1);assert.equal(c.stats().loop,false);
});
test('Existing exact four CC0 sand sample hashes, bank rotates files and uses physical feet',async()=>{
 const expected=['0f8a033184dea9935223f998e02e80a4c61ec0eed759846ea30da6744d4da968','5d213f69e54aee833d778649aed3c8cdf006f1faf60e045394925785a594daa1','84dbedde73b2452e5971780d17aa48f7d77b26a327f73f4bb4e31b358dc7f911','7f991c7f562288b469233953bc0ce555449b6b52b9586fb1b97980a920bd97b8'];
 SURFACE_CLIPS.sand.forEach((f,i)=>assert.equal(sha('dist/'+f.slice(2)),expected[i]));
 const ctx=mockAudio();ctx.decodeAudioData=async ab=>({duration:.32,sha:createHash('sha256').update(new Uint8Array(ab)).digest('hex')});
 const bank=createSurfaceSteps(ctx,{surfaces:['sand'],fetchFile:async url=>({ok:true,arrayBuffer:async()=>{const b=fs.readFileSync(url);return b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)}})});
 await bank.load();assert.equal(bank.stats().loaded,4);
 for(let i=0;i<4;i++)assert.ok(bank.play('sand',{destination:ctx.destination,speed:3.2,foot:i%2}));
 assert.deepEqual(ctx.nodes.filter(n=>n.kind==='source').map(n=>n.buffer.sha),expected);assert.equal(bank.stats().voices,4);bank.pause();assert.equal(bank.stats().voices,0);
});
test('Real entry V95→V97: single active import, user gesture unlock, post-collision footfalls, no routing or HUD change',()=>{
 const html=read('dist/interlude-prix-du-choix.html').toString(),s=read('dist/prison-play.js').toString();
 assert.match(html,/prison-play\.js\?v=1-nav-v78-security-v93-sphere-v95-audio-v97/);
 assert.match(s,/coastGround=createPrisonCoastGround\(manifest\)/);assert.match(s,/surfaces:\['metal','concrete','sand','stone'\]/);
 assert.match(s,/coastNature=createNatureAudio\(audio\);coastSurf=createPrisonCoastSurf\(audio\)/);
 assert.match(s,/document.addEventListener\('pointerdown',unlock,\{capture:true,passive:true\}\)/);
 assert.match(s,/const coastAudible=soundEnabled&&running&&!paused&&!document.hidden&&!evacuation&&!sphereBusy\(\)&&!isolationReveal&&!hud\?\.isOpen&&state.coast<COAST_DONE/);
 assert.match(s,/contact=coastGround\(p,\{moving,suppressed:!!ladderActive\|\|!!mantleAssist\|\|grappleFlight\|\|game\.grapple.phase!=='idle'\}\);footfalls.update/);
 assert.match(s,/mountCombatHud\(/);assert.match(s,/finishPrisonRescue/);
 assert.equal(sha('dist/audio/ccby-coast/ocean-surf.mp3'),'a66d47fb8b2d32af1dffdfa5dfb00e665201cf681739b34b3576558284ad1d01');
});
test('Native prison traversal height and audio surface agree across all eight coastal supports',async()=>{
 const {createPrisonTraversal}=await import('../dist/prison-state.js');
 const traversal=createPrisonTraversal(manifest);
 let count=0;
 for(const s of manifest.surfaces.filter(s=>s.name.startsWith('Q_Coast_'))){
  for(let ix=1;ix<10;ix++)for(let iz=1;iz<10;iz++){
   const x=s.x1+(s.x2-s.x1)*ix/10,z=s.z1+(s.z2-s.z1)*iz/10,h=s.height??s.y0+(s.y1-s.y0)*(z-s.from)/(s.to-s.from);
   const actual=traversal.surfaces(x,z).find(v=>v.id===s.name);assert.ok(actual);assert.ok(Math.abs(actual.height-h)<1e-7);
   assert.equal(ground(p(x,z,actual.height)).surface,s.name==='Q_Coast_00'?'sand':'stone');count++;
  }
 }
 assert.equal(count,648);
});
test('V95 unchanged manual sphere paths and authorized security doors from V96 manifest',async()=>{
 const {createPrisonSpherePuzzles,normalizeSpherePuzzleProgress}=await import('../dist/prison-sphere-puzzles.js');
 const {createPrisonSecurityDoors}=await import('../dist/prison-security-doors.js');
 const {newPrisonState,normalizePrisonState,COAST_DONE}=await import('../dist/prison-state.js');
 for(const [i,spec] of manifest.spherePuzzles.entries()){
  const stage=[0,2,3,4][i],state=normalizeSpherePuzzleProgress(normalizePrisonState({...newPrisonState(),approach:2,coast:COAST_DONE,stage}));
  const c=createPrisonSpherePuzzles(manifest),[x,y,z]=spec.player;
  assert.ok(c.start(state,p(x,z,y),spec.path[0]));
  for(let n=0;n<2000&&!c.atTerminal;n++)c.step(1/60,.8);
  assert.ok(c.atTerminal);assert.equal(c.interact(),'activated');for(let n=0;n<120;n++)c.step(1/60,0);
  assert.equal(c.interact(),'return');let r;for(let n=0;n<2000&&!r;n++)r=c.step(1/60,0);
  assert.ok(r.success);assert.deepEqual(r.pose.position,spec.path[0]);assert.equal(prisonSurfMix(p(x,z,y)).gain,0);
 }
 const d=createPrisonSecurityDoors(manifest);
 for(const gate of manifest.doors.filter(e=>e.name.startsWith('Door_Sewer_'))){
  const actor=p(gate.x,gate.z+1.4,gate.y);
  for(let n=0;n<80;n++)d.step(1/60,{player:actor,authorized:false,actors:[]});assert.equal(d.fraction(gate.name),0);
  for(let n=0;n<80;n++)d.step(1/60,{player:actor,authorized:true,actors:[]});assert.equal(d.fraction(gate.name),1);
 }
});
test('Exact V98 packed model independently verified without initializing GPU',async()=>{
 const {gunzipSync}=await import('node:zlib');
 const a='dist/assets/prison/prison-v93-a.glb.gz',b='dist/assets/prison/prison-v93-b.glb.gz';
 assert.equal(sha(a),'930116bbd5f85c876857fc630bf803313abdbad79e99ea893d2cc26c545fe489');
 assert.equal(sha(b),'109358ff4ff60fa875570595e2352b64ab729b42676604a1c2b9f0d654f7efb1');
 const glb=Buffer.concat([gunzipSync(read(a)),gunzipSync(read(b))]);
 assert.equal(createHash('sha256').update(glb).digest('hex'),'5f8038184fb71b5206ca6bc982804e4beb192e3924bd470607e974330b5b0706');
 const gltf=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
 assert.equal(gltf.nodes.length,62);assert.equal(gltf.nodes.filter(n=>n.name?.startsWith('Door_')).length,17);
});
