import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {VESPER_SUN,sunProjection,boxSunFootprint,createVesperRoofShadows} from '../dist/m20-vesper-shadows.js';
test('roof and city cast away from the single dawn direction',()=>{
 assert.deepEqual(sunProjection(2,.048,-1,.048),[2,-1]);
 const [x,z]=sunProjection(2,1.9,-1,.048);
 assert(x>2.9&&z>2);
 const ratio=(x-2)/(z+1);
 assert.ok(Math.abs(ratio-VESPER_SUN.x/VESPER_SUN.z)<1e-10);
 const p=boxSunFootprint({x:0,z:0,w:4,d:2,y:-36.8,h:30},-36.8);
 assert.ok(p.length===6&&Math.max(...p.map(v=>v[1]))>44);
});
test('baked rail shadow and rig footprints share one drawable and do not redraw a static shot',()=>{
 const ctx={beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},ellipse(){},drawImage(){},clearRect(){}};
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 const group=new T.Group(),sh=createVesperRoofShadows(T,group,{compact:true});
 sh.update(8,'dialogue',[],[],true);
 assert.equal(sh.stats().updates,1);
 for(let i=0;i<20;i++)sh.update(8+i*.05,'dialogue',[],[],true);
 assert.equal(sh.stats().updates,1);
 sh.update(30,'city-aerial',[],[],true);
 assert.equal(sh.stats().updates,2);
 sh.update(54,'credits',[],[],false);
 assert.equal(sh.stats().draws,0);
 assert.equal(sh.stats().shadowPasses,0);
 sh.dispose();assert.equal(group.children.length,0);
 delete globalThis.document;
});
