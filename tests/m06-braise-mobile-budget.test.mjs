import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {compactBraiseBake,braiseSectorVisible} from '../dist/m06-braise.js';
import {createM06FixtureViewBudget} from '../dist/m06-fixture-view-budget.js';
test('Braise mobile room exit is hysteretic, player and third-person camera are both included',()=>{
 const r={x1:0,x2:20,z1:0,z2:20},options={mobile:true};
 assert.equal(braiseSectorVisible(r,{x:53,z:5},false,options),false);
 assert.equal(braiseSectorVisible(r,{x:53,z:5},true,options),true);
 assert.equal(braiseSectorVisible(r,{x:70,z:5},false,options,{x:21,z:5}),true);
 assert.equal(braiseSectorVisible(r,{x:70,z:5},true,options),false);
});
test('baked-light resampling reduces only image resolution, preserves material and colour settings',()=>{
 const image={width:1600,height:1600},tex={image,channel:1,colorSpace:'srgb'};let draw=[];
 const fake={getContext:()=>({drawImage:(...v)=>draw=v})};
 assert.equal(compactBraiseBake(tex,1024,()=>fake),true);
 assert.equal(tex.image.width,1024);assert.equal(tex.image.height,1024);
 assert.equal(tex.channel,1);assert.equal(tex.colorSpace,'srgb');assert.equal(tex.needsUpdate,true);
 assert.equal(draw[0],image);assert.equal(compactBraiseBake(tex,1024,()=>fake),false);
});
test('fixed architecture instance culling is renderer-only and restores full source without stale bounds',()=>{
 const root=new T.Group(),g=new T.BoxGeometry(1,1,1,10,10,10),m=new T.MeshStandardMaterial(),o=new T.InstancedMesh(g,m,20);root.add(o);o.userData.m06FixedBatch=true;
 for(let i=0;i<20;i++)o.setMatrixAt(i,new T.Matrix4().makeTranslation(i%2?100:-2,0,-10));
 const orig=o.instanceMatrix,budget=createM06FixtureViewBudget(T,root),cam=new T.PerspectiveCamera(70,2,.05,300);cam.updateMatrixWorld(true);
 budget.update(cam);assert.equal(o.count,10);assert.notEqual(o.instanceMatrix,orig);
 budget.restoreFixed();assert.equal(o.count,20);assert.equal(o.instanceMatrix,orig);
 budget.update(cam);assert.equal(o.count,10);
 budget.restore();assert.equal(o.count,20);assert.equal(o.instanceMatrix,orig);
});
test('a GPU restart restores the existing checkpoint for the same hero without changing the normal start',async()=>{
 const {ArenaGame}=await import('../dist/game-logic.js'),L=await import('../dist/m06-layout.js');
 const {createM06Mission}=await import('../dist/m06-mission.js');
 const make=hero=>{const baseCollisions=L.buildCollisions(),game=new ArenaGame(baseCollisions,()=>.5,L.createTraversal(),hero),mission=createM06Mission({game,characterId:hero,baseCollisions});return {game,mission};};
 const original=make('lylu');original.mission.start();original.game.player.x=-52;original.game.player.z=70;original.game.enemies=[];original.mission.update();
 const saved=original.mission.exportGpuCheckpoint(),next=make('lylu');
 assert.equal(next.mission.restoreGpuCheckpoint(saved),true);assert.equal(next.mission.stage,original.mission.stage);
 assert.equal(next.game.player.x,L.STAGES[saved.stage].checkpoint.x);assert.deepEqual(next.mission.opened,saved.opened);
 assert.equal(make('ghju').mission.restoreGpuCheckpoint(saved),false);
 next.mission.start();assert.equal(next.mission.stage,0);
});
test('only a whole static batch geometrically behind an actual opaque wall can be hidden',async()=>{
 const {opaqueFoundryWallCovers}=await import('../dist/m06-foundry-equipment.js');
 const w={kind:'wall',look:'brick',x:0,z:0,hx:10,hz:.2,y:0,height:14};
 const box={min:{x:-1,y:0,z:-8},max:{x:1,y:3,z:-7}};
 assert.equal(opaqueFoundryWallCovers(box,{x:0,y:2,z:5},w),true);
 assert.equal(opaqueFoundryWallCovers(box,{x:30,y:2,z:5},w),false);
 assert.equal(opaqueFoundryWallCovers(box,{x:0,y:20,z:5},w),false);
 assert.equal(opaqueFoundryWallCovers(box,{x:0,y:2,z:5},{...w,look:'fence'}),false);
});
