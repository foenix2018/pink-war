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
 assert.match(src('interlude2.html'),/i2-play\.js\?v=i2-camera-2/);
});
