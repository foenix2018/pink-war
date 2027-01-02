import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {createPrisonSpherePuzzles,normalizeSpherePuzzleProgress,requiredSpherePuzzle,spherePuzzleRule,spherePuzzleSolved,markSpherePuzzleSolved} from '../dist/prison-sphere-puzzles.js';
import {createPrisonSecurityDoors} from '../dist/prison-security-doors.js';
import {createPrisonTraversal,prisonColliders,prisonCameraFraction,advancePrisonState,newPrisonState,normalizePrisonState,readPrisonProgress,savePrisonProgress,OBJECTIVES,RELEASED,ISOLATION,EXIT,GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE,COAST_DONE} from '../dist/prison-state.js';
import {campaignCompanionHover,safeCompanionHover} from '../dist/companion-escort.js';import {createPadCommandEdges} from '../dist/desktop-input.js';
const manifest=JSON.parse(fs.readFileSync(new URL('../dist/assets/prison-b/collisions.json',import.meta.url)));
const baseState=stage=>normalizeSpherePuzzleProgress(normalizePrisonState({...newPrisonState(),approach:2,coast:COAST_DONE,stage}));
const at=spec=>({x:spec.player[0],elevation:spec.player[1],z:spec.player[2],grounded:true});
const nextFrames=(ctrl,move,n)=>{let r=null;for(let i=0;i<n&&!r;i++)r=ctrl.step(1/60,move);return r};
function finishManual(ctrl){for(let i=0;i<2000&&!ctrl.atTerminal;i++)ctrl.step(1/60,.8);assert.ok(ctrl.atTerminal);assert.equal(ctrl.phase,'manual');assert.equal(ctrl.activated,false);assert.equal(ctrl.interact(),'activated');nextFrames(ctrl,0,120);assert.equal(ctrl.phase,'armed');assert.equal(ctrl.interact(),'return');const r=nextFrames(ctrl,0,2000);assert.ok(r?.success);return r}
test('Blender contract four exact fictional routes, exclusive authorized stages and canonical Cara, no auto activation',()=>{
 assert.ok(manifest.static.length>700);assert.equal(manifest.doors.length,17);assert.equal(manifest.spherePuzzles.length,4);const stages=[0,2,3,4];
 for(const [i,spec] of manifest.spherePuzzles.entries()){
  const stage=stages[i],state=baseState(stage),ctrl=createPrisonSpherePuzzles(manifest),p=at(spec);assert.equal(requiredSpherePuzzle(state),spec.id);
  assert.equal(ctrl.near(state,{...p,grounded:false}),null);assert.equal(ctrl.near(state,{...p,x:p.x+4}),null);
  if(stage>0)assert.equal(ctrl.near(baseState(stage-1),p),null);
  assert.ok(ctrl.start(state,p,spec.path[0]));assert.equal(ctrl.progress,0);
  nextFrames(ctrl,0,180);assert.equal(ctrl.progress,0);
  nextFrames(ctrl,.5,20);const half=ctrl.snapshot().distance;nextFrames(ctrl,-.5,20);assert.ok(ctrl.snapshot().distance<.001);
  nextFrames(ctrl,1,20);assert.ok(ctrl.snapshot().distance>half*1.9);
  const event=finishManual(ctrl);assert.equal(event.id,spec.id);assert.deepEqual(event.pose.position,spec.path[0]);assert.equal(ctrl.active,false);assert.equal(spherePuzzleSolved(state,spec.id),false);
 }
});
test('R1 held fires only one command edge; cancel returns, interrupted armed state never records progress',()=>{
 const spec=manifest.spherePuzzles.find(x=>x.id==='sewer-in'),state=baseState(3),ctrl=createPrisonSpherePuzzles(manifest);assert.ok(ctrl.start(state,at(spec),spec.path[0]));
 nextFrames(ctrl,1,60);const pad={index:0,id:'Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))},edge=createPadCommandEdges();edge.read(pad,1/60,{armed:true});pad.buttons[5]={pressed:true,value:1};assert.ok(edge.read(pad,1/60,{armed:true}).edges.has('interact'));assert.equal(ctrl.interact(),'cancel');assert.ok(!edge.read(pad,1/60,{armed:true}).edges.has('interact'));const canceled=nextFrames(ctrl,0,2000);assert.equal(canceled.success,false);assert.equal(spherePuzzleSolved(state,spec.id),false);
 assert.ok(ctrl.start(state,at(spec),spec.path[0]));for(let i=0;i<2000&&!ctrl.atTerminal;i++)ctrl.step(1/60,1);ctrl.interact();assert.equal(ctrl.phase,'armed');ctrl.reset();assert.equal(ctrl.active,false);assert.equal(spherePuzzleSolved(state,spec.id),false);
});
test('Only completed sas flags persist; legacy stage4/5 checkpoints infer prior unlocks; new game clears previous puzzle data',()=>{
 const m=new Map(),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};let state=baseState(3);assert.equal(spherePuzzleSolved(state,'sewer-in'),false);assert.equal(markSpherePuzzleSolved(state,'sewer-out'),state);state=markSpherePuzzleSolved(state,'sewer-in');assert.ok(spherePuzzleSolved(state,'sewer-in'));savePrisonProgress(storage,'ghju',state);const restored=normalizeSpherePuzzleProgress(readPrisonProgress(storage,'ghju'));assert.ok(restored.spherePuzzleSolved.sewerIn);assert.equal(restored.spherePuzzleSolved.sewerOut,false);assert.equal(requiredSpherePuzzle(restored),null);
 const old4=baseState(4),old5=baseState(5);assert.ok(old4.spherePuzzleSolved.sewerIn);assert.equal(old4.spherePuzzleSolved.sewerOut,false);assert.ok(old5.spherePuzzleSolved.sewerOut);
 const fresh=normalizeSpherePuzzleProgress(readPrisonProgress(storage,'ghju',{resume:false}));savePrisonProgress(storage,'ghju',fresh);assert.deepEqual(normalizeSpherePuzzleProgress(readPrisonProgress(storage,'ghju')).spherePuzzleSolved,{sewerIn:false,sewerOut:false});
 assert.ok(!JSON.stringify([...m.values()]).includes('phase'));assert.equal(normalizeSpherePuzzleProgress(readPrisonProgress(storage,'lylu')).spherePuzzleSolved.sewerIn,false);
});
test('Real hover approach from player to each Blender entry has a clear route in canonical station pose',()=>{
 for(const [i,spec] of manifest.spherePuzzles.entries()){
  const state=baseState([0,2,3,4][i]),boxes=prisonColliders(manifest,state.opened);const p=at(spec);
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
   const h=campaignCompanionHover({...p,yaw},0,true,{aspect:1.6,pitch:0}),origin=safeCompanionHover(h.head,h.point,boxes,yaw),head=[p.x,p.elevation+1.6,p.z],high=[p.x,p.elevation+2.03,p.z];
   const start=[origin.x,origin.y,origin.z],v=a=>({x:a[0],y:a[1],z:a[2]});const routes=[[],[head],[head,high],[high]].map(q=>[start,...q,spec.path[0]]);
   assert.ok(routes.some(path=>path.every((q,i)=>!i||prisonCameraFraction(v(path[i-1]),v(q),boxes,spec.radius)>=.999)),JSON.stringify({id:spec.id,yaw,start,first:spec.path[0]}));
  }
 }
});
test('Two sas cannot auto-open before their individual successful sphere command',()=>{
 const ctrl=createPrisonSecurityDoors(manifest),d1=manifest.doors.find(d=>d.name==='Door_Sewer_In'),d2=manifest.doors.find(d=>d.name==='Door_Sewer_Out');let state=baseState(3);
 const auth=name=>state.stage>=3&&(name===d1.name?spherePuzzleSolved(state,'sewer-in'):spherePuzzleSolved(state,'sewer-out'));const near=d=>({x:d.x,z:d.z+1,elevation:d.y});
 for(let i=0;i<60;i++)ctrl.step(1/60,{player:near(d1),authorized:auth});assert.equal(ctrl.fraction(d1.name),0);assert.equal(ctrl.request(near(d1),auth),false);
 state=markSpherePuzzleSolved(state,'sewer-in');for(let i=0;i<60;i++)ctrl.step(1/60,{player:near(d1),authorized:auth});assert.ok(ctrl.openNames().includes(d1.name));
 state=baseState(4);for(let i=0;i<120;i++)ctrl.step(1/60,{player:near(d2),authorized:auth});assert.equal(ctrl.fraction(d2.name),0);state=markSpherePuzzleSolved(state,'sewer-out');for(let i=0;i<60;i++)ctrl.step(1/60,{player:near(d2),authorized:auth});assert.ok(ctrl.openNames().includes(d2.name));
});
test('Continuous real ArenaGame route from roof to extraction with four explicit manual sphere activations and safe sas',()=>{
 const t=createPrisonTraversal(manifest),g=new ArenaGame(prisonColliders(manifest,[]),()=>.5,t,'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=Infinity;g.spawnTimer=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:0,z:113.1,elevation:8,grounded:true,verticalSpeed:0,crouched:false});
 let s=baseState(0),frames=0;const ctrl=createPrisonSpherePuzzles(manifest),doors=createPrisonSecurityDoors(manifest),solved=[],seen=new Set(),ctx={evacReady:true,aircraftReady:true,detaineesReady:true};
 const auth=name=>s.stage>=3&&(name==='Door_Sewer_In'?spherePuzzleSolved(s,'sewer-in'):spherePuzzleSolved(s,'sewer-out'));const sync=()=>g.replaceObstacles(prisonColliders(manifest,[...s.opened,...doors.openNames()]));
 function walk(x,z,epsilon=.14){for(let i=0;i<3300;i++){const p=g.player,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<epsilon){g.planarVelocity.x=g.planarVelocity.z=0;return;}const v=Math.min(1,d*2);g.step(1/60,{x:dx/d*v,z:dz/d*v,yaw:0,moveYaw:0});if(doors.step(1/60,{player:p,authorized:auth}))sync();for(const n of doors.openNames())seen.add(n);frames++;}assert.fail('Walk blocked '+JSON.stringify({target:[x,z],p:g.player,stage:s.stage,security:doors.snapshot()}))}
 function action(){assert.equal(requiredSpherePuzzle(s),null);const stage=s.stage;s=normalizeSpherePuzzleProgress(advancePrisonState(s,0,g.player,ctx));if(stage===10)assert.equal(s.completed,true);else assert.equal(s.stage,stage+1,JSON.stringify({stage,p:g.player,obj:OBJECTIVES[stage]}));sync()}
 function command(id){assert.equal(requiredSpherePuzzle(s),id);const spec=ctrl.spec(id);assert.ok(ctrl.start(s,g.player,spec.path[0]),JSON.stringify({id,p:g.player}));const before=[g.time,g.player.hp,g.player.x,g.player.z,g.player.elevation],r=finishManual(ctrl);assert.equal(r.id,id);assert.deepEqual([g.time,g.player.hp,g.player.x,g.player.z,g.player.elevation],before);const rule=spherePuzzleRule(id);if(rule.key)s=markSpherePuzzleSolved(s,id);else s=normalizeSpherePuzzleProgress(advancePrisonState(s,0,g.player,ctx));assert.ok(spherePuzzleSolved(s,id));solved.push(id);sync();}
 command('vent-hatch');g.player.crouched=true;walk(0,104.7);action();walk(0,102.8);g.player.crouched=false;walk(0,98);walk(-1,98);command('surveillance');assert.equal(s.stage,3);
 walk(0,98);walk(0,71);walk(1,71);command('sewer-in');walk(0,71);walk(0,65);action();
 walk(0,31.7);walk(-1,31.7);command('sewer-out');walk(0,31.7);walk(0,13);walk(1,13);action();walk(0,13);walk(0,-25);action();
 walk(0,-39.55);walk(.65,-39.55);action();assert.equal(RELEASED.filter(x=>s.opened.includes(x)).length,3);walk(.65,-37);walk(1.05,-37);action();walk(0,-37);walk(0,-49);walk(.95,-49);action();assert.ok(ISOLATION.every(x=>!s.opened.includes(x)));walk(0,-49);walk(0,-62);action();assert.ok(EXIT.every(x=>s.opened.includes(x)));walk(0,-81);action();assert.ok(s.completed);assert.deepEqual(solved,['vent-hatch','surveillance','sewer-in','sewer-out']);assert.equal(seen.size,2);console.log('V95 continuous route frames',frames,'completed',s.completed,'manual commands',solved.join(','));
});
test('Official play input keeps HUD and camera, manual mode preserves hero controls, advances world tick and never persists mode',()=>{
 const html=fs.readFileSync(new URL('../dist/interlude-prix-du-choix.html',import.meta.url),'utf8'),s=fs.readFileSync(new URL('../dist/prison-play.js',import.meta.url),'utf8');assert.match(html,/prison-play\.js\?v=4-falaise/);assert.match(s,/if\(sphereBusy\(\)\)\{stepSphereControl\(dt,c,st\);return;\}/);assert.match(s,/move=sphereView\.age<\.30\?0:-clamp\(c\.moveZ\+st\.z,-1,1\)/);assert.match(s,/if\(c\.interact\)sphereCommandAction\(\)/);assert.match(s,/function advanceSphereWorld\(dt\)\{[\s\S]*?game\.step\(dt,\{x:0,z:0/);assert.match(s,/if\(!advanceSphereWorld\(dt\)\)return/);assert.match(s,/game\.enableArmorShield\(\);game\.enableProjectedShields\(\)/);assert.match(s,/onInteract:interact/);assert.match(s,/e\.code==='KeyF'\)interact\(\)/);assert.match(s,/if\(sphereBusy\(\)\)\{sphereCommandAction\(\);return;\}/);assert.match(s,/const required=requiredSpherePuzzle\(state\);\s*if\(required\)\{if\(spherePuzzles\?\.near\(state,game\.player\)\)startSphereControl\(\);return;\}/);assert.match(s,/spherePuzzles\?\.reset\(\);sphereView=null/);assert.match(s,/hud\.setContext\(action\)/);assert.match(s,/companion\.root;root\.visible=true;root\.position\.set\(\.\.\.pose\.position\)/);assert.match(s,/weapon\.visible=false;rig\.model\.root\.visible=true/);
});

test('Exact V98 split model, manifest, and seven puzzle nodes match active loader',async()=>{const {gunzipSync}=await import('node:zlib'),{createHash}=await import('node:crypto'),read=p=>fs.readFileSync(new URL('../dist/assets/prison/'+p,import.meta.url)),sha=b=>createHash('sha256').update(b).digest('hex'),a=read('prison-v93-a.glb.gz'),b=read('prison-v93-b.glb.gz');assert.equal(sha(a),'930116bbd5f85c876857fc630bf803313abdbad79e99ea893d2cc26c545fe489');assert.equal(sha(b),'109358ff4ff60fa875570595e2352b64ab729b42676604a1c2b9f0d654f7efb1');assert.equal(sha(read('prison-v93-collisions.json')),'c740ed40d408a2721e6a711cf04f90850cdfbb61a39370daa4aca4637b8b0f09');const model=Buffer.concat([gunzipSync(a),gunzipSync(b)]);assert.equal(sha(model),'5f8038184fb71b5206ca6bc982804e4beb192e3924bd470607e974330b5b0706');const j=JSON.parse(model.toString('utf8',20,20+model.readUInt32LE(12)));assert.equal(j.nodes.length,62);for(const spec of manifest.spherePuzzles)assert.ok(j.nodes.some(n=>n.name===spec.indicator)&&j.nodes.some(n=>n.name===spec.core));});