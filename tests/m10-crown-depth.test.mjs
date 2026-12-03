import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {AREAS,DOORS,buildCollisions,walkSurfaces} from '../dist/m10-layout.js';
import {HELIX_PHOTO,HELIX_DEPTH_TOWERS,buildCrownDepth,crownDrainPlan,crownFacadePlan} from '../dist/m10-crown-depth.js';
import * as T from '../dist/vendor/three.webgpu.min.js';
test('rewritten HELIX city has six entirely off-map towers and a compact photograph',()=>{
 for(const t of HELIX_DEPTH_TOWERS){
  const clearance=Math.hypot(t.hx,t.hz)+.5;
  assert.ok(AREAS.every(a=>t.x-clearance>a.x2||t.x+clearance<a.x1||t.z-clearance>a.z2||t.z+clearance<a.z1));
 }
 const f=readFileSync(new URL('../dist/'+HELIX_PHOTO.slice(2),import.meta.url));
 assert.equal(f.toString('ascii',8,12),'WEBP');assert.ok(f.length>4000&&f.length<36000);
});
test('all facade bays are constrained to their wall, avoiding the entrance opening',()=>{
 const walls=buildCollisions({open:DOORS.map(d=>d.id)});
 for(const p of crownFacadePlan({low:true})){
  const [a,b]=[p.point(-p.width*.48,0),p.point(p.width*.48,0)];
  assert.ok(walls.some(o=>o.kind===p.wall&&[a,b].every(([x,z])=>Math.abs(x-o.x)<o.hx&&Math.abs(z-o.z)<o.hz)));
  if(p.wall==='filter-wall'||p.wall==='glass-wall')assert.ok([a,b].every(([x])=>Math.abs(x)>4));
 }
});
test('grouped HELIX detail preserves authored floor heights and adds no lights',()=>{
 for(const [x,z,height] of crownDrainPlan()){
  for(const u of [-.85,.85])assert.ok(walkSurfaces(x+u,z).some(f=>f.height===height));
 }
 const s=new T.Group(),m=['stone','steel','seal','frost'].map(()=>new T.MeshStandardMaterial());
 const detail=buildCrownDepth(T,s,{low:true,stone:m[0],steel:m[1],seal:m[2],frost:m[3]}),r=detail.stats();
 assert.ok(r.facadeBays>=20&&r.drains>=18);assert.equal(r.batches,6);assert.ok(r.triangles<19_000);assert.equal(r.underdeckPiers,8);
 assert.ok(s.children[0].children.every(x=>x.isMesh));detail.dispose();assert.equal(s.children.length,0);
});
