import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {M10_ARCADE_PROFILE,addM10ColonnadeProfile} from '../dist/m10-colonnade-profile.js';
import {buildCollisions} from '../dist/m10-layout.js';

test('folded shelter sits on the existing slab over its original seven columns',()=>{
 const p=M10_ARCADE_PROFILE,bounds={x1:-40.2,x2:-30.8,z1:14,z2:54,top:6.05},columns=buildCollisions().filter(o=>o.kind==='column'&&o.x===-31);
 assert.equal(columns.length,7);
 assert.ok(p.base<bounds.top&&p.base>bounds.top-.02);
 assert.ok(p.cross.every(([x,h],i)=>x>bounds.x1&&x<bounds.x2&&h>=0&&(!i||x>p.cross[i-1][0])));
 assert.ok(p.runs.every(([z,h],i)=>z>bounds.z1&&z<bounds.z2&&h>0&&(!i||z>p.runs[i-1][0])));
 for(const c of columns){assert.ok(c.z>p.z1&&c.z<p.z2&&c.height<p.base);}
});
test('ceramic and steel profiles have continuous batched roof faces and clean disposal',()=>{
 const root=new T.Group(),M={white:new T.MeshStandardMaterial(),metal:new T.MeshStandardMaterial()},bounds=JSON.stringify(buildCollisions()),roof=addM10ColonnadeProfile(T,root,M),stats=roof.stats();
 assert.equal(stats.batches,2);
 assert.ok(stats.triangles>=188&&stats.triangles<225);
 const group=root.children[0];for(const m of group.children){
  const n=m.geometry.attributes.normal.array;
  for(let i=0;i<n.length;i+=3)assert.ok(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<1e-4);
 }
 let n=0;for(const m of group.children)m.geometry.addEventListener('dispose',()=>n++);
 roof.dispose();assert.equal(n,2);assert.equal(root.children.length,0);
 assert.equal(JSON.stringify(buildCollisions()),bounds);
});
