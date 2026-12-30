import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import {gunzipSync} from 'node:zlib';import {createHash} from 'node:crypto';
import {ArenaGame} from '../dist/game-logic.js';
import {createPrisonSecurityDoors} from '../dist/prison-security-doors.js';
import {createPrisonTraversal,prisonColliders,prisonCameraFraction,advancePrisonState,newPrisonState,OBJECTIVES,RELEASED,CAPTIVE,ISOLATION,EXIT,GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE,CHECKPOINTS,COAST_DONE} from '../dist/prison-state.js';
import {traceGrapple} from '../dist/grapple-logic.js';import {segmentBox,bodyOverlapsHeight,footprintContains} from '../dist/world-collision.js';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url)),manifest=JSON.parse(read('dist/assets/prison/prison-v93-collisions.json'));
const defs=manifest.doors.filter(d=>d.name.startsWith('Door_Sewer_'));
function at(d,dx=0,dz=0,dy=0){return {x:d.x+dx,z:d.z+dz,elevation:d.y+dy,bodyHeight:1.8,radius:.55}}
function ticks(ctrl,n,player,authorized=true,actors=[]){for(let i=0;i<n;i++)ctrl.step(1/60,{player,authorized,actors})}
test('Only complete exact Blender contract accepted, old clients remain untouched',()=>{
 assert.equal(defs.length,2);assert.equal(manifest.static.length,724);assert.equal(manifest.doors.length,17);
 const old=createPrisonSecurityDoors({...manifest,doors:manifest.doors.filter(d=>!d.name.startsWith('Door_Sewer_')),securitySewerDoors:[]});assert.deepEqual(old.snapshot(),[]);
 assert.throws(()=>createPrisonSecurityDoors({...manifest,doors:manifest.doors.filter(d=>d.name!=='Door_Sewer_Out')}),/incomplets/);
 assert.throws(()=>createPrisonSecurityDoors({...manifest,securitySewerDoors:manifest.securitySewerDoors.map(d=>({...d,authorize:'wrong'}))}),/incohérent/);
});
for(const d of defs){
 test(d.name+' surveillance permission and both sides, R1 prompt and automatic approach, no premature passability',()=>{
  const ctrl=createPrisonSecurityDoors(manifest);const p=at(d,0,1.4);
  assert.equal(ctrl.prompt(p,false),null);assert.equal(ctrl.request(p,false),false);ticks(ctrl,80,p,false);assert.equal(ctrl.fraction(d.name),0);
  assert.equal(ctrl.prompt(at(d,0,1.4,6),true),null);ticks(ctrl,80,at(d,0,1.4,6));assert.equal(ctrl.fraction(d.name),0);
  assert.match(ctrl.prompt(at(d,0,2.4),true),/sas/);assert.equal(ctrl.request(at(d,0,2.4),true),true);
  ticks(ctrl,20,at(d,0,2.4));assert.ok(ctrl.fraction(d.name)>0&&ctrl.fraction(d.name)<1);assert.ok(!ctrl.openNames().includes(d.name));
  ticks(ctrl,30,at(d,0,2.4));assert.ok(ctrl.openNames().includes(d.name));assert.equal(ctrl.prompt(p,true),null);
  ticks(ctrl,160,at(d,0,-4));assert.equal(ctrl.fraction(d.name),0);assert.ok(!ctrl.openNames().includes(d.name));
  ticks(ctrl,50,at(d,0,-1.4));assert.ok(ctrl.openNames().includes(d.name));
 });
 test(d.name+' occupancy keeps clear, actor can hold but cannot authorize, reset local only',()=>{
  const ctrl=createPrisonSecurityDoors(manifest);ticks(ctrl,60,at(d,0,5),false,[at(d)]);assert.equal(ctrl.fraction(d.name),0);
  ticks(ctrl,45,at(d,0,1.4));assert.ok(ctrl.openNames().includes(d.name));
  ticks(ctrl,200,at(d,0,5),true,[at(d,0,.4)]);assert.ok(ctrl.openNames().includes(d.name));
  ticks(ctrl,200,at(d,0,5),true,[at(d,0,.4,2)]);assert.ok(ctrl.openNames().includes(d.name));
  ticks(ctrl,100,at(d,0,5));assert.equal(ctrl.fraction(d.name),0);ctrl.reset();assert.deepEqual(ctrl.openNames(),[]);assert.equal(ctrl.fraction(d.name),0);
 });
}
function rig(opened){const traversal=createPrisonTraversal(manifest),g=new ArenaGame(prisonColliders(manifest,opened),()=>.5,traversal,'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=Infinity;g.spawnTimer=Infinity;g.toSpawn=0;g.suitStage=6;g.player.jetpackEnabled=true;g.player.jetpackDuration=10;g.grappleEnabled=true;return g}
function place(g,x,z,y){Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0,crouched:false});g.planarVelocity.x=g.planarVelocity.z=0;}
for(const d of defs){
 test(d.name+' real ArenaGame locked block then authorized passage both directions, physical close and resume',()=>{
  const base=[GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE],g=rig(base),ctrl=createPrisonSecurityDoors(manifest),t=g.traversal;
  let authorized=false;
  const sync=()=>g.replaceObstacles(prisonColliders(manifest,[...base,...ctrl.openNames()]));
  const frame=(z)=>{g.step(1/60,{z,yaw:0});if(ctrl.step(1/60,{player:g.player,authorized}))sync()};
  place(g,0,d.z+3,t.height(0,d.z+3));for(let i=0;i<190;i++)frame(-1);assert.ok(g.player.z>d.z+.4);
  authorized=true;assert.ok(ctrl.request(g.player,authorized));for(let i=0;i<260;i++)frame(-1);assert.ok(g.player.z<d.z-4);assert.equal(ctrl.fraction(d.name),0);
  for(let i=0;i<1800&&g.player.z<=d.z+4.5;i++)frame(1);assert.ok(g.player.z>d.z+4,JSON.stringify({p:g.player,security:ctrl.snapshot()}));for(let i=0;i<120;i++)frame(0);assert.equal(ctrl.fraction(d.name),0);
  ctrl.reset();sync();const after=d.z===68?CHECKPOINTS[4]:{x:0,z:26,y:0};place(g,after.x,after.z,after.y);for(let i=0;i<1000&&g.player.z<=d.z+1;i++)frame(1);assert.ok(g.player.z>d.z+.6,'checkpoint reverse reopened: '+JSON.stringify(g.player));
 });
 test(d.name+' fixed head stops double jump and camera; closed panel grapple is physical',()=>{
  const base=[GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE],g=rig([...base,d.name]),head=g.obstacles.find(b=>b.name===d.name+'_Head');assert.ok(head);
  place(g,0,d.z,d.y);let max=d.y;for(let i=0;i<140;i++){g.step(1/60,{jump:i===0||(i>=18&&i<=100),jumpPressed:i===0||i===18});max=Math.max(max,g.player.elevation);assert.ok(g.player.elevation+(g.player.bodyHeight||1.8)<=head.y+.025)}assert.ok(max>d.y+.35);
  const a={x:0,y:d.y+.9,z:d.z},b={x:0,y:head.y+.5,z:d.z};assert.ok(prisonCameraFraction(a,b,g.obstacles)<1);
  const front={x:0,y:head.y+.2,z:d.z+2},back={x:0,y:head.y+.2,z:d.z-2};assert.ok(prisonCameraFraction(front,back,g.obstacles)<1);
  g.replaceObstacles(prisonColliders(manifest,base));place(g,0,d.z+2.7,g.traversal.height(0,d.z+2.7));const origin={x:0,y:g.player.elevation+1.45,z:g.player.z},direction={x:0,y:d.y+1.5-origin.y,z:d.z-origin.z};const hit=traceGrapple(origin,direction,g.obstacles);assert.equal(hit?.box.name,d.name);assert.ok(g.toggleGrapple({direction}));
  for(let i=0;i<180;i++){g.step(1/60,{});assert.ok(!(footprintContains(d,g.player.x,g.player.z,.53)&&bodyOverlapsHeight(g.player,d)));}
 });
}
test('Continuous roof to extraction: both new doors handled by real motor + unchanged mission state and checkpoints',()=>{
 const g=rig([]),ctrl=createPrisonSecurityDoors(manifest);place(g,0,113.1,8);let s={...newPrisonState(),approach:2,coast:COAST_DONE},frames=0;
 const allowed=()=>s.stage>=3,ctx={evacReady:true,aircraftReady:true,detaineesReady:true},seen=new Set();
 const sync=()=>g.replaceObstacles(prisonColliders(manifest,[...s.opened,...ctrl.openNames()]));
 function walk(x,z,epsilon=.14){for(let i=0;i<3300;i++){const p=g.player,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<epsilon){g.planarVelocity.x=g.planarVelocity.z=0;return;}const v=Math.min(1,d*2);g.step(1/60,{x:dx/d*v,z:dz/d*v,yaw:0,moveYaw:0});if(ctrl.step(1/60,{player:p,authorized:allowed()}))sync();for(const n of ctrl.openNames())seen.add(n);frames++;}assert.fail('Walk blocked '+JSON.stringify({target:[x,z],p:g.player,stage:s.stage,security:ctrl.snapshot()}))}
 function action(){const stage=s.stage;s=advancePrisonState(s,0,g.player,ctx);if(stage===10)assert.equal(s.completed,true);else assert.equal(s.stage,stage+1,JSON.stringify({stage,p:g.player,obj:OBJECTIVES[stage]}));sync()}
 action();g.player.crouched=true;walk(0,104.7);action();walk(0,102.8);g.player.crouched=false;walk(0,98);walk(-1,98);action();assert.equal(s.stage,3);
 walk(0,98);walk(0,65);action();walk(0,13);walk(1,13);action();walk(0,13);walk(0,-25);action();
 walk(0,-39.55);walk(.65,-39.55);action();assert.equal(RELEASED.filter(x=>s.opened.includes(x)).length,3);walk(.65,-37);walk(1.05,-37);action();walk(0,-37);walk(0,-49);walk(.95,-49);action();assert.ok(ISOLATION.every(x=>!s.opened.includes(x)));walk(0,-49);walk(0,-62);action();assert.ok(EXIT.every(x=>s.opened.includes(x)));walk(0,-81);action();assert.ok(s.completed);assert.deepEqual([...seen].sort(),defs.map(d=>d.name).sort());assert.ok(!s.opened.some(n=>n.startsWith('Door_Sewer_')));assert.ok(ctrl.snapshot().every(d=>d.fraction===0));console.log('continuous V93 interior frames',frames,'stage',s.stage,'completed',s.completed);
});
test('Official entry uses new files, old assets retained, R1/touch keyboard route and objective unchanged',()=>{
 const html=read('dist/interlude-prix-du-choix.html').toString(),play=read('dist/prison-play.js').toString();
 assert.match(html,/prison-play\.js\?v=1-nav-v78-security-v93-sphere-v95/);assert.match(play,/securityAuthorized=name=>state\.coast>=COAST_DONE&&state\.approach>=2&&state\.stage>=3&&\(name==='Door_Sewer_In'\?spherePuzzleSolved\(state,'sewer-in'\):name==='Door_Sewer_Out'\?spherePuzzleSolved\(state,'sewer-out'\):false\)/);
 assert.match(play,/securityDoors\?\.request\(game\.player,securityAuthorized\)/);assert.match(play,/securityDoors\?\.prompt\(gp,securityAuthorized\)/);assert.match(play,/onInteract:interact/);assert.match(play,/if\(c\.interact\)interact\(\)/);assert.match(play,/e\.code==='KeyF'\)interact\(\)/);assert.match(play,/securityDoors\?\.reset\(\)/);assert.match(play,/prison-state\.js\?v=v73-nav-v78-shaheen-v91/);assert.match(play,/if\(securityChanged&&running&&!isolationReveal&&!evacuation&&!sphereBusy\(\)\)updateCamera\(\)/);assert.match(read('dist/prison-state.js').toString(),/Rejoindre le Shaheen/);
 assert.match(play,/prison-v93-a\.glb\.gz','prison-v93-b\.glb\.gz/);assert.match(play,/prison-v93-collisions\.json/);assert.match(play,/mountCombatHud/);
 const parts=['a','b'].map(n=>read('dist/assets/prison/prison-v93-'+n+'.glb.gz')),model=Buffer.concat(parts.map(p=>gunzipSync(p)));
 const sha=b=>createHash('sha256').update(b).digest('hex');
 assert.equal(sha(parts[0]),'930116bbd5f85c876857fc630bf803313abdbad79e99ea893d2cc26c545fe489');assert.equal(sha(parts[1]),'109358ff4ff60fa875570595e2352b64ab729b42676604a1c2b9f0d654f7efb1');assert.equal(sha(model),'5f8038184fb71b5206ca6bc982804e4beb192e3924bd470607e974330b5b0706');assert.equal(sha(read('dist/assets/prison/prison-v93-collisions.json')),'c740ed40d408a2721e6a711cf04f90850cdfbb61a39370daa4aca4637b8b0f09');assert.equal(model.toString('utf8',0,4),'glTF');const j=JSON.parse(model.toString('utf8',20,20+model.readUInt32LE(12)));for(const d of defs)assert.ok(j.nodes.some(n=>n.name===d.name));assert.equal(j.nodes.length,62);
});
