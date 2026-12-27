import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M13_REC03_SITE as site} from '../dist/m13-rec03-site.js';
import {createCampaignRec03} from '../dist/campaign-rec03.js';
import {ANNEX_PROPS,OBJECTIVE_STATIONS,createTraversal} from '../dist/m13-layout.js';

test('approved REC03 hangs against the existing cabinet and leaves both consoles untouched',()=>{
 const cabinet=ANNEX_PROPS.find(p=>p.id==='security-cab--1');
 assert.equal(site.x,cabinet.x);
 assert.ok(Math.abs(site.z-(cabinet.z+cabinet.d/2)-1.29*site.scale)<.02);
 assert.equal(createTraversal().height(site.x,site.z),14);
 assert.ok(OBJECTIVE_STATIONS.filter(p=>p.id.startsWith('security')).every(p=>Math.hypot(p.x-site.x,p.z-site.z)>4));
});

test('REC03 is a passive detector that stops on circuit cut or destruction',()=>{
 const rec=createCampaignRec03(T,new T.Scene(),site);
 const game={time:1,player:{x:site.x,z:site.z+2,elevation:14},blocked:()=>false,event:()=>{}};
 rec.update(game,{active:true});assert.equal(rec.snapshot().revealed,true);assert.ok(rec.snapshot().batches<=6);
 rec.update(game,{active:true,neutralized:true});assert.equal(rec.snapshot().network,false);assert.equal(rec.snapshot().health,2);
 for(let i=0;i<2;i++){assert.ok(rec.hitbox({x:site.x,y:15.3,z:site.z+2},{x:site.x,y:15.3,z:site.z},1));rec.impact(game);}
 rec.update(game,{active:true});assert.equal(rec.snapshot().health,0);assert.equal(rec.snapshot().revealed,false);
 assert.equal(rec.hitbox({x:site.x,y:15.3,z:site.z+2},{x:site.x,y:15.3,z:site.z},1),null);
 rec.dispose();
});

import {ArenaGame} from '../dist/game-logic.js';
import {createM13Mission} from '../dist/m13-mission.js';
import * as L from '../dist/m13-layout.js';
import {automaticStage} from '../dist/campaign-zone-progression.js';

for(const characterId of ['lylu','ghju'])test('REC-03 '+characterId+' : état au dernier checkpoint, retour et nouvelle partie',()=>{
 const game=new ArenaGame(L.buildCollisions(),()=>.5,L.createTraversal(),characterId);
 const map=new Map(),storage={getItem:k=>map.get(k),setItem:(k,v)=>map.set(k,v),removeItem:k=>map.delete(k)};
 const opts={game,characterId,storage,campaign:true};let m=createM13Mission(opts);m.start();
 const advance=it=>{
  Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y,grounded:true});m.update();game.enemies=[];
  if(m.stageId===it.id){if(automaticStage(13,it.id))m.update();else assert.ok(m.interact(),it.id);}
  for(let i=0;i<6&&m.stageId===it.id;i++){game.time+=100;game.enemies=[];m.update();}
  assert.notEqual(m.stageId,it.id);
 };
 // Reach the actual stage hosting the wall-mounted REC-03.
 for(const it of L.INTERACTIONS){if(it.id==='security')break;advance(it);}
 assert.equal(m.stageId,'security');
 const sensor=createCampaignRec03(T,new T.Scene(),site);
 const fire=()=>{Object.assign(game.player,{x:site.x,z:site.z+2,elevation:14,grounded:true});sensor.update(game,{active:true});assert.ok(sensor.hitbox({x:site.x,y:15.3,z:site.z+2},{x:site.x,y:15.3,z:site.z},1));m.recordRec03Impact(sensor.impact(game));};
 fire();m.restoreCheckpoint();assert.equal(m.rec03Health,2,'a retry discards uncheckpointed damage');
 sensor.reset(m.rec03Health);fire();fire();assert.equal(m.rec03Health,0);sensor.dispose();
 advance(L.INTERACTIONS.find(it=>it.id==='security'));
 m.restoreCheckpoint();assert.equal(m.rec03Health,0);
 m=createM13Mission(opts);m.start({resume:true});assert.equal(m.rec03Health,0,'destroyed optic remains destroyed after reload');
 const rec=createCampaignRec03(T,new T.Scene(),site);rec.reset(m.rec03Health);
 assert.equal(rec.snapshot().health,0);rec.update({time:10,player:{x:site.x,z:site.z+2,elevation:14},blocked:()=>false},{active:true});
 assert.equal(rec.snapshot().network,false);assert.equal(rec.snapshot().revealed,false);
 assert.equal(rec.hitbox({x:site.x,y:15.3,z:site.z+2},{x:site.x,y:15.3,z:site.z},1),null);
 rec.dispose();m.start();assert.equal(m.rec03Health,2,'new campaign restores the authored model');
});
