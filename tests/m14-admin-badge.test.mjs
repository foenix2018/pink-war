import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m14-layout.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createM14Mission} from '../dist/m14-mission.js';
import {setShadowsEnabled} from '../dist/shadow-options.js';
import {BADGE_ASSET,createM14BadgeDesk} from '../dist/m14-admin-badge.js';

const badge=L.INTERACTIONS.findIndex(s=>s.id==='badge');
test('M14 clearance desk: two characters can work the existing console then walk to Research',()=>{
 const cols=L.buildCollisions();
 for(const characterId of ['ghju','lylu']){
  let value=JSON.stringify({version:1,stage:badge,done:L.INTERACTIONS.slice(0,badge).map(s=>s.id)});
  const storage={getItem:()=>value,setItem:(_,v)=>{value=v;},removeItem(){}};
  const g=new ArenaGame(cols,()=>.4,L.createTraversal(),characterId);
  const make=()=>createM14Mission({game:g,characterId,storage,campaign:true});
  const m=make();m.start({resume:true});
  const move=(dx,dz,n)=>{for(let i=0;i<n;i++)moveInArena(g.player,dx,dz,.46,cols);};
  move(.2,0,40);m.update();
  assert.ok(L.ENCOUNTERS.admin.length>0&&L.ENCOUNTERS.badge.length===0);
  assert.equal(m.interact()?.id,'badge');
  move(-.2,0,40);assert.ok(Math.abs(g.player.x+100)<.5);
  g.time+=m.hold.total+.1;m.update();assert.equal(m.stageId,'admin-exit');
  const next=make();next.start({resume:true});assert.ok(next.done.includes('badge'));
  move(-.2,0,40);move(0,-.2,50);move(.2,0,43);move(0,-.10,21);
  assert.equal(next.interact()?.id,'admin-exit');
  g.time+=next.hold.total+.1;next.update();assert.equal(next.stageId,'lab');
  move(-.2,0,43);
  for(let i=0;i<1500&&g.player.z>=-45;i++)g.step(1/60,{x:0,z:-1,yaw:0,moveYaw:0});
  assert.ok(g.player.z<-44&&g.player.elevation>31.5, JSON.stringify([g.player.x,g.player.z,g.player.elevation]));
 }
});
test('M14 Blender desk, fallback, three objective states and disposal',async()=>{
 const root=new T.Group(),fallback=new T.Group(),mats=Object.fromEntries(['dark','steel','redPaint'].map(k=>[k,new T.MeshStandardMaterial()]));
 const station=L.OBJECTIVE_STATIONS.find(s=>s.id==='badge'),data=Uint8Array.from(await readFile(BADGE_ASSET)).buffer;
 const desk=createM14BadgeDesk(T,root,mats,station,fallback,{fetchImpl:async()=>({ok:true,arrayBuffer:async()=>data})});
 assert.equal(desk.stats().state,'waiting');desk.setState(false,true);assert.equal(desk.stats().state,'ready');
 assert.equal(await desk.ready,true);assert.equal(fallback.visible,false);
 assert.equal(desk.stats().batches,6);assert.equal(desk.stats().shadows,3);
 setShadowsEnabled(false);assert.equal(desk.stats().shadows,0);setShadowsEnabled(true);assert.ok(desk.stats().triangles<2300&&desk.stats().bytes<24000);
 desk.setState(true,false);assert.equal(desk.stats().state,'imported');desk.dispose();assert.equal(root.children.length,0);
 fallback.visible=true;
 const native=createM14BadgeDesk(T,root,mats,station,fallback,{fetchImpl:async()=>({ok:false})});
 assert.equal(await native.ready,false);assert.equal(fallback.visible,true);native.dispose();
});
