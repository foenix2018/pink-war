import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {ANNEXE_252,createApproachControl252} from '../dist/m12-annexe-technique-v252.js';
import {INTERACTIONS,WALKTHROUGH,buildCollisions,createTraversal} from '../dist/m12-layout.js';

test('balisage optionnel: bon côté du mur, accessible après le relais, réversible, terminé à l’évacuation',()=>{
 const p={x:122.75,z:45.35,elevation:4},state=createApproachControl252();
 assert.equal(state.state(),'locked');assert.equal(state.toggle(p),null);
 state.setMission('relais',true);assert.equal(state.state(),'ready');
 assert.match(state.context(p),/allumer/);
 for(const q of [{...p,elevation:6},{...p,z:43.9},{...p,x:110}])assert.equal(state.toggle(q),null);
 assert.equal(state.toggle(p),true);assert.match(state.context(p),/éteindre/);
 assert.equal(state.toggle(p),false);assert.equal(state.toggle(p),true);
 state.setMission('evacuation',true);assert.equal(state.state(),'closed');assert.equal(state.toggle(p),null);
 state.setMission('evacuation',false);state.setMission('relais',false);assert.equal(state.state(),'locked');
});
test('le coffret reste à côté du bâtiment et n’altère ni le trajet ni les étapes',()=>{
 const p={x:122.75,z:45.35,y:4};
 assert.equal(createTraversal().height(p.x,p.z,0,4.1),4);
 assert.ok(!buildCollisions().some(b=>b.y<=4&&b.y+b.height>4.1&&Math.abs(b.x-p.x)<b.hx+.22&&Math.abs(b.z-p.z)<b.hz+.22));
 const exit=INTERACTIONS.find(i=>i.id==='evacuation');
 assert.equal(exit.x,128);assert.equal(exit.z,49);
 assert.ok(!INTERACTIONS.some(i=>i.id==='balisage'));
 assert.equal(WALKTHROUGH.at(-1).x,128);
 assert.equal(ANNEXE_252.x,151);
});
test('les deux maillages ont des ouvertures vitrées et un lot de signaux dynamiques',()=>{
 for(const profile of ['','-compact']){
  const buf=readFileSync(new URL('../dist/assets/m12/refit252/annexe-technique-v252'+profile+'.glb.gz',import.meta.url));
  assert.ok(buf.length<12000);const glb=gunzipSync(buf);assert.ok(glb.length<70000);
  const model=JSON.parse(glb.toString('utf8',20,20+glb.readUInt32LE(12)));
  const p=model.meshes.flatMap(m=>m.primitives);
  assert.equal(model.materials.length,6);
  assert.ok(model.materials.some(m=>/Verre transparent/.test(m.name)&&m.alphaMode==='BLEND'));
  assert.ok(model.materials.some(m=>/Statut asservi/.test(m.name)));
  assert.ok(p.reduce((a,b)=>a+model.accessors[b.indices].count/3,0)<850);
 }
});
