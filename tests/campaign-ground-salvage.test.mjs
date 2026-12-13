import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {CHAPTER_ROUTES} from '../dist/hideout-state.js';
import {NANO_PICKUP_DWELL,readNanoProfile,updateNanoForge} from '../dist/nano-forge.js';
import {segmentBox} from '../dist/game-logic.js';
import {prepareM02CampaignCombat} from '../dist/m02-campaign-state.js';
import {createMarketEncounter} from '../dist/m02bis-market-play.js';
import {createNanoForgeFX} from '../dist/nano-forge-fx.js';
const source=file=>readFileSync(new URL('../dist/'+file,import.meta.url),'utf8');

test('each of the 20 official campaign entries uses the shared ground-loot visuals and pickup path',()=>{
 for(const [chapter,route] of Object.entries(CHAPTER_ROUTES)){
  const boot=chapter==='1'?'m01bis-play.js':chapter==='2'?'m02bis-play.js':chapter==='5'?'ligne9.js':'niveau'+chapter+'.js';
  const entry=source(boot);
  assert.ok(source(route).includes(boot),route);
  if(Number(chapter)<=2){
   assert.match(entry,/createNanoForgeFX\(T,/);
   assert.match(entry,/nanoFX\.update\(/);
   assert.match(entry,/nanoFX\.handle\(/);
  }else{
   assert.match(entry,/createArmorFeedback\(/,boot);
   assert.match(entry,/armor(?:Fx)?\.handle\(/,boot);
   assert.match(entry,/armor(?:Fx)?\.update\(/,boot);
  }
 }
 assert.match(source('armor-feedback.js'),/nano\.update\(game,dt\)/);
 assert.match(source('nano-forge-fx.js'),/salvage\.update\(n\.drops/);
 assert.match(source('game-logic.js'),/dropNanoSalvage\(this,target\)/);
});
test('N2 market kill uses new parts and black shards and credits real campaign storage only once',()=>{
 const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const scene=new T.Scene(),market=createMarketEncounter({T,hero:'ghju',scene,stage:()=>7});
 const game=market.game;
 const {useStorage}=prepareM02CampaignCombat(game,'ghju',storage);useStorage();
 market.reset(7);
 const enemy=game.enemies[0];assert.ok(enemy);
 game.damageEnemy(enemy,enemy.hp+999,{x:enemy.x,y:enemy.elevation+enemy.aimHeight,z:enemy.z});
 const [drop]=game.nano.drops;assert.ok(drop?.value>0);
 const fx=createNanoForgeFX(T,{scene});
 Object.assign(game.player,{x:drop.x-3,z:drop.z,elevation:drop.y});
 game.state='playing';fx.update(game,.016);
 assert.ok(fx.stats().shards>=1);assert.ok(fx.stats().fragments>=3);
 Object.assign(game.player,{x:drop.x,z:drop.z,elevation:drop.y});
 updateNanoForge(game,segmentBox);
 assert.equal(readNanoProfile('ghju',storage).balance,drop.value);
 game.time+=NANO_PICKUP_DWELL+.01;
 updateNanoForge(game,segmentBox);updateNanoForge(game,segmentBox);
 assert.equal(readNanoProfile('ghju',storage).balance,drop.value);
 fx.update(game,.016);assert.equal(fx.stats().shards,0);
 fx.dispose();
});
