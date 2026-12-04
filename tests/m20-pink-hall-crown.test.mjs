import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS} from '../dist/m20-layout.js';
import {pinkHallCrownPlan,renderPinkHallCrown} from '../dist/m20-pink-hall-crown.js';
const room=ROOMS.find(r=>r.id==='sector-3');

test('PINK chamber roof clears wall openings and existing service stacks; the separation vault is independent',()=>{
 const p=pinkHallCrownPlan(room);
 assert.equal(p.section.length-1,11);
 assert.ok(WALLS.filter(w=>w.id.startsWith('wall-3-')).every(w=>p.base>w.y+w.h));
 assert.ok(p.section.every(([u,h])=>Math.abs(u)<room.w/2&&h<room.height+room.h+2.3&&h>p.base));
 assert.ok(Math.max(...p.section.map(x=>x[1]))>room.height+room.h+2.1);
 assert.ok(p.section.slice(1).every(([x],i)=>x>p.section[i][0]));
 for(const side of [-1,1]){
  const x=side*room.w*.39,i=p.section.findIndex(([u])=>u>=x),[a,b]=p.section.slice(i-1,i+1);
  const surface=a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
  assert.ok(Math.abs(surface-(room.height+room.h+1.15))<.2);
 }
 const vault=ROOMS.find(r=>r.id==='sector-7');
 assert.ok(Math.abs(vault.x-room.x)>(vault.w+room.w)/2);
});

test('one affordable closed crown and fixed trim preserve the existing palette',()=>{
 const root=new T.Group(),mats=Object.fromEntries(['ivory','steel','pinkPanel'].map(k=>[k,new T.MeshStandardMaterial()]));
 const trim=[];
 const r=renderPinkHallCrown(T,root,room,mats,(...a)=>trim.push(a));
 assert.equal(root.children.length,1);assert.equal(r.stats.facets,11);assert.ok(r.stats.triangles<55);
 assert.equal(trim.length,22);assert.ok(trim.every(a=>a[3]==='pinkPanel'));
 const n=root.children[0].geometry.attributes.normal.array;
 for(let i=0;i<n.length;i+=3)assert.ok(Math.hypot(n[i],n[i+1],n[i+2])>.99);
 r.dispose();assert.equal(root.children.length,0);
});
