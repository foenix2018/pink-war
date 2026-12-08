import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame} from '../dist/game-logic.js';
import {createObjectiveStation} from '../dist/physical-objectives.js';
import {resolveControl} from '../dist/world-controls-audio.js';
import {campaignFieldDocument,campaignFieldObjective} from '../dist/campaign-field-objectives.js';
import {automaticStage,stageCycleSeconds} from '../dist/campaign-zone-progression.js';
import {createSentinelHall,SENTINEL_HALL,HALL_GATE_APPROACH,HALL_STATIC} from '../dist/m19bis-sentinel-plan.js';

const load=async n=>import('../dist/'+(n===1?'m01-extension':n===2?'m02-extension':n===5?'ligne9':'m'+String(n).padStart(2,'0'))+'-layout.js');
test('the 20 layouts retain IDs and resolve replacements as documents and physical loot, not switches',async()=>{
 let clues=0,objects=0;
 for(let n=1;n<=20;n++){
  const L=await load(n);assert.ok(L.INTERACTIONS.length>=4);
  for(const it of L.INTERACTIONS){
   const f=campaignFieldObjective(n,it.id);if(!f)continue;
   assert.equal(it.fieldMode,f.mode,it.id);assert.equal(resolveControl(it,L),null,it.id);
   if(f.mode==='approach')continue;
   assert.equal(automaticStage(n,it.id),false);
   const scene=new T.Scene(),render=createObjectiveStation(T,scene,it,{chapter:n,low:true});
   const isItem=f.mode==='item',item=render.root.getObjectByName(isItem?'Objet à prendre':'Document à lire');
   assert.ok(item?.children.length>0&&item.visible,it.id);assert.equal(render.lamp,null);
   render.setState(true);assert.equal(item.visible,!isItem,it.id);
   render.setState(false);assert.ok(item.visible,it.id);
   if(isItem)objects++;else{clues++;const page=campaignFieldDocument(n,it.id);assert.ok(page?.title&&page.lines[0].length>35,it.id);}
  }
 }
 assert.ok(clues>=10&&objects>=10);
});
test('N13 evidence advances without a timer and is still guarded before recovery',async()=>{
 const L=await load(13),{createM13Mission}=await import('../dist/m13-mission.js');
 const game=new ArenaGame([],()=>.5,{...L.createTraversal(),navigation:null},'ghju');
 game.replaceObstacles=colliders=>{game.obstacles=colliders;};
 const it=L.INTERACTIONS.find(i=>i.id==='bio-scan'),stage=L.INTERACTIONS.indexOf(it);
 const saved={version:1,stage,done:L.INTERACTIONS.slice(0,stage).map(a=>a.id)};
 const storage={getItem:()=>JSON.stringify(saved),setItem(){},removeItem(){}};
 const m=createM13Mission({game,storage});m.start({resume:true});
 Object.assign(game.player,{x:it.x,z:it.z,elevation:it.y,grounded:true});
 m.update();const authored=L.ENCOUNTERS[it.id]?.length??0;
 if(authored){assert.ok(m.alive(it.id)>0);assert.equal(m.interact(),null);game.enemies=[];}
 assert.equal(m.interact()?.fieldMode,'document');assert.equal(stageCycleSeconds(13,it.id,20),0);assert.equal(m.hold,null);
 m.update();assert.ok(m.done.includes(it.id));assert.equal(m.stage,stage+1);
});
test('the real controls at the finale and the automatic SE19 gate preserve their physical guards',async()=>{
 const L=await load(20);
 for(const id of ['s1-1','s2-0','s6-2','truth','s7-2']){
  assert.equal(automaticStage(20,id),false);
  assert.ok(resolveControl(L.INTERACTIONS.find(x=>x.id===id),L),id);
 }
 const hall=createSentinelHall(),game={player:{x:HALL_GATE_APPROACH.x,z:HALL_GATE_APPROACH.z,elevation:SENTINEL_HALL.y+2},enemies:[]};
 const off={turret:{active:false},camera:{active:false}};
 assert.equal(hall.openOnApproach(game,off),false);game.player.elevation-=2;
 assert.equal(hall.openOnApproach(game,off),false,'no opening before encounter boots');
 assert.ok(!HALL_STATIC.some(o=>o.id==='pupitre-sentinelle'));
});
