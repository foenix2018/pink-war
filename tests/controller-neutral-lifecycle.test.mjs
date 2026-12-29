import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DesktopGamepadInput,createPadCommandEdges} from '../dist/desktop-input.js';
import {isDesktopPadNeutral,createPadReleaseGate} from '../dist/gamepad-neutral.js';
import {createM02bisPad} from '../dist/m02bis-gamepad.js';
import {createPinkWarsInput} from '../dist/level2-input.js';
import {setWeaponMenuRoute} from '../dist/controller-journal.js';
import {VRController} from '../dist/vr.js';
const pad=(index=0,id='DualShock 4')=>({index,id,mapping:'standard',connected:true,axes:[0,0,0,0],buttons:Array.from({length:18},()=>({pressed:false,value:0}))});
const set=(p,i,on=true)=>p.buttons[i]={pressed:on,value:Number(on)};
const source=name=>readFileSync(new URL('../dist/'+name,import.meta.url),'utf8');
test('radial neutral uses both sticks, buttons and trigger release; diagonal rest exceeding radial zone is not neutral',()=>{
 for(const a of [[.16,.16,0,0],[0,0,.16,.16],[0,-1,0,0]]){
  const p=pad();p.axes=a;assert.equal(isDesktopPadNeutral(p),false);assert.equal(new DesktopGamepadInput().select([p]),null);
 }
 const p=pad();p.axes=[.13,.13,0,0];assert.equal(isDesktopPadNeutral(p),true);p.buttons[7].value=.2;assert.equal(isDesktopPadNeutral(p),false);
 const gate=createPadReleaseGate();gate.requireRelease();assert.equal(gate.blocks(p),true);p.buttons[7].value=0;assert.equal(gate.blocks(p),false);
});
test('N2 startup, disconnect, hidden tab and replacement at same index require complete neutral; other raw devices cannot steal control',()=>{
 const p=pad(),input=createM02bisPad(),raw={...pad(3,'Pedals'),mapping:'',axes:[0,1,0,0]};
 p.axes[1]=-1;set(p,0);set(p,7);
 for(let i=0;i<90;i++){const c=input.poll([raw,p]);assert.equal(c.move.z,0);assert.equal(c.jump,false);assert.equal(c.fire,false);}
 p.axes.fill(0);set(p,0,false);set(p,7,false);input.poll([raw,p]);
 p.axes[1]=-1;set(p,0);set(p,7);let c=input.poll([raw,p]);assert.equal(c.move.z,-1);assert.equal(c.jump,true);assert.equal(c.jumpPressed,true);assert.equal(c.fire,true);
 assert.equal(input.poll([raw,p],{hidden:true}).move.z,0);assert.equal(input.poll([raw,p]).move.z,0);
 p.axes.fill(0);set(p,0,false);set(p,7,false);input.poll([raw,p]);p.axes[1]=-1;
 const replacement={...pad(0,'DualSense'),axes:[0,-1,0,0]};assert.equal(input.poll([replacement]).move.z,0);replacement.axes.fill(0);input.poll([replacement]);replacement.axes[1]=-1;assert.equal(input.poll([replacement]).move.z,-1);
});
test('switching to an already armed second controller preserves the first intentional R1 edge; no duplicate on hold',()=>{
 const a=pad(),b=pad(1,'DualSense'),input=new DesktopGamepadInput(),edges=createPadCommandEdges();
 edges.read(input.select([a,b]),1/60,{armed:true});set(b,5);
 assert.equal(edges.read(input.select([a,b]),1/60,{armed:true}).edges.has('interact'),true);
 assert.equal(edges.read(input.select([a,b]),1/60,{armed:true}).edges.has('interact'),false);
});
test('closing a dedicated carousel consumes the closing button and all co-held movement / jump / fire until neutral',()=>{
 const p=pad(),input=createPinkWarsInput(),keys=new Set();let open=false;
 setWeaponMenuRoute(edges=>{if(edges.has('next')){open=true;return true;}if(open){if(edges.has('crouch'))open=false;return true;}return false;});
 try{
  input.read(1/60,keys,[p]);set(p,3);p.axes[1]=-1;set(p,0);set(p,7);
  let c=input.read(1/60,keys,[p]);assert.equal(c.moveZ,0);assert.ok(open);
  set(p,3,false);set(p,1);c=input.read(1/60,keys,[p]);assert.equal(open,false);assert.equal(c.moveZ,0);
  set(p,1,false);for(let n=0;n<40;n++){c=input.read(1/60,keys,[p]);assert.equal(c.moveZ,0);assert.ok(!c.jumpPressed&&!c.fire);}
  p.axes.fill(0);set(p,0,false);set(p,7,false);input.read(1/60,keys,[p]);p.axes[1]=-1;set(p,0);set(p,7);
  c=input.read(1/60,keys,[p]);assert.equal(c.moveZ,-1);assert.equal(c.jumpPressed,true);assert.equal(c.fire,true);
 }finally{setWeaponMenuRoute(null);}
});
test('focus loss stops keyboard and manette at once; no held movement on return',()=>{
 const p=pad(),input=createPinkWarsInput(),keys=new Set(['KeyW']);input.read(1/60,new Set(),[p]);p.axes[1]=-1;
 const c=input.read(1/60,keys,[p],{focused:false});assert.equal(c.moveZ,0);assert.equal(c.gamepadMoving,false);
 assert.equal(input.read(1/60,new Set(),[p]).moveZ,0);p.axes.fill(0);input.read(1/60,new Set(),[p]);p.axes[1]=-1;assert.equal(input.read(1/60,new Set(),[p]).moveZ,-1);
});
test('flat-screen arena pause/resume never leaks a co-held input; the next deliberate press works',()=>{
 const p=pad(),d=Object.getOwnPropertyDescriptor(navigator,'getGamepads');let phase='playing';
 Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[p]});
 const controller=Object.assign(Object.create(VRController.prototype),{mode:'off',previous:new Map(),hooks:{phase:()=>phase,game:()=>({}),togglePause(){phase=phase==='playing'?'paused':'playing';}}});
 try{
  controller.input();p.axes[1]=-1;set(p,7);set(p,0);set(p,9);
  let c=controller.input();assert.equal(phase,'paused');assert.equal(c.z,0);assert.equal(c.fire,false);
  set(p,9,false);controller.input();set(p,9);c=controller.input();assert.equal(phase,'playing');assert.equal(c.z,0);assert.equal(c.fire,false);
  set(p,9,false);c=controller.input();assert.equal(c.z,0);assert.equal(c.fire,false);assert.equal(c.jumpHeld,false);
  p.axes.fill(0);set(p,0,false);set(p,7,false);controller.input();p.axes[1]=-1;set(p,7);
  c=controller.input();assert.equal(c.z,-1);assert.equal(c.fire,true);
 } finally{if(d)Object.defineProperty(navigator,'getGamepads',d);else delete navigator.getGamepads;}
});
test('real chapter 1 and 2 routes read all pads through the neutral selector, reset on visibility, and keep held cross for mobility',()=>{
 const n1=source('m01bis-play.js'),n2=source('m02bis-play.js');
 assert.match(n1,/padSelector\.select\(devices,\{focused\}\)/);
 assert.match(n1,/if\(jumpHeld\)padButtons\.add\(M01_GAMEPAD\.jump\)/);
 assert.match(n1,/padButtons\.has\(M01_GAMEPAD\.jump\)/);
 assert.match(n1,/window\.addEventListener\('blur',resetPad\)/);
 assert.match(n2,/padInput\.poll\(devices,\{menu:openDialog\.open,hidden:document\.hidden,focused:/);
 assert.match(n2,/if\(document\.hidden\)padInput\.reset\(\)/);
});
