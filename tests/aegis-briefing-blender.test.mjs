import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {BRIEFING_BYTES,BRIEFING_PROPS,loadAegisBriefingKit,mountAegisBriefing} from '../dist/aegis-briefing-blender.js';
import {REFUGE_STATIONS} from '../dist/aegis-refuge-layout.js';

test('Blender briefing furniture fits the existing colliders and tabletop props',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/briefing.glb.gz',import.meta.url));
 const raw=gunzipSync(packed);assert.equal(raw.length,BRIEFING_BYTES);assert.ok(packed.length<56_000);
 const kit=await loadAegisBriefingKit(async()=>new Uint8Array(raw));
 assert.equal(kit.stats().models,2);
 const mats=Object.fromEntries(['Steel','Graphite','SlateEnamel','EdgeTrim','Walnut','Felt','MapGround','MapWater','MapStreets','MapMarkers'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group();
 const actual=mountAegisBriefing(T,root,kit,mats,true);
 assert.equal(actual.assemblies,4);
 assert.ok(actual.batches<=10);
 assert.ok(actual.triangles<8500,String(actual.triangles));
 const station=REFUGE_STATIONS.find(a=>a.id==='briefing');
 for(const a of BRIEFING_PROPS){
  const scene=new T.Group();const n=new T.Group();n.position.set(a.x,a.y,a.z);scene.add(n);
  const local=kit.mount(T,scene,[[a.kind==='bench'?'briefing-bench':'briefing-map',n]],mats,{low:true});
  const b=new T.Box3().setFromObject(scene);
  assert.ok(b.min.x>=a.x-a.w/2-.005&&b.max.x<=a.x+a.w/2+.005,JSON.stringify(b));
  assert.ok(b.min.z>=a.z-a.d/2-.005&&b.max.z<=a.z+a.d/2+.005,JSON.stringify(b));
  assert.ok(b.min.y>=a.y-.005&&b.max.y<=a.y+a.h+.02,JSON.stringify(b));
  assert.ok(!b.containsPoint(new T.Vector3(station.x,a.y+.6,station.z)));
  for(const geo of local.geometries)geo.dispose();
 }
 root.updateMatrixWorld(true);
 for(const [x,z] of [[-17,21.70],[-18.93,21.67]]){
  const hit=new T.Raycaster(new T.Vector3(x,-3.3,z),new T.Vector3(0,-1,0)).intersectObjects(root.children)[0];
  assert.ok(hit&&Math.abs(hit.point.y-(-4.6+1.02))<.003);
 }
 kit.dispose();for(const geo of actual.geometries)geo.dispose();for(const m of Object.values(mats))m.dispose();
});
test('failed briefing art leaves the original layout available',()=>{
 const root=new T.Group(), sentinel=new T.Group();root.add(sentinel);
 assert.equal(mountAegisBriefing(T,root,null,{},true),null);
 assert.deepEqual(root.children,[sentinel]);
});
test('the authored table can use black metal without repainting the public benches',async()=>{
 const packed=readFileSync(new URL('../dist/assets/aegis-blender/briefing.glb.gz',import.meta.url));
 const kit=await loadAegisBriefingKit(async()=>new Uint8Array(gunzipSync(packed)));
 const mats=Object.fromEntries(['Steel','Graphite','SlateEnamel','EdgeTrim','Walnut','Felt','MapGround','MapWater','MapStreets','MapMarkers'].map(k=>[k,new T.MeshStandardMaterial()]));
 const root=new T.Group(),black=mats.Steel.clone();black.color.setHex(0x23282d);
 const actual=mountAegisBriefing(T,root,kit,mats,true,{tableMaterials:{Steel:black,Graphite:black,SlateEnamel:black,EdgeTrim:black}});
 assert.ok(actual&&actual.assemblies===4);
 let blackTable=0,originalSteel=0;root.updateMatrixWorld(true);
 root.traverse(m=>{
  if(!m.isMesh)return;
  if(m.material===black){blackTable++;assert.ok(new T.Box3().setFromObject(m).max.x>-20.10);}
  if(m.material===mats.Steel)originalSteel++;
 });
 assert.ok(blackTable>0&&originalSteel>0);
 kit.dispose();actual.geometries.forEach(g=>g.dispose());Object.values(mats).forEach(m=>m.dispose());black.dispose();
});
