import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M05_P9_DESK as D,createM05P9Console,M05_P9_STATES} from '../dist/m05-p9-console.js';
import {INTERACTIONS,buildCollisions} from '../dist/ligne9-layout.js';

test('P9 instrument and cabinet fit the desk bounds and face the original standing point',()=>{
 const desk=buildCollisions().find(o=>o.desk==='p9'),use=INTERACTIONS.find(i=>i.id==='pupitre-p9');
 assert.deepEqual([desk.x,desk.z,desk.hx,desk.hz,desk.height],[D.x,D.z,D.hx,D.hz,D.height]);
 assert.ok(desk.z-desk.hz-use.z>.75);
 assert.ok(Math.hypot(use.x-desk.x,use.z-desk.z)<use.radius);
 const M=Object.fromEntries(['dark','steel','black','plate','screenOff','red','amber'].map(k=>[k,new T.MeshStandardMaterial()]));
 for(const low of [true,false]){
  const p=createM05P9Console(T,new T.Group(),M,{low,signTex:()=>new T.Texture()});
  const v=new T.Box3().setFromObject(p.root);
  assert.ok(v.min.y>=-.008&&v.max.y<=D.height+.025,JSON.stringify(v));
  assert.ok(v.min.z>=D.z-D.hz-.008&&v.max.z<=D.z+D.hz+.008,JSON.stringify(v));
  assert.ok(v.min.x>=D.x-D.hx-.008&&v.max.x<=D.x+D.hx+.008);
  assert.ok(v.min.y<.005);
  assert.equal(p.root.rotation.y,Math.PI);
  const gauges=p.root.children.find(n=>n.isGroup), needles=gauges.children.filter(n=>n.isGroup);
  assert.equal(needles.length,3);
  assert.ok(needles.every(g=>Math.abs(g.rotation.z+2.15)<1e-8));
  let indicator=null;gauges.traverse(m=>{if(m.material?.toneMapped===false&&m.material.color.getHex()===M05_P9_STATES.off.color)indicator=m.material;});
  assert.ok(indicator);
  p.setMode('starting');p.update(1.5);
  assert.equal(indicator.color.getHex(),M05_P9_STATES.starting.color);
  assert.ok(needles[0].rotation.z>-1.2&&needles[0].rotation.z<.1);
  p.setMode('running');p.update(3);
  assert.equal(indicator.color.getHex(),M05_P9_STATES.running.color);
  assert.ok(needles[0].rotation.z>1.3);
  p.setMode('off');p.update(8);
  assert.equal(indicator.color.getHex(),M05_P9_STATES.off.color);
  assert.ok(needles[0].rotation.z< -2.13);
 }
});
