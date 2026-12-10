import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {hardwareDisplay} from '../dist/hardware-display.js';
import {createObjectiveStation} from '../dist/physical-objectives.js';

test('shared profiles are distinct cached textures; chapter objectives keep their original status lamp',()=>{
 const labels=[],noop=()=>{};
 const fake=new Proxy({fillRect:noop,fillText:s=>labels.push(s),beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop},{get:(target,key)=>target[key]??(key==='measureText'?()=>({width:60}):noop)});
 const descriptor=Object.getOwnPropertyDescriptor(globalThis,'document');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{createElement:()=>({getContext:()=>fake})}});
 try{
  const lab=hardwareDisplay(T,'lab'),data=hardwareDisplay(T,'data');
  assert.equal(lab,hardwareDisplay(T,'lab'));assert.notEqual(lab,data);
  assert.equal(lab.image.width,512);assert.equal(lab.image.height,256);
  assert.ok(labels.includes('ANALYSE NEURALE')&&labels.includes('ARCHIVES LOCALES'));
  const root=new T.Group();
  for(const [kind,label] of [['data','Copier les archives'],['defense','Tenir la chambre'],['checkpoint','Rejoindre les passerelles'],['console','Poste de contrôle']]){
   const s=createObjectiveStation(T,root,{id:kind,label,mount:true,kind,x:4,z:6,y:8});
   assert.equal(s.root.getObjectByName('Écran intégré / '+kind).material.map,hardwareDisplay(T,kind));
   assert.deepEqual(s.root.position.toArray(),[4,8,6]);
   s.setState(true,false);assert.equal(s.lamp.material.color.getHex(),0x65e9a1);
  }
  const b=createObjectiveStation(T,root,{id:'power',label:'Couper le relais',mount:true,kind:'breaker',x:0,z:0});
  assert.ok(!b.root.children.some(o=>o.name.startsWith('Écran intégré')));
 }finally{if(descriptor)Object.defineProperty(globalThis,'document',descriptor);else delete globalThis.document;}
});
