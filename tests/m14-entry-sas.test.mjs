import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createM14Mission} from '../dist/m14-mission.js';
import {createM14EntrySas,entrySasCollisions,ENTRY_SAS,ENTRY_SAS_ASSET} from '../dist/m14-entry-sas.js';

const mats=()=>({steel:new T.MeshStandardMaterial(),concrete:new T.MeshStandardMaterial()});
test('N14: both characters can cross the scanner and complete the existing bypass objective',()=>{
 const cols=L.buildCollisions(),part=entrySasCollisions(),stage=L.INTERACTIONS.findIndex(s=>s.id==='scan');
 assert.equal(cols.filter(s=>s.id?.startsWith('m14-portique-')).length,part.length);
 assert.ok(part.every(o=>L.areaAt(o.x,o.z)==='access'));
 for(const characterId of ['ghju','lylu']){
  let value=JSON.stringify({version:1,stage,done:['access']});
  const storage={getItem:()=>value,setItem:(_,v)=>{value=v;},removeItem(){}};
  const g=new ArenaGame(cols,()=>.4,L.createTraversal(),characterId);
  const make=()=>createM14Mission({game:g,characterId,storage,campaign:true});
  const m=make();m.start({resume:true});
  const scan=L.INTERACTIONS[stage];
  assert.equal(g.player.z,L.INTERACTIONS[0].z);
  for(let i=0;i<96;i++)moveInArena(g.player,0,-.20,.46,cols);
  assert.ok(Math.abs(g.player.z-scan.z)<.5);
  assert.equal(m.interact()?.id,'scan');
  g.time+=m.hold.total+.1;m.update();
  assert.ok(m.done.includes('scan'));assert.equal(m.stageId,'admin');
  const next=make();next.start({resume:true});assert.ok(next.done.includes('scan'));
 }
});
test('N14: light state changes after the bypass and the Blender mesh fits the intended footprint',async()=>{
 const root=new T.Group();
 const buffer=Uint8Array.from(await readFile(ENTRY_SAS_ASSET)).buffer;
 const a=createM14EntrySas(T,root,mats(),{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.equal(a.stats().batches,5);assert.ok(a.stats().triangles<2700&&a.stats().bytes<38000);
 const b=new T.Box3().setFromObject(root);
 assert.ok(b.min.x>=ENTRY_SAS.x-4.02&&b.max.x<=ENTRY_SAS.x+4.02&&b.min.z>=ENTRY_SAS.z-.89&&b.max.z<=ENTRY_SAS.z+.89);
 assert.ok(b.min.y>=ENTRY_SAS.y&&b.max.y<=ENTRY_SAS.y+5.04);
 const s=root.getObjectByName('Portique / signal'),initial=s.material.color.getHex();
 a.setBypassed(true);assert.equal(a.stats().bypassed,true);assert.notEqual(s.material.color.getHex(),initial);
 a.setBypassed(false);assert.equal(s.material.color.getHex(),initial);
 a.dispose();assert.equal(root.children.length,0);
 const v=createM14EntrySas(T,root,mats(),{fetchImpl:async()=>({ok:false})});
 assert.equal(await v.ready,false);assert.equal(v.stats().batches,5);v.dispose();
});
