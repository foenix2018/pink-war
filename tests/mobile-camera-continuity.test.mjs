import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {createTouchOrbit, TOUCH_LOOK_HOLD,TOUCH_LOOK_YAW,TOUCH_LOOK_PITCH} from '../dist/touch-orbit.js';
const src=n=>file(new URL('../dist/'+n,import.meta.url),'utf8');

test('continues every frame while held left or right, even without pointermove; stops on release',()=>{
 for(const side of [-1,1]){
  const o=createTouchOrbit({swipe:true});
  assert.equal(o.start(1,270,220,390),true);
  const delta=o.move(1,270+side*105,245);
  assert.ok(side*delta.fineX*TOUCH_LOOK_YAW>.25);
  assert.ok(delta.deltaY*TOUCH_LOOK_PITCH>.08);
  const total=Array.from({length:60},()=>o.step(1/60)*TOUCH_LOOK_HOLD).reduce((a,b)=>a+b,0);
  assert.ok(side*total>2);
  assert.equal(o.end(2),false);assert.equal(o.active,true);
  assert.equal(o.end(1),true);assert.equal(o.step(.016),0);
 }
});
test('quick flick works and does not drift; holding at the edge keeps rotating',()=>{
 const o=createTouchOrbit({swipe:true});
 o.start(10,348,230,390);
 assert.ok(o.move(10,357,230).fineX>0);assert.equal(o.step(.016),0);
 o.move(10,389,230);
 assert.ok(o.speed>4);
 assert.ok(o.step(.016)>0);
 o.move(10,348,230);assert.equal(o.step(.016),0);
 o.move(10,385,230);o.reset();assert.equal(o.step(.016),0);
});
test('keeps angular speed stable across common refresh rates',()=>{
 for(const hz of [30,60,120]){
  const o=createTouchOrbit({swipe:true});o.start(5,220,100,390);o.move(5,332,100);
  const d=Array.from({length:hz},()=>o.step(1/hz)*TOUCH_LOOK_HOLD).reduce((a,b)=>a+b,0);
  assert.ok(Math.abs(d-2.73)<1e-10);
 }
});
test('all twenty campaign routes, both interludes, Creuset and the special playable modes consume held camera yaw',()=>{
 const names=['m01bis-play','m02bis-play','niveau3','niveau4','ligne9','niveau6','niveau7','niveau8','niveau9','niveau10','niveau11','niveau12','niveau13','niveau14','niveau15','niveau16','niveau17','niveau18','niveau19','niveau20','niveau21','i2-play','m01-creuset-play','planque','game','couronne-helix','foret','m18bis','companion-lab'];
 for(const n of names){
  const s=src(n+'.js');
  assert.match(s, /TOUCH_LOOK_HOLD\s*\*|\*\s*TOUCH_LOOK_HOLD/,n);
  assert.match(s, /\*\s*TOUCH_LOOK_YAW/,n);
  assert.match(s, /\*\s*TOUCH_LOOK_PITCH/,n);
 }
 assert.match(src('game.js'),/arena.*training/);
 assert.match(src('planque.js'),/refugeLook\.step\(dt\)/);
 assert.match(src('interlude2.html'),/i2-progress-entry\.js\?v=i2-right-6/);
 assert.match(src('i2-progress-entry.js'),/i2-play\.js\?v=i2-right-6/);
});

test('right-edge grip keeps turning on small phones and landscape, even within the former dead band',()=>{
 for(const [width,start] of [[320,316],[393,387],[852,847],[1280,1275]]){
  const o=createTouchOrbit({swipe:true});
  assert.equal(o.start(1,start,130,width),true);
  o.move(1,start+.75,130);assert.equal(o.speed,0,'subpixel jitter should not start held rotation');
  o.move(1,width-1,130);
  assert.ok(o.speed>=4.0,`w=${width}, x=${start}, angular speed=${o.speed}`);
  const travelled=Array.from({length:60},()=>o.step(1/60)*TOUCH_LOOK_HOLD).reduce((a,b)=>a+b,0);
  assert.ok(travelled>2.6);
  o.end(1);assert.equal(o.step(.016),0);
 }
});
test('both directions calibrate independently; ordinary swipes and vertical response remain unchanged',()=>{
 const o=createTouchOrbit({swipe:false});o.start(5,387,130,393);
 const x=o.move(5,392,142);assert.equal(x.fineX,0);assert.ok(x.deltaY>0);
 assert.ok(o.speed>4);
 o.move(5,387,142);assert.equal(o.speed,0);
 o.move(5,383,142);assert.equal(o.speed,0,'leftward side still has normal deadzone');
 o.move(5,275,142);assert.ok(o.speed<=-4);
 o.move(5,387,142);assert.equal(o.speed,0);
 o.reset();assert.equal(o.step(.016),0);
 const q=createTouchOrbit({swipe:true});q.start(2,270,120,393);q.move(2,282,150);assert.equal(q.speed,0);
 assert.ok(q.move(2,382,150).fineX>0);assert.equal(q.speed,4.2);
});
test('near-edge hold preserves angular displacement at 30, 60 and 120 Hz',()=>{
 for(const hz of [30,60,120]){
  const o=createTouchOrbit({swipe:true});o.start(1,847,184,852);o.move(1,851,184);
  const a=Array.from({length:hz},()=>o.step(1/hz)*TOUCH_LOOK_HOLD).reduce((s,v)=>s+v,0);
  assert.ok(Math.abs(a-2.73)<1e-10);
 }
});
