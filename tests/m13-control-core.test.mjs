import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM13Mission} from '../dist/m13-mission.js';
import {createM13ControlCore,CONTROL_CORE_ASSET} from '../dist/m13-control-core.js';

const site=L.MACHINES.find(s=>s.id==='core'),mats=()=>({steel:new T.MeshStandardMaterial()});
test('N13 reactor: mounting points and energized parts fit in the original collider',async()=>{
 const root=new T.Group();
 const buffer=Uint8Array.from(await readFile(CONTROL_CORE_ASSET)).buffer;
 const a=createM13ControlCore(T,root,mats(),site,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,6);assert.ok(a.stats().bytes<125000&&a.stats().triangles<9000);
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.x>=site.x-site.w/2&&b.max.x<=site.x+site.w/2&&b.min.z>=site.z-site.d/2&&b.max.z<=site.z+site.d/2);
 assert.ok(b.min.y>=site.y&&b.max.y<=site.y+site.h&&b.max.y>site.y+20);
 const pulse=root.getObjectByName('Réacteur / pulse');
 const active=pulse.material.emissiveIntensity;assert.ok(active>0);
 a.setStopped(true);assert.equal(pulse.material.emissiveIntensity,0);assert.equal(a.stats().stopped,true);
 assert.equal(root.getObjectByName('Réacteur / body').visible,true);
 a.setStopped(false);assert.equal(pulse.material.emissiveIntensity,active);
 a.dispose();assert.equal(root.children.length,0);
});
test('N13 reactor: both campaigns can complete shutdown and restore the inactive reactor at extraction',async()=>{
 const stage=L.INTERACTIONS.findIndex(s=>s.id==='shutdown'),it=L.INTERACTIONS[stage];
 for(const characterId of ['ghju','lylu']){
  let value=JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(a=>a.id)});
  const storage={getItem:()=>value,setItem:(_,v)=>{value=v;},removeItem(){}};
  const g=new ArenaGame(L.buildCollisions(),()=>.4,L.createTraversal(),characterId);
  const a=createM13ControlCore(T,new T.Group(),mats(),site,{fetchImpl:async()=>({ok:false})});
  assert.equal(await a.ready,false);assert.equal(a.stats().mode,'native');
  const begin=()=>createM13Mission({game:g,characterId,storage,campaign:true,hooks:{setLine:active=>a.setStopped(!active)}});
  const m=begin();m.start({resume:true});assert.equal(a.stats().stopped,false);
  Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y});
  m.update();for(const e of g.enemies)e.hp=0;
  assert.equal(m.interact()?.id,'shutdown');
  g.time+=m.hold.total+.1;
  m.update();for(const e of g.enemies)e.hp=0;m.update();
  assert.equal(m.stageId,'evacuation');assert.equal(a.stats().stopped,true);
  a.setStopped(false);const restored=begin();restored.start({resume:true});
  assert.equal(restored.stageId,'evacuation');assert.equal(a.stats().stopped,true);a.dispose();
 }
});
