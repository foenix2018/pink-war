import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {shoulderClearance,smoothShoulderBoom,resetShoulderBoom} from '../dist/shoulder-camera-boom.js';
import {segmentBox} from '../dist/world-collision.js';
import {m01Shoulder} from '../dist/m01bis-view.js';
import {refugeCameraClearance} from '../dist/hub-performance.js';
const a={x:0,y:1.5,z:0},b={x:.65,y:1.5,z:4.2};
const wall=(z,extra={})=>({x:0,z,y:0,hx:2,hz:.025,height:3,...extra});
const near=(x,y,e=1e-8)=>Math.abs(x-y)<e;
const point=(t)=>({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t});
test('thin door nearer than the former minimum cannot put the camera behind it',()=>{
 const door=wall(.12),hit=segmentBox(a,b,door),old=Math.max(.09,hit-.05);
 assert.ok(old>hit);
 const safe=shoulderClearance(a,b,[door],{padding:0});assert.ok(safe<=hit);assert.equal(segmentBox(a,point(safe),door),null);
 assert.equal(shoulderClearance(a,b,[{...door,noCollision:true}]),1);
 assert.equal(shoulderClearance(a,b,[{...door,trigger:true}]),1);
 assert.equal(refugeCameraClearance(a,b,[door],[],null,segmentBox),0);
});
test('release has continuous recovery across 30/60/120 hz and never exceeds current clearance',()=>{
 const run=hz=>{const camera={};let p=smoothShoulderBoom(camera,.25,0,a);
  for(let i=1;i<=hz/2;i++){let t=i/hz;let v=smoothShoulderBoom(camera,1,t,a);assert.ok(v>=p&&v<=1);
  assert.equal(smoothShoulderBoom(camera,1,t,a),v);p=v;}
  return p;};
 const expected=1-.75*Math.exp(-5);for(const hz of [30,60,120])assert.ok(near(run(hz),expected));
 const camera={};smoothShoulderBoom(camera,1,0,a);
 assert.equal(smoothShoulderBoom(camera,.2,1/60,a),.2);
 const release=smoothShoulderBoom(camera,1,2/60,a);assert.ok(release>.2&&release<.4);
 assert.equal(smoothShoulderBoom(camera,.15,2/60,a),.15);
 assert.equal(smoothShoulderBoom(camera,1,2/60,a),.15);
});
test('view transitions, teleports, paused frames and accessibility never inherit old camera offsets',()=>{
 const c={};smoothShoulderBoom(c,.1,1,a);
 assert.equal(smoothShoulderBoom(c,1,1.016,a,{reduced:true}),1);
 smoothShoulderBoom(c,.1,1.02,a);assert.equal(smoothShoulderBoom(c,1,1.03,{...a,x:30}),1);
 smoothShoulderBoom(c,.1,1.04,a);assert.equal(smoothShoulderBoom(c,1,2,a),1);
 smoothShoulderBoom(c,.1,2.01,a);resetShoulderBoom(c);assert.equal(smoothShoulderBoom(c,1,2.01,a),1);
});
test('broad phase agrees with an exhaustive sweep including rotated and sloping walls',()=>{
 let seed=9421;const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const obstacles=Array.from({length:350},(_,i)=>({x:seed===0?0:(rng()-.5)*33,z:(rng()-.5)*33,y:(rng()-.5)*4,hx:.12+rng()*2,hz:.12+rng()*2,height:.3+rng()*3,collisionYaw:i%3===0?rng()*Math.PI:0,slope:i%4===0?.12:0,noCollision:i%11===0}));
 for(let i=0;i<200;i++){
  const start={x:(rng()-.5)*15,y:.8+rng()*4,z:(rng()-.5)*15},end={x:start.x+(rng()-.5)*9,y:start.y+(rng()-.5)*3,z:start.z+(rng()-.5)*9};
  const expected=obstacles.reduce((v,o)=>{const hit=segmentBox(start,end,{...o,hx:o.hx+.2,hz:o.hz+.2});if(hit===0&&segmentBox(start,end,o)===null)return v;return hit===null?v:Math.min(v,Math.max(0,hit-.05));},1);
  assert.ok(near(shoulderClearance(start,end,obstacles),expected));
 }
});
test('N1/N2 actual shoulder sweep continues to use the same collision predicate',()=>{
 const c={},p={x:0,z:0,yaw:0,pitch:0},limit=(x,z,r)=>z+r<.7;
 const close=m01Shoulder(p,0,limit,null,(v,a)=>smoothShoulderBoom(c,v,0,a));
 assert.ok(close.z<.7);const show=m01Shoulder(p,0,()=>true,null,(v,a)=>smoothShoulderBoom(c,v,1/60,a));
 assert.ok(show.z>close.z&&show.z<1.4);
});
test('engine entry points invoke the common safe recovery and reset on leaving 3P',()=>{
 for(const n of ['game.js','m01bis-play.js','m02bis-play.js','m01-creuset-play.js','niveau3.js','niveau4.js','ligne9.js',...Array.from({length:15},(_,i)=>'niveau'+(i+6)+'.js'),'niveau21.js','m20-v32-player.mjs','ile-play.js','i2-play.js','i3-play.js','planque.js','vallee-play.js','couronne-helix.js']){
  const s=fs.readFileSync(new URL('../dist/'+n,import.meta.url),'utf8');
  assert.match(s,/smoothShoulderBoom\([^)]/,n);assert.match(s,/resetShoulderBoom\([^)]/,n);
 }
});
