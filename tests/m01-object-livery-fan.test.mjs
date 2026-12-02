import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../dist/vendor/three.webgpu.min.js';
import {rescueLiveryPixels} from '../dist/rescue-vehicle-detail.js';
import {createM01ExtensionArt} from '../dist/m01-extension-art.js';
import {extensionObstacles} from '../dist/m01-extension-layout.js';
const context=new Proxy({}, {get:(o,k)=>o[k]??(k.startsWith('create')?()=>({addColorStop(){}}):()=>{}),set:(o,k,v)=>(o[k]=v,true)});
globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>context})};
const T={...THREE,TextureLoader:class{load(){return new THREE.Texture();}}};
test('AEGIS worn liveries are deterministic, with distinct olive camouflage and rust coverage',()=>{
 const camo=rescueLiveryPixels('camo',128),rust=rescueLiveryPixels('rust',128),pixels=128**2;
 assert.deepEqual(camo.color,rescueLiveryPixels('camo',128).color);
 assert.deepEqual(rust.rough,rescueLiveryPixels('rust',128).rough);
 assert.equal(camo.corrosion+camo.paint,pixels);assert.equal(rust.corrosion+rust.paint,pixels);
 assert.ok(rust.corrosion/pixels>.25&&rust.corrosion/pixels<.65);
 assert.ok(camo.corrosion/pixels<.10);
 let green=0,red=0;
 for(let i=0;i<rust.color.length;i+=4){if(camo.color[i+1]>camo.color[i]&&camo.color[i+1]>camo.color[i+2])green++;if(rust.color[i]>rust.color[i+1]*1.5)red++;assert.equal(rust.color[i+3],255);}
 assert.ok(green>pixels*.45);assert.ok(red>pixels*.60);
});
test('M01 generator rotor uses seven separate blades and aisle-facing axis, and spins only with power',()=>{
 const scene=new T.Scene(),obstacles=extensionObstacles(),art=createM01ExtensionArt(T,scene,{quality:'low'});
 const original=JSON.stringify(obstacles);art.build(obstacles);
 const generator=obstacles.find(o=>o.kind==='generator');
 const fan=art.root.getObjectByName('AEGIS07 / ventilateur axial - face couloir +X');
 assert.ok(fan&&generator);assert.equal(fan.children.length,8,'hub and seven blades');
 assert.ok(fan.position.x>generator.x&&fan.position.x<generator.x+generator.hx);
 assert.equal(fan.position.z,generator.z);
 const bounds=new T.Box3().setFromObject(fan,true);
 assert.ok(bounds.max.x<generator.x+generator.hx&&bounds.min.y>0&&bounds.max.y<generator.height);
 const eye=new T.PerspectiveCamera();eye.position.set(-86.65,1.7,48);
 art.setPower(false);const initial=fan.rotation.x;art.update(1,.016,eye,{x:-86.65,z:48});assert.equal(fan.rotation.x,initial);
 art.setPower(true);art.update(2,.016,eye,{x:-86.65,z:48});assert.ok(fan.rotation.x<initial,'reversed rotor direction under power');
 art.setPower(false);const stop=fan.rotation.x;art.update(3,.016,eye,{x:-86.65,z:48});assert.equal(fan.rotation.x,stop);
 assert.equal(JSON.stringify(obstacles),original,'rendering does not alter authoritative obstacle layout');
});
