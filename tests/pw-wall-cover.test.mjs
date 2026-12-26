import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import {createPlayerCover} from '../dist/player-cover.js';
const WALL={x:0,z:0,hx:4,hz:.24,height:3,kind:'wall'};
function setup(hz=60,hero='ghju',position={x:0,z:3},doc=null,wall=WALL){
 const g=new ArenaGame([wall],()=>.5,null,hero);g.nextWave=Infinity;g.toSpawn=0;
 Object.assign(g.player,{...position,elevation:0,grounded:true});
 const c=createPlayerCover(doc);let yaw=0;
 const tick=({x=0,z=0,crouchToggle=false,aim=false,jump=false,allow=true}={})=>{
  const cm=c.step(g.player,g.obstacles,{dt:1/hz,x,z,yaw,allow,aim,jump});if(cm?.newYaw!=null)yaw=cm.newYaw;
  g.step(1/hz,{x,z,yaw,coverMove:cm,crouchToggle,jump,jumpPressed:jump});return cm;
 };
 return {g,c,tick};
}
for(const hz of [15,30,60,120])for(const hero of ['ghju','lylu']){
 test( hero+' '+hz+'fps: tall wall contact, retained cover while crouching and standing, pause release',()=>{
  const {g,c,tick}=setup(hz,hero);
  for(let i=0;i<2*hz;i++)tick({z:-1});
  assert.ok(c.active);assert.equal(c.snapshot().low,false);assert.equal(g.player.crouched,false);
  tick({crouchToggle:true});assert.ok(c.active);assert.ok(g.player.crouched);
  for(let i=0;i<hz;i++)tick({x:.5,aim:true});assert.ok(c.active);assert.ok(g.player.crouched);
  tick({crouchToggle:true});assert.ok(c.active);assert.equal(g.player.crouched,false);
  tick({allow:false});assert.equal(c.active,false);
 });
}
test('diagonal contact does not require the stick to point straight forward',()=>{
 const {g,c,tick}=setup(60,'ghju',{x:-2,z:1.55});
 for(let i=0;i<80;i++)tick({x:.8,z:-.65});
 assert.ok(c.active);assert.ok(g.player.z>WALL.hz+.5);
});
test('button touch and keyboard G each act once; hiding clears queued requests across transitions',()=>{
 const buttons=[],keys={};const element=()=>({dataset:{},listeners:{},attributes:{},hidden:false,
  setAttribute(n,v){this.attributes[n]=v},getAttribute(n){return this.attributes[n]},addEventListener(n,f){this.listeners[n]=f},remove(){}});
 const doc={head:{append(){}},body:{append(b){buttons.push(b)}},createElement:element,querySelector(){return null},addEventListener(n,f){keys[n]=f}};
 const {g,c,tick}=setup(60,'ghju',{x:0,z:1.3},doc),btn=buttons[0];
 const evt={button:0,detail:0,preventDefault(){},stopPropagation(){}};
 tick();assert.equal(btn.disabled,false);
 btn.listeners.pointerdown(evt);btn.listeners.click(evt);tick();
 assert.ok(c.active);assert.equal(btn.getAttribute('aria-pressed'),'true');
 tick({crouchToggle:true});assert.ok(c.active);assert.ok(g.player.crouched);
 keys.keydown({code:'KeyG',repeat:false,preventDefault(){}});tick();
 assert.equal(c.active,false);
 c.press();tick({allow:false});assert.equal(btn.hidden,true);
 tick();assert.equal(c.active,false);
 keys.keydown({code:'KeyG',repeat:false,preventDefault(){}});tick();assert.ok(c.active);
 c.show(false);assert.equal(c.active,false);assert.equal(btn.hidden,true);
});
test('low obstacles still force crouch and rise for peek; exit restores stance',()=>{
 const {g,c,tick}=setup(60,'ghju',{x:0,z:.95},null,{...WALL,height:1.12,kind:'crate'});
 tick({z:-1});assert.ok(c.active);assert.ok(g.player.crouched);
 for(let i=0;i<18;i++)tick({aim:true});assert.equal(g.player.crouched,false);
 for(let i=0;i<18;i++)tick();assert.ok(g.player.crouched);
 c.press();tick();assert.equal(c.active,false);assert.equal(g.player.crouched,false);
});
