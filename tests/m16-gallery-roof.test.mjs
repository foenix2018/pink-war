import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS} from '../dist/m16-layout.js';
import {memoryRoofPlan,memoryRoofCollisions,attachMemoryRoof} from '../dist/m16-gallery-roof.js';
const room=ROOMS.find(r=>r.id==='memory');
test('the two roof bearings follow the walls; each roof slope has matching physics',()=>{
 const {profile,steps,base}=memoryRoofPlan(room);
 assert.deepEqual(profile[0],[room.x-room.w/2,base]);assert.deepEqual(profile.at(-1),[room.x+room.w/2,base]);
 const all=memoryRoofCollisions(room),cs=all.filter(p=>p.kind==='toiture des mémoires');assert.equal(cs.length,7);
 assert.ok(all.filter(p=>p.kind==='linteau des mémoires').every(p=>Math.abs(p.y-room.height-4.4)<1e-8 && p.y+p.height===base));
 assert.ok(cs.every((c,i)=>Math.abs((c.y+c.height+c.slope*(profile[i+1][0]-c.x))-profile[i+1][1])<1e-8));
 assert.equal(steps[0],room.z-room.d/2);
});
test('the daylight belt is real geometry, with no added lower decoration or lights',()=>{
 const mats=Object.fromEntries(['steel','concrete'].map(k=>[k,new T.MeshStandardMaterial()]));
 const meshes=[],b=[];
 const r=attachMemoryRoof(T,room,{mats,beam:(...v)=>b.push(v),mesh:(g,m)=>{const o=new T.Mesh(g,m);meshes.push(o);return o;},compact:true});
 assert.equal(r.panels,12);assert.ok(r.batches<=3);
 assert.ok(b.every(([a,B])=>Math.min(a[1],B[1])>room.height+9));
 assert.ok(meshes.every(o=>o.geometry.attributes.position.array.every(Number.isFinite)));
});
