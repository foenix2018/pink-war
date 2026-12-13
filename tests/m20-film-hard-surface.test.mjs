import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {MORNING_ROOF} from '../dist/m20-morning-roof.js?v=hd-1';
import {dawnBuildingPlan} from '../dist/m20-dawn-buildings.js';
import {facadePose} from '../dist/m20-morning-facades.js?v=hd-1';
import {rooftopMachineLayout,mountRoofMachines,filmFacadeServiceBays,createReconstructionLinks} from '../dist/m20-film-hard-surface.js';

function materials(names){return Object.fromEntries(names.map(name=>[name,new T.MeshStandardMaterial({name})]));}

test('two useful machines rest on the real roof, clear of the actors, in a few material batches',()=>{
 const scene=new T.Scene(),mats=materials(['coat','steel','shade','worn','aluminum','black','copper']);
 const built=mountRoofMachines(T,scene,{compact:true,mats});
 assert.equal(built.units,2);
 assert.ok(built.batches<=7&&built.pieces>=65&&built.pieces<180);
 assert.equal(new Set(rooftopMachineLayout().map(p=>p.kind)).size,2);
 for(const mesh of scene.children[0].children){
  const n=mesh.geometry.attributes.position;
  for(let i=0;i<n.count;i++){
   assert.ok(Math.abs(n.getX(i))>3.62&&n.getX(i)>=MORNING_ROOF.x0&&n.getX(i)<=MORNING_ROOF.x1);
   assert.ok(n.getY(i)>=.044&&n.getY(i)<1.02);
   assert.ok(n.getZ(i)>=MORNING_ROOF.z0&&n.getZ(i)<=MORNING_ROOF.z1);
  }
 }
 built.dispose();assert.equal(scene.children.length,0);
});

test('each Vesper service bay is mounted on the existing sloped facade, not floating',()=>{
 const {at}=dawnBuildingPlan(24,-20,-50,13,12,24),ops=[];
 const n=filmFacadeServiceBays({row:1,col:6,i:24},at,24,6,facadePose,(m,p)=>ops.push([m,p]));
 assert.ok(n>=55);
 for(const [m,p] of ops){
  assert.ok(['trim','glass','joint','metal','light'].includes(m));
  const edge=at(p.pos[1]).z+at(p.pos[1]).d*.5;
  assert.ok(p.pos[2]+p.scale[2]*.49>edge&&p.pos[2]-p.scale[2]*.49<edge);
 }
 assert.equal(filmFacadeServiceBays({row:4,col:6,i:24},at,24,6,facadePose,()=>assert.fail()),0);
});

test('two remeshed yokes follow the original pivots without changing the lens path',()=>{
 const t=new T.Group(),m=materials(['shell','dark','inset','plate','polish']);
 const r=createReconstructionLinks(T,t,m);
 assert.equal(t.children.length,2);
 assert.ok(r.pieces.length>=8&&r.pieces.length<=10);
 for(const el of [new T.Vector3(-.2,2.4,.4),new T.Vector3(-.6,2.3,.07)]){
  const a=new T.Vector3(-.77,3.46,-.57),c=new T.Vector3(.05,1.81,.69);
  r.update(a,el,c);
  t.updateMatrixWorld(true);
  for(const [i,p,q] of [[0,a,el],[1,el,c]]){
   const o=t.children[i];
   assert.ok(o.localToWorld(new T.Vector3(0,-.5,0)).distanceTo(p)<1e-8);
   assert.ok(o.localToWorld(new T.Vector3(0,.5,0)).distanceTo(q)<1e-8);
  }
 }
 for(const g of r.pieces)g.dispose();
});
