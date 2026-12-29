import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m13-layout.js';
import {createM13Mission} from '../dist/m13-mission.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';
import {makeGardenNavigationRaster} from '../dist/m09-terrain-navigation.js';
for(const characterId of ['lylu','ghju'])test('N13 '+characterId+' · campagne, stase, quarantaine, reprise et FIN',()=>{
 const t=L.createTraversal();t.navigation.rasterizeSolid=makeGardenNavigationRaster(t.navigation.surface);
 const g=new ArenaGame(L.buildCollisions(),()=>.5,t,characterId);
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const opts={game:g,characterId,storage,campaign:true};let m=createM13Mission(opts);m.start();
 for(const it of L.INTERACTIONS){
  if(it.id==='stase-power'){m=createM13Mission(opts);m.start({resume:true});}
  assert.equal(m.stageId,it.id);const at=()=>Object.assign(g.player,{x:it.x,z:it.z,elevation:it.y,grounded:true});at();
  m.update();g.enemies=[];if(automaticStage(13,it.id))m.update();else assert.ok(m.interact(),it.id);
  if(it.id==='stase-power'){const initial=m.hold.remaining;g.player.x+=9;g.time+=5;m.update();assert.equal(m.hold.remaining,initial);at();}
  for(let n=0;n<6&&m.stageId===it.id;n++){g.time+=100;g.enemies=[];m.update();}
  assert.notEqual(m.stageId,it.id);
 }assert.equal(m.completed,true);
});
