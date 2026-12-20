import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {nextM01Transition} from '../dist/m01-transition-work.js';
import {prepareM01Transition,createFieldEncounter,m01BattleBlueprintStats} from '../dist/m01bis-defense-play.js';
import {fieldRoster} from '../dist/m01bis-field-data.js';
import {fieldAttackSize} from '../dist/campaign-wave-rhythm.js';

test('the approach selects the next uncleared encounter without advancing the stage',()=>{
 assert.equal(nextM01Transition(5,new Set()),null);
 assert.equal(nextM01Transition(7,new Set()),8);
 assert.equal(nextM01Transition(8,new Set([8])),10);
 assert.equal(nextM01Transition(9,new Set([8])),10);
 assert.equal(nextM01Transition(10,new Set([10])),12);
 assert.equal(nextM01Transition(21,new Set()),22);
 assert.equal(nextM01Transition(23,new Set()),null);
});

test('Annex boundary uses prepared models and a non-shared collision copy',()=>{
 const scene=new T.Scene(),hero='ghju',stage=10; const count=fieldAttackSize(fieldRoster(stage).length);
 const before=m01BattleBlueprintStats();
 for(let i=0;i<count;i++)assert.equal(prepareM01Transition({T,scene,stage}),1);
 assert.equal(prepareM01Transition({T,scene,stage}),0);
 assert.equal(scene.children.length,0);
 const after=m01BattleBlueprintStats();assert.equal(after.built-before.built,1);
 const fight=createFieldEncounter(stage,{T,scene,hero,prewarm:false});
 assert.equal(m01BattleBlueprintStats().built,after.built);
 fight.start();fight.update({x:28,z:-53.9,yaw:0},.016,false,()=>assert.fail('idle aim must not run'));
 assert.equal(fight.game.enemies.length,count);
 assert.equal(fight.visualStats().liveBuilt,0);
 const first=fight.game.obstacles[0].x;fight.game.obstacles[0].x+=40;
 const separate=createFieldEncounter(stage,{T,scene,hero,prewarm:false});
 assert.equal(separate.game.obstacles[0].x,first);
 const fallback=createFieldEncounter(stage,{T,scene:new T.Scene(),hero,prewarm:false});
 fallback.start();fallback.update({x:28,z:-53.9,yaw:0},.016,false,()=>assert.fail('idle'));
 assert.equal(fallback.visualStats().liveBuilt,count);
 assert.deepEqual(fallback.game.enemies.map(e=>e.form),fight.game.enemies.map(e=>e.form));
});
