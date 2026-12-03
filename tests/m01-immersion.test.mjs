import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LEVEL1_STORY,createLevel1Story,storyMount} from '../dist/level1-story.js';
import {createCampaignCeilings} from '../dist/m01-ceilings.js';
import {M01_CEILING_ROOMS} from '../dist/m01-ceiling-layout.js';

test('M01 narrative placards are scaled to their supports without moving story beats',()=>{
 const material=new T.MeshStandardMaterial(),maps=Object.fromEntries(['steel','rust','dark','plaster'].map(n=>[n,material]));
 const story=createLevel1Story(T,new T.Group(),maps,{quality:'low'});
 const expected=[[-6.5,68],[8.2,39],[-24,20],[5,-8]];
 for(const [i,p] of LEVEL1_STORY.beats.entries()){
  assert.deepEqual([p.x,p.z],expected[i]);
  const m=storyMount(p.id), collider=story.colliders.find(x=>x.story==='warning-board-'+p.id);
  assert.ok(m.w<1.8&&m.h<.50&&m.y>=1.30);
  assert.equal(collider.x,m.x);assert.equal(collider.z,m.z);assert.equal(collider.height,m.h);
 }
 story.dispose();material.dispose();
});
test('M01 workshop and triage share no new real light draw calls or headroom changes',()=>{
 const material=new T.MeshStandardMaterial(),maps=Object.fromEntries(['concrete','steel','rust','dark','plaster'].map(n=>[n,material]));
 const root=new T.Group(),ceil=createCampaignCeilings(T,root,maps,{quality:'low'});
 const c=ceil.stats();assert.equal(c.rooms,5);assert.ok(c.fixtures>=20);
 assert.equal(c.laboratoryPanels,16);assert.equal(c.laboratoryOutlets,3);
 assert.ok(M01_CEILING_ROOMS.every(r=>r.y>3&&r.roofY>r.y));
 assert.equal(ceil.root.children.some(o=>o.isLight),false);
 ceil.dispose();assert.equal(root.children.length,0);material.dispose();
});

test('two skylights are real openings with glass at the exterior plane, not backed by a ceiling',async()=>{
 const {ARCHIVES_SKYLIGHTS,archivesHallRoof,extensionObstacles,ROOMS}=await import('../dist/m01-extension-layout.js');
 const roof=archivesHallRoof(), r=ROOMS.find(a=>a.id==='hall'), holes=ARCHIVES_SKYLIGHTS, obs=extensionObstacles();
 const hits=(o,x,z)=>x>o.x1&&x<o.x2&&z>o.z1&&z<o.z2;
 assert.equal(holes.length,2);
 assert.ok(Math.abs(roof.reduce((n,p)=>n+(p.x2-p.x1)*(p.z2-p.z1),0)+holes.reduce((n,p)=>n+p.w*p.d,0)-(r.x2-r.x1)*(r.z2-r.z1))<.00001);
 for(const p of holes){
  assert.ok(!roof.some(c=>hits(c,p.x,p.z)));
  assert.ok(obs.some(c=>c.kind==='skylight-glazing'&&c.x===p.x&&c.z===p.z&&c.y>=r.ceiling+.3));
  assert.ok(!obs.some(c=>c.kind==='hall-roof'&&Math.abs(c.x-p.x)<c.hx&&Math.abs(c.z-p.z)<c.hz));
 }
});
