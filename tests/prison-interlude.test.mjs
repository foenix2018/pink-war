import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ArenaGame} from '../dist/game-logic.js';
import {advancePrisonState,newPrisonState,normalizePrisonState,prisonColliders,OBJECTIVES,readPrisonProgress,savePrisonProgress,CELLS,CAPTIVE,EXIT,ISOLATION,GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE,RELEASED,objectiveAt,createPrisonTraversal,rescueSuitChoice,scanExposure,prisonGrappleAim,createPrisonMantle,advancePrisonMantle} from '../dist/prison-state.js';
const manifest=JSON.parse(readFileSync(process.env.PW_PRISON_MANIFEST || new URL('../dist/assets/prison/prison-v93-collisions.json',import.meta.url)));
test('V68 checkpoint migration preserves routing identity and completed saves',()=>{
 const old={version:1,started:true,returnCharacter:'ghju',stage:3,captureSuit:5,completed:false,opened:[CAPTIVE]};
 const s=normalizePrisonState(old);assert.equal(s.stage,0);assert.equal(s.layoutVersion,3);assert.equal(s.captureSuit,5);assert.equal(s.started,true);assert.equal(s.returnCharacter,'ghju');assert.deepEqual(s.opened,[]);
 const completed=normalizePrisonState({...old,completed:true});assert.equal(completed.completed,true);assert.equal(completed.stage,10);
});
test('route opens vent, surveillance, technical, restricted cells, GHJU, isolation then closes, exterior then extraction',()=>{
 let s={...newPrisonState(),approach:2,coast:7};
 for(let i=0;i<OBJECTIVES.length;i++){
  const p={...OBJECTIVES[i],elevation:OBJECTIVES[i].y,crouched:i===1},context={evacReady:true,aircraftReady:true,detaineesReady:true};
  assert.equal(s.stage,i);assert.equal(advancePrisonState(s,0,{...p,elevation:p.y+2},context),s);
  assert.equal(advancePrisonState(s,0,{...p,x:p.x+40},context),s);
  if(i===1)assert.equal(advancePrisonState(s,0,{...p,crouched:false},context),s);
  if(i===5||i===6)assert.equal(advancePrisonState(s,1,p,context),s);
  if(i===8)assert.equal(advancePrisonState(s,0,p,{...context,evacReady:false}),s);
  if(i===10)assert.equal(advancePrisonState(s,0,p,{...context,aircraftReady:false}),s);
  assert.ok(objectiveAt(s,0,p,context));s=advancePrisonState(s,0,p,context);
  if(i===0)assert.ok(s.opened.includes(GATE_VENT));
  if(i===2)assert.ok(s.opened.includes(GATE_SURVEILLANCE));
  if(i===4)assert.ok(s.opened.includes(GATE_SERVICE));
  if(i===6){assert.ok(RELEASED.every(n=>s.opened.includes(n)));assert.equal(CELLS.filter(n=>s.opened.includes(n)).length,3);assert.ok(!s.opened.includes(CAPTIVE));}
  if(i===7){assert.ok(s.opened.includes(CAPTIVE));assert.ok(ISOLATION.every(n=>s.opened.includes(n)));}
  if(i===8)assert.ok(ISOLATION.every(n=>!s.opened.includes(n)));
  if(i===9)assert.ok(EXIT.every(n=>s.opened.includes(n)));
 }
 assert.ok(s.completed);
});
test('checkpoint scopes by originating hero and preserves N13 metadata',()=>{
 const m=new Map([['pink-wars-prix-du-choix-ghju',JSON.stringify({version:1,started:true,returnCharacter:'ghju',completed:false})]]),storage={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)};
 const p={...OBJECTIVES[0],elevation:8},s=advancePrisonState({...readPrisonProgress(storage,'ghju'),approach:2,coast:7},0,p);savePrisonProgress(storage,'ghju',s);
 assert.equal(JSON.parse(m.values().next().value).started,true);
 assert.equal(readPrisonProgress(storage,'ghju').stage,1);assert.equal(readPrisonProgress(storage,'lylu').stage,0);assert.equal(readPrisonProgress(storage,'ghju',{resume:false}).stage,0);
});
test('fictional camera detection depends on line of sight, facing, and crouch',()=>{
 const scan={x:0,z:0,y:2,range:10,heading:0,halfAngle:.5};
 const p={x:0,z:5,elevation:0};assert.ok(scanExposure(scan,p)>0);assert.ok(scanExposure(scan,{...p,crouched:true})<scanExposure(scan,p));assert.equal(scanExposure(scan,p,true),0);assert.equal(scanExposure(scan,{x:6,z:0,elevation:0}),0);assert.equal(scanExposure(scan,{...p,elevation:9}),0);
});
function fixture(opened){const traversal=createPrisonTraversal(manifest),g=new ArenaGame(prisonColliders(manifest,opened),()=>.5,traversal,'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=Infinity;g.spawnTimer=Infinity;g.toSpawn=0;return {g,traversal};}
function place(g,x,z,y){Object.assign(g.player,{x,z,elevation:y,grounded:true,verticalSpeed:0,crouched:false});g.planarVelocity.x=g.planarVelocity.z=0;}
function move(g,steps,input={z:-1,yaw:0}){for(let i=0;i<steps;i++)g.step(1/60,input);}
test('ArenaGame real collision: closed hatch blocks roof; standing cannot enter vent; crouched passes',()=>{
 const {g}=fixture([]);place(g,0,121,8);move(g,350);assert.ok(g.player.z>112.2&&g.player.z<114,JSON.stringify(g.player));
 g.replaceObstacles(prisonColliders(manifest,[GATE_VENT]));move(g,300);assert.ok(g.player.z>111.7,'standing vent blocker '+g.player.z);
 g.player.crouched=true;move(g,650);assert.ok(g.player.z<104.2&&g.player.elevation>7.9,'crouched roof transition '+JSON.stringify(g.player));
});
test('ArenaGame real floor: both sloped connections walk cleanly between roof and underground',()=>{
 const {g,traversal}=fixture([GATE_VENT,GATE_SURVEILLANCE,GATE_SERVICE,"Door_Sewer_In","Door_Sewer_Out"]);
 assert.equal(traversal.height(0,93),8);assert.ok(Math.abs(traversal.height(0,68)+3)<.001);assert.ok(Math.abs(traversal.height(0,43)+3)<.001);assert.ok(Math.abs(traversal.height(0,29))<.001);
 place(g,0,92,7.56);move(g,820);assert.ok(g.player.z<67&&g.player.elevation>-3.05&&g.player.elevation<-2.9,JSON.stringify(g.player));
 move(g,1150);assert.ok(g.player.z<29&&g.player.elevation>-.1&&g.player.elevation<.1,JSON.stringify(g.player));
});
test('ArenaGame real lower hall: capsule reaches GHJU, cannot pass a closed cell, can pass opened cell',()=>{
 const {g}=fixture([GATE_SERVICE]);place(g,0,5,0);move(g,1170);assert.ok(g.player.z<-34&&g.player.elevation===0,JSON.stringify(g.player));
 place(g,2,-37,0);move(g,100,{x:1,yaw:0});assert.ok(g.player.x<3.55,JSON.stringify(g.player));g.replaceObstacles(prisonColliders(manifest,[GATE_SERVICE,CAPTIVE]));move(g,50,{x:1,yaw:0});assert.ok(g.player.x>4,JSON.stringify(g.player));
});
test('ArenaGame real isolation: player can cross while open, cannot cross when closed, reaches Goéland',()=>{
 const {g}=fixture([GATE_SERVICE,CAPTIVE,...ISOLATION]);place(g,0,-43,0);move(g,300);assert.ok(g.player.z<-48,JSON.stringify(g.player));g.replaceObstacles(prisonColliders(manifest,[GATE_SERVICE,CAPTIVE]));move(g,550,{z:1,yaw:0});assert.ok(g.player.z<-46.1&&g.player.z>-47.3,JSON.stringify(g.player));
 g.replaceObstacles(prisonColliders(manifest,[GATE_SERVICE,CAPTIVE,...EXIT]));move(g,1100);assert.ok(g.player.z<-80&&g.player.elevation===0,JSON.stringify(g.player));
});
test('rescue loadout preserves selected outfit when present, otherwise uses level-13 appropriate equipment',()=>{
 assert.deepEqual(rescueSuitChoice({originalHero:'ghju',captureSuit:5,lyluSuit:3,lyluHasProfile:true}),{captured:5,rescuer:4});assert.deepEqual(rescueSuitChoice({originalHero:'lylu',captureSuit:6,lyluSuit:2,lyluHasProfile:true}),{captured:6,rescuer:6});assert.deepEqual(rescueSuitChoice({originalHero:'ghju',captureSuit:5}),{captured:5,rescuer:4});
});

test('Native game grapple traces both Blender anchors, pulls to hold and sweeps real collision mantle to each landing',()=>{
 const {g}=fixture([]);g.grappleEnabled=true;
 for(const a of manifest.grapples){const [x,y,z]=a.from;place(g,x,z,y);g.grapple.readyAt=0;g.grappleLastPosition=null;const aim=prisonGrappleAim(g,a);assert.ok(g.toggleGrapple(aim),JSON.stringify({name:a.name,err:g.grapple.lastError}));assert.equal(g.grappleCollider.name,a.name);
  for(let i=0;i<250&&g.grapple.phase!=='hold';i++)g.step(1/60,{x:0,z:0});
  assert.equal(g.grapple.phase,'hold',JSON.stringify({name:a.name,p:g.player,grapple:g.grapple.phase,error:g.grapple.lastError}));
  const mantle=createPrisonMantle(g,a);let result='moving';for(let i=0;i<400&&result==='moving';i++)result=advancePrisonMantle(g,mantle,1/60);
  assert.equal(result,'landed',JSON.stringify({name:a.name,p:g.player,mantle}));assert.ok(Math.abs(g.player.elevation-a.land[1])<.05);assert.ok(Math.abs(g.player.z-a.land[2])<.05);
 }
});
test('ArenaGame climbs mezzanine staircase and traverses upper bridge without snapping to lower floor',()=>{
 const {g}=fixture([]);place(g,-2.39,-11.5,0);move(g,500);assert.ok(g.player.z<-28&&Math.abs(g.player.elevation-4.76)<.05,JSON.stringify(g.player));move(g,350);assert.ok(g.player.z<-40.9&&g.player.z>-42.82);move(g,160,{x:1,yaw:0});assert.ok(g.player.x>1.8&&Math.abs(g.player.elevation-4.76)<.05,JSON.stringify(g.player));});
test('WebGL recovery preserves origin hero, captured suit, source and resumes safely at low quality',async()=>{
 const {prisonResumeURL}=await import('../dist/prison-state.js'),u=new URL(prisonResumeURL('https://pink-war.vercel.app/interlude-prix-du-choix.html?character=lylu&returnCharacter=ghju&capturedSuit=5&source=campaign&quality=high'));
 assert.equal(u.searchParams.get('returnCharacter'),'ghju');assert.equal(u.searchParams.get('capturedSuit'),'5');assert.equal(u.searchParams.get('source'),'campaign');assert.equal(u.searchParams.get('quality'),'low');assert.equal(u.searchParams.get('resume'),'1');assert.equal(u.searchParams.get('renderer'),'webgl');
});
test('Three accessible prisoners, five remain behind actual closed cells including upper cell',async()=>{
 const {PRISONER_PLAN}=await import('../dist/prison-state.js'),free=PRISONER_PLAN.filter(c=>c.liberated),locked=PRISONER_PLAN.filter(c=>!c.liberated);
 assert.equal(free.length,3);assert.equal(locked.length,5);assert.equal(new Set(PRISONER_PLAN.map(c=>c.id)).size,3);
 assert.deepEqual(free.map(c=>c.door).sort(),[...RELEASED].sort());
 assert.equal(locked.filter(c=>c.y>0).length,1);assert.ok(locked.every(c=>!RELEASED.includes(c.door)&&c.door!==CAPTIVE));
 for(const c of PRISONER_PLAN)assert.ok(createPrisonTraversal(manifest).surfaces(c.x,c.z).some(s=>Math.abs(s.height-c.y)<.06));
});
test('V69 checkpoint migration grants coast only after completed frontier approach',()=>{
 assert.equal(normalizePrisonState({version:1,layoutVersion:2,approach:0,stage:0}).coast,0);
 let s=normalizePrisonState({version:1,layoutVersion:2,approach:2,stage:6,started:true,returnCharacter:'ghju'});assert.equal(s.coast,7);assert.equal(s.stage,6);assert.equal(s.returnCharacter,'ghju');
 assert.equal(normalizePrisonState({version:1,layoutVersion:2,completed:true}).coast,7);
});
test('Native mantle on all three actual ledges with suspended hand contact',async()=>{
 const {beginCoastLedge,holdCoastLedge}=await import('../dist/prison-state.js');
 const {g}=fixture([]);g.suitStage=6;
 for(const l of manifest.ledges){
  const [x,y,z]=l.from;place(g,x,z,y);assert.ok(beginCoastLedge(g,l),l.name);assert.equal(g.player.mantle.support.name,l.name);let held=false;
  for(let i=0;i<180&&g.player.mantle;i++){holdCoastLedge(g.player.mantle,1/60);held ||= !!g.player.mantle.coastHeld;g.step(1/60,{x:0,z:0});}
  assert.ok(held,l.name);assert.equal(g.player.mantle,null);assert.ok(g.player.grounded);assert.ok(Math.abs(g.player.elevation-l.land[1])<.06);
 }
 place(g,-8,224,-28);assert.ok(!beginCoastLedge(g,manifest.ledges[0]));
});
test('Native held double jump powers jetpack across void; real landing is required',async()=>{
 const {coastJetpackLanded}=await import('../dist/prison-state.js');const {g}=fixture([]),gap=manifest.jetpackGaps[0];
 g.suitStage=4;g.player.jetpackEnabled=true;g.player.jetpackDuration=2;place(g,...[gap.from[0],gap.from[2],gap.from[1]]);
 const yaw=Math.atan2(-(gap.land[0]-gap.from[0]),-(gap.land[2]-gap.from[2]));let used=false;
 for(let i=0;i<240;i++){g.step(1/60,{z:-1,yaw,moveYaw:yaw,sprint:true,jump:i===0||(i>=18&&i<=120),jumpPressed:i===0||i===18});used||=!!g.player.jetpackActive;if(coastJetpackLanded(g,gap,used))break;}
 assert.ok(used,'native jetpack did not start');assert.ok(coastJetpackLanded(g,gap,used),JSON.stringify(g.player));assert.ok(!coastJetpackLanded(g,gap,false));
});
test('Falling into the water hits death threshold, checkpoint remains the last balcony',async()=>{
 const {coastFall,coastCheckpoint}=await import('../dist/prison-state.js');const {g}=fixture([]);place(g,-8,224,-28);let groundedBefore=g.player.grounded;for(let i=0;i<400&&!coastFall(g.player);i++)g.step(1/60,{x:0,z:1,yaw:0});assert.ok(groundedBefore&&g.player.z>228&&!g.player.grounded&&coastFall(g.player),JSON.stringify(g.player));assert.deepEqual(coastCheckpoint({coast:0}),{x:-8,y:-28,z:224});assert.deepEqual(coastCheckpoint({coast:2}),{x:7,y:-19,z:198});
});
test('Final coastal ramp and frontier aperture are continuously walkable',()=>{
 const {g}=fixture([]);place(g,0,159.9,-4.4);move(g,260);assert.ok(g.player.z<151&&Math.abs(g.player.elevation)<.06,JSON.stringify(g.player));
});
test('Swept ascending/descending ladders physically cross both facades and land with native controls',async()=>{
 const {prisonLadders,nearbyPrisonLadder,beginPrisonLadder,stepPrisonLadder}=await import('../dist/prison-state.js');
 const m=structuredClone(manifest);if(!m.ladders){for(const b of m.static.filter(b=>['Grapple_A','Grapple_B'].includes(b.name)))b.x=1.35;for(const a of m.grapples.filter(a=>['Grapple_A','Grapple_B'].includes(a.name)))a.anchor[0]=1.35;}
 const t=createPrisonTraversal(m),g=new ArenaGame(prisonColliders(m,[]),()=>.5,t,'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=Infinity;g.spawnTimer=Infinity;g.toSpawn=0;
 for(const [index,l] of prisonLadders(m).entries()){
  place(g,l.base[0],l.base[2],l.base[1]);const near=nearbyPrisonLadder(m,g.player);assert.equal(near.index,index);assert.equal(near.side,'up');let a=beginPrisonLadder(g,near),r='moving';let frames=0;while(r==='moving'&&frames++<1300)r=stepPrisonLadder(g,a,1/60);
  assert.equal(r,'landed',JSON.stringify({l,p:g.player,a}));assert.ok(frames>100);assert.ok(Math.abs(g.player.elevation-l.top[1])<.03);
  a=beginPrisonLadder(g,nearbyPrisonLadder(m,g.player));assert.equal(a.side,'down');r='moving';frames=0;while(r==='moving'&&frames++<1300)r=stepPrisonLadder(g,a,1/60);
  assert.equal(r,'landed',JSON.stringify({l,p:g.player,a}));assert.ok(Math.abs(g.player.elevation-l.base[1])<.03);
 }
});
test('3D camera sweep retracts before wall, roof, floor and side barrier',async()=>{
 const {prisonCameraFraction}=await import('../dist/prison-state.js');
 const box={x:0,z:0,y:0,hx:1,hz:1,height:1};
 for(const [start,end] of [[{x:0,y:2,z:0},{x:0,y:-1,z:0}],[{x:0,y:.5,z:2},{x:0,y:.5,z:-2}],[{x:2,y:.5,z:0},{x:-2,y:.5,z:0}]]){
  const f=prisonCameraFraction(start,end,[box]);assert.ok(f>0&&f<.5);const p={x:start.x+(end.x-start.x)*f,y:start.y+(end.y-start.y)*f,z:start.z+(end.z-start.z)*f};assert.ok(p.y>1.18||Math.abs(p.x)>1.18||Math.abs(p.z)>1.18);
 }
 assert.equal(prisonCameraFraction({x:4,y:2,z:3},{x:5,y:2,z:3},[box]),1);
});
test('Continuous physical route from sea start to prison roof (no teleport between checkpoints)',async()=>{
 const {beginCoastLedge,holdCoastLedge,coastJetpackLanded,prisonLadders,nearbyPrisonLadder,beginPrisonLadder,stepPrisonLadder}=await import('../dist/prison-state.js');
 const m=structuredClone(manifest);if(!m.ladders){for(const b of m.static.filter(b=>['Grapple_A','Grapple_B'].includes(b.name)))b.x=1.35;for(const a of m.grapples.filter(a=>['Grapple_A','Grapple_B'].includes(a.name)))a.anchor[0]=1.35;}
 const t=createPrisonTraversal(m),g=new ArenaGame(prisonColliders(m,[]),()=>.5,t,'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=Infinity;g.spawnTimer=Infinity;g.toSpawn=0;g.suitStage=4;g.player.jetpackEnabled=true;g.player.jetpackDuration=2;g.grappleEnabled=true;
 const [sx,sy,sz]=m.points.spawn;place(g,sx,sz,sy);
 function walk(x,z,epsilon=.17){for(let i=0;i<2000;i++){const p=g.player,dx=x-p.x,dz=z-p.z,d=Math.hypot(dx,dz);if(d<epsilon){g.planarVelocity.x=g.planarVelocity.z=0;return;}const v=Math.min(1,d*2);g.step(1/60,{x:dx/d*v,z:dz/d*v,yaw:0,moveYaw:0});}assert.fail('Walk blocked '+JSON.stringify({target:[x,z],p:g.player}));}
 function ledge(l){walk(l.from[0],l.from[2]);assert.ok(beginCoastLedge(g,l),JSON.stringify({l,p:g.player}));for(let i=0;i<180&&g.player.mantle;i++){holdCoastLedge(g.player.mantle,1/60);g.step(1/60,{x:0,z:0});}assert.ok(g.player.grounded&&Math.abs(g.player.elevation-l.land[1])<.06,JSON.stringify(g.player));}
 function grapple(a){walk(a.from[0],a.from[2]);g.grapple.readyAt=0;assert.ok(g.toggleGrapple(prisonGrappleAim(g,a)),JSON.stringify({a,p:g.player,err:g.grapple.lastError}));for(let i=0;i<250&&g.grapple.phase!=='hold';i++)g.step(1/60,{x:0,z:0});assert.equal(g.grapple.phase,'hold',a.name);const mantle=createPrisonMantle(g,a);let r='moving';for(let i=0;i<400&&r==='moving';i++)r=advancePrisonMantle(g,mantle,1/60);assert.equal(r,'landed',JSON.stringify({a,p:g.player}));}
 ledge(m.ledges[0]);walk(-1,209.6);walk(6,209.6);grapple(m.grapples.find(a=>a.name==='Grapple_Coast_01'));
 const gap=m.jetpackGaps[0];walk(gap.from[0],gap.from[2]);const yaw=Math.atan2(-(gap.land[0]-gap.from[0]),-(gap.land[2]-gap.from[2]));let used=false;
 for(let i=0;i<240;i++){g.step(1/60,{z:-1,yaw,moveYaw:yaw,sprint:true,jump:i===0||(i>=18&&i<=120),jumpPressed:i===0||i===18});used||=!!g.player.jetpackActive;if(coastJetpackLanded(g,gap,used))break;}
 assert.ok(coastJetpackLanded(g,gap,used),JSON.stringify(g.player));grapple(m.grapples.find(a=>a.name==='Grapple_Coast_02'));ledge(m.ledges[1]);ledge(m.ledges[2]);walk(0,151);assert.ok(Math.abs(g.player.elevation)<.06);
 for(const l of prisonLadders(m)){walk(l.base[0],l.base[2]);const near=nearbyPrisonLadder(m,g.player);assert.ok(near&&near.side==='up');const climb=beginPrisonLadder(g,near);let r='moving';for(let i=0;i<1300&&r==='moving';i++)r=stepPrisonLadder(g,climb,1/60);assert.equal(r,'landed',JSON.stringify(g.player));}
 walk(0,113.1,.4);assert.ok(Math.abs(g.player.elevation-8)<.06&&g.player.z<113.6,JSON.stringify(g.player));
});
test('Camera clamps at the actual fortress plinth and upper facade, not only synthetic boxes',async()=>{
 const {prisonCameraFraction}=await import('../dist/prison-state.js');
 const boxes=prisonColliders(manifest,[]);
 for(const [start,end] of [[{x:0,y:1.55,z:130.5},{x:0,y:1.55,z:125}],[{x:0,y:5,z:124.55},{x:0,y:5,z:121.5}]]){
  const f=prisonCameraFraction(start,end,boxes);assert.ok(f>=0&&f<1,f);const z=start.z+(end.z-start.z)*f;assert.ok(z>=(start.y<3?128.1:122.33)+.17-.03,JSON.stringify({f,z}));
 }
});
test('Native controller R1 maps to a single interaction edge, not continuous duplicate actions',async()=>{
 const {DESKTOP_BUTTONS,createPadCommandEdges}=await import('../dist/desktop-input.js');assert.equal(DESKTOP_BUTTONS.interact,5);
 const pad={index:0,id:'Wireless Controller',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))},edge=createPadCommandEdges();
 edge.read(pad,1/60,{armed:true});pad.buttons[5]={pressed:true,value:1};assert.ok(edge.read(pad,1/60,{armed:true}).edges.has('interact'));assert.ok(!edge.read(pad,1/60,{armed:true}).edges.has('interact'));
 pad.buttons[5]={pressed:false,value:0};edge.read(pad,1/60,{armed:true});pad.buttons[5]={pressed:true,value:1};assert.ok(edge.read(pad,1/60,{armed:true}).edges.has('interact'));
});
