import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {m06CastingLadleProfile,attachM06CastingLadle} from '../dist/m06-casting-ladle.js';
import {FLOORS} from '../dist/m06-layout.js';

test('the ladle has an open lined cavity, tapered foot and overhead clearance',()=>{
 const p=m06CastingLadleProfile();
 assert.ok(p[0][1]<p[6][1]);
 assert.ok(p[6][1]>p[8][1]&&p[8][0]>p[10][0]);
 // Existing bridge mounting y10.75 with the pocket 3m below.
 const x=16,z=22,y=7.75+p[0][0];
 assert.ok(y>6);
 assert.ok(!FLOORS.some(f=>x>=f.x1&&x<=f.x2&&z>=f.z1&&z<=f.z2));
});
test('all thirteen links share geometry and the shell stays within 520 triangles on low',()=>{
 const M=Object.fromEntries(['steel','dark','refractory','oxidised','soot','plate'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),s=attachM06CastingLadle(T,root,M,{low:true});
 const links=root.children.find(o=>o.isInstancedMesh);
 assert.equal(links.count,13);assert.ok(s.batches<=5&&s.triangles<=520);
 const m=new T.Matrix4(),n=new T.Matrix4();links.getMatrixAt(0,m);links.getMatrixAt(1,n);
 assert.notDeepEqual(m.toArray().slice(0,12),n.toArray().slice(0,12));
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
});
