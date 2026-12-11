import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM18Mission} from '../dist/m18-mission.js';
import {HELIX_SERVICE_RACKS} from '../dist/m18-prise-de-decision.js';
import {attachChercheurCanopy,CHERCHEUR_ZONE} from '../dist/m18-chercheur-canopy.js';

test('all three existing service racks connect to a truss seated against the actual slab',()=>{
 const hall=L.ROOMS.find(p=>p.id==='sector-4'),zone=CHERCHEUR_ZONE;
 assert.equal(hall.height+hall.h,zone.ceiling);
 assert.deepEqual(zone.drops.map(p=>[p.x,p.z]),HELIX_SERVICE_RACKS.map(r=>[r.x,r.z]));
 assert.ok(zone.drops.every(p=>p.top-hall.height>=2.4-1e-8));
 const root=new T.Group(),c=attachChercheurCanopy(T,root);root.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(root);
 assert.ok(Math.abs(b.max.y-zone.ceiling)<.02);
 assert.ok(c.stats.batches<=6&&c.stats.triangles<9000);
 assert.equal(root.children.length,1);c.dispose();assert.equal(root.children.length,0);
});

test('both heroes still reach Kessler automatically, hear the full line, and resume the next objective',()=>{
 for(const id of ['ghju','lylu']){
  const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
  const stage=L.INTERACTIONS.findIndex(x=>x.id==='s4-0');
  storage.setItem('pink-wars-m18-checkpoint-v1-'+id,JSON.stringify({version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(x=>x.id),reads:[]}));
  const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),id);
  const m=createM18Mission({game:g,characterId:id,storage,campaign:true});m.start({resume:true});
  assert.equal(m.stageId,'s4-0');
  Object.assign(g.player,{x:-130,z:-45,elevation:12,grounded:true});
  m.update();assert.equal(m.stageId,'s4-1');
  Object.assign(g.player,{x:-130,z:-38,elevation:12,grounded:true});
  m.update();assert.equal(m.hold?.name,'s4-1');assert.equal(m.hold.total,22);
  g.time+=21.85;m.update();assert.equal(m.stageId,'s4-1');
  g.time+=.20;m.update();assert.equal(m.stageId,'s4-2');
  m.start({resume:true});assert.equal(m.stageId,'s4-2');
 }
});
