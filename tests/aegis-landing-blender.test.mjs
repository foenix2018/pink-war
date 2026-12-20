import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {LANDING_BYTES,AEGIS_RAILS,landingRailPoses,loadAegisLandingKit,mountAegisLandings} from '../dist/aegis-landing-blender.js';

test('Blender rails preserve original end anchors, landing approach and guard height',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/landings.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,LANDING_BYTES);assert.ok(packed.length<10_000);
 const kit=await loadAegisLandingKit(async()=>new Uint8Array(raw));assert.equal(kit.stats().models,2);
 const mats=Object.fromEntries(['Steel','Graphite','Zinc'].map(k=>[k,new T.MeshStandardMaterial()]));
 assert.equal(AEGIS_RAILS.length,9);
 const cut=AEGIS_RAILS.filter(r=>r.id?.startsWith('upper-left-'));
 assert.equal(cut.length,1,'no extra railing between the forum roof and boulevard');
 assert.equal(cut[0].x-cut[0].w/2,-9);
 assert.equal(cut[0].z,17);
 let posts=0;
 for(const a of AEGIS_RAILS){
  const root=new T.Group(),alongX=a.w>=a.d,axis=alongX?'x':'z',other=alongX?'z':'x',half=Math.max(a.w,a.d)/2,poses=landingRailPoses(a);
  const items=poses.map(p=>{const n=new T.Group();n.position.set(p.x,p.y,p.z);n.rotation.y=p.r;n.scale.x=p.scale;root.add(n);return [p.name,n];});
  assert.equal(poses[0].scale,half*2);assert.ok(Math.abs(poses[1][axis]-(a[axis]-half))<1e-6);
  assert.ok(Math.abs(poses.at(-1)[axis]-(a[axis]+half))<1e-6);
  for(let i=2;i<poses.length;i++)assert.ok(poses[i][axis]-poses[i-1][axis]<=1.76+1e-6);
  const m=kit.mount(T,root,items,mats,{low:true}),b=new T.Box3().setFromObject(root);
  assert.ok(b.min[axis]>=a[axis]-half-.105&&b.max[axis]<=a[axis]+half+.105,JSON.stringify(b));
  assert.ok(b.min[other]>=a[other]-.10&&b.max[other]<=a[other]+.10,JSON.stringify(b));
  assert.ok(b.max.y>=a.y+1.12&&b.max.y<=a.y+a.h+.001,JSON.stringify(b));
  posts+=poses.length-1;
  for(const g of m.geometries)g.dispose();
 }
 const root=new T.Group(),out=mountAegisLandings(T,root,kit,mats,true);
 assert.equal(out.rails,AEGIS_RAILS.length);assert.equal(out.posts,posts);assert.equal(out.batches,9);
 assert.ok(out.triangles<22_000,String(out.triangles));kit.dispose();
 for(const g of out.geometries)g.dispose();for(const m of Object.values(mats))m.dispose();
});
test('a late or partial railing set never replaces only part of a landing',()=>{
 const root=new T.Group(),sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisLandings(T,root,null,{},true),null);
 let builds=0,disposes=0;
 const partial={mount(_T,group){if(++builds===2)throw Error('revert');group.add(new T.Group());return {batches:1,triangles:2,geometries:[{dispose(){disposes++;}}]};}};
 assert.equal(mountAegisLandings(T,root,partial,{},true),null);
 assert.equal(disposes,1);
 assert.deepEqual(root.children,[sentinel]);
});
