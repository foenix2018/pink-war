import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../dist/vendor/three.webgpu.min.js';
import {QUAY_WALLS,QUAY_WATCH} from '../dist/m08-quay-enclosure.js';
import {attachQuayCameras,planQuayCameras,planQuayCableCurves,QUAY_CAMERA_STOPS} from '../dist/m08-quay-cameras.js';

test('five cameras have physical anchors and look inward toward existing access routes',()=>{
 const rows=planQuayCameras();
 assert.equal(rows.length,5);
 for(const p of rows){
  assert(p.at[1]<p.y&&p.pivot[1]>4.40);
  if(p.axis==='z')assert(p.at[0]<p.pivot[0]&&p.pivot[0]<p.mount[0]);
  else assert(p.at[2]<p.pivot[2]&&p.pivot[2]<p.mount[2]);
  if(p.kind==='tower')assert(QUAY_WATCH.some(w=>Math.abs(p.mount[0]-(w.x-1.73))<.001&&Math.abs(p.mount[2]-w.z)<1.70));
  else assert(QUAY_WALLS.some(w=>w.axis===p.axis&&w.fixed-w.half===p.surface&&p.y<w.h));
  assert(QUAY_CAMERA_STOPS<.28);
 }
});
test('the cable ends meet glands and trunks, with no wire across a camera sweep or through the tower shafts',()=>{
 const rows=planQuayCameras();
 for(const low of [false,true]){
  const curves=planQuayCableCurves(low);
  const c=curves.filter(p=>p.kind==='trunk');
  assert.equal(c.length,low?6:9);
  for(const p of rows){
   const path=curves.find(c=>c.id===p.id&&c.kind!=='trunk');
   assert.deepEqual(path.points.at(-1),p.inlet);
   assert(Math.hypot(...path.points[0].map((x,i)=>x-p.junction[i]))<.16);
  }
  for(const s of curves){
   assert(s.points.every(p=>p[1]>2.5&&p.every(Number.isFinite)));
   for(const t of QUAY_WATCH){
    const path=s.kind==='trunk'?new T.LineCurve3(...s.points.map(p=>new T.Vector3(...p))):new T.CatmullRomCurve3(s.points.map(p=>new T.Vector3(...p)),false,'centripetal');
    for(let i=0;i<=200;i++){
     const v=path.getPoint(i/200);
     assert(Math.abs(v.x-t.x)>=1.73+s.r-.006||Math.abs(v.z-t.z)>=1.72+s.r-.006,s.id);
    }
   }
  }
 }
});
test('one reusable body per material, standby freezes cameras, and resume restarts a bounded sweep',()=>{
 const root=new T.Group();
 const M=new Proxy({},{get(t,p){return t[p]??=(new T.MeshStandardMaterial({emissive:0x777777}));}});
 const mount=attachQuayCameras(T,M,root,{piece(){},low:true});
 let s=mount.stats();
 assert.equal(s.cameras,5);assert.equal(s.draws,4);assert.equal(s.cableBatches,2);
 mount.update(1,{x:10,z:52});assert.equal(mount.stats().updates,s.updates);
 mount.update(1,{x:90,z:66});s=mount.stats();
 mount.update(1.01,{x:91,z:67});assert.equal(mount.stats().updates,s.updates);
 mount.setOffline(true);s=mount.stats();assert(s.offline);
 mount.update(3,{x:91,z:67});assert.equal(mount.stats().updates,s.updates);
 mount.setOffline(false);mount.update(3.1,{x:91,z:67});assert(mount.stats().updates>s.updates);
 mount.dispose();assert.equal(root.children.length,0);
});
