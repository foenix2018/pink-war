import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {AREAS,DOORS,buildCollisions} from '../dist/m08-layout.js';
import {janusRoofBands} from '../dist/m08-joint-roofs.js';
import {HELIX_SIDE_RUNS,HELIX_OVERHEAD_RUNS,CABLE_JUNCTIONS,HELIX_STRIP_LIGHTS,planHelixConduits,helixConduitLights,renderHelixConduits} from '../dist/m08-helix-conduits.js';

const walls=buildCollisions({open:['securite','archives','galerie']}).filter(o=>o.kind==='wall');
const mount=(walls,x,z)=>walls.some(w=>Math.abs(x-w.x)<=w.hx+.002&&Math.abs(z-w.z)<=w.hz+.015);
test('side rails and junctions fix into solid walls away from the access doors',()=>{
 const side=id=>id==='archives'?-1:1;
 for(const s of HELIX_SIDE_RUNS)for(let x=s.x0;x<=s.x1;x+=.11)
   assert(mount(walls,x,s.z-side(s.id)*.30),[s.id,x,s.z]);
 for(const s of CABLE_JUNCTIONS)assert(mount(walls,s.x,s.z-s.side*.292));
 for(const t of planHelixConduits())for(const [x,y,z] of t.points){
  for(const d of DOORS.filter(d=>['archives','galerie'].includes(d.id))){
   const [u,v]=d.axis==='x'?[x,z]:[z,x];
   assert(Math.abs(u-d.centre)>d.width/2+t.r||Math.abs(v-d.fixed)>.65+t.r||y>d.height+.2);
  }
  if(t.kind==='ceiling')assert(y-t.r>5.3);
 }
});
test('ceiling loops are supported by actual slab bands and sag at the middle',()=>{
 for(const r of HELIX_OVERHEAD_RUNS){
  const area=AREAS.find(a=>a.id===r.id);
  assert(r.a>area.x1&&r.b<area.x2);
  assert(janusRoofBands(area).some(p=>r.z-.45>p.from&&r.z+.60<p.to));
 }
 for(const t of planHelixConduits().filter(t=>t.kind==='ceiling')){
  assert.equal(t.points[0][1],t.points.at(-1)[1]);
  assert(t.points[Math.floor(t.points.length/2)][1]<t.points[0][1]-.75);
 }
 for(const l of HELIX_STRIP_LIGHTS)assert(janusRoofBands(AREAS.find(a=>a.id===l.id)).some(b=>l.z-.18>b.from&&l.z+.18<b.to));
 assert(helixConduitLights().every(s=>s.range<=15&&s.aim[1]<s.y));
});
test('mobile and desktop batch the conduits into two finite indexed meshes',()=>{
 const M=new Proxy({},{get:(_,p)=>new T.MeshStandardMaterial({name:p})});
 let prev=0;
 for(const low of [true,false]){
  const mesh=[],parts=[];
  const r=renderHelixConduits({T,M,add:o=>mesh.push(o),piece:(...p)=>parts.push(p),low});
  assert.equal(r.draws,2);assert.equal(r.junctions,6);
  assert(r.triangles<33000&&r.triangles>prev);
  for(const o of mesh){
   const g=o.geometry;assert(Number.isFinite(g.boundingSphere.radius));
   assert(g.attributes.position.array.every(Number.isFinite));
   assert(g.index.array.every(v=>v<g.attributes.position.count));
  }
  prev=r.triangles;
 }
});
