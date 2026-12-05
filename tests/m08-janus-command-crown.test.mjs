import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {HELIX_BUILDING,FLOORS} from '../dist/m08-layout.js';
import {planM08CommandCrown,attachM08CommandCrown} from '../dist/m08-janus-command-crown.js';
test('the JANUS command room grows from the existing slab and leans over the main façade',()=>{
 const b=HELIX_BUILDING,{sections:s}=planM08CommandCrown(b);
 assert.ok(s[0].every(([x,y,z])=>x>b.x1&&x<b.x2&&y>b.h&&y<b.h+.1&&z<b.z2));
 assert.ok(Math.max(...s[3].map(p=>p[2]))>b.z2+3.0);
 assert.ok(s.flat().every(([,y])=>y>Math.max(...FLOORS.map(f=>f.height))));
});
test('recessed control room has a single glass batch and stays within the mobile mesh budget',()=>{
 const b=HELIX_BUILDING,g=new T.Group(),m=new Proxy({}, {get(o,k){return o[k]??=new T.MeshStandardMaterial()}});
 const p=attachM08CommandCrown(T,g,b,m,{low:true});
 assert.ok(p.panes>=9&&p.triangles<380&&p.batches<10);
 assert.equal(g.children.filter(o=>o.material.transparent).length,1);
 for(const x of g.children)assert.ok(x.geometry.getAttribute('normal').array.every(Number.isFinite));
});
