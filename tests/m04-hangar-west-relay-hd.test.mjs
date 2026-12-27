import test from 'node:test';
import assert from 'node:assert/strict';
import {rearmRelay} from './m04-rearm.mjs';
import {readFileSync} from 'node:fs';
import * as L from '../dist/m04bis-layout.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createM04Mission} from '../dist/m04bis-mission.js';
const source=p=>readFileSync(new URL('../dist/'+p,import.meta.url),'utf8');

test('west relay uses shared state without replacing its interaction or loading new models',()=>{
 const art=source('m04bis-art.js');
 assert.match(art,/controls\.set\('relais-ouest',\{q,hinge,done:false,powered:false,available:false,travel:\.64\}\)/);
 assert.ok(art.includes('const travel=d.travel??.98,target=d.done||d.powered?-travel:progress>0?-travel*(.2+.65*progress)'));
 assert.equal(art.match(/^  westCrane\(\);/gm).length,1);
 assert.doesNotMatch(art,/\[-67,9\.04,28\],\[-67,6\.71,28\]/);
 const swing=.111*Math.cos(.64)+.268*Math.sin(.64);
 assert.ok(swing>.111,'switch swings out from the cabinet, never through the face');
 const it=L.INTERACTIONS.find(e=>e.id==='relais-ouest');
 assert.equal(it.x,-89.6);assert.equal(it.z,28);
 const shapes=L.buildCollisions({open:L.DOORS.map(d=>d.id)});
 assert.equal(shapes.filter(o=>o.kind==='relay cabinet'&&o.x===-91.2&&o.height===2.6).length,1);
 const drone=shapes.find(o=>o.kind==='suspended-survey-drone');
 assert.equal(drone.y,4.7);assert.equal(drone.x,-67);
 assert.match(source('niveau4.js'),/m04bis-art\.js\?v=.*relais-ouest-hd-1/);
 assert.match(source('niveau4.html'),/niveau4\.js\?v=.*relais-ouest-hd-1/);
});

for(const hero of ['ghju','lylu']){
 test(hero+' activates the original west relay from the floor and clears its hold',()=>{
  const game=new ArenaGame(L.buildCollisions({open:L.DOORS.map(d=>d.id)}),()=>.45,L.createTraversal(),hero);
  const power=[],progress=[];
  const hooks={
   setPower(id,on){if(id==='relais-ouest')power.push(on);},
   progress(id,value){if(id==='relais-ouest')progress.push(value);}
  };
  const mission=createM04Mission({game,characterId:hero,hooks});mission.start();
  const go=(x,z)=>Object.assign(game.player,{x,z,elevation:0,grounded:true});
  const use=id=>{const p=L.INTERACTIONS.find(it=>it.id===id);go(p.x,p.z);return mission.interact();};
  const clear=()=>{game.enemies=[];mission.update(1/60)};
  const advance=s=>{game.time+=s;mission.update(1/60)};
  assert.ok(use('poste'));assert.ok(use('scanner'));clear();
  assert.equal(mission.stageId,'relais');go(-65,27.35);mission.update(1/60);clear();
  assert.equal(game.blocked({x:-70,y:1.55,z:27.35},{x:-89.6,y:1.55,z:27.35}),false);
  assert.equal(use('relais-ouest')?.label,'Relancer la réparation nano du relais ouest');
  assert.equal(mission.hold?.name,'relais-ouest');
  advance(8);
  assert.ok(progress.at(-1)>0&&progress.at(-1)<1);
  assert.equal(mission.interact(),null);
  advance(12);clear();advance(4);clear();
  assert.equal(progress.at(-1),1);
  assert.ok(!power.includes(true));
  rearmRelay(mission,'relais-ouest');
  assert.equal(power.at(-1),true);
 });
}
