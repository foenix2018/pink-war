import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import vm from 'node:vm';import * as T from '../dist/vendor/three.module.min.js';
import {ArenaGame} from '../dist/game-logic.js';import {createPrisonTraversal,prisonColliders,prisonCameraFraction,newPrisonState,normalizePrisonState,advancePrisonState,COAST_DONE} from '../dist/prison-state.js';import {poseDevantCoffret,createPrisonSpherePuzzles,normalizeSpherePuzzleProgress,requiredSpherePuzzle,spherePuzzleRule,spherePuzzleSolved,markSpherePuzzleSolved} from '../dist/prison-sphere-puzzles.js';
import {campaignCompanionHover,safeCompanionHover} from '../dist/companion-escort.js';
const manifest=JSON.parse(fs.readFileSync(new URL('../dist/assets/prison-b/collisions.json',import.meta.url))),play=fs.readFileSync(new URL('../dist/prison-play.js',import.meta.url),'utf8'),code=play.slice(play.indexOf('function setupSphereIndicators(){'),play.indexOf('function interact(){'));
const vec=p=>new T.Vector3(p.x,p.y,p.z),clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function make(stage,id){
 const st=normalizeSpherePuzzleProgress(normalizePrisonState({...newPrisonState(),approach:2,coast:COAST_DONE,stage})),spec=manifest.spherePuzzles.find(s=>s.id===id),g=new ArenaGame(prisonColliders(manifest,st.opened),()=>.5,createPrisonTraversal(manifest),'lylu');g.mode='campaign';g.hideoutPreparationChecked=true;g.nextWave=Infinity;g.spawnTimer=Infinity;g.toSpawn=0;
 Object.assign(g.player,{x:spec.player[0],elevation:spec.player[1],z:spec.player[2],grounded:true,verticalSpeed:0,crouched:false,yaw:0});
 const hover=campaignCompanionHover(g.player,0,true),root=new T.Group(),safe=safeCompanionHover(hover.head,hover.point,g.obstacles,0);root.position.copy(vec(safe));root.visible=true;
 const camera=new T.PerspectiveCamera(72,1.6,.025,95),world=new T.Group(),rig={model:{root:new T.Group()}},weapon=new T.Group();const p=g.player;camera.position.set(p.x,p.elevation+1.55,p.z);camera.lookAt(p.x,p.elevation+1.55,p.z-1);
 for(const d of manifest.spherePuzzles){for(const name of new Set([d.indicator,d.core])){const node=new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0xffffff,emissive:0xff9f3c}));node.name=name;world.add(node);}}
 const sphereOpticLight=new T.PointLight(0xbde9ff,0,1.6,2);camera.add(sphereOpticLight);
 const dom=new Map(),classList=new Set(),el=id=>{if(!dom.has(id))dom.set(id,{style:{},hidden:false,textContent:''});return dom.get(id)};
 let saves=0,frames=0,scannerTicks=0,actorTicks=0;
 const ctx={T,manifest,world,poseDevantCoffret,scene:{children:[],traverse(){}},camera,rig,weapon,game:g,state:st,sphereIndicators:new Map(),decor:{voyant(){return null;}},spherePuzzles:createPrisonSpherePuzzles(manifest),sphereView:null,sphereOpticLight,companion:{root,preview(){frames++},reset(){}},cameraScanners:[{name:'Camera_Control',line:{visible:true}}],cameraFloorBoxes:[],ladderActive:null,mantleAssist:null,touch:{step:()=>0},TOUCH_LOOK_YAW:.002,TOUCH_LOOK_HOLD:.002,TOUCH_LOOK_PITCH:.002,clamp,heroAudio:{stop(){}},footfalls:{reset(){}},hud:{isOpen:false,reset(){},setObjective(x){ctx.hud.objective=x},setContext(x){ctx.hud.context=x}},
  audio:null,running:true,yaw:0,stageTime:0,fx:{event(){},update(){}},armor:{handle(){},update(){}},feel:{fire(){}},pressure(){},clearPressure(){},updateScanners(){scannerTicks++},updateActors(){actorTicks++},placeStoryActors(){},updateAircraft(){},entendre(){},updateStory(){},sphereBusy:()=>!!ctx.sphereView,heldFire:false,mouseAim:false,jump:false,crouch:false,melee:false,charge:false,fireEdge:false,aimBlend:0,last:0,view:'third',document:{body:{classList:{add:x=>classList.add(x),remove:x=>classList.delete(x)}}},$:el,
  prisonCameraFraction,requiredSpherePuzzle,spherePuzzleRule,spherePuzzleSolved,markSpherePuzzleSolved,clearInput(){},updateDoors(){},save(){saves++},context:()=>({detaineesReady:true,evacReady:true,aircraftReady:true}),advancePrisonState,
  commitPrisonObjective(next){ctx.state=normalizeSpherePuzzleProgress(next);saves++;},updateCamera(){camera.position.set(p.x,p.elevation+1.55,p.z);camera.lookAt(p.x,p.elevation+1.55,p.z-1)},updateHUD(){if(ctx.sphereView)ctx.sphereHUD()}
 };
 vm.createContext(ctx);vm.runInContext(code,ctx);ctx.setupSphereIndicators();
 return {ctx,spec,root,camera,get saves(){return saves},get frames(){return frames},get scannerTicks(){return scannerTicks},get actorTicks(){return actorTicks}};
}
const c={interact:false,interactHeld:false,moveX:0,moveZ:0,lookX:0,lookY:0},st={x:0,z:0,lookX:0,lookY:0,lookDX:0,lookDY:0};
function frame(f,move=0,interact=false){f.ctx.stepSphereControl(1/60,{...c,moveZ:move,interact},{...st});assert.ok(f.camera.position.toArray().every(Number.isFinite));assert.ok(f.camera.quaternion.toArray().every(Number.isFinite));}
test('Real V95 command/camera functions with actual Three camera and escort root: input motion, explicit activation, return restores player',()=>{
 const f=make(3,'sewer-in'),{ctx}=f,player=ctx.game.player,old=[player.x,player.z,player.elevation,player.hp],origin=f.root.position.clone();
 assert.ok(ctx.startSphereControl());assert.ok(ctx.sphereView);assert.ok(ctx.hud.context);for(let i=0;i<30;i++)frame(f);const start=f.root.position.distanceTo(origin);assert.ok(start<.001);assert.equal(ctx.sphereOpticLight.intensity,.42);assert.equal(ctx.sphereOpticLight.castShadow,false);
 const pose0=f.camera.position.clone();for(let i=0;i<20;i++)frame(f,-.5);assert.ok(f.root.position.distanceTo(origin)>.1);assert.ok(f.camera.position.distanceTo(pose0)>.05);
 for(let i=0;i<2000&&!ctx.spherePuzzles.atTerminal;i++)frame(f,-1);assert.ok(ctx.spherePuzzles.atTerminal);assert.equal(ctx.state.spherePuzzleSolved.sewerIn,false);frame(f,0,true);assert.equal(ctx.spherePuzzles.phase,'armed');assert.equal(ctx.state.spherePuzzleSolved.sewerIn,false);assert.equal(ctx.hud.context,'Revenir au joueur');frame(f,0,true);
 for(let i=0;i<2000&&ctx.sphereView;i++)frame(f);assert.equal(ctx.sphereView,null);assert.equal(ctx.sphereOpticLight.intensity,0);assert.ok(ctx.state.spherePuzzleSolved.sewerIn);assert.equal(f.saves,1);assert.ok(f.root.position.distanceTo(origin)<.02);assert.ok([player.x,player.z,player.elevation,player.hp].every((v,i)=>Math.abs(v-old[i])<1e-8));assert.ok(ctx.game.time>1,"world clock continues while piloting the sphere");assert.ok(f.scannerTicks>50&&f.actorTicks>50);assert.ok(f.frames>50);
});
test('Actual camera/sphere command cancellation physically returns, no state or save mutation',()=>{
 const f=make(2,'surveillance'),{ctx}=f,origin=f.root.position.clone();assert.ok(ctx.startSphereControl());for(let i=0;i<90;i++)frame(f,-.7);assert.ok(f.root.position.distanceTo(origin)>.3);frame(f,0,true);assert.equal(ctx.spherePuzzles.phase,'cancel');for(let i=0;i<2000&&ctx.sphereView;i++)frame(f);assert.equal(ctx.sphereView,null);assert.equal(ctx.state.stage,2);assert.equal(f.saves,0);assert.ok(f.root.position.distanceTo(origin)<.02);assert.ok(ctx.cameraScanners[0].line.visible);
});

test('Held R1 cannot cancel a just-entered command; release then press works',()=>{
 const f=make(3,'sewer-in'),{ctx}=f;assert.ok(ctx.startSphereControl());
 for(let i=0;i<45;i++)ctx.stepSphereControl(1/60,{...c,interact:i===0,interactHeld:true},{...st});
 assert.equal(ctx.spherePuzzles.phase,'manual');for(let i=0;i<60;i++)frame(f,-.8);frame(f,0,true);assert.equal(ctx.spherePuzzles.phase,'cancel');
});
test('Hidden escort can launch at the authored player-side mouth without bypassing path or requiring visible root',()=>{
 for(const [stage,id] of [[0,'vent-hatch'],[2,'surveillance'],[3,'sewer-in'],[4,'sewer-out']]){
  const f=make(stage,id),{ctx}=f;f.root.visible=false;assert.ok(ctx.startSphereControl(),id);assert.ok(f.root.visible);assert.equal(ctx.spherePuzzles.phase,'manual');
  for(let i=0;i<30;i++)frame(f);assert.ok(ctx.game.time>.3);
 }
});
