import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {segmentBox} from '../dist/world-collision.js';
import {refugeLampBlocked,createRefugeLensFlares} from '../dist/planque-lens.js';
import {createCampaignOptics,validOpticalCollider} from '../dist/campaign-optics.js';
import {installCampaignSupportBudget} from '../dist/campaign-support-budget.js';
import {installM07SupportBudget} from '../dist/m07-support-budget.js';
import * as L6 from '../dist/m06-layout.js';
import * as L7 from '../dist/m07-layout.js';
import * as L8 from '../dist/m08-layout.js';
import {m07ClinicDoorState} from '../dist/m07-clinic-finish.js';
import {QUAY_WATCH_ACCESS} from '../dist/m08-quay-enclosure.js';
import {createWatchControls} from '../dist/m08-watch-stairs.js';
const rng=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const trace=(a,b,c)=>validOpticalCollider(c)?segmentBox(a,b,c):null;
for(const [chapter,L] of [[6,L6],[7,L7],[8,L8]]){
 test('N'+chapter+' optical occlusion stays exact with the same authored supports and walls',()=>{
  let boxes=L.buildCollisions();
  const clinic=chapter===7?m07ClinicDoorState(3.8):null;
  if(clinic)boxes=[...boxes,...clinic.boxes];
  const g=new ArenaGame(boxes,rng(781),L.createTraversal(),'ghju');
  const budget=chapter===7?installM07SupportBudget(g,{dynamic:clinic.boxes}):installCampaignSupportBudget(g,{isDynamic:b=>b.kind==='quay-watch-door'});
  const watch=chapter===8?createWatchControls(QUAY_WATCH_ACCESS):null,rand=rng(584);
  let before=0,after=0,blocked=0;
  for(let i=0;i<1100;i++){
   const o=g.obstacles[Math.floor(rand()*g.obstacles.length)],a={x:o.x+(rand()-.5)*18,z:o.z+(rand()-.5)*18,y:(o.y||0)+rand()*5},b={x:a.x+(rand()-.5)*40,z:a.z+(rand()-.5)*40,y:a.y+rand()*6};
   const old=refugeLampBlocked(a,b,g.obstacles,(p,q,c)=>{before++;return trace(p,q,c);});
   const fast=refugeLampBlocked(a,b,g.obstacles,(p,q,c)=>{after++;return trace(p,q,c);},g.localObstacleCandidates);
   assert.equal(fast,old,`occlusion ${i}`);if(old)blocked++;
  }
  assert.ok(blocked>30);assert.ok(after<before*.15,`before ${before}, after ${after}`);
  console.log('N'+chapter+' luminous trace counts',before,after,'blocked',blocked);
  const check=(a,b)=>assert.equal(refugeLampBlocked(a,b,g.obstacles,trace,g.localObstacleCandidates),refugeLampBlocked(a,b,g.obstacles,trace));
  if(clinic){
   const b=clinic.boxes[0],x=(clinic.boxes[0].x+clinic.boxes[1].x)*.5,z=b.z;
   const a={x,y:4.7,z:z+1.5},l={x,y:4.7,z:z-1.5};
   for(let j=0;j<90;j++){clinic.update(1/60,{x,z:z+.4});check(a,l);}
  }
  if(watch)for(const {door:d,ladder:l} of QUAY_WATCH_ACCESS){
   Object.assign(g.player,{x:d.x-1.10,z:d.z,elevation:0,grounded:true});
   const a={x:g.player.x,y:1,z:d.z},b={x:l.x,y:1,z:d.z};assert(watch.use(g));
   for(let j=0;j<34;j++){watch.step(1/60,g);check(a,b);}
  }
  budget.dispose();
 });
}
function makeDocument(){
 const log=[];let serial=0;
 const mk=()=>{
  const canvas={id:++serial,style:{},width:0,height:0,setAttribute(){},remove(){}};
  const ctx=new Proxy({},{
   get(_t,k){
    if(k==='createRadialGradient')return (...args)=>{log.push(['gradient',...args]);return {addColorStop:(...v)=>log.push(['color',...v])}};
    return (...args)=>log.push([k,...args.map(a=>typeof a==='object'?a.id??'object':a)]);
   },
   set(_t,k,v){log.push(['set',k,typeof v==='object'?'gradient':v]);return true;}
  });
  canvas.getContext=()=>ctx;return canvas;
 };
 return {log,document:{createElement:()=>mk(),hidden:false},world:{clientWidth:852,clientHeight:393,isConnected:true,after(){} }};
}
const cam=()=>{const c=new T.PerspectiveCamera(54,852/393,.1,100);c.position.set(0,1.8,0);c.lookAt(0,1.8,-1);c.updateMatrixWorld(true);return c;};
const lamps=[{x:0,y:2.2,z:-5,rgb:[255,244,221],kind:'projector',id:'projector',radius:.22,power:1,authored:true},{x:2,y:2.4,z:-7,rgb:[250,224,193],kind:'bulb',radius:.11,power:.8,authored:true},{x:-2,y:2.7,z:-9,rgb:[100,160,255],kind:'ceiling',span:[1.2,.03,.2],radius:.2,power:.8,authored:true}];
const walls=[{x:1.2,z:-4,y:0,hx:.6,hz:.1,height:4},...Array.from({length:80},(_,i)=>({x:40+i,z:-50,y:0,hx:.5,hz:.5,height:4}))];
function draw(mode){
 const {document,world,log}=makeDocument(),camera=cam(),scene=new T.Scene(),group=new T.Group();
 group.campaignOpticalLamps=lamps;scene.add(group);
 const fx=createCampaignOptics(T,{domElement:world,xr:{isPresenting:false}},{document,mobile:true});
 const g={obstacles:walls},budget=installCampaignSupportBudget(g);
 const wallCandidates=mode==='fast'?g.localObstacleCandidates:mode==='throw'?()=>{throw Error('fixture')} :null;
 for(const now of [0,80,330,660])fx.tick(scene,camera,{walls,wallCandidates,floor:0,now});
 const stats=fx.stats();fx.dispose();budget.dispose();return {log,stats};
}
test('every canvas paint operation, halo color and optical reflection stays identical; fallback is exact',()=>{
 const old=draw('old'),fast=draw('fast'),fallback=draw('throw');
 assert.ok(old.log.some(x=>x[0]==='drawImage'||x[0]==='gradient'));
 assert.deepEqual(fast.log,old.log);assert.deepEqual(fallback.log,old.log);
 assert.equal(fast.stats.sources,old.stats.sources);
 assert.ok(fast.stats.wallRays>0&&fast.stats.wallCandidates<fast.stats.wallLinear/10);
 assert.equal(fallback.stats.wallCandidates,fallback.stats.wallLinear);
});
