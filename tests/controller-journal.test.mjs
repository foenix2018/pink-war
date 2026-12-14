import test from 'node:test';
import assert from 'node:assert/strict';
import {DESKTOP_BUTTONS,createHeldCross} from '../dist/desktop-input.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
test('PlayStation input uses Rond to interact and R3 to crouch, only on edges',()=>{
 const i=createPinkWarsInput(),keys=new Set(),pad={index:0,id:'DualSense',mapping:'standard',axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))};
 const read=()=>i.read(1/60,keys,[pad]);
 read();pad.buttons[1].pressed=true;
 assert.equal(read().interact,true);assert.equal(read().interact,false);assert.equal(read().crouchToggle,false);
 pad.buttons[11].pressed=true;assert.equal(read().crouchToggle,true);assert.equal(read().crouchToggle,false);
 assert.equal(DESKTOP_BUTTONS.journal,17);assert.deepEqual(['up','down','left','right'].map(k=>DESKTOP_BUTTONS[k]),[12,13,14,15]);
});
test('holding Cross creates exactly one extra jump request per hold',()=>{
 const tick=createHeldCross();
 for(let pass=0;pass<2;pass++){let n=0;
 for(let f=0;f<60;f++){const yes=tick(true,1/60);if(f<12)assert.equal(yes,false);n+=yes;}
 assert.equal(n,1);tick(false,0);}
});
