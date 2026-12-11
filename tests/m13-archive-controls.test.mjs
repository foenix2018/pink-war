import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m13-layout.js';
import {archiveControlPlacement,archiveControlSignal,createM13ArchiveControls} from '../dist/m13-archive-controls.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';
import {createM13Mission} from '../dist/m13-mission.js';
import {ArenaGame} from '../dist/game-logic.js';

test('archives: access stays automatic, and both hands-on stations use existing objective colliders',()=>{
 const [entry,copy,exit]=archiveControlPlacement(L);
 assert.equal(automaticStage(13,entry.id),true);assert.ok(entry.mount);
 assert.equal(automaticStage(13,copy.id),false);assert.equal(automaticStage(13,exit.id),false);
 const cols=L.buildCollisions();
 for(const s of [copy,exit]){
  const c=cols.find(p=>p.id==='m13-console-'+s.id);
  assert.deepEqual([s.x,s.y,s.z],[c.x,c.y,c.z]);assert.equal(s.yaw,-Math.PI/2);
 }
 assert.equal(cols.some(p=>p.id==='m13-console-archives'),false);
});
test('archives: legitimate mission timer drives visual progress and the real stage advances',()=>{
 for(const characterId of ['ghju','lylu']){
  const stage=L.INTERACTIONS.findIndex(s=>s.id==='archive-backup');
  const storage={getItem:()=>JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(a=>a.id)}),setItem(){},removeItem(){}};
  const g=new ArenaGame(L.buildCollisions(),()=>.4,L.createTraversal(),characterId);
  const m=createM13Mission({game:g,characterId,storage,campaign:true});
  m.start({resume:true});const it=L.INTERACTIONS[stage];
  Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y});
  m.update();for(const e of g.enemies)e.hp=0;
  assert.equal(m.interact()?.id,'archive-backup');
  assert.equal(archiveControlSignal(it.id,{hold:m.hold}).mode,'enCours');
  g.time+=m.hold.total*.51;assert.equal(archiveControlSignal(it.id,{hold:m.hold}).step,6);
  g.time+=m.hold.total;
  m.update();for(const e of g.enemies)e.hp=0;m.update();
  assert.equal(archiveControlSignal(it.id,{done:m.done}).mode,'termine');assert.equal(m.stageId,'archive-exit');
 }
});
test('archives: models, cable ends, and animated controls remain within the original clearance',async()=>{
 const root=new T.Group(),mats={dark:new T.MeshStandardMaterial(),steel:new T.MeshStandardMaterial()};
 const buffer=Uint8Array.from(await readFile(new URL('../dist/assets/m13/archive-controls.pwm.gz',import.meta.url))).buffer;
 const a=createM13ArchiveControls(T,root,L,mats,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>buffer})});
 assert.equal(await a.ready,true);assert.ok(a.stats().bytes<15500);assert.ok(a.stats().triangles<1800);
 const b=a.stations['archive-backup'],e=a.stations['archive-exit'];a.update(1,0,{done:['archives','archive-backup'],active:['archive-exit']});
 assert.equal(b.part.position.z,.041);assert.equal(e.part.position.z,0);
 a.update(2,0,{done:['archives','archive-backup','archive-exit']});assert.equal(e.part.position.z,-.039);
 root.updateMatrixWorld(true);
 for(const s of [b,e]){
  const bounds=new T.Box3().setFromObject(s.root);
  assert.ok(bounds.min.x>=s.site.x-.36&&bounds.max.x<=s.site.x+.36);
  assert.ok(bounds.min.z>=s.site.z-.36&&bounds.max.z<=s.site.z+.36);
  assert.ok(bounds.max.y<=s.site.y+1.75);
 }
 a.dispose();assert.equal(root.children.length,0);
});
