import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as file} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {refineryFooting,PLAY_HALF} from '../dist/m06-horizon.js';

test('Blender modules carry independent stable footprints and a pipe rack rather than a single floating block',()=>{
 const zip=file(new URL('../dist/assets/m06/models/horizon-refinery.glb.gz',import.meta.url));
 const raw=gunzipSync(zip),g=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
 assert.equal(g.nodes.length,15);
 assert.ok(zip.length<90_000);
 assert.equal(g.images,undefined);
 assert.ok(g.nodes.every(n=>n.extras.plan_w>0&&n.extras.plan_d>0&&Number.isFinite(n.extras.plan_x)&&Number.isFinite(n.extras.plan_z)));
 assert.equal(g.nodes.filter(n=>n.extras.pattern==='trestle').length,1);
 assert.equal(g.nodes.filter(n=>n.extras.pattern==='round').length,11);
 assert.equal(g.nodes.filter(n=>n.extras.pattern==='flare').length,1);
 for(const site of [[-380,-60,.35],[380,170,-.5]]){
  const [cx,cz,a]=site;
  for(const n of g.nodes){
   const {plan_x:u,plan_z:v,plan_w:w,plan_d:d,pattern}=n.extras;
   const x=cx+Math.cos(a)*u+Math.sin(a)*v,z=cz-Math.sin(a)*u+Math.cos(a)*v;
   const terrain=(x,z)=>10+x*.04-z*.08+Math.sin(x*.09)*2.1;
   const f=refineryFooting(terrain,x,z,w,d,a,pattern);
   assert.ok(f.points.length>=8);
   assert.ok(f.datum>=terrain(x,z));
   assert.ok(f.points.every(p=>Math.max(Math.abs(p.x),Math.abs(p.z))>PLAY_HALF));
   assert.ok(f.points.every(p=>p.bottom<p.ground-.80&&p.bottom<f.datum-.60));
  }
 }
});
test('refinery replacements remain static and retain the original flare animation and fallback',()=>{
 const f=file(new URL('../dist/m06-horizon.js',import.meta.url),'utf8');
 const block=f.slice(f.indexOf('async function prepareRefinery'),f.indexOf('// ---------- Pylon line'));
 assert.match(block,/radialMeshHeight/);
 assert.match(block,/trestle/);
 assert.match(block,/lot.build/);
 assert.match(block,/r.flame.position.set/);
 assert.match(block,/Raffinerie de repli/);
 assert.doesNotMatch(block,/animated.push/);
});
test('the neighboring towers and chimneys share one additional conforming support batch',()=>{
 const f=file(new URL('../dist/m06-horizon.js',import.meta.url),'utf8');
 assert.match(f,/underTower\(x,z,2\*R/);
 assert.match(f,/underTower\(x,z,2\*r\+1\.05\)/);
 assert.match(f,/stackSkirts.build\(group\)/);
});
