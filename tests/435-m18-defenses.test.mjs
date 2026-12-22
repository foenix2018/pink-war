import test from 'node:test';
import assert from 'node:assert/strict';
import {ArenaGame} from '../dist/game-logic.js';
import * as L from '../dist/m18bis-campaign-layout.js';
import {createM18Mission} from '../dist/m18-mission.js';

const partie=()=>{const g=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal());g.nextWave=Infinity;g.toSpawn=0;g.state='playing';return g;};
test('les renforts arrivent au puits, aux ancrages et au laboratoire sans erreur (plantage corrigé le 22 décembre)',()=>{
 for(const id of ['s5-0','arena','s6-2','s7-0','truth','s7-2']){
  const g=partie();g.mode='campaign';g.campaignArrivalPolicy=true;
  const i=L.STAGES.findIndex(s=>s.id===id),m=createM18Mission({game:g,layout:L,syncRound:L.syncRound,campaign:true,storage:{getItem:()=>JSON.stringify({version:1,stage:i,done:L.STAGES.slice(0,i).map(s=>s.id),reads:[]}),setItem(){},removeItem(){}}});
  m.start({resume:true});g.mode='campaign';g.campaignArrivalPolicy=true;assert.equal(m.stageId,id);
  const f=L.INTERACTIONS[i].face;Object.assign(g.player,{x:f.x,z:f.z,elevation:L.groundSample(f.x,f.z),hp:1e6});
  let vus=0;for(let k=0;k<240;k++){g.step(1/30,{});m.update();g.player.hp=1e6;vus=Math.max(vus,g.enemies.length);}
  assert.ok(vus>=L.ENCOUNTERS[id].length,`${id} : ${vus} ennemis`);
 }
});
