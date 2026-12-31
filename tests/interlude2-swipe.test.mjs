import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPinkWarsTouch} from '../dist/level2-input.js';
const node=()=>{
 const funcs=new Map(), opts=new Map();
 return {funcs,opts,style:{},setAttribute(){},addEventListener(k,f,o){if(!funcs.has(k))funcs.set(k,[]);funcs.get(k).push(f);opts.set(k,o)},emit(k,e){for(const f of funcs.get(k)??[])f(e)},getBoundingClientRect:()=>({left:0,top:0,width:80,height:80}),querySelector(){return node()},querySelectorAll(){return []},append(){},setPointerCapture(){},releasePointerCapture(){}}
};
const pointer=(id,x,y=100,kind='touch')=>({pointerId:id,pointerType:kind,clientX:x,clientY:y,cancelable:true,preventDefault(){this.cancelled=true}});
function fixture(){
 const document=node(),host=node(),window=node(),navigator={maxTouchPoints:5};
 document.body=node();document.createElement=node;window.matchMedia=()=>({matches:false});
 for(const [k,v] of Object.entries({document,window,navigator,innerWidth:800}))Object.defineProperty(globalThis,k,{value:v,configurable:true});
 let can=true;
 const touch=createPinkWarsTouch(host,{lookSurface:document,canStartLook:e=>can&&!e.overButton});
 return {document,host,touch,setCan(v){can=v}};
}
test('a gesture starting over a passive HUD panel on the right uses the same camera as the canvas',()=>{
 const {document,host,touch}=fixture(),start=pointer(7,550);
 assert.equal(document.opts.get('pointerdown').capture,true);
 assert.equal(host.funcs.has('pointermove'),false);
 document.emit('pointerdown',start);
 assert.ok(start.cancelled);
 document.emit('pointermove',pointer(7,625,120));
 assert.ok(touch.state.lookDX>0&&touch.state.lookDY>0);
 assert.ok(touch.step(1/60)>0&&touch.step(1/60)>0);
 document.emit('pointerup',pointer(7,625));
 assert.equal(touch.step(1/60),0);
});
test('buttons, left thumb, paused game and mouse are not captured; cancellation releases look',()=>{
 const {document,touch,setCan}=fixture();
 for(const start of [{...pointer(9,650),overButton:true},pointer(8,100),pointer(7,650,2,'mouse')]){
  document.emit('pointerdown',start);document.emit('pointermove',pointer(start.pointerId,750));assert.equal(touch.step(1/60),0);assert.ok(!start.cancelled);
 }
 setCan(false);document.emit('pointerdown',pointer(6,620));document.emit('pointermove',pointer(6,700));assert.equal(touch.step(1/60),0);
 setCan(true);document.emit('pointerdown',pointer(5,620));document.emit('pointermove',pointer(5,700));assert.ok(touch.step(1/60)>0);
 document.emit('pointercancel',pointer(5,700));assert.equal(touch.step(1/60),0);
});
test('the public Interlude entry selects the document capture and excludes UI buttons',async()=>{
 const html=await readFile(new URL('../dist/interlude2.html',import.meta.url),'utf8');
 const js=await readFile(new URL('../dist/i2-play.js',import.meta.url),'utf8');
 const entry=await readFile(new URL('../dist/i2-progress-entry.js',import.meta.url),'utf8');
 assert.match(html,/i2-progress-entry\.js\?v=i2-right-6/);
 assert.match(entry,/i2-play\.js\?v=i2-right-6/);
 assert.match(html,/body\.i2-look-active\{touch-action:none/);
 assert.match(js,/lookSurface:document/);
 assert.match(js,/e\.target\?\.closest\?\.\('button,/);
});
test('horizontal swipe and held look use the shared campaign clock and official gains',async()=>{
 const js=await readFile(new URL('../dist/i2-play.js',import.meta.url),'utf8');
 assert.match(js,/dt=frameDelta\(Math\.max\(\.001,elapsed\)\)/);
 assert.match(js,/orbit=touch\.step\(dt\)/);
 assert.match(js,/c\.lookX\*dt\+\(st\.lookDX\*TOUCH_LOOK_YAW\+orbit\*TOUCH_LOOK_HOLD\)/);
 assert.match(js,/c\.lookY\*dt\+st\.lookDY\*TOUCH_LOOK_PITCH\)/);
});
