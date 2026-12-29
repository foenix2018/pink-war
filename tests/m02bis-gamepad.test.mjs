import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createM02bisPad} from '../dist/m02bis-gamepad.js';
const pad=()=>({index:0,id:'DualShock 4',mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))});
const set=(p,i,v=true)=>{p.buttons[i]={pressed:v,value:Number(v)};};
test('DualShock: radial dead zone, analog walk/run, L3 sprint until release of the stick',()=>{
 const input=createM02bisPad(),p=pad();
 p.axes[1]=-.18;assert.equal(input.poll(p).move.z,0);
 p.axes[1]=-.4;assert.ok(Math.abs(input.poll(p).move.z+Math.pow(.25,.72))<1e-8);assert.equal(input.poll(p).move.runBlend,0);
 p.axes[1]=-1;assert.equal(input.poll(p).move.runBlend,1);assert.equal(input.poll(p).sprint,false);
 set(p,10);assert.equal(input.poll(p).sprint,true);assert.equal(input.poll(p).sprint,true);
 p.axes[1]=0;assert.equal(input.poll(p).sprint,false);
 p.axes[1]=-1;assert.equal(input.poll(p).sprint,false);
});
test('R1 action and L1 reload are edges, right stick looks, and all held controls must be released after a menu',()=>{
 const input=createM02bisPad(),p=pad();
 input.poll(p);p.axes[2]=.62;set(p,5);set(p,4);set(p,7);
 const hit=input.poll(p);
 assert.ok(hit.look.x>.5);assert.ok(hit.action&&hit.reload&&hit.fire);
 const held=input.poll(p);assert.ok(!held.action&&!held.reload&&held.fire);
 set(p,13);assert.ok(input.poll(p,{menu:true}).next);
 set(p,5,false);input.poll(p,{menu:true});set(p,5);assert.ok(input.poll(p,{menu:true}).action);
 assert.equal(input.poll(p).fire,false);
 set(p,7,false);input.poll(p);set(p,7);assert.equal(input.poll(p).fire,false,'other held buttons and sticks still block gameplay');
 p.axes.fill(0);for(let i=0;i<p.buttons.length;i++)set(p,i,false);input.poll(p);set(p,7);assert.equal(input.poll(p).fire,true);
 assert.equal(input.poll(p,{hidden:true}).fire,false);assert.equal(input.poll(p).fire,false);
 assert.equal(input.poll(null).sprint,false);
});
test('Cross jump is held with a distinct edge; Circle crouches only once',()=>{
 const input=createM02bisPad(),p=pad();input.poll(p);
 set(p,0);set(p,1);const first=input.poll(p);
 assert.ok(first.jump&&first.jumpPressed&&first.crouchToggle);
 const held=input.poll(p);assert.ok(held.jump&&!held.jumpPressed&&!held.crouchToggle);
 assert.equal(input.poll(p,{menu:true}).jump,false);
 set(p,0,false);set(p,1,false);assert.equal(input.poll(p).jump,false);
});

test('Triangle cycles a carried weapon in play, never while navigating a dialog',()=>{
 const input=createM02bisPad(),p=pad();input.poll(p);
 set(p,3);
 assert.equal(input.poll(p).weaponNext,true);
 assert.equal(input.poll(p).weaponNext,false);
 set(p,3,false);input.poll(p,{menu:true});
 set(p,3);
 assert.equal(input.poll(p,{menu:true}).weaponNext,false);
 assert.equal(input.poll(p).weaponNext,false,'holding Triangle while closing a dialog must not switch weapons');
});
