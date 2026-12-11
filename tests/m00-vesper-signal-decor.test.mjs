import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {readFileSync} from 'node:fs';
import {attachVesperSignalDecor,INERT_BOX} from '../dist/m00-vesper-signal-decor.js';
test('the last view adds an inert street cabinet and verge details off the vehicle lanes',()=>{
 const ruins=new T.Group(),r=attachVesperSignalDecor(T,ruins,{compact:true});
 assert.equal(r.stats().inert,1);assert.ok(r.stats().draws<=8);
 assert.ok(INERT_BOX.x>11);
 for(const o of r.group.children){
  const pos=o.geometry.getAttribute('position');
  for(let i=0;i<pos.count;i++)assert.ok(Math.abs(pos.getX(i))>9.245);
  assert.equal(o.material.emissive.getHex(),0);
 }
 const world=readFileSync(new URL('../dist/m00-vesper-world.js',import.meta.url),'utf8');
 assert.match(world,/attachVesperSignalDecor\(T,ruins/);assert.match(world,/ruins.visible=index===5/);
 r.dispose();assert.equal(ruins.children.length,0);
});
