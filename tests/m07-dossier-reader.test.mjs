import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ArenaGame,moveInArena} from '../dist/game-logic.js';
import {createM07Mission} from '../dist/m07-mission.js';
import {createObjectiveStation} from '../dist/physical-objectives.js';
import {m07ClinicDoorState} from '../dist/m07-clinic-finish.js';
import {MEDICAL_BAY as BAY,M07_DOSSIER_READER as R,m07DossierReachable} from '../dist/m07-medical-bay-spec.js';
import {INTERACTIONS,buildCollisions,createTraversal} from '../dist/m07-layout.js';

test('dossier reader has wall contact, stays above the floor, and clears the transfer aisle',()=>{
 const scene=new T.Scene();
 const s=createObjectiveStation(T,scene,{...R,log:'dossier',id:'doc-dossier',kind:'data',mount:true,y:3.8},{chapter:7,low:true});
 s.root.scale.z=.62;
 scene.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(s.root);
 assert.ok(b.max.x>=BAY.x2-.066&&b.max.x<=BAY.x2+.10);
 assert.ok(b.min.x>BAY.x2-.7&&b.min.y>4.5);
 assert.ok(b.max.z<BAY.z2-.65);
});
test('the original dossier is reachable inside without the old freestanding console or a through-wall prompt',()=>{
 const door=m07ClinicDoorState(3.8);
 const world=buildCollisions(),g=new ArenaGame(world,()=>.46,createTraversal(),'ghju');
 const m=createM07Mission({game:g,extraObstacles:door.boxes});m.start();g.state='playing';
 const it=INTERACTIONS.find(x=>x.id==='doc-dossier');
 assert.equal(it.log,'dossier');
 const place=(x,z)=>Object.assign(g.player,{x,z,elevation:g.surfaceHeight(x,z)});
 place(75,-6.5);assert.equal(m.nearInteraction(),null);
 place(BAY.x2+.08,it.z);assert.equal(m.nearInteraction(),null);
 place(75.8,-7.95);assert.equal(m.nearInteraction(),null);
 place(75.95,-7.04);
 for(let i=0;i<60;i++)door.update(1/60,g.player);
 moveInArena(g.player,0,it.z-g.player.z,.55,g.obstacles);
 assert.ok(g.player.z<-8.8,'entrance remains clear');
 assert.ok(m07DossierReachable(g.player.x,g.player.z));
 assert.equal(m.interact()?.id,'doc-dossier');assert.ok(m.reads.includes('dossier'));
});
