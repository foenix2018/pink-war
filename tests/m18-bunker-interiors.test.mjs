import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as L from '../dist/m18-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM18Mission} from '../dist/m18-mission.js';
import {planLateRooms} from '../dist/m15-m20-room-program.js';
import {bunkerFurniture,renderBunkerInteriors} from '../dist/m18-bunker-interiors.js';

test('distinct fitted annexes have compact batches and reflect existing circuit status',()=>{
 const plans=planLateRooms(L.chapterSpaces(),18);
 const mats={warm:new T.MeshStandardMaterial(),blue:new T.MeshStandardMaterial()};
 const root=new T.Group(), lights=[];
 const a=renderBunkerInteriors(T,root,plans,mats,{compact:true,light:(...p)=>lights.push(p)});
 assert.deepEqual(plans.filter(bunkerFurniture).map(p=>p.key),['s18-sector-3-0','s18-sector-3-1']);
 assert.equal(a.stats().rooms,2);
 assert.ok(a.stats().batches<=20);
 assert.ok(a.stats().triangles<25000);
 assert.equal(root.children[0].children.length,2);
 assert.equal(lights.length,4);
 assert.equal(a.stats().signal,'isolated');a.update(true);
 assert.equal(a.stats().signal,'online');a.update(false);assert.equal(a.stats().signal,'isolated');
 a.dispose();assert.equal(root.children.length,0);
});

test('both fitted rooms keep a real approach, a retreat and matching furniture hitboxes',()=>{
 for(const p of planLateRooms(L.chapterSpaces(),18).filter(bunkerFurniture)){
  const [dx,dz]=p.door, sign=Math.sign(p.x-dx);
  const c=L.buildCollisions();
  const g=new ArenaGame(c,()=>.5,L.createTraversal());
  g.mode='campaign';g.nextWave=Infinity;
  Object.assign(g.player,{x:dx-sign*.95,z:dz,elevation:p.y,grounded:true});
  for(const goal of [dx+sign*3.75,dx-sign*.85]){
   for(let f=0;f<250&&Math.abs(goal-g.player.x)>.17;f++){
    const d=goal-g.player.x,yaw=Math.atan2(-d,0);
    g.step(1/60,{x:0,z:-Math.min(1,Math.abs(d)*4),yaw,moveYaw:yaw});
   }
   assert.ok(Math.abs(g.player.x-goal)<.22,p.key+' '+g.player.x+' -> '+goal);
   assert.ok(Math.abs(g.player.elevation-p.y)<.06);
  }
  const fitted=c.filter(q=>q.id?.startsWith(p.id+'-part-'));
  assert.ok(fitted.length>0&&fitted[0].shotParts.length===fitted.length);
  assert.ok(fitted.every(q=>(q.x-dx)*sign>4.5));
 }
});

test('restoring power retains the wall station and the original bunker unlock',()=>{
 const id='ghju',data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)};
 const power=L.objectiveStations().find(p=>p.id==='s3-0'),gate=L.objectiveStations().find(p=>p.id==='s3-1');
 const start=L.INTERACTIONS.findIndex(x=>x.id===power.id);
 storage.setItem('pink-wars-m18-checkpoint-v1-'+id,JSON.stringify({version:1,stage:start,done:L.INTERACTIONS.slice(0,start).map(x=>x.id),reads:[]}));
 const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),id);
 const m=createM18Mission({game:g,characterId:id,storage,campaign:true});
 m.start({resume:true});
 assert.equal(m.stageId,power.id);
 Object.assign(g.player,{...power.face,elevation:power.y,grounded:true});
 m.interact();m.update();
 if(m.hold){g.time+=m.hold.total+1;m.update();}
 assert.equal(m.stageId,gate.id);
 assert.ok(m.done.includes(power.id));
 assert.equal(L.HOLDS[gate.id],22);
 m.start({resume:true});assert.equal(m.stageId,gate.id);
});
