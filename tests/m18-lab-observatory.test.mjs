import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {ROOMS,WALLS,buildCollisions} from '../dist/m18-layout.js';
import {m18ObservatoryPlan,attachM18LabObservatory} from '../dist/m18-lab-observatory.js';

test('the observation room stays seated on real wall, below slab, away from door',()=>{
 const plans=ROOMS.map(m18ObservatoryPlan).filter(Boolean);
 assert.equal(plans.length,1);
 const [{room:r,section}]=plans;
 const p=section.flat(), points=p.filter(([, ,z])=>z<r.z-r.d/2+.26);
 assert.ok(points.length>0&&points.every(([x,y,z])=>WALLS.some(w=>Math.abs(x-w.x)<w.w/2+.01&&Math.abs(z-w.z)<w.d/2+.01&&y<w.y+w.h)));
 assert.ok(p.every(([x,y,z])=>x>r.x+5&&x<r.x+r.w/2&&y>r.height+3.45&&y<r.height+r.h&&z<r.z-r.d/2+5.0));
});
test('recessed panes are the only transparent mesh, with no change to collisions',()=>{
 const root=new T.Group();
 const M=Object.fromEntries(['blue','pink'].map(k=>[k,new T.MeshBasicMaterial()]));
 const c=JSON.stringify(buildCollisions()),p=attachM18LabObservatory(T,root,ROOMS.find(r=>r.id.endsWith('-5')),M);
 assert.ok(p.stats.panes>=8&&p.stats.triangles<390);assert.equal(p.stats.brackets,2);
 assert.equal(root.children.filter(o=>o.material.transparent).length,1);
 for(const o of root.children)assert.ok(o.geometry.getAttribute('normal').array.every(Number.isFinite));
 assert.equal(JSON.stringify(buildCollisions()),c);
 p.dispose();assert.equal(root.children.length,0);
});
