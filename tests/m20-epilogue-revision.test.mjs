import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.module.min.js';
import {morningCraneFootings,morningRepairAnchors,renderMorningRepairs,renderDawnServiceGarden} from '../dist/m20-morning-repair.js';
import {attachMorningContacts} from '../dist/m20-morning-contact.js';
import {attachPixelFloor,postCreditFloorGrade,renderPixelPlantroom} from '../dist/m20-pixels-surface.js';
import {getShadowMode,setShadowMode} from '../dist/shadow-options.js';

test('city work platforms are tied to the visible building façade and its ground',()=>{
 const b={x:1,z:-23,w:13,d:10,top:11,at:y=>({x:1+.018*y,z:-23+.04*y,w:13,d:10})};
 const [p]=morningRepairAnchors([b]);
 assert.equal(p.base,-36.43);
 for(const r of p.levels){assert.ok(r.y<p.top);assert.equal(r.z,b.at(r.y).z+5);}
 const limb=[],count=renderMorningRepairs([b],{box(){},beam:(mat,...a)=>limb.push(a),mat:{}});
 assert.equal(count.sites,1);assert.equal(count.rows,p.levels.length);assert.equal(count.ties,p.levels.length*2);
 assert.ok(limb.some(([[,,z],[,y]])=>Number.isFinite(z)&&y>0));assert.ok(limb.some(([[,y]])=>y<=p.base));
});
test('crane footings find clear ground and the terrace greenery stays beyond the pedestrians',()=>{
 const buildings=[{x:0,z:0,w:8,d:6},{x:11,z:1,w:6,d:7}];
 const picks=morningCraneFootings(buildings,[[0,0,20,12],[12,8,31,16]]);
 assert.equal(picks.length,2);
 assert.ok(picks.every(([x,z])=>buildings.every(b=>Math.abs(x-b.x)>b.w*.5+2.10||Math.abs(z-b.z)>b.d*.5+2.10)));
 const leaves=[];
 const count=renderDawnServiceGarden({box(){},beam:(m,a,b)=>leaves.push(a,b),mat:{},compact:true});
 assert.equal(count,58);assert.ok(leaves.every(([,y,z])=>y>-4.8&&z<-17.52));
});
test('the cinematic contacts honor shadow options and fade out by twenty metres',()=>{
 const previous=getShadowMode(),root=new T.Scene(),camera=new T.PerspectiveCamera();
 const contacts=attachMorningContacts(T,root),actor=new T.Group();actor.position.set(1,.071,0);
 try{
  setShadowMode('realistic');contacts.update(camera,[{model:{root:actor}}]);
  const m=root.children[0];assert.equal(m.visible,true);assert.ok(m.material.opacity>.55);
  setShadowMode('soft');contacts.update(camera,[{model:{root:actor}}]);assert.ok(m.material.opacity<.45);
  setShadowMode('off');contacts.update(camera,[{model:{root:actor}}]);assert.equal(m.visible,false);
  setShadowMode('realistic');camera.position.set(21,0,0);contacts.update(camera,[{model:{root:actor}}]);assert.equal(m.visible,false);
 }finally{setShadowMode(previous);contacts.dispose();}
 assert.equal(root.children.length,0);
});
test('post-credit technical surface is flush and the vent trim is ceiling-mounted',()=>{
 const a=new T.Group(),floor=attachPixelFloor(T,a,{z:5.05,w:3.43,d:7.63,compact:true});
 assert.equal(a.children[0].position.y,-.003);
 const samples=[postCreditFloorGrade(0,3).value,postCreditFloorGrade(1.6,3).value];
 assert.ok(samples[0]>samples[1]);assert.ok(a.children[0].material.roughnessMap);
 const boxes=[];
 const r=renderPixelPlantroom(1,2,{box:(...a)=>boxes.push(a),rail(){},mat:{},compact:true});
 assert.equal(r.plenumPanels,4);
 assert.ok(boxes.filter(p=>p[0]===2).every(p=>p[3]>3.1));
 floor.dispose();assert.equal(a.children.length,0);
});
