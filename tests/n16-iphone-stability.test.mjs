import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {n16IphoneStability,n16RecoveryURL} from '../dist/n16-iphone-stability.js';
import {createN16ResidencyLedger,mountN16GPUResidency} from '../dist/n16-gpu-residency.js';
import {graphicsProfile,renderPixelRatio} from '../dist/renderer-policy.js';
import {installRenderBudget} from '../dist/render-budget.js';
const iphone={userAgent:'Mozilla iPhone',maxTouchPoints:5};
test('N16 only: cap portrait and landscape, safe retry conserves mode and checkpoint',()=>{
 const orig=graphicsProfile(iphone,'high',true),p=n16IphoneStability(orig),safe=n16IphoneStability(orig,{safe:true});
 assert.equal(orig.pixelRatioCap,1.15);assert.equal(renderPixelRatio(p,3,393,852),.96);assert.equal(renderPixelRatio(p,3,852,393),.96);
 assert.ok(renderPixelRatio(safe,3,393,852)<.8);assert.ok(p.frameHoldWhenSlow&&safe.frameHoldWhenSlow);assert.ok(p.preserveFrameEffects);
 assert.equal(n16IphoneStability(orig,{inspection:true}),orig);
 const desktop=graphicsProfile({userAgent:'Windows'},'high',true);assert.equal(n16IphoneStability(desktop),desktop);
 const u=new URL(n16RecoveryURL('https://pink-war.vercel.app/niveau16.html?character=ghju&resume=0&quality=high&creator=play&suit=6',{checkpointStarted:true}));
 assert.deepEqual(Object.fromEntries(u.searchParams),{character:'ghju',resume:'1',quality:'high',creator:'play',suit:'6',renderer:'webgl',safe:'1'});
});
test('persistent severe stalls do not re-inflate a N16 iPhone render target; genuine recovery remains possible',()=>{
 let time=0,ratio=1;const mock={render(){},setPixelRatio(n){ratio=n;},getPixelRatio:()=>ratio,setSize(){},getRenderTarget:()=>null,getScissorTest:()=>false,domElement:{ownerDocument:{hidden:false,addEventListener(){}}}};
 const profile=n16IphoneStability(graphicsProfile(iphone,'high',true)),b=installRenderBudget(mock,profile,()=>time);
 mock.setPixelRatio(.96);mock.setSize(393,852,false);
 for(let i=0;i<150;i++){time+=143;mock.render({isScene:true},{isPerspectiveCamera:true});}
 assert.ok(b.stats().scale<=.63,b.stats());assert.ok(ratio<.62,ratio);
 for(let i=0;i<2300;i++){time+=14;mock.render({isScene:true},{isPerspectiveCamera:true});}
 assert.ok(b.stats().scale>.93,b.stats());
});
test('GPU ledger discards only cold distant resources above budget, and restores them on reuse',()=>{
 let t=0;const ledger=createN16ResidencyLedger({now:()=>t,maxGeometry:1,maxTexture:1,idleMs:5000,sweepMs:500});
 const p={x:0,z:0,elevation:0},near=new T.Box3(new T.Vector3(-1,-1,-1),new T.Vector3(1,1,1)),far=new T.Box3(new T.Vector3(100,0,100),new T.Vector3(102,2,102));
 const make=()=>({count:0,dispose(){this.count++;}}),a=make(),b=make(),tex=make(),fresh=make();
 ledger.add(a,'geometry',near,100);ledger.add(b,'geometry',far,200);ledger.add(tex,'texture',far,800);ledger.add(fresh,'geometry',far,100);
 for(const x of [a,b,tex,fresh])ledger.touch(x);
 t=2000;ledger.sweep(p,{geometries:9,textures:9});assert.equal(b.count,0);
 t=5100;ledger.touch(fresh);ledger.sweep(p,{geometries:9,textures:9});assert.equal(a.count,0);assert.equal(fresh.count,0);assert.equal(b.count,1);assert.equal(tex.count,1);
 ledger.touch(b);assert.equal(ledger.stats().restored,1);t=6000;ledger.sweep(p,{geometries:0,textures:0});assert.equal(b.count,1);
});
test('render integration preserves geometry data, skips shareable attributes and reuploads cold mesh',()=>{
 let time=0;const scene=new T.Scene(),root=new T.Group();scene.add(root);
 const make=(x)=>{const g=new T.BoxGeometry(1,1,1),mat=new T.MeshStandardMaterial(),o=new T.Mesh(g,mat);o.position.x=x;o.userData.blenderResidualN16=true;root.add(o);return o;};
 const near=make(0),cold=make(100),share=make(110),shared2=make(120);
 shared2.geometry.setAttribute('position',share.geometry.attributes.position);
 const coldData=Array.from(cold.geometry.attributes.position.array),coldIndex=Array.from(cold.geometry.index.array);let releases=0,shared=0;
 cold.geometry.addEventListener('dispose',()=>releases++);share.geometry.addEventListener('dispose',()=>shared++);
 const renderer={isWebGLRenderer:true,info:{memory:{geometries:12,textures:0}},renderBufferDirect(){}};
 const budget=mountN16GPUResidency(T,renderer,scene,root,{now:()=>time,maxGeometry:1,idleMs:5000,sweepMs:500});
 const p={x:0,z:0,elevation:0},draw=o=>renderer.renderBufferDirect(null,scene,o.geometry,o.material,o,null);
 budget.begin(p);[near,cold,share,shared2].forEach(draw);time=6000;budget.begin(p);assert.equal(releases,1);assert.equal(shared,0);
 assert.equal(cold.parent,root);assert.ok(cold.visible);assert.deepEqual(Array.from(cold.geometry.attributes.position.array),coldData);assert.deepEqual(Array.from(cold.geometry.index.array),coldIndex);
 draw(cold);assert.equal(budget.stats().restored,1);budget.dispose();
});
test('enemy model retires exactly once and only its owned explicit resources',async()=>{
 const {retireN16Actor}=await import('../dist/n16-gpu-residency.js');
 const root=new T.Group(),model=new T.Group();root.add(model);let disposed=0,removed=0;
 model.userData.dispose=()=>disposed++;model.addEventListener('removed',()=>removed++);
 assert.equal(retireN16Actor(model),true);assert.equal(retireN16Actor(model),false);assert.equal(disposed,1);assert.equal(removed,1);assert.equal(root.children.length,0);
});
test('N16 exact sole-height queries match native connected surface at routes, edges, and changing checkpoint/time',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js'),L=await import('../dist/m16-layout.js'),{installN16CollisionBudget}=await import('../dist/n16-collision-budget.js');
 const boxes=L.buildCollisions(),a=new ArenaGame(boxes,()=>.5,L.createTraversal(),'ghju'),b=new ArenaGame(boxes,()=>.5,L.createTraversal(),'ghju'),budget=installN16CollisionBudget(b);
 const poses=L.GUIDES.flat().filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z));
 let probes=0;
 for(const p of poses){
  for(const g of [a,b])Object.assign(g.player,{x:p.x,z:p.z,elevation:p.y??L.groundSample(p.x,p.z)});
  const y=a.player.elevation;
  for(const dx of [-.25,-.11,0,.11,.25])for(const dz of [-.22,0,.22])for(let i=0;i<2;i++){
   const x=p.x+dx,z=p.z+dz;assert.equal(b.footGroundHeight(x,z,y),a.footGroundHeight(x,z,y),JSON.stringify({x,z,y}));probes++;
  }
  a.time+=.1;b.time+=.1;
 }
 const result=budget.stats();assert.ok(probes>1000);assert.ok(result.footHits>probes*.4);assert.ok(result.footRefreshes<probes*.1);budget.dispose();
});
