import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {createControlFeedback} from '../dist/interaction-motion.js';
import {createModernSwitch} from '../dist/modern-switch.js';
import {createObjectiveStation,tickObjectiveStations} from '../dist/physical-objectives.js';

test('confirmed edge animates exactly once; restored save settles and reduced motion snaps',()=>{
 const f=createControlFeedback();f.set(true,false);assert.equal(f.moving,false);assert.equal(f.pose.latched,1);
 f.set(false,true);f.tick(1);f.set(true,false);const mid=f.tick(.14);
 assert.ok(mid.press>.5&&mid.latched>0&&mid.latched<1);
 assert.equal(f.set(true,false),false);f.tick(1);
 assert.deepEqual(f.pose,{latched:1,press:0,flash:0});assert.equal(f.moving,false);
 const still=createControlFeedback({reduced:true});still.set(false,true);still.set(true,false);
 assert.deepEqual(still.pose,{latched:1,press:0,flash:0});
});
test('existing touch control compresses under confirmation and releases; repeated state updates do not restart',()=>{
 const a=createModernSwitch(T,new T.Group(),{variant:'touch'});
 a.setState(false,{available:true,dt:0});const z=a.pivot.position.z;
 a.setState(true,{available:false,dt:0});a.tick(.13);
 assert.ok(a.pivot.position.z<z-.01);
 for(let i=0;i<60;i++)a.setState(true,{available:false});
 assert.ok(Math.abs(a.pivot.position.z-z)<1e-8);
 assert.equal(a.root.userData.controlState,'done');
});
test('late-level marker completion moves the physical lever, without altering the root or collision position',()=>{
 const s=createObjectiveStation(T,new T.Group(),{id:'power',label:'Couper le relais',mount:true,kind:'breaker',x:10,y:2,z:5});
 const lever=s.root.getObjectByName('Commande mobile / power'),rx=lever.rotation.x;
 const markers=new Map([['power',{station:s}]]);
 s.setState(false,true);s.setState(true,false);tickObjectiveStations(markers,.16);
 assert.ok(lever.rotation.x<rx&&lever.rotation.x>rx-.58);
 tickObjectiveStations(markers,1);assert.ok(Math.abs(lever.rotation.x-rx+.58)<1e-8);
 assert.deepEqual(s.root.position.toArray(),[10,2,5]);assert.equal(s.root.userData.controlState,'done');assert.equal(s.moving,false);
});

test('authored forge screen reacts to an accepted real mission cycle and settles after diversion',async()=>{
 const {createForgeCycle,FORGE_CONSOLE}=await import('../dist/m19bis-forge-plan.js');
 const {buildForgeControl}=await import('../dist/m19bis-forge-control-art.js');
 const fake=new Proxy({}, {get:()=>()=>{}});
 const doc=Object.getOwnPropertyDescriptor(globalThis,'document'),perf=Object.getOwnPropertyDescriptor(globalThis,'performance');
 let seconds=0;
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({getContext:()=>fake})}});
 Object.defineProperty(globalThis,'performance',{configurable:true,value:{now:()=>seconds*1000}});
 try{
  const cycle=createForgeCycle(),root=new T.Group();
  const control=buildForgeControl(T,root,FORGE_CONSOLE,0,{box(){},rod(){},buttonMaterial:new T.MeshBasicMaterial()});
  const screen=root.children.find(x=>x.isMesh&&x.material.map),button=root.getObjectByName('FORGE / commande mobile');assert.ok(screen&&button);const buttonStart=button.position.y;
  assert.equal(screen.material.color.r,1);
  assert.equal(control.stats().state,'ready');
  cycle.start();control.update(cycle.snapshot());seconds=.12;cycle.step(.12);control.update(cycle.snapshot());
  assert.equal(control.stats().state,'redirecting');assert.ok(screen.material.color.r<.8);assert.ok(button.position.y<buttonStart-.01);
  seconds=4;cycle.step(4);control.update(cycle.snapshot());seconds=5;control.update(cycle.snapshot());
  assert.equal(control.stats().state,'stable');assert.equal(screen.material.color.r,.44);assert.equal(button.position.y,buttonStart);
  assert.equal(cycle.snapshot().safe,true);
 }finally{
  if(doc)Object.defineProperty(globalThis,'document',doc);else delete globalThis.document;
  if(perf)Object.defineProperty(globalThis,'performance',perf);else delete globalThis.performance;
 }
});
