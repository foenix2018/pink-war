import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import * as N12 from '../dist/m12-layout.js';
import * as N13 from '../dist/m13-layout.js';
import {REFUGE_CAMP,refugeShellColliders} from '../dist/m12-refuge-shell-plan.js';
import {attachRefugeNightObjects,replacedRefugeFurnishing} from '../dist/m12-room-objects.js';
import {attachM13EverydayObjects,planM13EverydayObjects} from '../dist/m13-room-objects.js';

function rendererFixture(root,maxTriangles){
 let count=0,n=0;root.traverse(m=>{
  if(!m.isMesh)return;
  count++;const p=m.geometry.getAttribute('position'),c=m.geometry.getAttribute('color');
  assert.equal(p.count,c.count);assert.ok(p.count>0);
  assert.ok([...p.array].every(Number.isFinite));assert.ok(m.geometry.boundingSphere.radius>0);
  assert.equal(m.material.map,null);n+=p.count/3;
 });
 assert.ok(count>0);assert.ok(n>0&&n<maxTriangles,{n,count});return {count,n};
}
test('N12 includes all four authored AEGIS shelters and the three original civilian refuges',()=>{
 const scene=new T.Scene(), plan=N12.midChapterSpaces(),w=attachRefugeNightObjects(T,scene,plan);
 for(const room of plan.shelters)assert.ok(w.sites.some(s=>s==='Annexe / '+room.room),room.id);
 for(const room of REFUGE_CAMP)assert.ok(w.sites.some(s=>s.startsWith(room.id+' ·')),room.id);
 assert.ok(replacedRefugeFurnishing('cot-base--1'));assert.ok(replacedRefugeFurnishing('supply-case'));
 assert.equal(replacedRefugeFurnishing('rear-window'),false);assert.equal(replacedRefugeFurnishing('open-door-leaf'),false);
 assert.ok(refugeShellColliders().filter(c=>c.kind==='civil-building'&&c.id?.includes('/cot-base')).length>0);
 assert.equal(rendererFixture(scene,7000).count,w.drawCalls);
 w.dispose();assert.equal(scene.children.length,0);
});
test('N13 maps one existing footprint to every room or deck, plus three nonplayable shop supports',()=>{
 const plan=N13.chapterSpaces(),sites=planM13EverydayObjects(plan,N13.DRESS_PROPS);
 const expected=[...plan.rooms,...plan.shelters,...N13.FLOORS,...N13.ANNEXES].map(p=>p.id);
 assert.equal(sites.length,26);assert.equal(new Set(sites.map(p=>p.id)).size,26);
 assert.deepEqual(sites.filter(p=>p.fixture).map(p=>p.id).sort(),expected.sort());
 const colliders=N13.buildCollisions();
 for(const p of sites.filter(p=>p.fixture))assert.ok(colliders.some(c=>c.id?.startsWith(p.fixture)||Math.abs(p.x-c.x)<.001&&Math.abs(p.z-c.z)<.001&&Math.abs(p.y-c.y)<.001),p.id);
});
test('the 12 reworked N13 rooms pass the new mesh audit against actual triangles and original footprint',()=>{
 const scene=new T.Scene(),plan=N13.chapterSpaces(),w=attachM13EverydayObjects(T,scene,plan,N13.DRESS_PROPS,{compact:true});
 assert.equal(w.audit().length,12);assert.ok(w.audit().every(p=>p.triangles>=8),JSON.stringify(w.audit()));
 assert.equal(rendererFixture(scene,13000).count,w.drawCalls);
 assert.ok(w.drawCalls<26);
 w.dispose();assert.equal(scene.children.length,0);
});
